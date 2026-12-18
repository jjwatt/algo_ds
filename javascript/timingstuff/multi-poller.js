import { setMaxListeners } from "node:events";
import { setTimeout as sleep } from "node:timers/promises";

const start = Date.now();
const seconds = () => ((Date.now() - start) / 1000).toFixed(2);

// Mock async sensor read that respects AbortSignal
function mockReadSensor(sensorId, latencyMs, signal) {
    if (signal.aborted) return Promise.reject(signal.reason);

    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
            signal.removeEventListener("abort", onAbort);
            resolve({ sensorId, value: Math.round(Math.random() * 100) });
        }, latencyMs);

        const onAbort = () => {
            clearTimeout(timer);
            console.log(
                `${seconds()}s [${sensorId}] In flight read aborted (${signal.reason.name})`,
            );
            reject(signal.reason);
        };
        signal.addEventListener("abort", onAbort, { once: true });
    });
}

// Long-running loop for a single sensor
async function pollSensor({ id, intervalMs, latencyMs }, shutdownSignal) {
    console.log(`${seconds()}s [${id}] Poller started (every ${intervalMs}ms)`);

    try {
        while (!shutdownSignal.aborted) {
            // Merge a 500ms per-read timeout with the shared shutdown signal
            const readSignal = AbortSignal.any([
                AbortSignal.timeout(500),
                shutdownSignal,
            ]);

            try {
                const reading = await mockReadSensor(id, latencyMs, readSignal);
                console.log(`${seconds()}s [${id}] Reading: ${reading.value}`);
            } catch (err) {
                if (shutdownSignal.aborted) break;
                console.warn(
                    `${seconds()}s [${id}] Read failed (${err.message})`,
                );
            }

            // Sleep until next poll, waking immediately on SIGTERM
            try {
                await sleep(intervalMs, undefined, { signal: shutdownSignal });
            } catch {
                if (shutdownSignal.aborted) break;
            }
        }
    } finally {
        // Per-sensor teardown (flush local ring buffer, close serial/TCP handle, etc.)
        console.log(`${seconds()}s [${id}] Poller cleaned up and stopped`);
    }
}

// Orchestrator
const sensors = [
    { id: "temp-1", intervalMs: 600, latencyMs: 120 },
    { id: "humidity-2", intervalMs: 900, latencyMs: 250 },
    // Intentionally slow. Hits 500ms timeout.
    { id: "pressure-3", intervalMs: 700, latencyMs: 800 },
];

const shutdownController = new AbortController();

// Avoid Node's default 10-listener warning when fanning out to many sensors
setMaxListeners(sensors.length * 2 + 5, shutdownController.signal);

const onShutdown = (sig) => {
    console.log(
        `${seconds()}s Received ${sig} - stopping ${sensors.length} pollers`,
    );
    shutdownController.abort(new Error(`Process shutdown (${sig})`));
};

process.once("SIGTERM", onShutdown);
process.once("SIGINT", onShutdown);

// Simulate systemd/Docker sending SIGTERM after 1.6s
const simTimer = setTimeout(() => process.kill(process.pid, "SIGTERM"), 1600);

// Launch all pollers concurrently and wait for every one to finish teardown
const workers = sensors.map((sensor) =>
    pollSensor(sensor, shutdownController.signal),
);
await Promise.allSettled(workers);

clearTimeout(simTimer);
process.off("SIGTERM", onShutdown);
process.off("SIGINT", onShutdown);
console.log(`${seconds()}s All pollers drained. Exiting cleanly.`);
