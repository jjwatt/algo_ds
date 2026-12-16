const start = Date.now();
const seconds = () => ((Date.now() - start) / 1000).toFixed(1);

function throttle(callback, interval) {
    let lastRun = 0;
    let timer;

    function throttled(...args) {
        const now = Date.now();
        const remaining = interval - (now - lastRun);

        if (remaining <= 0) {
            // Cooldown finished: cancel any stale timer and fire immediately.
            clearTimeout(timer);
            timer = undefined;
            lastRun = now;
            callback(...args);
        } else if (!timer) {
            // Inside cooldown: schedule one trailing call for when cooldown ends.
            timer = setTimeout(() => {
                lastRun = Date.now();
                timer = undefined;
                callback(...args);
            }, remaining);
        }
    }

    throttled.cancel = () => {
        clearTimeout(timer);
        timer = undefined;
    };

    return throttled;
}

function watchDoorbell(location) {
    let chimeCount = 0;

    const ring = throttle(() => {
        chimeCount++;
        console.log(`${location}: Ding-dong! (chime ${chimeCount})`);
    }, 1000);

    function mute() {
        ring.cancel();
    }

    return { ring, mute };
}

const doorbell = watchDoorbell("Front Door");
for (const ms of [0, 200, 400, 1200, 1500]) {
    setTimeout(doorbell.ring, ms);
}
