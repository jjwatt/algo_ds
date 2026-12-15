const start = Date.now();
const seconds = () => ((Date.now() - start) / 1000).toFixed(1);

const checkMachines = () => {
    const end = Date.now() + 600;
    while (Date.now() < end) {}
};

const remind = () => {
    console.log(`${seconds()}s nag starts`);
    checkMachines();
    console.log(`${seconds()}s nag ends`);
    nag = setTimeout(remind, 1000);
};

let nag = setTimeout(remind, 1000);

setTimeout(() => clearTimeout(nag), 4500);
