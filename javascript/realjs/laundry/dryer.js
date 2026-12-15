const start = Date.now();
const seconds = () => ((Date.now() - start) / 1000).toFixed(1);

function watchDryer(name) {
    let debounceTimer;
    let nagTimer;
    let nagCount = 0;
    let isClosed = false;

    function ping() {
        // Ignore stray pings once door has already settled.
        if (isClosed) return;

        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            isClosed = true;
            console.log("Dryer door closed");

            nagTimer = setInterval(() => {
                nagCount++;
                console.log(`${name}, collect your laundry (nag ${nagCount})`);
            }, 1000);
        }, 500);
    }

    function open() {
        clearTimeout(debounceTimer);
        clearInterval(nagTimer);
        debounceTimer = undefined;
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
