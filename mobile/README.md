# FilmyAI Mobile

Expo Router Android client for the existing FilmyAI Express API and MongoDB-backed reports.

## Run locally

1. The supplied `.env` uses the existing deployed backend, so no local backend is needed.
   To use a local server instead, copy `.env.example` values and set `EXPO_PUBLIC_API_URL`:
   - Android emulator: `http://10.0.2.2:3000`
   - Physical Android device: `http://<your-computer-LAN-IP>:3000`
2. From this directory run `npm install`.
3. Run `npm run android` here. Start `../Backend` only when you want to use a local API.

The client uses the existing API only: `/api/All_movies`, `/api/movie/:id`,
`/api/film/:id/status`, `/api/film/:id/report`, `/api/movie/:id/stream`, and
`/api/film/uploadFilm`. It does not connect to MongoDB directly.

## Installable Android APK

The signed development release is provided as `apk.apk` in this folder. Transfer
it to an Android phone, allow installs from the app you use to open the file,
then tap it to install FilmyAI. It is configured to use the verified deployed
FilmyAI backend, so no local backend process is required on the phone.
