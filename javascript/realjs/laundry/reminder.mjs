function remind(name, machine) {
    console.log(`${machine} done: ${name}, collect your laundry!`);
}

setTimeout(remind, 2000, "Kofi", "Washer 1");
setTimeout(remind, 3000, "Dev", "Dryer");
console.log("Two reminders scheduled.");
