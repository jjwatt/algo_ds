const start = Date.now();

setTimeout(() => {
    console.log("Dev starts sorting the lost socks");
    const socks = [];
    for (let i = 0; i < 1000000; i++) {
        socks.push(Math.random());
    }
    socks.sort((a, b) => a - b);
    console.log("Lost socks sorted");
}, 0);

setTimeout(() => {
    console.log("Kofi, collect your laundry");
    console.log(Date.now() - start);
}, 100);
