# ParkPin — Zero-Tap Parking Finder

Zero-tap parking finder for iPhone & Android — auto-detect parking via Bluetooth disconnect/drive-stop, BLE tag beep, manual floor/row backup.

> The real problem isn't finding the car. It's that we forget to take a photo or memorise the row number in the first place.

ParkPin flips parking apps from manual to **zero-tap**: your phone notices you parked and saves the spot automatically. Manual photo/row entry is only a basement backup, not the main flow.

## How it works

### 1. Auto-detect parking (primary)
- **Car Bluetooth / CarPlay disconnect** = parked → auto-save GPS, time and place. No tap, no photo.
- **Drive-stop detection**: GPS speed drops to zero and stays stopped → auto-save with a short cancel countdown (so traffic lights don't create pins).
- Duplicate triggers within 10 minutes are merged into one pin.

### 2. Bluetooth tag in the car (basement-proof)
- Keep a small BLE tag on the dashboard. While driving, the phone is connected to it.
- **Parking:** you walk away, signal weakens/disconnects → app saves last GPS + mall entry point.
- **Finding:** walk and watch signal strength (hotter/colder), then tap **Beep** — the tag rings even where GPS fails in a basement.
- Limits: ~30–50 m range, walls reduce it, tag battery ~6–12 months.

### 3. Manual backup
- Floor / row / slot, photo of the pillar, landmark note, parking-fee timer and head-back reminder.
- Share a pin as text with family.

## iPhone vs Android

| Capability | Android | iPhone |
|---|---|---|
| Background Bluetooth disconnect detection | Yes, native app | Limited; use Shortcuts automation |
| BLE tag beep / hotter-colder | Yes | Yes, native app (no Web Bluetooth in Safari) |
| Zero-tap auto-save, app closed | Yes | Via Shortcuts + Apple Maps parked location |
| Home-screen widget | Yes | Yes |

Android is easier for true background zero-tap. iPhone works via a one-time Shortcuts automation today, native app next.

## Prototype in this repo

`index.html` + `styles.css` + `app.js` — a self-contained web prototype:

- Manual pin (floor/row/slot/note) saved to `localStorage`
- Auto-detect demo: simulated drive-stop and Bluetooth-disconnect triggers that auto-save a pin with GPS (Geolocation API) and source label
- Find view: distance/bearing to pin, beep & flash (Web Audio + vibration), hotter/colder simulation
- History with one-tap re-park

Web limits, honestly: no web page runs app-closed, and Safari has no Web Bluetooth. The prototype demos the logic; true zero-tap needs the native app.

## Architecture (planned)

```
Phone (React Native / Flutter, Android-first)
 ├─ Parking detector: car BT disconnect, drive-stop (GPS speed), activity recognition
 ├─ BLE tag service: scan RSSI, connect, ring
 ├─ Pin store: local DB, dedupe window, history
 └─ Find UI: map, compass arrow, hotter/colder, beep
```

## Roadmap

- [x] v1 manual pin prototype
- [x] v2 zero-tap logic demo (auto-detect + tag simulation, iPhone/Android setup guides)
- [ ] Native Android app: background BT disconnect + BLE tag ring
- [ ] Native iOS app: Shortcuts integration, then CoreBluetooth
- [ ] BLE tag hardware selection / firmware
- [ ] Mall indoor positioning (QR/NFC on pillars)

## Licence

MIT — see `LICENSE`.
