import { setMaxListeners } from "node:events";
import { setTimeout as sleep } from "node:timers/promises";

const start = Date.now();
const seconds = () => ((Date.now() - start) / 1000).toFixed(2);

// Per-sensor retry with per-attempt timeout & abortable backoff
async function readWithRetry(
    fn,
    {
        maxAttempts = 3,
        timeoutMs = 250,
        baseDelayMs = 150,
        jitter = true,
        signal: shutdownSignal,
    } = {},
) {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        shutdownSignal?.throwIfAborted();

        const signals = [AbortSignal.timeout(timeoutMs)];
        if (shutdownSignal) signals.push(shutdownSignal);
        const attemptSignal = AbortSignal.any(signals);

        try {
            return await fn(attemptSignal);
        } catch (err) {
            if (shutdownSignal?.aborted) {
                throw shutdownSignal.reason;
            }
            if (attempt === maxAttempts) {
                throw err;
            }

            let delay = baseDelayMs * 2 ** (attempt - 1);
            if (jitter) {
                delay += Math.random() * delay * 0.25;
            }

            // Cancels immediately if SIGTERM arrives during backoff
            await sleep(delay, undefined, { signal: shutdownSignal });
        }
    }
}

async function pollAllSensors(
    sensorIds,
    fetchSensor,
    { concurrency = 4, timeoutMs, signal } = {},
) {
    // 1. Bail out immediately if signal?.aborted
    signal?.throwIfAborted();

    if (sensorIds.length === 0) return [];

    // 2. Maintain a shared cursor index and a results array matching sensorIds.length
    const results = new Array(sensorIds.length);
    let nextIndex = 0;

    // Combine per-sensor timeout with the out pool signal as needed
    function makeSensorSignal() {
        const signals = [];
        if (timeoutMs !== undefined)
            signals.push(AbortSignal.timeout(timeoutMs));
        if (signal) signals.push(signal);

        if (signals.length === 0) return undefined;
        return signals.length === 1 ? signals[0] : AbortSignal.any(signals);
    }

    async function worker() {
        while (nextIndex < sensorIds.length && !signal?.aborted) {
            // Claim the next slot synchronously before yielding at await
            const i = nextIndex++;
            const id = sensorIds[i];
            const sensorSignal = makeSensorSignal();
            try {
                const value = await fetchSensor(id, signal);
                results[i] = { id, ok: true, value };
            } catch (err) {
                if (signal?.aborted) {
                    return;
                }
                results[i] = { id, ok: false, error: err.message };
            }
        }
    }
    // 3. Spawn `Math.min(concurrency, sensorIds.length)` async workers that loop
    //    until the queue is empty or signal?.aborted
    const workerCount = Math.min(Math.max(1, concurrency), sensorIds.length);
    const workers = Array.from({ length: workerCount }, () => worker());
    // 4. Wait for all workers to finish, then throw signal.reason if aborted,
    //    otherwise return results
    await Promise.all(workers);
    signal?.throwIfAborted();
    return results;
}

// Mock flaky gateway
let inFlight = 0;
let maxInFlight = 0;
const attemptsBySensor = new Map();

function mockFetchSensor(id, signal) {
    if (signal?.aborted) return Promise.reject(signal.reason);

    const attempt = (attemptsBySensor.get(id) ?? 0) + 1;

    inFlight++;
    maxInFlight = Math.max(maxInFlight, inFlight);

    const num = Number(id.split("-")[1]);

    // Simulate realistic IoT failure modes:
    // - sensor-02: hangs on attempt 1 (triggers 250ms timeout), succeeds on attempt 2
    // - sensor-04: transient ECONNRESET on attempt 1, succeeds on attempt 2
    // - sensor-07: broken sensor, fails every attempt

    if (num === 4 && attempt == 1) {
        inFlight--;
        console.log(`${seconds()}s [${id}] Attempt 1: ECONNRESET (will retry)`);
        return Promise.reject(new Error("ECONNRESET"));
    }

    const latencyMs =
        num === 2 && attempt === 1 ? 5000 : 80 + ((num * 37) % 120);

    return new Promise((resolve, reject) => {
        const done = () => {
            inFlight--;
            signal?.removeEventListener("abort", onAbort);
        };

        const timer = setTimeout(() => {
            done();
            if (num === 7) {
                console.log(
                    `${seconds()}s [${id}] Attempt ${attempt}: CRC mismatch`,
                );
                reject(new Error("CRC checksum mismatch"));
                return;
            }
            resolve({ moisture: 30 + (num % 40), attempts: attempt });
        }, latencyMs);

        const onAbort = () => {
            clearTimeout(timer);
            done();
            console.log(
                `${seconds()}s [${id}] Attempt ${attempt} aborted (${signal.reason.name})`,
            );
            reject(signal.reason);
        };

        signal?.addEventListener("abort", onAbort, { once: true });
    });
}

const sensorIds = Array.from(
    { length: 20 },
    (_, i) => `sensor-${String(i + 1).padStart(2, "0")}`,
);

const shutdownController = new AbortController();
setMaxListeners(20, shutdownController.signal);

const onShutdown = (sig) => {
    console.log(`${seconds()}s Received ${sig} -- draining active workers...`);
    shutdownController.abort(new Error(`Shutting down (${sig})`));
};

process.once("SIGTERM", onShutdown);
process.once("SIGINT", onShutdown);

// Uncomment to simulate SIGTERM mid-run (cancels both in-flight reads and backoff sleeps)
// const simTimer = setTimeout(() => process.kill(process.pid, "SIGTERM"), 500);

// The composition glue: wrap mockFetchSensor in readWithRetry
const fetchWithRetry = (id, signal) =>
    readWithRetry((attemptSignal) => mockFetchSensor(id, attemptSignal), {
        maxAttempts: 3,
        timeoutMs: 250,
        baseDelayMs: 150,
        jitter: true,
        signal,
    });

try {
    const results = await pollAllSensors(sensorIds, fetchWithRetry, {
        concurrency: 4,
        signal: shutdownController.signal,
    });
    const ok = results.filter((r) => r.ok).length;
    console.log(
        `${seconds()}s Done! ${ok}/${results.length} succeeded. Max concurrent: ${maxInFlight}`,
    );
    console.log("Retried sensors:", {
        sensor02: results[1],
        sensor04: results[3],
        sensor07: results[6],
    });
} catch (err) {
    if (shutdownController.signal.aborted) {
        console.log(
            `${seconds()}s Clean shutdown: ${err.message} (in-flight: ${inFlight})`,
        );
    } else {
        console.error(`${seconds()}s Unexpected error:`, err);
        process.exitCode = 1;
    }
} finally {
    // clearTimeouts(simTimer);
    process.off("SIGTERM", onShutdown);
    process.off("SIGTERM", onShutdown);
}

throw new Error("stop");
