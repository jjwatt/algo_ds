function watchSensor(sensorId) {
    let offlineTimer;
    let alertInterval;
    let isStopped = false;

    function heartbeat() {
        if (isStopped) return;
        console.log(`[${sensorId}] Heartbeat OK`);

        clearTimeout(offlineTimer);
        clearInterval(alertInterval);
        alertInterval = undefined;
        offlineTimer = setTimeout(() => {
            console.log(`[${sensorId}] ALERT: Sensor offline!`);
            alertInterval = setInterval(() => {
                console.log(`[${sensorId}] ALERT: Still offline!`);
            }, 2000);
        }, 2000);
    }

    function stop() {
        isStopped = true;
        clearTimeout(offlineTimer);
        clearInterval(alertInterval);
        offlineTimer = undefined;
        alertInterval = undefined;
        console.log(`[${sensorId}] Monitoring stopped`);
    }

    return { heartbeat, stop };
}

// Scenario: Sensor connects, drops out for 3s then reconnects then shuts down
const sensor = watchSensor("greenhouse-1");
setTimeout(sensor.heartbeat, 0);
setTimeout(sensor.heartbeat, 3000);
setTimeout(sensor.stop, 5000);
