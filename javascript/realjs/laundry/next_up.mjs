let nextUp = "Kofi";

setTimeout(() => {
    console.log(`Arrow function: ${nextUp}, collect your laundry`);
}, 1000);

setTimeout(
    (name) => {
        console.log(`Extra argument: ${name}, collect your laundry`);
    },
    1000,
    nextUp,
);

nextUp = "Wren";
