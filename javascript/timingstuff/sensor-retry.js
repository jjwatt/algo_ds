const start = Date.now();
const seconds = () => ((Date.now() - start) / 1000).toFixed(2);

// Helper: Promise-based sleep
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function withTimeout(promise, timeoutMs) {
    let timer;
    const timeoutPromise = new Promise((_, reject) => {
        timer = setTimeout(
            () => reject(new Error("Request timed out")),
            timeoutMs,
        );
    });
    try {
        return await Promise.race([promise, timeoutPromise]);
    } finally {
        clearTimeout(timer);
    }
}

async function readWithRetry(
    fetchReading,
    { maxAttempts = 4, timeoutMs = 500, baseDelayMs = 200, jitter = true } = {},
) {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        console.log(`${seconds()}s Attempt ${attempt} starting...`);
        try {
            return await withTimeout(fetchReading(), timeoutMs);
        } catch (err) {
            console.log(
                `${seconds()}s Attempt ${attempt} failed: ${err.message}`,
            );

            // Final attempt: rethrow immediately with no trailing sleep.
            if (attempt === maxAttempts) {
                throw err;
            }

            // Exponential backoff: 200ms, 400ms, 800ms, ...
            let delay = baseDelayMs * 2 ** (attempt - 1);

            // Bonus: add 0-25% random jitter.
            if (jitter) {
                delay += Math.random() * delay * 0.25;
            }
            console.log(
                `${seconds()}s Waiting ${Math.round(delay)}ms before retry...`,
            );
            await sleep(delay);
        }
    }
}

// --- Mock flaky IoT sensor ---
let callCount = 0;
function mockSensor() {
    callCount++;
    if (callCount === 1) {
        // Attempt 1: hangs forever (should trigger 500ms timeout)
        return new Promise(() => {});
    }
    if (callCount === 2) {
        // Attempt 2: fails immediately
        return Promise.reject(new Error("ECONNRESET"));
    }
    // Attempt 3: succeeds after 100ms
    return new Promise((resolve) =>
        setTimeout(() => resolve({ moisture: 42 }), 100),
    );
}

// --- Test run ---
readWithRetry(mockSensor)
    .then((data) => console.log(`${seconds()}s Success:`, data))
    .catch((err) => console.error(`${seconds()}s Failed:`, err.message));
