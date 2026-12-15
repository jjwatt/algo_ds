const start = Date.now();
const seconds = () => ((Date.now() - start) / 1000).toFixed(1);

function report() {
    console.log(`${seconds()}s Dryer door closed`);
}

function debounce(callback, delay) {
    let timer;
    return () => {
        clearTimeout(timer);
        timer = setTimeout(callback, delay);
    };
}

const onPing = debounce(report, 500);

for (const ms of [0, 100, 200, 300]) {
    setTimeout(onPing, ms);
}
