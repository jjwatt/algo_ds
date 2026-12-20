const start = Date.now();
const seconds = () => ((Date.now() - start) / 1000).toFixed(2);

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

// Mock gateway with concurrency tracker
let inFlight = 0;
let maxInFlight = 0;

function mockFetchSensor(id, signal) {
    if (signal?.aborted) return Promise.reject(signal.reason);

    inFlight++;
    maxInFlight = Math.max(maxInFlight, inFlight);

    // Deterministic varied latencies (100ms - 350ms) so workers finish out of order.
    const num = Number(id.split("-")[1]);
    const latencyMs = 100 + ((num * 73) % 250);

    return new Promise((resolve, reject) => {
        const done = () => {
            inFlight--;
            signal?.removeEventListener("abort", onAbort);
        };

        const timer = setTimeout(() => {
            done();
            if (num === 7) {
                reject(new Error("CRC checksum mismatch"));
                return;
            }
            resolve({ moisture: 30 + (num % 40) });
        }, latencyMs);

        const onAbort = () => {
            clearTimeout(timer);
            done();
            console.log(
                `${seconds()}s [${id}] Aborted (${signal.reason.name})`,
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

// Test 1: Normal run (all 20 sensors, max concurrency 4)
async function test1() {
    try {
        const results = await pollAllSensors(sensorIds, mockFetchSensor, {
            concurrency: 4,
            timeoutMs: 250,
        });
        const okCount = results.filter((r) => r.ok).length;
        const inOrder = results.every((r, i) => r.id === sensorIds[i]);
        console.log(
            `${seconds()}s Done! ${okCount}/${results.length} succeeded.`,
        );
        console.log(
            `Max concurrent: ${maxInFlight} (expected 4), order preserveded: ${inOrder}`,
        );
    } catch (err) {
        console.error(`${seconds()}s Pool aborted:`, err.message);
    }
}
// --- Test 2: Mid-run pool abort
async function test2() {
    const controller = new AbortController();
    setTimeout(() => {
        console.log(`${seconds()}s Triggering pool abort...`);
        controller.abort(new Error("Gateway maintenance"));
    }, 450);

    try {
        await pollAllSensors(sensorIds, mockFetchSensor, {
            concurrency: 4,
            timeoutMs: 250,
            signal: controller.signal,
        });
    } catch (err) {
        console.log(`${seconds()}s Caught expected abort: ${err.message}`);
        console.log(
            `Max concurrent: ${maxInFlight}, Remaining in-flight: ${inFlight}`,
        );
    }
}

await test1();
await test2();

throw new Error("stop");
