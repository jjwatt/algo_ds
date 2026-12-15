const start = Date.now();
const seconds = () => ((Date.now() - start) / 1000).toFixed(1);

function throttle(callback, interval) {
    let lastRun = 0;
    return (...args) => {
        const now = Date.now();
        if (interval <= now - lastRun) {
            lastRun = now;
            callback(...args);
        }
    };
}

function watchDoorbell(location) {
    // track cooldown state and chime count
    let chimeCount = 0;
    let lastChime = 0;
    let interval = 1000;
    function ring() {
        // ring immediately if not in cooldown, otherwise ignore
        const now = Date.now();
        if (interval <= now - lastChime) {
            lastChime = now;
            chimeCount++;
            console.log(`${location}: Ding-dong! (chime ${chimeCount})`);
        }
    }

    function mute() {
        // TODO (Bonus): cancel any pending trailing chime
    }

    return { ring, mute };
}

const doorbell = watchDoorbell("Front Door");
for (const ms of [0, 200, 400, 1200, 1500]) {
    setTimeout(doorbell.ring, ms);
}
