import { setTimeout as sleep } from "node:timers/promises";

const start = Date.now();
const seconds = () => ((Date.now() - start) / 1000).toFixed(2);

async function readWithRetry(
    fetchReading,
    {
        maxAttempts = 4,
        timeoutMs = 500,
        baseDelayMs = 1000,
        signal: shutdownSignal,
    } = {},
) {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        // Bail out immediately if shutdown already started.
        shutdownSignal?.throwIfAborted();

        console.log(`${seconds()}s Attempt ${attempt} starting ...`);

        // Merge per-attempt timeout with process-wide shutdown signal.
        const signals = [AbortSignal.timeout(timeoutMs)];
        if (shutdownSignal) signals.push(shutdownSignal);
        const attemptSignal = AbortSignal.any(signals);

        try {
            return await fetchReading(attemptSignal);
        } catch (err) {
            // Shutdown abort: never retry
            if (shutdownSignal?.aborted) {
                throw shutdownSignal.reason;
            }

            console.log(
                `${seconds()}s Attempt ${attempt} failed: ${err.message}`,
            );

            if (attempt === maxAttempts) {
                throw err;
            }

            const delay = baseDelayMs * 2 ** (attempt - 1);
            console.log(`${seconds()}s Waiting ${delay}ms before retry...`);

            // Abortable sleep: wakes up immediately if SIGTERM arrives mid-backoff
            await sleep(delay, undefined, { signal: shutdownSignal });
        }
    }
}

// Abort-aware mock sensor (hangs until aborted)
function mockHungSensor(signal) {
    return new Promise((_, reject) => {
        const onAbort = () => {
            console.log(
                `${seconds()}s [Sensor] Aborted (${signal.reason.name}): closing socket`,
            );
            reject(signal.reason);
        };
        signal.addEventListener("abort", onAbort, { once: true });
    });
}

// Process-wide shutdown controller
const shutdownController = new AbortController();
const onShutdown = (sig) => {
    console.log(`${seconds()}s Received ${sig}, aborting in-flight work ...`);
    shutdownController.abort(new Error(`Shutting down (${sig})`));
};

process.once("SIGTERM", onShutdown);
process.once("SIGINT", onShutdown);

// Simulate systemd/Docker sending SIGTERM mid-backoff at 900ms
const simTimer = setTimeout(() => process.kill(process.pid, "SIGTERM"), 900);

try {
    const data = await readWithRetry(mockHungSensor, {
        signal: shutdownController.signal,
    });
    console.log(`${seconds()}s Success:`, data);
} catch (err) {
    if (shutdownController.signal.aborted) {
        console.log(
            `${seconds()}s Exited cleanly on shutdown: ${shutdownController.signal.reason.message}`,
        );
    } else {
        console.log(`${seconds()}s Failed after retries: ${err.message}`);
        process.exitCode = 1;
    }
} finally {
    // Clean up signal watchers so Node exits even if SIGTERM never fires.
    clearTimeout(simTimer);
    process.off("SIGTERM", onShutdown);
    process.off("SIGINT", onShutdown);
}
