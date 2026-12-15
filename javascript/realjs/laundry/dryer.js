const start = Date.now();
const seconds = () => ((Date.now() - start) / 1000).toFixed(1);

function debounce(callback, delay) {
    let timer;
    function debounced(...args) {
        clearTimeout(timer);
        timer = setTimeout(() => callback(...args), delay);
    }
    debounced.cancel = () => {
        clearTimeout(timer);
        timer = undefined;
    };
    return debounced;
}

function watchDryer(name) {
    let nagTimer;
    let nagCount = 0;
    let isClosed = false;

    const onSettle = debounce(() => {
        isClosed = true;
        console.log("Dryer door closed");

        nagTimer = setInterval(() => {
            nagCount++;
            console.log(`${name}, collect your laundry (nag ${nagCount})`);
        }, 1000);
    }, 500);

    function ping() {
        if (isClosed) return;
        onSettle();
    }

    function open() {
        onSettle.cancel();
        clearInterval(nagTimer);
        nagTimer = undefined;
        nagCount = 0;
        isClosed = false;
    }

    return { ping, open };
}

// Test 1: Standard run (should log at ~0.8s, 1.8s, 2.8s then exit)
const dryer = watchDryer("Wren");
for (const ms of [0, 100, 200, 300]) {
    setTimeout(dryer.ping, ms);
}
setTimeout(dryer.open, 3500);
