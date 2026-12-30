# VISTRA Health Kiosk

A gesture-controlled kiosk that measures height, weight, hand temperature, heart rate and blood oxygen, then
hands the results to the VISTRA app through a QR code.

## Run it

```
npm install
npm --prefix server install
npm run setup:gestures   # once, saves the gesture model so the kiosk works offline
npm run server           # sensor bridge, talks to the Arduino (settings in server/.env)
npm run dev              # kiosk interface
```

`npm test` checks the advice rules, the QR payload and the gesture logic.

## Gestures

The same everywhere: hand left or right moves, thumbs up chooses, point up continues, thumbs down goes back.
A victory sign repeats the voice and a closed fist switches sound on or off.

Screens declare their gestures with `useGestureActions()`. The dock at the bottom shows exactly those actions.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/lib/vitals.js` | Limits, advice, BMI and the QR payload |
| `src/lib/sensors.js` | Sensor names and guide wording |
| `src/components/SensorDemo.jsx` | The animation for each guide step |
| `src/services/sensorService.js` | Readings and error messages |
| `src/gestures/` | Camera, gesture detection and the dock |
| `server/index.js` | Bridge between the Arduino and the kiosk |

## Adding the weight sensor

The kiosk already sends `WEIGHT` followed by a newline. Reply with one JSON object per line:

```
{"type":"weight","status":"waiting_for_person"}
{"type":"weight","status":"measuring"}
{"type":"weight","status":"success","weight_kg":58.4}
```

The first reply must arrive within 6 seconds. Until the firmware answers, the kiosk shows weight as not
available and leaves it out of the results. It never fills in a value.
