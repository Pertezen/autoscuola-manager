# 🚗 AutoScuola Manager

Gestionale completo per autoscuola — prenotazione guide, gestione clienti, istruttori, veicoli, esami e pagamenti.

![React](https://img.shields.io/badge/React-18-61dafb?logo=react)
![Tailwind](https://img.shields.io/badge/Tailwind-3.4-38bdf8?logo=tailwindcss)
![Vite](https://img.shields.io/badge/Vite-6-646cff?logo=vite)

## ✨ Funzionalità

- **Dashboard** — Riepilogo giornaliero, contatori rapidi, avvisi automatici
- **Prenotazione Rapida** — Flusso ottimizzato per prenotare una guida in pochi secondi al telefono
- **Calendario** — Vista settimanale/giornaliera con filtri per istruttore e veicolo
- **Gestione Clienti** — Anagrafica completa, documenti, storico guide, esami, pagamenti
- **Istruttori** — Veicoli abilitati, disponibilità oraria per giorno
- **Veicoli** — Stato, categorie patente associate
- **Esami** — Registrazione esiti, conteggio tentativi
- **Pagamenti** — Saldo residuo per cliente, incassi mensili
- **Report** — Grafici per guide, incassi, tasso superamento esami

### Vincoli di sicurezza
- ❌ Impedisce doppia prenotazione istruttore o veicolo nello stesso slot
- ❌ Blocca abbinamenti istruttore-veicolo non abilitati
- ❌ Verifica orari operativi configurabili

### Patenti gestite
AM · A1 · A2 · A · B · C · D · E + CQC merci/persone

## 🚀 Demo online

👉 **[Apri la demo](https://TUO-USERNAME.github.io/autoscuola-manager/)**

> Sostituisci `TUO-USERNAME` con il tuo username GitHub dopo il deploy.

## 📦 Installazione locale

```bash
# Clona il repository
git clone https://github.com/TUO-USERNAME/autoscuola-manager.git
cd autoscuola-manager

# Installa le dipendenze
npm install

# Avvia in modalità sviluppo
npm run dev
```

L'app sarà disponibile su `http://localhost:5173/autoscuola-manager/`

## 🌐 Deploy su GitHub Pages

Il deploy è **automatico**: ogni push sul branch `main` pubblica l'app tramite GitHub Actions.

### Prima configurazione:

1. **Crea un repository** su GitHub chiamato `autoscuola-manager`
2. **Pusha il codice:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/TUO-USERNAME/autoscuola-manager.git
   git push -u origin main
   ```
3. **Attiva GitHub Pages:**
   - Vai su **Settings → Pages**
   - Source: **GitHub Actions**
4. Attendi qualche minuto — il workflow si avvia automaticamente
5. Il link sarà: `https://TUO-USERNAME.github.io/autoscuola-manager/`

## 🛠 Stack tecnico

| Tecnologia | Ruolo |
|---|---|
| React 18 | UI framework |
| Tailwind CSS 3 | Stile utility-first |
| Vite 6 | Build tool |
| localStorage | Persistenza dati (browser) |
| GitHub Actions | CI/CD automatico |

## 📝 Note

- I dati sono salvati nel **localStorage del browser** del visitatore
- Al primo accesso vengono caricati **dati demo** realistici (10 clienti, 3 istruttori, 3 veicoli, 15 guide)
- Pulsante **"Reset Dati Demo"** disponibile nelle Impostazioni
- Interfaccia in **italiano**, predisposta per i18n (dizionario stringhe centralizzato)

## 📄 Licenza

MIT
