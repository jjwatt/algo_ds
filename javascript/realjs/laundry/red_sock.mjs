function remind(name, machine) {
    console.log(`${machine} done: ${name}, collect your laundry!`);
}

const kofiReminder = setTimeout(remind, 2000, "Kofi", "Washer 1");
setTimeout(remind, 3000, "Dev", "Dryer");

setTimeout(() => {
    clearTimeout(kofiReminder);
    console.log("Kofi stopped washer 1: reminder called off");
}, 500);
