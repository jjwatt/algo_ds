const start = Date.now();
const seconds = () => ((Date.now() - start) / 1000).toFixed(1);

const nag = setInterval(() => {
    console.log(`${seconds()}s Dev, your laundry is done!`);
}, 1000);

setTimeout(() => {
    clearInterval(nag);
    console.log(`${seconds()}s Dev collected the laundry`);
}, 3500);
