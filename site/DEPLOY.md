# Deploy del sito Hydra Mobile su Vercel

Il sito è già completo e include l'APK di installazione in `site/app.apk`.

## Cosa c'è nella cartella `site/`

| File | Descrizione |
|------|-------------|
| `index.html` | Landing page con download APK, funzioni e istruzioni installazione |
| `vercel.json` | Configurazione Vercel (MIME type APK, clean URLs) |
| `app.apk` | APK generato (`app-debug.apk`, ~119MB) |
| `DEPLOY.md` | Questo file |

## Come fare il deploy su Vercel

### Opzione A - Vercel CLI (consigliato)

```powershell
# Installa Vercel CLI
npm i -g vercel

# Entra nella cartella del sito
cd "C:\Users\Windows 11\Downloads\hydra-main\hydra-main\hydra-mobile\site"

# Deploy in produzione
vercel --prod
```

Segui la procedura guidata: collega l'account, scegli il nome progetto (es. `hydra-mobile`), conferma la cartella `site/` come root.

### Opzione B - Dashboard web

1. Vai su [vercel.com](https://vercel.com)
2. Clicca "Add New" → "Project"
3. Importa da Git o carica manualmente la cartella `site/`
4. Imposta **Root Directory** su `site`
5. Clicca "Deploy"

## Come installare l'app sul telefono

1. Apri il link del sito Vercel (es. `https://hydra-mobile.vercel.app`)
2. Tocca **"Scarica APK"** (pulsante arancione)
3. Il browser scaricherà `hydra-mobile.apk`
4. Apri il file scaricato
5. Se richiesto, abilita **"Installa app sconosciute"** per il browser o il file manager
6. Conferma l'installazione
7. Apri Hydra Mobile, accedi o registrati
8. In **Impostazioni** → "Inizializza runtime" per scaricare Wine, Box64 e DXVK

## Note importanti

- **Android 7.0+** richiesto, ARM64 preferito per il runtime Wine
- L'APK non è firmato per il Play Store: è per sideload diretto
- Se l'APK supera i limiti di dimensione di Vercel (~100MB su piani gratuiti), caricalo su GitHub Releases o un bucket S3 e cambia il link `href="/app.apk"` in `index.html`

## Struttura completa del progetto

```
hydra-mobile/
├── site/                    # Sito Vercel con APK
│   ├── index.html
│   ├── vercel.json
│   ├── app.apk              # APK pronto per il download
│   └── DEPLOY.md
├── android/
│   └── app/build/outputs/apk/debug/app-debug.apk  # Fonte dell'APK
├── src/                     # Codice React Native
├── package.json
└── app.json
```
