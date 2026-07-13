let pm5Settings = { transport: 'Bluetooth' };
let pm5 = null;

function buildPm5() {
    return pm5Settings.transport === 'Mock'
        ? new PM5Mock({
            loadSamples: () => csvSource.loadFromUrl('pm5-base/lib/mock-data/concept2-result-44214428.csv'),
            emulate: 'ble',
            loop: true,
        })
        : new PM5();
}

let messagePM5 = function(o) {
    if (o.data.hasOwnProperty('currentPace')) {
        pace = o.data.currentPace;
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
    pm5.addEventListener('multiplexed-information', messagePM5);
    pm5.addEventListener('disconnected', disconnectPM5);
    pm5.connect()
        .then(() => {
            buttonState.name('Disconnect PM5');
            buttonState.object = { add: disconnectPM5 };
        })
        .catch(error => {
            console.log(error);
        });
}

function startGUI() {
    var gui = new dat.GUI({ width: 300 });
    let concept2Folder = gui.addFolder('Concept2');
    concept2Folder.add(pm5Settings, 'transport', ['Bluetooth', 'Mock']);
    let connectPM5Button = { add: connectPM5 };
    buttonState = concept2Folder.add(connectPM5Button, 'add').name('Connect PM5');
    concept2Folder.open();
}

startGUI();
