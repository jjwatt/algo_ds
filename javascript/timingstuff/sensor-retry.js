const start = Date.now();
const seconds = () => ((Date.now() - start) / 1000).toFixed(2);

// Helper: Promise-based sleep
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function withTimeout(fn, timeoutMs) {
    const controller = new AbortController();
    const timer = setTimeout(() => {
        controller.abort(new Error("Request timed out"));
    }, timeoutMs);

    try {
        return await fn(controller.signal);
    } finally {
        clearTimeout(timer);
    }
}

async function readWithRetry(
    fetchReading,
    { maxAttempts = 4, timeoutMs = 500, baseDelayMs = 200 } = {},
) {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        console.log(`${seconds()}s Attempt ${attempt} starting ...`);

        try {
            // Pass a wrapper that forwards the signal into fetchReading
            return await withTimeout(
                (signal) => fetchReading(signal),
                timeoutMs,
            );
        } catch (err) {
            console.log(
                `${seconds()}s Attempt ${attempt} failed: ${err.message}`,
            );

            if (attempt === maxAttempts) {
                throw err;
            }

            const delay = baseDelayMs * 2 ** (attempt - 1);
            await sleep(delay);
        }
    }
}

// Abort-aware mock IoT sensor
let callCount = 0;
function mockSensor(signal) {
    callCount++;

    if (callCount === 1) {
        // Simulates a hung socket that respects AbortSignal
        return new Promise((resolve, reject) => {
            const onAbort = () => {
                console.log(
                    `${seconds()}s [Sensor] Aborted! Closing hung socket.`,
                );
                reject(signal.reason);
            };
            signal.addEventListener("abort", onAbort, { once: true });
        });
    }

    if (callCount === 2) {
        return Promise.reject(new Error("ECONNRESET"));
    }

    return new Promise((resolve, reject) => {
        const workTimer = setTimeout(() => {
            signal.removeEventListener("abort", onAbort);
            resolve({ moisture: 42 });
        }, 100);

        const onAbort = () => {
            clearTimeout(workTimer);
            reject(signal.reason);
        };
        signal.addEventListener("abort", onAbort, { once: true });
    });
}

readWithRetry(mockSensor)
    .then((data) => console.log(`${seconds()}s Success:`, data))
    .catch((err) => console.error(`${seconds()}s Failed:`, err.message));
