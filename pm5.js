let pm5Settings = { transport: 'Bluetooth' };
let pm5 = null;

function buildPm5() {
    if (pm5Settings.transport === 'Mock') {
        return new PM5Mock({
            loadSamples: () => csvSource.loadFromUrl('pm5-base/lib/mock-data/concept2-result-44214428.csv'),
            emulate: 'ble',
            loop: true,
        });
    }
    if (pm5Settings.transport === 'USB') return new PM5HID();
    return new PM5();
}

let messagePM5 = function(o) {
    // BLE/Mock carry currentPace; USB (PM5HID) has a single `pace` field
    // instead (no separate current/average).
    if (o.data.hasOwnProperty('currentPace')) {
        pace = o.data.currentPace;
    } else if (o.data.hasOwnProperty('pace')) {
        pace = o.data.pace;
    }
};

function disconnectPM5() {
    buttonState.name('Connect PM5');
    let b = { add: connectPM5 };
    buttonState.object = b;

    pm5.disconnect();
}

function connectPM5() {
    pm5 = buildPm5();
    pm5.addEventListener('connected', () => {
        buttonState.name('Disconnect PM5');
        buttonState.object = { add: disconnectPM5 };

        // Instance-first, falling back to the static list: PM5Mock only
        // knows its MESSAGE_EVENTS once connect() has loaded its data,
        // while PM5/PM5HID only ever have the static one.
        const events = pm5.MESSAGE_EVENTS ?? pm5.constructor.MESSAGE_EVENTS;
        for (const t of events) pm5.addEventListener(t, messagePM5);
    });
    pm5.addEventListener('disconnected', disconnectPM5);
    pm5.connect().catch(error => {
        console.log(error);
    });
}

function startGUI() {
    var gui = new dat.GUI({ width: 300 });
    let concept2Folder = gui.addFolder('Concept2');
    const transportOptions = [];
    if (navigator.bluetooth) transportOptions.push('Bluetooth');
    if (navigator.hid) transportOptions.push('USB');
    transportOptions.push('Mock');
    if (!transportOptions.includes(pm5Settings.transport)) pm5Settings.transport = transportOptions[0];
    concept2Folder.add(pm5Settings, 'transport', transportOptions);
    let connectPM5Button = { add: connectPM5 };
    buttonState = concept2Folder.add(connectPM5Button, 'add').name('Connect PM5');
    concept2Folder.open();
}

startGUI();
