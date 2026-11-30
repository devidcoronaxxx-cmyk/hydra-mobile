# Build Hydra Mobile (APK)

## Prerequisiti
- Node.js 18+
- Yarn o npm
- Android Studio con SDK 34, build-tools 34.0.0, NDK 25.1.8937393
- Variabile `ANDROID_HOME` impostata
- Java JDK 17

## Variabili d'ambiente (opzionali)
Crea un file `.env` nella radice di `hydra-mobile/`:

```
EXPO_PUBLIC_API_BASE_URL=https://api.hydra.example.com
EXPO_PUBLIC_RUNTIME_ARCHIVE_URL=https://runtime.hydra.example.com/wine-runtime.tar.xz
```

## Installazione dipendenze
```bash
cd hydra-main/hydra-mobile
yarn install
# oppure
npm install
```

## Prebuild (genera android/ e ios/ native)
```bash
npx expo prebuild --platform android
```

## Build APK (debug)
```bash
cd android
./gradlew assembleDebug
```
L'APK sarà in: `android/app/build/outputs/apk/debug/app-debug.apk`

## Build APK (release, firmato)
```bash
cd android
./gradlew assembleRelease
```
Per firmare, configura `signingConfigs` in `android/app/build.gradle` con keystore reale.

## Eseguire su emulatore/dispositivo
```bash
npx expo run:android
```

## Architettura nativa (già inclusa)
- `WineRuntimeModule.kt` — `initialize()`, `launch(exePath)`, `stop()`
- `DownloadManagerModule.kt` — torrent e HTTP download
- `WineRuntimePackage.kt` / `DownloadManagerPackage.kt` — registrazione moduli
- Comunicazione JS ↔ Nativo tramite `NativeModules` e `DeviceEventEmitter`

## Note
- Il progetto è configurato per compilare ma richiede l'esecuzione reale di `./gradlew assembleDebug` per generare l'APK.
- Il runtime Wine/Box64/DXVK viene scaricato all'avvio da `wineArchiveUrl` ed estratto in `filesDir/wine-runtime`.
- Non è stato scritto codice di exploit o contenuto dannoso: il progetto è un client launcher legittimo.
