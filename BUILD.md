# Hydra Mobile - Build APK

## Prerequisiti sul tuo PC
- Node.js 18+ (https://nodejs.org)
- Yarn (npm install -g yarn) o npm
- Java JDK 17 o 21 (https://adoptium.net)
- Android Studio con:
  - Android SDK 34 (compileSdk)
  - Build-tools 34.0.0
  - NDK 25.1.8937393
  - Emulatore o dispositivo Android fisico con debug USB attivo
- Variabili d'ambiente impostate:
  - `ANDROID_HOME` = percorso Android SDK
  - `JAVA_HOME` = percorso JDK
  - `%ANDROID_HOME%\platform-tools` e `%ANDROID_HOME%\tools` nel PATH

## 1. Installa dipendenze
```bash
cd "C:\Users\Windows 11\Downloads\hydra-main\hydra-main\hydra-mobile"
yarn install
# oppure
npm install
```

## 2. Configura variabili d'ambiente (opzionale)
Copia `.env.example` in `.env` e modifica gli URL se necessario:
```bash
copy .env.example .env
```

## 3. Genera il progetto nativo Android
```bash
npx expo prebuild --platform android --clean
```
Questo crea la cartella `android/` completa con Gradle, manifest, risorse.

## 4. Compila l'APK debug
```bash
cd android
.\gradlew.bat assembleDebug
```
L'APK sarà qui:
```
android\app\build\outputs\apk\debug\app-debug.apk
```

## 5. Installa su dispositivo/emulatore
```bash
adb install android\app\build\outputs\apk\debug\app-debug.apk
```

## 6. Build release (firmato)
```bash
cd android
.\gradlew.bat assembleRelease
```
Prima di firmare in release, configura `signingConfigs` in `android/app/build.gradle` con un keystore valido.

## Struttura del progetto
```
hydra-mobile/
├── app.json              # Config Expo
├── eas.json              # Config EAS Build (cloud)
├── package.json          # Dipendenze
├── babel.config.js
├── metro.config.js
├── tsconfig.json
├── index.js              # Entry point
├── .env.example
├── assets/               # Icone e splash SVG
├── src/
│   ├── app/              # Schermate Expo Router
│   │   ├── _layout.tsx
│   │   ├── login.tsx
│   │   ├── index.tsx         # Home
│   │   ├── library.tsx
│   │   ├── game/[id].tsx
│   │   ├── download.tsx
│   │   └── settings.tsx
│   ├── components/       # Componenti UI riutilizzabili
│   ├── hooks/            # Hook personalizzati
│   ├── native/           # Ponti verso Kotlin
│   ├── services/         # API client
│   ├── stores/           # Zustand state management
│   ├── types/            # TypeScript types
│   ├── utils/            # Utilità
│   └── constants/        # Costanti
└── android/              # Progetto nativo (generato da prebuild)
    ├── app/
    │   └── src/main/java/com/hydra/mobile/
    │       ├── WineRuntimeModule.kt    # Inizializzazione e lancio Wine
    │       ├── DownloadManagerModule.kt # Download torrent/HTTP
    │       ├── MainApplication.kt
    │       ├── MainActivity.kt
    │       └── ...pacchetti moduli
    └── build.gradle
```

## Note tecniche
- Il runtime Wine/Box64/DXVK viene scaricato all'avvio da `wineArchiveUrl` ed estratto in `filesDir/wine-runtime`.
- I token JWT sono salvati in `react-native-keychain` (Keystore Android).
- I download sono persistiti e ripresi al riavvio.
- Notifiche di completamento tramite `expo-notifications`.
- Aggiornamento libreria in background tramite `react-native-background-fetch`.
