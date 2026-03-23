import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";

// ─── i18n ───────────────────────────────────────────────────────────────────────
const IT = {
  app: { title: "AutoScuola Manager", subtitle: "Gestionale Autoscuola" },
  nav: {
    dashboard: "Dashboard", clients: "Clienti", calendar: "Calendario",
    instructors: "Istruttori", vehicles: "Veicoli", exams: "Esami",
    payments: "Pagamenti", reports: "Report", settings: "Impostazioni",
  },
  common: {
    save: "Salva", cancel: "Annulla", delete: "Elimina", edit: "Modifica",
    add: "Aggiungi", search: "Cerca...", confirm: "Conferma", close: "Chiudi",
    back: "Indietro", name: "Nome", surname: "Cognome", phone: "Telefono",
    email: "Email", notes: "Note", status: "Stato", date: "Data",
    time: "Ora", actions: "Azioni", loading: "Caricamento...", yes: "Sì", no: "No",
    total: "Totale", month: "Mese", week: "Settimana", day: "Giorno", today: "Oggi",
    noData: "Nessun dato disponibile", filter: "Filtra",
  },
  client: {
    title: "Gestione Clienti", newClient: "Nuovo Cliente", birthDate: "Data di nascita",
    fiscalCode: "Codice Fiscale", address: "Indirizzo", serviceType: "Tipo Servizio",
    licenseCategory: "Categoria Patente", practiceStatus: "Stato Pratica",
    documents: "Documenti", driveHistory: "Storico Guide", exams: "Esami",
    payments: "Pagamenti", freeNotes: "Note libere",
    statuses: { active: "In corso", suspended: "Sospesa", completed: "Completata", cancelled: "Annullata" },
    serviceTypes: { newLicense: "Conseguimento", renewal: "Rinnovo", pointsRecovery: "Recupero Punti", cqc: "CQC" },
    docStatuses: { delivered: "Consegnato", missing: "Mancante", expired: "Scaduto" },
  },
  booking: {
    title: "Prenotazione Guide", newBooking: "Nuova Prenotazione",
    quickBook: "Prenotazione Rapida", selectClient: "Seleziona Cliente",
    selectDate: "Seleziona Data", selectTime: "Seleziona Ora",
    selectInstructor: "Seleziona Istruttore", selectVehicle: "Seleziona Veicolo",
    noAvailable: "Nessun disponibile", conflict: "Conflitto di prenotazione",
    booked: "Prenotazione confermata", moved: "Prenotazione spostata",
    cancelled: "Prenotazione cancellata",
  },
  instructor: {
    title: "Gestione Istruttori", newInstructor: "Nuovo Istruttore",
    enabledVehicles: "Veicoli Abilitati", availability: "Disponibilità",
    weeklyDrives: "Guide della settimana",
  },
  vehicle: {
    title: "Gestione Veicoli", newVehicle: "Nuovo Veicolo",
    plate: "Targa", type: "Tipo", brand: "Marca", model: "Modello",
    types: { car: "Auto", motorcycle: "Moto", truck: "Camion", trailer: "Furgone + Rimorchio" },
    statuses: { active: "Attivo", maintenance: "In manutenzione", outOfService: "Fuori servizio" },
    licenseCategories: "Categorie Patente associate",
  },
  exam: {
    title: "Gestione Esami", newExam: "Nuovo Esame", theory: "Teoria", practical: "Pratica",
    passed: "Superato", failed: "Bocciato", pending: "Da sostenere", attempt: "Tentativo",
    assignCandidates: "Assegna candidati",
  },
  payment: {
    title: "Pagamenti", newPayment: "Nuovo Pagamento", amount: "Importo",
    packageAmount: "Importo Pacchetto", paid: "Versato", balance: "Saldo Residuo",
    method: "Metodo", methods: { cash: "Contanti", transfer: "Bonifico", pos: "POS", other: "Altro" },
    pendingPayments: "Pagamenti in sospeso", monthlyIncome: "Incassi del mese",
  },
  report: {
    title: "Report e Statistiche", drivesPerPeriod: "Guide per periodo",
    drivesPerInstructor: "Guide per istruttore", incomePerPeriod: "Incassi per periodo",
    examPassRate: "Tasso superamento esami", activeVsCompleted: "Clienti attivi vs completati",
  },
  dashboard: {
    todayDrives: "Guide di Oggi", upcomingDrives: "Prossime Guide",
    alerts: "Avvisi", activeClients: "Clienti Attivi", weekDrives: "Guide Settimana",
    monthIncome: "Incassi Mese", pendingPayments: "Pagamenti Sospesi",
    noDrivesToday: "Nessuna guida programmata per oggi",
    noUpcoming: "Nessuna guida nelle prossime 48h",
    noAlerts: "Nessun avviso",
  },
  settings: {
    title: "Impostazioni", operatingHours: "Orari Operativi",
    resetDemo: "Reset Dati Demo", resetConfirm: "Sei sicuro? Tutti i dati verranno cancellati e sostituiti con i dati demo.",
    slotDuration: "Durata slot: 30 minuti",
  },
};
const t = IT;

// ─── Utils ──────────────────────────────────────────────────────────────────────
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const fmt = (d) => {
  if (!d) return "";
  const dt = new Date(d);
  return dt.toLocaleDateString("it-IT", { day: "2-digit", month: "2-digit", year: "numeric" });
};
const fmtTime = (h, m) => `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
const money = (v) => `€ ${(v || 0).toFixed(2)}`;
const isSameDay = (a, b) => {
  const da = new Date(a), db = new Date(b);
  return da.getFullYear() === db.getFullYear() && da.getMonth() === db.getMonth() && da.getDate() === db.getDate();
};
const startOfWeek = (d) => {
  const dt = new Date(d);
  const day = dt.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  dt.setDate(dt.getDate() + diff);
  dt.setHours(0, 0, 0, 0);
  return dt;
};
const addDays = (d, n) => { const r = new Date(d); r.setDate(r.getDate() + n); return r; };
const dayNames = ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato", "Domenica"];
const dayKeys = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const LICENSE_CATS = ["AM", "A1", "A2", "A", "B", "C", "D", "E"];
const VEHICLE_LICENSE_MAP = { car: ["B"], motorcycle: ["AM", "A1", "A2", "A"], truck: ["C", "E"], trailer: ["D", "E"] };
const SERVICE_TYPES = ["newLicense", "renewal", "pointsRecovery", "cqc"];
const DOC_TYPES = ["Certificato Medico", "Fototessera", "Carta d'Identità", "Codice Fiscale", "Permesso Soggiorno"];
const PAYMENT_METHODS = ["cash", "transfer", "pos", "other"];

// ─── Demo Data ──────────────────────────────────────────────────────────────────
const generateDemoData = () => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekStart = startOfWeek(today);

  const vehicles = [
    { id: "v1", plate: "FG 123 AB", type: "car", brand: "Fiat", model: "Punto", status: "active", licenseCategories: ["B"] },
    { id: "v2", plate: "FG 456 CD", type: "motorcycle", brand: "Honda", model: "CB500F", status: "active", licenseCategories: ["AM", "A1", "A2", "A"] },
    { id: "v3", plate: "FG 789 EF", type: "truck", brand: "Iveco", model: "Eurocargo", status: "active", licenseCategories: ["C", "E"] },
  ];

  const instructors = [
    { id: "i1", name: "Marco", surname: "Rossi", phone: "333-1111111", email: "marco.rossi@autoscuola.it", enabledVehicles: ["v1", "v2"], availability: { mon: { from: "08:00", to: "18:00" }, tue: { from: "08:00", to: "18:00" }, wed: { from: "08:00", to: "18:00" }, thu: { from: "08:00", to: "18:00" }, fri: { from: "08:00", to: "18:00" }, sat: { from: "08:00", to: "13:00" }, sun: null } },
    { id: "i2", name: "Luca", surname: "Bianchi", phone: "333-2222222", email: "luca.bianchi@autoscuola.it", enabledVehicles: ["v1", "v3"], availability: { mon: { from: "08:00", to: "18:00" }, tue: { from: "08:00", to: "18:00" }, wed: { from: "08:00", to: "18:00" }, thu: { from: "08:00", to: "18:00" }, fri: { from: "08:00", to: "18:00" }, sat: { from: "08:00", to: "13:00" }, sun: null } },
    { id: "i3", name: "Giuseppe", surname: "Verdi", phone: "333-3333333", email: "giuseppe.verdi@autoscuola.it", enabledVehicles: ["v1", "v2", "v3"], availability: { mon: { from: "09:00", to: "17:00" }, tue: { from: "09:00", to: "17:00" }, wed: { from: "09:00", to: "17:00" }, thu: { from: "09:00", to: "17:00" }, fri: { from: "09:00", to: "17:00" }, sat: null, sun: null } },
  ];

  const clients = [
    { id: "c1", name: "Sofia", surname: "Esposito", birthDate: "1999-05-12", fiscalCode: "SPSFSO99E52A662X", phone: "340-1111111", email: "sofia.esposito@email.it", address: "Via Roma 10, Bari", serviceType: "newLicense", licenseCategory: "B", practiceStatus: "active", documents: [{ type: "Certificato Medico", status: "delivered", expiryDate: "2026-05-12" }, { type: "Fototessera", status: "delivered", expiryDate: null }, { type: "Carta d'Identità", status: "delivered", expiryDate: "2029-01-15" }], packageAmount: 800, notes: "Studentessa universitaria, preferisce guide pomeridiane" },
    { id: "c2", name: "Alessandro", surname: "Romano", birthDate: "2001-09-23", fiscalCode: "RMNLSN01P23A662Y", phone: "340-2222222", email: "alessandro.romano@email.it", address: "Via Sparano 45, Bari", serviceType: "newLicense", licenseCategory: "A2", practiceStatus: "active", documents: [{ type: "Certificato Medico", status: "delivered", expiryDate: "2026-09-23" }, { type: "Fototessera", status: "delivered", expiryDate: null }, { type: "Carta d'Identità", status: "delivered", expiryDate: "2028-03-10" }], packageAmount: 600, notes: "" },
    { id: "c3", name: "Giulia", surname: "Colombo", birthDate: "1995-02-14", fiscalCode: "CLMGLI95B54A662Z", phone: "340-3333333", email: "giulia.colombo@email.it", address: "Corso Cavour 22, Bari", serviceType: "newLicense", licenseCategory: "B", practiceStatus: "active", documents: [{ type: "Certificato Medico", status: "delivered", expiryDate: "2026-02-14" }, { type: "Fototessera", status: "missing", expiryDate: null }, { type: "Carta d'Identità", status: "delivered", expiryDate: "2027-08-20" }], packageAmount: 800, notes: "Ha già esperienza di guida, ripasso veloce" },
    { id: "c4", name: "Marco", surname: "Ferrari", birthDate: "1988-11-07", fiscalCode: "FRRMRC88S07A662W", phone: "340-4444444", email: "marco.ferrari@email.it", address: "Via Melo 8, Bari", serviceType: "newLicense", licenseCategory: "C", practiceStatus: "active", documents: [{ type: "Certificato Medico", status: "delivered", expiryDate: "2026-11-07" }, { type: "Fototessera", status: "delivered", expiryDate: null }, { type: "Carta d'Identità", status: "delivered", expiryDate: "2030-06-01" }], packageAmount: 1500, notes: "Patente C per lavoro, urgente" },
    { id: "c5", name: "Francesca", surname: "Moretti", birthDate: "2000-07-30", fiscalCode: "MRTFNC00L70A662V", phone: "340-5555555", email: "francesca.moretti@email.it", address: "Via Amendola 100, Bari", serviceType: "newLicense", licenseCategory: "B", practiceStatus: "active", documents: [{ type: "Certificato Medico", status: "delivered", expiryDate: "2026-07-30" }, { type: "Fototessera", status: "delivered", expiryDate: null }, { type: "Carta d'Identità", status: "expired", expiryDate: "2025-12-01" }], packageAmount: 800, notes: "" },
    { id: "c6", name: "Antonio", surname: "Russo", birthDate: "1975-03-18", fiscalCode: "RSSNTN75C18A662U", phone: "340-6666666", email: "antonio.russo@email.it", address: "Via Capruzzi 30, Bari", serviceType: "renewal", licenseCategory: "B", practiceStatus: "active", documents: [{ type: "Certificato Medico", status: "delivered", expiryDate: "2026-03-18" }, { type: "Fototessera", status: "delivered", expiryDate: null }], packageAmount: 120, notes: "Rinnovo semplice" },
    { id: "c7", name: "Laura", surname: "Gallo", birthDate: "1992-12-05", fiscalCode: "GLLLRA92T45A662T", phone: "340-7777777", email: "laura.gallo@email.it", address: "Via Piccinni 15, Bari", serviceType: "pointsRecovery", licenseCategory: "B", practiceStatus: "completed", documents: [{ type: "Certificato Medico", status: "delivered", expiryDate: "2026-12-05" }], packageAmount: 250, notes: "Corso completato" },
    { id: "c8", name: "Roberto", surname: "Conti", birthDate: "1985-08-22", fiscalCode: "CNTRRT85M22A662S", phone: "340-8888888", email: "roberto.conti@email.it", address: "Via Abrescia 5, Bari", serviceType: "cqc", licenseCategory: "C", practiceStatus: "active", documents: [{ type: "Certificato Medico", status: "delivered", expiryDate: "2026-08-22" }, { type: "Fototessera", status: "delivered", expiryDate: null }, { type: "Carta d'Identità", status: "delivered", expiryDate: "2029-04-10" }], packageAmount: 2000, notes: "CQC merci" },
    { id: "c9", name: "Elena", surname: "Marino", birthDate: "2003-01-19", fiscalCode: "MRNLNE03A59A662R", phone: "340-9999999", email: "elena.marino@email.it", address: "Via Fanelli 72, Bari", serviceType: "newLicense", licenseCategory: "AM", practiceStatus: "active", documents: [{ type: "Certificato Medico", status: "missing", expiryDate: null }, { type: "Fototessera", status: "missing", expiryDate: null }], packageAmount: 350, notes: "Minorenne, consenso genitori acquisito" },
    { id: "c10", name: "Davide", surname: "Ricci", birthDate: "1998-06-11", fiscalCode: "RCCDVD98H11A662Q", phone: "340-0000000", email: "davide.ricci@email.it", address: "Via De Rossi 50, Bari", serviceType: "newLicense", licenseCategory: "B", practiceStatus: "suspended", documents: [{ type: "Certificato Medico", status: "expired", expiryDate: "2025-06-11" }, { type: "Fototessera", status: "delivered", expiryDate: null }, { type: "Carta d'Identità", status: "delivered", expiryDate: "2028-11-30" }], packageAmount: 800, notes: "Pratica sospesa - certificato medico scaduto" },
  ];

  // Generate bookings across the week
  const bookings = [];
  const bookingSlots = [
    { day: 0, hour: 9, min: 0, clientId: "c1", instructorId: "i1", vehicleId: "v1" },
    { day: 0, hour: 10, min: 0, clientId: "c2", instructorId: "i1", vehicleId: "v2" },
    { day: 0, hour: 11, min: 0, clientId: "c4", instructorId: "i2", vehicleId: "v3" },
    { day: 0, hour: 14, min: 0, clientId: "c3", instructorId: "i3", vehicleId: "v1" },
    { day: 1, hour: 9, min: 30, clientId: "c5", instructorId: "i1", vehicleId: "v1" },
    { day: 1, hour: 10, min: 0, clientId: "c8", instructorId: "i2", vehicleId: "v3" },
    { day: 1, hour: 15, min: 0, clientId: "c1", instructorId: "i3", vehicleId: "v1" },
    { day: 2, hour: 9, min: 0, clientId: "c2", instructorId: "i1", vehicleId: "v2" },
    { day: 2, hour: 11, min: 30, clientId: "c3", instructorId: "i1", vehicleId: "v1" },
    { day: 2, hour: 14, min: 0, clientId: "c4", instructorId: "i2", vehicleId: "v3" },
    { day: 3, hour: 10, min: 0, clientId: "c9", instructorId: "i3", vehicleId: "v2" },
    { day: 3, hour: 16, min: 0, clientId: "c5", instructorId: "i1", vehicleId: "v1" },
    { day: 4, hour: 9, min: 0, clientId: "c1", instructorId: "i2", vehicleId: "v1" },
    { day: 4, hour: 10, min: 30, clientId: "c8", instructorId: "i2", vehicleId: "v3" },
    { day: 5, hour: 9, min: 0, clientId: "c3", instructorId: "i1", vehicleId: "v1" },
  ];
  bookingSlots.forEach((s, idx) => {
    const d = addDays(weekStart, s.day);
    d.setHours(s.hour, s.min, 0, 0);
    bookings.push({
      id: `b${idx + 1}`, clientId: s.clientId, instructorId: s.instructorId,
      vehicleId: s.vehicleId, dateTime: d.toISOString(), duration: 30, notes: "",
    });
  });

  const payments = [
    { id: "p1", clientId: "c1", date: "2025-12-15", amount: 400, method: "pos" },
    { id: "p2", clientId: "c1", date: "2026-01-20", amount: 200, method: "cash" },
    { id: "p3", clientId: "c2", date: "2026-01-10", amount: 300, method: "transfer" },
    { id: "p4", clientId: "c3", date: "2026-02-01", amount: 800, method: "pos" },
    { id: "p5", clientId: "c4", date: "2026-01-05", amount: 500, method: "transfer" },
    { id: "p6", clientId: "c5", date: "2026-02-10", amount: 400, method: "cash" },
    { id: "p7", clientId: "c6", date: "2026-03-01", amount: 120, method: "pos" },
    { id: "p8", clientId: "c7", date: "2025-11-20", amount: 250, method: "cash" },
    { id: "p9", clientId: "c8", date: "2026-01-15", amount: 1000, method: "transfer" },
    { id: "p10", clientId: "c9", date: "2026-03-10", amount: 100, method: "cash" },
  ];

  const exams = [
    { id: "e1", clientId: "c1", type: "theory", date: "2026-02-20", result: "passed", attempt: 1 },
    { id: "e2", clientId: "c1", type: "practical", date: "2026-04-15", result: "pending", attempt: 1 },
    { id: "e3", clientId: "c2", type: "theory", date: "2026-01-25", result: "passed", attempt: 1 },
    { id: "e4", clientId: "c3", type: "theory", date: "2026-01-10", result: "passed", attempt: 1 },
    { id: "e5", clientId: "c3", type: "practical", date: "2026-03-28", result: "pending", attempt: 1 },
    { id: "e6", clientId: "c4", type: "theory", date: "2026-02-05", result: "failed", attempt: 1 },
    { id: "e7", clientId: "c4", type: "theory", date: "2026-03-10", result: "passed", attempt: 2 },
    { id: "e8", clientId: "c5", type: "theory", date: "2026-03-15", result: "pending", attempt: 1 },
    { id: "e9", clientId: "c7", type: "theory", date: "2025-10-15", result: "passed", attempt: 1 },
    { id: "e10", clientId: "c9", type: "theory", date: "2026-04-01", result: "pending", attempt: 1 },
  ];

  const operatingHours = {
    mon: { from: "08:00", to: "18:00" }, tue: { from: "08:00", to: "18:00" },
    wed: { from: "08:00", to: "18:00" }, thu: { from: "08:00", to: "18:00" },
    fri: { from: "08:00", to: "18:00" }, sat: { from: "08:00", to: "13:00" },
    sun: null,
  };

  return { vehicles, instructors, clients, bookings, payments, exams, operatingHours };
};

// ─── Storage helpers ────────────────────────────────────────────────────────────
const STORE_KEY = "autoscuola-data";
const saveAll = async (data) => {
  try { await window.storage.set(STORE_KEY, JSON.stringify(data)); } catch (e) { console.error("Save error:", e); }
};
const loadAll = async () => {
  try {
    const r = await window.storage.get(STORE_KEY);
    return r ? JSON.parse(r.value) : null;
  } catch { return null; }
};

// ─── Icons (inline SVG) ─────────────────────────────────────────────────────────
const Icon = ({ name, size = 20, className = "" }) => {
  const s = { width: size, height: size };
  const icons = {
    dashboard: <svg style={s} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>,
    clients: <svg style={s} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>,
    calendar: <svg style={s} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
    instructors: <svg style={s} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    vehicles: <svg style={s} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 17h14M5 17a2 2 0 01-2-2V9a2 2 0 012-2h1l2-3h8l2 3h1a2 2 0 012 2v6a2 2 0 01-2 2M5 17a2 2 0 100 4 2 2 0 000-4zm14 0a2 2 0 100 4 2 2 0 000-4z"/></svg>,
    exams: <svg style={s} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>,
    payments: <svg style={s} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>,
    reports: <svg style={s} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
    settings: <svg style={s} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>,
    plus: <svg style={s} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    x: <svg style={s} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    chevLeft: <svg style={s} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>,
    chevRight: <svg style={s} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>,
    alert: <svg style={s} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
    clock: <svg style={s} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
    menu: <svg style={s} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
    phone: <svg style={s} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.362 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.574 2.81.7A2 2 0 0122 16.92z"/></svg>,
    trash: <svg style={s} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>,
    eye: <svg style={s} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
  };
  return icons[name] || null;
};

// ─── Reusable Components ────────────────────────────────────────────────────────
const Modal = ({ open, onClose, title, children, wide }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-8 sm:pt-16 px-4" onClick={onClose}>
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
      <div className={`relative bg-white rounded-2xl shadow-2xl w-full ${wide ? "max-w-4xl" : "max-w-xl"} max-h-[85vh] flex flex-col overflow-hidden`} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 flex-shrink-0">
          <h2 className="text-lg font-semibold text-slate-800">{title}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors"><Icon name="x" size={18} /></button>
        </div>
        <div className="overflow-y-auto p-6 flex-1">{children}</div>
      </div>
    </div>
  );
};

const Badge = ({ color = "gray", children }) => {
  const cls = {
    green: "bg-emerald-100 text-emerald-700", red: "bg-red-100 text-red-700",
    yellow: "bg-amber-100 text-amber-700", blue: "bg-blue-100 text-blue-700",
    gray: "bg-slate-100 text-slate-600", purple: "bg-purple-100 text-purple-700",
    orange: "bg-orange-100 text-orange-700",
  };
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${cls[color] || cls.gray}`}>{children}</span>;
};

const StatusBadge = ({ status }) => {
  const map = { active: ["green", "In corso"], suspended: ["yellow", "Sospesa"], completed: ["blue", "Completata"], cancelled: ["red", "Annullata"] };
  const [c, l] = map[status] || ["gray", status];
  return <Badge color={c}>{l}</Badge>;
};

const DocStatusBadge = ({ status }) => {
  const map = { delivered: ["green", "Consegnato"], missing: ["yellow", "Mancante"], expired: ["red", "Scaduto"] };
  const [c, l] = map[status] || ["gray", status];
  return <Badge color={c}>{l}</Badge>;
};

const ExamBadge = ({ result }) => {
  const map = { passed: ["green", "Superato"], failed: ["red", "Bocciato"], pending: ["yellow", "Da sostenere"] };
  const [c, l] = map[result] || ["gray", result];
  return <Badge color={c}>{l}</Badge>;
};

const VehicleStatusBadge = ({ status }) => {
  const map = { active: ["green", "Attivo"], maintenance: ["yellow", "In manutenzione"], outOfService: ["red", "Fuori servizio"] };
  const [c, l] = map[status] || ["gray", status];
  return <Badge color={c}>{l}</Badge>;
};

const Btn = ({ children, onClick, variant = "primary", size = "md", className = "", disabled, type = "button" }) => {
  const base = "inline-flex items-center justify-center font-medium rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-40 disabled:pointer-events-none gap-1.5";
  const variants = {
    primary: "bg-slate-800 text-white hover:bg-slate-700 focus:ring-slate-500 shadow-sm",
    secondary: "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 focus:ring-slate-400",
    danger: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-400",
    ghost: "text-slate-600 hover:bg-slate-100 focus:ring-slate-300",
    success: "bg-emerald-600 text-white hover:bg-emerald-700 focus:ring-emerald-400",
  };
  const sizes = { sm: "px-3 py-1.5 text-xs", md: "px-4 py-2 text-sm", lg: "px-6 py-2.5 text-base" };
  return <button type={type} disabled={disabled} onClick={onClick} className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}>{children}</button>;
};

const Input = ({ label, ...props }) => (
  <div>
    {label && <label className="block text-xs font-medium text-slate-500 mb-1">{label}</label>}
    <input {...props} className={`w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent transition-all ${props.className || ""}`} />
  </div>
);

const Select = ({ label, options, ...props }) => (
  <div>
    {label && <label className="block text-xs font-medium text-slate-500 mb-1">{label}</label>}
    <select {...props} className={`w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent bg-white ${props.className || ""}`}>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </div>
);

const Card = ({ children, className = "", onClick }) => (
  <div onClick={onClick} className={`bg-white rounded-2xl border border-slate-200 shadow-sm ${onClick ? "cursor-pointer hover:shadow-md hover:border-slate-300 transition-all" : ""} ${className}`}>
    {children}
  </div>
);

const StatCard = ({ label, value, icon, color = "slate" }) => {
  const colors = { slate: "bg-slate-100 text-slate-600", emerald: "bg-emerald-100 text-emerald-600", amber: "bg-amber-100 text-amber-600", blue: "bg-blue-100 text-blue-600", red: "bg-red-100 text-red-600" };
  return (
    <Card className="p-5">
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-xl ${colors[color]}`}><Icon name={icon} size={22} /></div>
        <div>
          <div className="text-2xl font-bold text-slate-800">{value}</div>
          <div className="text-xs text-slate-500 font-medium mt-0.5">{label}</div>
        </div>
      </div>
    </Card>
  );
};

const EmptyState = ({ icon, text }) => (
  <div className="flex flex-col items-center justify-center py-12 text-slate-400">
    <Icon name={icon || "calendar"} size={40} className="mb-3 opacity-40" />
    <p className="text-sm">{text}</p>
  </div>
);

// ─── Client Autocomplete ────────────────────────────────────────────────────────
const ClientSearch = ({ clients, value, onChange, placeholder }) => {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const selected = clients.find(c => c.id === value);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = useMemo(() => {
    if (!query) return clients.slice(0, 15);
    const q = query.toLowerCase();
    return clients.filter(c => `${c.name} ${c.surname}`.toLowerCase().includes(q) || (c.fiscalCode || "").toLowerCase().includes(q) || (c.phone || "").includes(q));
  }, [clients, query]);

  return (
    <div ref={ref} className="relative">
      <input
        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent"
        placeholder={placeholder || t.booking.selectClient}
        value={open ? query : (selected ? `${selected.name} ${selected.surname}` : query)}
        onChange={e => { setQuery(e.target.value); setOpen(true); if (!e.target.value) onChange(null); }}
        onFocus={() => setOpen(true)}
      />
      {open && filtered.length > 0 && (
        <div className="absolute z-40 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-48 overflow-y-auto">
          {filtered.map(c => (
            <div key={c.id} className="px-3 py-2 hover:bg-slate-50 cursor-pointer text-sm flex justify-between items-center" onClick={() => { onChange(c.id); setQuery(`${c.name} ${c.surname}`); setOpen(false); }}>
              <span className="font-medium text-slate-700">{c.name} {c.surname}</span>
              <Badge color="blue">{c.licenseCategory}</Badge>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Load data
  useEffect(() => {
    (async () => {
      const saved = await loadAll();
      if (saved && saved.clients && saved.clients.length > 0) {
        setData(saved);
      } else {
        const demo = generateDemoData();
        await saveAll(demo);
        setData(demo);
      }
      setLoading(false);
    })();
  }, []);

  const update = useCallback(async (fn) => {
    setData(prev => {
      const next = fn(prev);
      saveAll(next);
      return next;
    });
  }, []);

  const resetDemo = useCallback(async () => {
    const demo = generateDemoData();
    await saveAll(demo);
    setData(demo);
  }, []);

  if (loading || !data) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="text-center">
        <div className="w-10 h-10 border-3 border-slate-300 border-t-slate-700 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-500 text-sm">{t.common.loading}</p>
      </div>
    </div>
  );

  const navItems = [
    { id: "dashboard", icon: "dashboard", label: t.nav.dashboard },
    { id: "clients", icon: "clients", label: t.nav.clients },
    { id: "calendar", icon: "calendar", label: t.nav.calendar },
    { id: "instructors", icon: "instructors", label: t.nav.instructors },
    { id: "vehicles", icon: "vehicles", label: t.nav.vehicles },
    { id: "exams", icon: "exams", label: t.nav.exams },
    { id: "payments", icon: "payments", label: t.nav.payments },
    { id: "reports", icon: "reports", label: t.nav.reports },
    { id: "settings", icon: "settings", label: t.nav.settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile overlay */}
      {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-white border-r border-slate-200 flex flex-col transition-transform lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="px-5 py-5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center">
              <Icon name="vehicles" size={18} className="text-white" />
            </div>
            <div>
              <div className="font-bold text-slate-800 text-sm leading-tight">AutoScuola</div>
              <div className="text-[10px] text-slate-400 font-medium tracking-wide uppercase">Manager</div>
            </div>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto py-3 px-3">
          {navItems.map(n => (
            <button
              key={n.id}
              onClick={() => { setPage(n.id); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all mb-0.5 ${page === n.id ? "bg-slate-800 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"}`}
            >
              <Icon name={n.icon} size={18} />
              <span>{n.label}</span>
            </button>
          ))}
        </nav>
        {/* Quick Book Button */}
        <div className="p-3 border-t border-slate-100">
          <Btn variant="success" size="md" className="w-full" onClick={() => { setPage("quickbook"); setSidebarOpen(false); }}>
            <Icon name="phone" size={16} />{t.booking.quickBook}
          </Btn>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-14 bg-white border-b border-slate-200 flex items-center px-4 gap-3 flex-shrink-0 sticky top-0 z-20">
          <button className="lg:hidden p-1.5 rounded-lg hover:bg-slate-100" onClick={() => setSidebarOpen(true)}>
            <Icon name="menu" size={20} />
          </button>
          <h1 className="text-base font-semibold text-slate-800">{navItems.find(n => n.id === page)?.label || t.booking.quickBook}</h1>
          <div className="ml-auto">
            <Btn variant="success" size="sm" className="hidden sm:inline-flex" onClick={() => setPage("quickbook")}>
              <Icon name="phone" size={14} />{t.booking.quickBook}
            </Btn>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {page === "dashboard" && <Dashboard data={data} setPage={setPage} />}
          {page === "clients" && <Clients data={data} update={update} setPage={setPage} />}
          {page === "calendar" && <Calendar data={data} update={update} />}
          {page === "quickbook" && <QuickBook data={data} update={update} onDone={() => setPage("calendar")} />}
          {page === "instructors" && <Instructors data={data} update={update} />}
          {page === "vehicles" && <Vehicles data={data} update={update} />}
          {page === "exams" && <Exams data={data} update={update} />}
          {page === "payments" && <Payments data={data} update={update} />}
          {page === "reports" && <Reports data={data} />}
          {page === "settings" && <Settings data={data} update={update} resetDemo={resetDemo} />}
        </main>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════════
function Dashboard({ data, setPage }) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const todayBookings = useMemo(() =>
    data.bookings.filter(b => isSameDay(b.dateTime, today)).sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime)),
    [data.bookings]
  );

  const upcomingBookings = useMemo(() => {
    const tomorrow = addDays(today, 1);
    const limit = addDays(today, 3);
    return data.bookings.filter(b => { const d = new Date(b.dateTime); return d >= tomorrow && d < limit; }).sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));
  }, [data.bookings]);

  const alerts = useMemo(() => {
    const items = [];
    data.clients.forEach(c => {
      (c.documents || []).forEach(d => {
        if (d.status === "expired") items.push({ type: "danger", text: `${c.name} ${c.surname} — ${d.type} scaduto` });
        else if (d.status === "missing") items.push({ type: "warning", text: `${c.name} ${c.surname} — ${d.type} mancante` });
        else if (d.expiryDate) {
          const exp = new Date(d.expiryDate);
          const daysLeft = Math.ceil((exp - now) / 86400000);
          if (daysLeft > 0 && daysLeft <= 30) items.push({ type: "warning", text: `${c.name} ${c.surname} — ${d.type} scade tra ${daysLeft}gg` });
        }
      });
    });
    data.exams.filter(e => e.result === "pending").forEach(e => {
      const c = data.clients.find(cl => cl.id === e.clientId);
      const daysTo = Math.ceil((new Date(e.date) - now) / 86400000);
      if (daysTo >= 0 && daysTo <= 7) items.push({ type: "info", text: `Esame ${e.type === "theory" ? "teoria" : "pratica"} — ${c?.name} ${c?.surname} — ${fmt(e.date)}` });
    });
    const pendingPayments = data.clients.filter(c => {
      const paid = data.payments.filter(p => p.clientId === c.id).reduce((s, p) => s + p.amount, 0);
      return (c.packageAmount || 0) - paid > 100 && c.practiceStatus === "active";
    });
    pendingPayments.forEach(c => {
      const paid = data.payments.filter(p => p.clientId === c.id).reduce((s, p) => s + p.amount, 0);
      items.push({ type: "warning", text: `${c.name} ${c.surname} — saldo ${money((c.packageAmount || 0) - paid)}` });
    });
    return items.slice(0, 10);
  }, [data]);

  const activeClients = data.clients.filter(c => c.practiceStatus === "active").length;
  const ws = startOfWeek(today);
  const we = addDays(ws, 7);
  const weekDrives = data.bookings.filter(b => { const d = new Date(b.dateTime); return d >= ws && d < we; }).length;

  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const monthIncome = data.payments.filter(p => { const d = new Date(p.date); return d >= monthStart && d <= monthEnd; }).reduce((s, p) => s + p.amount, 0);
  const pendingTotal = data.clients.reduce((s, c) => {
    const paid = data.payments.filter(p => p.clientId === c.id).reduce((a, p) => a + p.amount, 0);
    const bal = (c.packageAmount || 0) - paid;
    return s + (bal > 0 ? bal : 0);
  }, 0);

  const getClient = id => data.clients.find(c => c.id === id);
  const getInstructor = id => data.instructors.find(i => i.id === id);
  const getVehicle = id => data.vehicles.find(v => v.id === id);

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label={t.dashboard.activeClients} value={activeClients} icon="clients" color="blue" />
        <StatCard label={t.dashboard.weekDrives} value={weekDrives} icon="calendar" color="emerald" />
        <StatCard label={t.dashboard.monthIncome} value={money(monthIncome)} icon="payments" color="amber" />
        <StatCard label={t.dashboard.pendingPayments} value={money(pendingTotal)} icon="alert" color="red" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Today's drives */}
        <Card className="lg:col-span-2 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-semibold text-slate-800 text-sm">{t.dashboard.todayDrives}</h3>
            <Btn variant="ghost" size="sm" onClick={() => setPage("calendar")}>{t.nav.calendar}</Btn>
          </div>
          <div className="divide-y divide-slate-100">
            {todayBookings.length === 0 ? <EmptyState icon="calendar" text={t.dashboard.noDrivesToday} /> :
              todayBookings.map(b => {
                const cl = getClient(b.clientId);
                const ins = getInstructor(b.instructorId);
                const veh = getVehicle(b.vehicleId);
                const dt = new Date(b.dateTime);
                return (
                  <div key={b.id} className="px-5 py-3 flex items-center gap-4 hover:bg-slate-50 transition-colors">
                    <div className="w-14 text-center">
                      <div className="text-sm font-bold text-slate-800">{fmtTime(dt.getHours(), dt.getMinutes())}</div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-slate-800 truncate">{cl?.name} {cl?.surname}</div>
                      <div className="text-xs text-slate-500">{ins?.name} {ins?.surname} • {veh?.brand} {veh?.model}</div>
                    </div>
                    <Badge color="blue">{cl?.licenseCategory}</Badge>
                  </div>
                );
              })
            }
          </div>
        </Card>

        {/* Alerts */}
        <Card className="overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-800 text-sm">{t.dashboard.alerts}</h3>
          </div>
          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
            {alerts.length === 0 ? <EmptyState icon="alert" text={t.dashboard.noAlerts} /> :
              alerts.map((a, i) => (
                <div key={i} className="px-4 py-3 flex items-start gap-2.5">
                  <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${a.type === "danger" ? "bg-red-500" : a.type === "warning" ? "bg-amber-500" : "bg-blue-500"}`} />
                  <span className="text-xs text-slate-600 leading-relaxed">{a.text}</span>
                </div>
              ))
            }
          </div>
        </Card>
      </div>

      {/* Upcoming */}
      {upcomingBookings.length > 0 && (
        <Card className="overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-800 text-sm">{t.dashboard.upcomingDrives}</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {upcomingBookings.slice(0, 8).map(b => {
              const cl = getClient(b.clientId);
              const ins = getInstructor(b.instructorId);
              const veh = getVehicle(b.vehicleId);
              const dt = new Date(b.dateTime);
              return (
                <div key={b.id} className="px-5 py-3 flex items-center gap-4">
                  <div className="w-20 text-center">
                    <div className="text-xs text-slate-500">{fmt(dt)}</div>
                    <div className="text-sm font-bold text-slate-800">{fmtTime(dt.getHours(), dt.getMinutes())}</div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-800">{cl?.name} {cl?.surname}</div>
                    <div className="text-xs text-slate-500">{ins?.name} {ins?.surname} • {veh?.brand} {veh?.model}</div>
                  </div>
                  <Badge color="blue">{cl?.licenseCategory}</Badge>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// QUICK BOOK
// ═══════════════════════════════════════════════════════════════════════════════
function QuickBook({ data, update, onDone }) {
  const [clientId, setClientId] = useState(null);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState("");
  const [instructorId, setInstructorId] = useState("");
  const [vehicleId, setVehicleId] = useState("");
  const [notes, setNotes] = useState("");
  const [step, setStep] = useState(1);
  const [booked, setBooked] = useState(false);

  const dateObj = useMemo(() => new Date(date + "T00:00:00"), [date]);
  const dayKey = useMemo(() => dayKeys[(dateObj.getDay() + 6) % 7], [dateObj]);
  const opHours = data.operatingHours[dayKey];

  const timeSlots = useMemo(() => {
    if (!opHours) return [];
    const [fh, fm] = opHours.from.split(":").map(Number);
    const [th, tm] = opHours.to.split(":").map(Number);
    const slots = [];
    let h = fh, m = fm;
    while (h * 60 + m < th * 60 + tm) {
      slots.push(fmtTime(h, m));
      m += 30;
      if (m >= 60) { h++; m = 0; }
    }
    return slots;
  }, [opHours]);

  const availableInstructors = useMemo(() => {
    if (!time) return [];
    const slotDT = new Date(date + "T" + time + ":00");
    return data.instructors.filter(inst => {
      const avail = inst.availability[dayKey];
      if (!avail) return false;
      const [ah, am] = avail.from.split(":").map(Number);
      const [bh, bm] = avail.to.split(":").map(Number);
      const slotMin = slotDT.getHours() * 60 + slotDT.getMinutes();
      if (slotMin < ah * 60 + am || slotMin >= bh * 60 + bm) return false;
      const conflict = data.bookings.some(b => b.instructorId === inst.id && isSameDay(b.dateTime, dateObj) && new Date(b.dateTime).getHours() === slotDT.getHours() && new Date(b.dateTime).getMinutes() === slotDT.getMinutes());
      return !conflict;
    });
  }, [time, date, data.bookings, data.instructors, dayKey]);

  const availableVehicles = useMemo(() => {
    if (!instructorId || !time) return [];
    const inst = data.instructors.find(i => i.id === instructorId);
    if (!inst) return [];
    const slotDT = new Date(date + "T" + time + ":00");
    return data.vehicles.filter(v => {
      if (v.status !== "active") return false;
      if (!inst.enabledVehicles.includes(v.id)) return false;
      const conflict = data.bookings.some(b => b.vehicleId === v.id && isSameDay(b.dateTime, dateObj) && new Date(b.dateTime).getHours() === slotDT.getHours() && new Date(b.dateTime).getMinutes() === slotDT.getMinutes());
      return !conflict;
    });
  }, [instructorId, time, date, data.bookings, data.vehicles, data.instructors]);

  const canConfirm = clientId && time && instructorId && vehicleId;

  const confirm = () => {
    const booking = { id: uid(), clientId, instructorId, vehicleId, dateTime: new Date(date + "T" + time + ":00").toISOString(), duration: 30, notes };
    update(d => ({ ...d, bookings: [...d.bookings, booking] }));
    setBooked(true);
    setTimeout(() => onDone(), 1500);
  };

  if (booked) return (
    <div className="max-w-lg mx-auto text-center py-20">
      <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <Icon name="exams" size={32} className="text-emerald-600" />
      </div>
      <h2 className="text-xl font-bold text-slate-800 mb-2">{t.booking.booked}</h2>
    </div>
  );

  return (
    <div className="max-w-lg mx-auto">
      <Card className="p-6 space-y-5">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center"><Icon name="phone" size={20} className="text-emerald-600" /></div>
          <div>
            <h2 className="font-bold text-slate-800">{t.booking.quickBook}</h2>
            <p className="text-xs text-slate-500">Prenota una guida in pochi secondi</p>
          </div>
        </div>

        {/* Step 1: Client */}
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">1. {t.booking.selectClient}</label>
          <ClientSearch clients={data.clients.filter(c => c.practiceStatus === "active")} value={clientId} onChange={id => { setClientId(id); if (id) setStep(Math.max(step, 2)); }} />
        </div>

        {/* Step 2: Date & Time */}
        {step >= 2 && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Input label={`2. ${t.booking.selectDate}`} type="date" value={date} onChange={e => { setDate(e.target.value); setTime(""); setInstructorId(""); setVehicleId(""); }} />
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">{t.booking.selectTime}</label>
                {!opHours ? <p className="text-xs text-red-500 py-2">Giorno non operativo</p> :
                  <div className="grid grid-cols-4 gap-1.5 max-h-36 overflow-y-auto">
                    {timeSlots.map(s => (
                      <button key={s} onClick={() => { setTime(s); setInstructorId(""); setVehicleId(""); setStep(Math.max(step, 3)); }}
                        className={`px-2 py-1.5 text-xs rounded-lg border transition-all ${time === s ? "bg-slate-800 text-white border-slate-800" : "border-slate-200 hover:border-slate-400 text-slate-700"}`}>
                        {s}
                      </button>
                    ))}
                  </div>
                }
              </div>
            </div>
          </>
        )}

        {/* Step 3: Instructor */}
        {step >= 3 && time && (
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">3. {t.booking.selectInstructor}</label>
            {availableInstructors.length === 0 ? <p className="text-xs text-amber-600 py-2">{t.booking.noAvailable}</p> :
              <div className="flex flex-wrap gap-2">
                {availableInstructors.map(i => (
                  <button key={i.id} onClick={() => { setInstructorId(i.id); setVehicleId(""); setStep(Math.max(step, 4)); }}
                    className={`px-4 py-2 text-sm rounded-xl border transition-all ${instructorId === i.id ? "bg-slate-800 text-white border-slate-800" : "border-slate-200 hover:border-slate-400 text-slate-700"}`}>
                    {i.name} {i.surname}
                  </button>
                ))}
              </div>
            }
          </div>
        )}

        {/* Step 4: Vehicle */}
        {step >= 4 && instructorId && (
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">4. {t.booking.selectVehicle}</label>
            {availableVehicles.length === 0 ? <p className="text-xs text-amber-600 py-2">{t.booking.noAvailable}</p> :
              <div className="flex flex-wrap gap-2">
                {availableVehicles.map(v => (
                  <button key={v.id} onClick={() => setVehicleId(v.id)}
                    className={`px-4 py-2 text-sm rounded-xl border transition-all ${vehicleId === v.id ? "bg-slate-800 text-white border-slate-800" : "border-slate-200 hover:border-slate-400 text-slate-700"}`}>
                    {v.brand} {v.model} ({v.plate})
                  </button>
                ))}
              </div>
            }
          </div>
        )}

        {/* Notes */}
        {vehicleId && (
          <Input label={t.common.notes} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Note opzionali..." />
        )}

        {/* Confirm */}
        <Btn variant="success" size="lg" className="w-full" disabled={!canConfirm} onClick={confirm}>
          <Icon name="exams" size={18} />{t.common.confirm}
        </Btn>
      </Card>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// CALENDAR
// ═══════════════════════════════════════════════════════════════════════════════
function Calendar({ data, update }) {
  const [viewDate, setViewDate] = useState(new Date());
  const [view, setView] = useState("week");
  const [filterInstructor, setFilterInstructor] = useState("");
  const [filterVehicle, setFilterVehicle] = useState("");
  const [editBooking, setEditBooking] = useState(null);
  const ws = startOfWeek(viewDate);

  const opHoursRange = useMemo(() => {
    let min = 24, max = 0;
    dayKeys.forEach(dk => {
      const h = data.operatingHours[dk];
      if (h) {
        min = Math.min(min, parseInt(h.from));
        max = Math.max(max, parseInt(h.to));
      }
    });
    return { min, max };
  }, [data.operatingHours]);

  const filteredBookings = useMemo(() => {
    let b = data.bookings;
    if (filterInstructor) b = b.filter(x => x.instructorId === filterInstructor);
    if (filterVehicle) b = b.filter(x => x.vehicleId === filterVehicle);
    return b;
  }, [data.bookings, filterInstructor, filterVehicle]);

  const days = view === "week" ? Array.from({ length: 7 }, (_, i) => addDays(ws, i)) : [viewDate];
  const hours = Array.from({ length: opHoursRange.max - opHoursRange.min }, (_, i) => opHoursRange.min + i);

  const getClient = id => data.clients.find(c => c.id === id);
  const getInstructor = id => data.instructors.find(i => i.id === id);
  const getVehicle = id => data.vehicles.find(v => v.id === id);

  const deleteBooking = (id) => { update(d => ({ ...d, bookings: d.bookings.filter(b => b.id !== id) })); setEditBooking(null); };

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1">
          <Btn variant="ghost" size="sm" onClick={() => setViewDate(v => addDays(v, view === "week" ? -7 : -1))}><Icon name="chevLeft" size={16} /></Btn>
          <Btn variant="secondary" size="sm" onClick={() => setViewDate(new Date())}>{t.common.today}</Btn>
          <Btn variant="ghost" size="sm" onClick={() => setViewDate(v => addDays(v, view === "week" ? 7 : 1))}><Icon name="chevRight" size={16} /></Btn>
        </div>
        <span className="text-sm font-medium text-slate-700">
          {view === "week" ? `${fmt(ws)} — ${fmt(addDays(ws, 6))}` : fmt(viewDate)}
        </span>
        <div className="flex gap-1 ml-auto">
          <Btn variant={view === "week" ? "primary" : "secondary"} size="sm" onClick={() => setView("week")}>{t.common.week}</Btn>
          <Btn variant={view === "day" ? "primary" : "secondary"} size="sm" onClick={() => setView("day")}>{t.common.day}</Btn>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Select options={[{ value: "", label: "Tutti istruttori" }, ...data.instructors.map(i => ({ value: i.id, label: `${i.name} ${i.surname}` }))]} value={filterInstructor} onChange={e => setFilterInstructor(e.target.value)} />
        <Select options={[{ value: "", label: "Tutti veicoli" }, ...data.vehicles.map(v => ({ value: v.id, label: `${v.plate} - ${v.brand} ${v.model}` }))]} value={filterVehicle} onChange={e => setFilterVehicle(e.target.value)} />
      </div>

      {/* Grid */}
      <Card className="overflow-x-auto">
        <div className="min-w-[600px]">
          {/* Header */}
          <div className={`grid border-b border-slate-200`} style={{ gridTemplateColumns: `64px repeat(${days.length}, 1fr)` }}>
            <div className="p-2" />
            {days.map((d, i) => {
              const isToday = isSameDay(d, new Date());
              return (
                <div key={i} className={`p-2 text-center border-l border-slate-200 ${isToday ? "bg-slate-800 text-white" : ""}`}>
                  <div className="text-[10px] font-medium uppercase">{dayNames[(d.getDay() + 6) % 7]?.slice(0, 3)}</div>
                  <div className="text-lg font-bold">{d.getDate()}</div>
                </div>
              );
            })}
          </div>
          {/* Body */}
          {hours.map(h => (
            <div key={h} className="grid border-b border-slate-100" style={{ gridTemplateColumns: `64px repeat(${days.length}, 1fr)` }}>
              {[0, 30].map(m => (
                <React.Fragment key={`${h}-${m}`}>
                  {m === 0 ? (
                    <div className="row-span-1 p-1 text-right pr-2 text-[10px] text-slate-400 font-medium border-r border-slate-200" style={{ gridRow: "span 1" }}>
                      {fmtTime(h, m)}
                    </div>
                  ) : (
                    <div className="p-1 text-right pr-2 text-[10px] text-slate-300 font-medium border-r border-slate-200 border-t border-dashed border-slate-100">
                      {fmtTime(h, m)}
                    </div>
                  )}
                  {days.map((d, di) => {
                    const slot = filteredBookings.find(b => {
                      const bd = new Date(b.dateTime);
                      return isSameDay(bd, d) && bd.getHours() === h && bd.getMinutes() === m;
                    });
                    return (
                      <div key={di} className={`border-l border-slate-200 min-h-[36px] p-0.5 ${m === 30 ? "border-t border-dashed border-slate-100" : ""}`}>
                        {slot && (() => {
                          const cl = getClient(slot.clientId);
                          const ins = getInstructor(slot.instructorId);
                          const colors = ["bg-blue-100 text-blue-800 border-blue-300", "bg-emerald-100 text-emerald-800 border-emerald-300", "bg-purple-100 text-purple-800 border-purple-300", "bg-amber-100 text-amber-800 border-amber-300"];
                          const ci = data.instructors.findIndex(x => x.id === slot.instructorId) % colors.length;
                          return (
                            <div onClick={() => setEditBooking(slot)} className={`rounded-lg px-1.5 py-1 text-[10px] leading-tight cursor-pointer border ${colors[ci]} hover:shadow-sm transition-all`}>
                              <div className="font-semibold truncate">{cl?.name} {cl?.surname?.charAt(0)}.</div>
                              <div className="opacity-75 truncate">{ins?.name}</div>
                            </div>
                          );
                        })()}
                      </div>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
      </Card>

      {/* Edit booking modal */}
      <Modal open={!!editBooking} onClose={() => setEditBooking(null)} title="Dettaglio Prenotazione">
        {editBooking && (() => {
          const cl = getClient(editBooking.clientId);
          const ins = getInstructor(editBooking.instructorId);
          const veh = getVehicle(editBooking.vehicleId);
          const dt = new Date(editBooking.dateTime);
          return (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-slate-500">Cliente:</span> <span className="font-medium">{cl?.name} {cl?.surname}</span></div>
                <div><span className="text-slate-500">Patente:</span> <Badge color="blue">{cl?.licenseCategory}</Badge></div>
                <div><span className="text-slate-500">Data:</span> <span className="font-medium">{fmt(dt)}</span></div>
                <div><span className="text-slate-500">Ora:</span> <span className="font-medium">{fmtTime(dt.getHours(), dt.getMinutes())}</span></div>
                <div><span className="text-slate-500">Istruttore:</span> <span className="font-medium">{ins?.name} {ins?.surname}</span></div>
                <div><span className="text-slate-500">Veicolo:</span> <span className="font-medium">{veh?.brand} {veh?.model} ({veh?.plate})</span></div>
              </div>
              {editBooking.notes && <div className="text-sm"><span className="text-slate-500">Note:</span> {editBooking.notes}</div>}
              <div className="flex gap-2 pt-2">
                <Btn variant="danger" size="sm" onClick={() => deleteBooking(editBooking.id)}><Icon name="trash" size={14} />{t.common.delete}</Btn>
              </div>
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// CLIENTS
// ═══════════════════════════════════════════════════════════════════════════════
function Clients({ data, update, setPage }) {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterCat, setFilterCat] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editClient, setEditClient] = useState(null);

  const filtered = useMemo(() => {
    let c = data.clients;
    if (search) { const q = search.toLowerCase(); c = c.filter(x => `${x.name} ${x.surname} ${x.fiscalCode}`.toLowerCase().includes(q)); }
    if (filterStatus) c = c.filter(x => x.practiceStatus === filterStatus);
    if (filterCat) c = c.filter(x => x.licenseCategory === filterCat);
    return c;
  }, [data.clients, search, filterStatus, filterCat]);

  const selected = data.clients.find(c => c.id === selectedId);

  const saveClient = (client) => {
    if (client.id) {
      update(d => ({ ...d, clients: d.clients.map(c => c.id === client.id ? client : c) }));
    } else {
      update(d => ({ ...d, clients: [...d.clients, { ...client, id: uid() }] }));
    }
    setShowForm(false);
    setEditClient(null);
  };

  const deleteClient = (id) => {
    update(d => ({ ...d, clients: d.clients.filter(c => c.id !== id), bookings: d.bookings.filter(b => b.clientId !== id), payments: d.payments.filter(p => p.clientId !== id), exams: d.exams.filter(e => e.clientId !== id) }));
    setSelectedId(null);
  };

  if (selectedId && selected) {
    return <ClientDetail data={data} update={update} client={selected} onBack={() => setSelectedId(null)} onEdit={() => { setEditClient(selected); setShowForm(true); setSelectedId(null); }} onDelete={() => deleteClient(selected.id)} setPage={setPage} />;
  }

  return (
    <div className="space-y-4 max-w-5xl">
      <div className="flex flex-wrap items-center gap-3">
        <Input placeholder={t.common.search} value={search} onChange={e => setSearch(e.target.value)} className="w-64" />
        <Select options={[{ value: "", label: "Tutti gli stati" }, ...Object.entries(t.client.statuses).map(([k, v]) => ({ value: k, label: v }))]} value={filterStatus} onChange={e => setFilterStatus(e.target.value)} />
        <Select options={[{ value: "", label: "Tutte le patenti" }, ...LICENSE_CATS.map(c => ({ value: c, label: c }))]} value={filterCat} onChange={e => setFilterCat(e.target.value)} />
        <Btn onClick={() => { setEditClient(null); setShowForm(true); }} className="ml-auto"><Icon name="plus" size={16} />{t.client.newClient}</Btn>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-slate-200 bg-slate-50">
              <th className="text-left p-3 font-medium text-slate-500">Cliente</th>
              <th className="text-left p-3 font-medium text-slate-500">Servizio</th>
              <th className="text-left p-3 font-medium text-slate-500">Patente</th>
              <th className="text-left p-3 font-medium text-slate-500">Stato</th>
              <th className="text-left p-3 font-medium text-slate-500">Telefono</th>
              <th className="p-3"></th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(c => (
                <tr key={c.id} className="hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => setSelectedId(c.id)}>
                  <td className="p-3 font-medium text-slate-800">{c.name} {c.surname}</td>
                  <td className="p-3 text-slate-600">{t.client.serviceTypes[c.serviceType] || c.serviceType}</td>
                  <td className="p-3"><Badge color="blue">{c.licenseCategory}</Badge></td>
                  <td className="p-3"><StatusBadge status={c.practiceStatus} /></td>
                  <td className="p-3 text-slate-600">{c.phone}</td>
                  <td className="p-3"><Btn variant="ghost" size="sm"><Icon name="eye" size={14} /></Btn></td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <EmptyState icon="clients" text={t.common.noData} />}
        </div>
      </Card>

      {/* Client form */}
      <Modal open={showForm} onClose={() => { setShowForm(false); setEditClient(null); }} title={editClient ? t.common.edit : t.client.newClient} wide>
        <ClientForm client={editClient} onSave={saveClient} onCancel={() => { setShowForm(false); setEditClient(null); }} />
      </Modal>
    </div>
  );
}

function ClientForm({ client, onSave, onCancel }) {
  const [form, setForm] = useState(client || {
    name: "", surname: "", birthDate: "", fiscalCode: "", phone: "", email: "", address: "",
    serviceType: "newLicense", licenseCategory: "B", practiceStatus: "active",
    documents: [], packageAmount: 0, notes: "",
  });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Input label={t.common.name} value={form.name} onChange={e => set("name", e.target.value)} />
        <Input label={t.common.surname} value={form.surname} onChange={e => set("surname", e.target.value)} />
        <Input label={t.client.birthDate} type="date" value={form.birthDate} onChange={e => set("birthDate", e.target.value)} />
        <Input label={t.client.fiscalCode} value={form.fiscalCode} onChange={e => set("fiscalCode", e.target.value.toUpperCase())} />
        <Input label={t.common.phone} value={form.phone} onChange={e => set("phone", e.target.value)} />
        <Input label={t.common.email} value={form.email} onChange={e => set("email", e.target.value)} />
        <Input label={t.client.address} value={form.address} onChange={e => set("address", e.target.value)} className="col-span-2" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Select label={t.client.serviceType} value={form.serviceType} onChange={e => set("serviceType", e.target.value)} options={SERVICE_TYPES.map(s => ({ value: s, label: t.client.serviceTypes[s] }))} />
        <Select label={t.client.licenseCategory} value={form.licenseCategory} onChange={e => set("licenseCategory", e.target.value)} options={LICENSE_CATS.map(c => ({ value: c, label: c }))} />
        <Select label={t.client.practiceStatus} value={form.practiceStatus} onChange={e => set("practiceStatus", e.target.value)} options={Object.entries(t.client.statuses).map(([k, v]) => ({ value: k, label: v }))} />
      </div>
      <Input label="Importo Pacchetto (€)" type="number" value={form.packageAmount} onChange={e => set("packageAmount", parseFloat(e.target.value) || 0)} />
      <div>
        <label className="block text-xs font-medium text-slate-500 mb-1">{t.client.freeNotes}</label>
        <textarea className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 resize-none h-20" value={form.notes} onChange={e => set("notes", e.target.value)} />
      </div>
      <div className="flex gap-2 justify-end">
        <Btn variant="secondary" onClick={onCancel}>{t.common.cancel}</Btn>
        <Btn onClick={() => onSave(form)} disabled={!form.name || !form.surname}>{t.common.save}</Btn>
      </div>
    </div>
  );
}

function ClientDetail({ data, update, client, onBack, onEdit, onDelete, setPage }) {
  const clientPayments = data.payments.filter(p => p.clientId === client.id);
  const totalPaid = clientPayments.reduce((s, p) => s + p.amount, 0);
  const balance = (client.packageAmount || 0) - totalPaid;
  const clientBookings = data.bookings.filter(b => b.clientId === client.id).sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime));
  const clientExams = data.exams.filter(e => e.clientId === client.id);
  const [showPayForm, setShowPayForm] = useState(false);
  const [showDocForm, setShowDocForm] = useState(false);

  const addPayment = (p) => {
    update(d => ({ ...d, payments: [...d.payments, { ...p, id: uid(), clientId: client.id }] }));
    setShowPayForm(false);
  };

  const addDocument = (doc) => {
    update(d => ({
      ...d, clients: d.clients.map(c => c.id === client.id ? { ...c, documents: [...(c.documents || []), doc] } : c)
    }));
    setShowDocForm(false);
  };

  const getInstructor = id => data.instructors.find(i => i.id === id);
  const getVehicle = id => data.vehicles.find(v => v.id === id);

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <Btn variant="ghost" size="sm" onClick={onBack}><Icon name="chevLeft" size={16} />{t.common.back}</Btn>
      </div>

      <Card className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800">{client.name} {client.surname}</h2>
            <div className="flex gap-2 mt-1.5">
              <StatusBadge status={client.practiceStatus} />
              <Badge color="blue">{client.licenseCategory}</Badge>
              <Badge color="purple">{t.client.serviceTypes[client.serviceType]}</Badge>
            </div>
          </div>
          <div className="flex gap-2">
            <Btn variant="secondary" size="sm" onClick={onEdit}><Icon name="settings" size={14} />{t.common.edit}</Btn>
            <Btn variant="danger" size="sm" onClick={onDelete}><Icon name="trash" size={14} /></Btn>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-x-8 gap-y-2 text-sm">
          <div><span className="text-slate-500">Data nascita:</span> <span className="ml-1 font-medium">{fmt(client.birthDate)}</span></div>
          <div><span className="text-slate-500">C.F.:</span> <span className="ml-1 font-medium font-mono text-xs">{client.fiscalCode}</span></div>
          <div><span className="text-slate-500">Telefono:</span> <span className="ml-1 font-medium">{client.phone}</span></div>
          <div><span className="text-slate-500">Email:</span> <span className="ml-1 font-medium">{client.email}</span></div>
          <div className="sm:col-span-2"><span className="text-slate-500">Indirizzo:</span> <span className="ml-1 font-medium">{client.address}</span></div>
        </div>
        {client.notes && <div className="mt-3 p-3 bg-slate-50 rounded-xl text-sm text-slate-600">{client.notes}</div>}
      </Card>

      {/* Payments summary */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-slate-800 text-sm">{t.client.payments}</h3>
          <Btn variant="secondary" size="sm" onClick={() => setShowPayForm(true)}><Icon name="plus" size={14} />Registra Pagamento</Btn>
        </div>
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center p-3 bg-slate-50 rounded-xl"><div className="text-xs text-slate-500">Pacchetto</div><div className="text-lg font-bold text-slate-800">{money(client.packageAmount)}</div></div>
          <div className="text-center p-3 bg-emerald-50 rounded-xl"><div className="text-xs text-slate-500">Versato</div><div className="text-lg font-bold text-emerald-700">{money(totalPaid)}</div></div>
          <div className={`text-center p-3 rounded-xl ${balance > 0 ? "bg-red-50" : "bg-emerald-50"}`}><div className="text-xs text-slate-500">Saldo</div><div className={`text-lg font-bold ${balance > 0 ? "text-red-600" : "text-emerald-600"}`}>{money(balance)}</div></div>
        </div>
        {clientPayments.length > 0 && (
          <div className="space-y-1.5">
            {clientPayments.sort((a, b) => new Date(b.date) - new Date(a.date)).map(p => (
              <div key={p.id} className="flex justify-between items-center py-1.5 px-3 bg-slate-50 rounded-lg text-sm">
                <span className="text-slate-600">{fmt(p.date)}</span>
                <span className="text-slate-500">{t.payment.methods[p.method]}</span>
                <span className="font-medium text-emerald-700">{money(p.amount)}</span>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Documents */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-slate-800 text-sm">{t.client.documents}</h3>
          <Btn variant="secondary" size="sm" onClick={() => setShowDocForm(true)}><Icon name="plus" size={14} />Aggiungi</Btn>
        </div>
        {(client.documents || []).length === 0 ? <p className="text-sm text-slate-400">Nessun documento</p> :
          <div className="space-y-1.5">
            {(client.documents || []).map((d, i) => (
              <div key={i} className="flex justify-between items-center py-2 px-3 bg-slate-50 rounded-lg text-sm">
                <span className="font-medium text-slate-700">{d.type}</span>
                <div className="flex items-center gap-3">
                  {d.expiryDate && <span className="text-xs text-slate-500">Scad: {fmt(d.expiryDate)}</span>}
                  <DocStatusBadge status={d.status} />
                </div>
              </div>
            ))}
          </div>
        }
      </Card>

      {/* Exams */}
      <Card className="p-5">
        <h3 className="font-semibold text-slate-800 text-sm mb-3">{t.client.exams}</h3>
        {clientExams.length === 0 ? <p className="text-sm text-slate-400">Nessun esame registrato</p> :
          <div className="space-y-1.5">
            {clientExams.map(e => (
              <div key={e.id} className="flex justify-between items-center py-2 px-3 bg-slate-50 rounded-lg text-sm">
                <div className="flex items-center gap-2">
                  <Badge color={e.type === "theory" ? "blue" : "purple"}>{e.type === "theory" ? "Teoria" : "Pratica"}</Badge>
                  <span className="text-slate-600">{fmt(e.date)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">#{e.attempt}</span>
                  <ExamBadge result={e.result} />
                </div>
              </div>
            ))}
          </div>
        }
      </Card>

      {/* Drive history */}
      <Card className="p-5">
        <h3 className="font-semibold text-slate-800 text-sm mb-3">{t.client.driveHistory}</h3>
        {clientBookings.length === 0 ? <p className="text-sm text-slate-400">Nessuna guida registrata</p> :
          <div className="space-y-1.5">
            {clientBookings.slice(0, 20).map(b => {
              const dt = new Date(b.dateTime);
              const ins = getInstructor(b.instructorId);
              const veh = getVehicle(b.vehicleId);
              return (
                <div key={b.id} className="flex justify-between items-center py-2 px-3 bg-slate-50 rounded-lg text-sm">
                  <span className="text-slate-600">{fmt(dt)} {fmtTime(dt.getHours(), dt.getMinutes())}</span>
                  <span className="text-slate-700">{ins?.name} {ins?.surname}</span>
                  <span className="text-slate-500">{veh?.brand} {veh?.model}</span>
                </div>
              );
            })}
          </div>
        }
      </Card>

      {/* Payment form modal */}
      <Modal open={showPayForm} onClose={() => setShowPayForm(false)} title="Registra Pagamento">
        <PaymentForm onSave={addPayment} onCancel={() => setShowPayForm(false)} />
      </Modal>

      {/* Doc form modal */}
      <Modal open={showDocForm} onClose={() => setShowDocForm(false)} title="Aggiungi Documento">
        <DocForm onSave={addDocument} onCancel={() => setShowDocForm(false)} />
      </Modal>
    </div>
  );
}

function PaymentForm({ onSave, onCancel }) {
  const [form, setForm] = useState({ date: new Date().toISOString().slice(0, 10), amount: "", method: "cash" });
  return (
    <div className="space-y-4">
      <Input label={t.common.date} type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
      <Input label={`${t.payment.amount} (€)`} type="number" step="0.01" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
      <Select label={t.payment.method} value={form.method} onChange={e => setForm(f => ({ ...f, method: e.target.value }))} options={PAYMENT_METHODS.map(m => ({ value: m, label: t.payment.methods[m] }))} />
      <div className="flex gap-2 justify-end">
        <Btn variant="secondary" onClick={onCancel}>{t.common.cancel}</Btn>
        <Btn onClick={() => onSave({ ...form, amount: parseFloat(form.amount) || 0 })} disabled={!form.amount}>{t.common.save}</Btn>
      </div>
    </div>
  );
}

function DocForm({ onSave, onCancel }) {
  const [form, setForm] = useState({ type: DOC_TYPES[0], status: "delivered", expiryDate: "" });
  return (
    <div className="space-y-4">
      <Select label="Tipo documento" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} options={DOC_TYPES.map(d => ({ value: d, label: d }))} />
      <Select label="Stato" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} options={[{ value: "delivered", label: "Consegnato" }, { value: "missing", label: "Mancante" }, { value: "expired", label: "Scaduto" }]} />
      <Input label="Data scadenza" type="date" value={form.expiryDate} onChange={e => setForm(f => ({ ...f, expiryDate: e.target.value }))} />
      <div className="flex gap-2 justify-end">
        <Btn variant="secondary" onClick={onCancel}>{t.common.cancel}</Btn>
        <Btn onClick={() => onSave(form)}>{t.common.save}</Btn>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// INSTRUCTORS
// ═══════════════════════════════════════════════════════════════════════════════
function Instructors({ data, update }) {
  const [showForm, setShowForm] = useState(false);
  const [editInst, setEditInst] = useState(null);

  const saveInstructor = (inst) => {
    if (inst.id) {
      update(d => ({ ...d, instructors: d.instructors.map(i => i.id === inst.id ? inst : i) }));
    } else {
      update(d => ({ ...d, instructors: [...d.instructors, { ...inst, id: uid() }] }));
    }
    setShowForm(false);
    setEditInst(null);
  };

  const deleteInstructor = (id) => {
    update(d => ({ ...d, instructors: d.instructors.filter(i => i.id !== id) }));
  };

  const ws = startOfWeek(new Date());
  const we = addDays(ws, 7);

  return (
    <div className="max-w-4xl space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="font-semibold text-slate-800">{t.instructor.title}</h2>
        <Btn onClick={() => { setEditInst(null); setShowForm(true); }}><Icon name="plus" size={16} />{t.instructor.newInstructor}</Btn>
      </div>

      <div className="grid gap-4">
        {data.instructors.map(inst => {
          const weekDrives = data.bookings.filter(b => b.instructorId === inst.id && new Date(b.dateTime) >= ws && new Date(b.dateTime) < we);
          return (
            <Card key={inst.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                <div>
                  <h3 className="font-bold text-slate-800">{inst.name} {inst.surname}</h3>
                  <div className="text-xs text-slate-500 mt-0.5">{inst.phone} • {inst.email}</div>
                </div>
                <div className="flex gap-2">
                  <Btn variant="ghost" size="sm" onClick={() => { setEditInst(inst); setShowForm(true); }}><Icon name="settings" size={14} /></Btn>
                  <Btn variant="ghost" size="sm" onClick={() => deleteInstructor(inst.id)}><Icon name="trash" size={14} /></Btn>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="text-xs text-slate-500 mr-1">Veicoli:</span>
                {(inst.enabledVehicles || []).map(vid => {
                  const v = data.vehicles.find(x => x.id === vid);
                  return v ? <Badge key={vid} color="green">{v.plate} ({v.brand})</Badge> : null;
                })}
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <Icon name="calendar" size={14} />
                <span>Guide questa settimana: <strong className="text-slate-800">{weekDrives.length}</strong></span>
              </div>
            </Card>
          );
        })}
      </div>

      <Modal open={showForm} onClose={() => { setShowForm(false); setEditInst(null); }} title={editInst ? "Modifica Istruttore" : t.instructor.newInstructor} wide>
        <InstructorForm instructor={editInst} vehicles={data.vehicles} onSave={saveInstructor} onCancel={() => { setShowForm(false); setEditInst(null); }} />
      </Modal>
    </div>
  );
}

function InstructorForm({ instructor, vehicles, onSave, onCancel }) {
  const [form, setForm] = useState(instructor || {
    name: "", surname: "", phone: "", email: "", enabledVehicles: [],
    availability: { mon: { from: "08:00", to: "18:00" }, tue: { from: "08:00", to: "18:00" }, wed: { from: "08:00", to: "18:00" }, thu: { from: "08:00", to: "18:00" }, fri: { from: "08:00", to: "18:00" }, sat: null, sun: null },
  });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const toggleVeh = (vid) => {
    set("enabledVehicles", form.enabledVehicles.includes(vid) ? form.enabledVehicles.filter(x => x !== vid) : [...form.enabledVehicles, vid]);
  };
  const toggleDay = (dk) => {
    setForm(f => ({
      ...f, availability: { ...f.availability, [dk]: f.availability[dk] ? null : { from: "08:00", to: "18:00" } }
    }));
  };
  const setDayTime = (dk, field, val) => {
    setForm(f => ({
      ...f, availability: { ...f.availability, [dk]: { ...f.availability[dk], [field]: val } }
    }));
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Input label={t.common.name} value={form.name} onChange={e => set("name", e.target.value)} />
        <Input label={t.common.surname} value={form.surname} onChange={e => set("surname", e.target.value)} />
        <Input label={t.common.phone} value={form.phone} onChange={e => set("phone", e.target.value)} />
        <Input label={t.common.email} value={form.email} onChange={e => set("email", e.target.value)} />
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-500 mb-2">{t.instructor.enabledVehicles}</label>
        <div className="flex flex-wrap gap-2">
          {vehicles.map(v => (
            <button key={v.id} onClick={() => toggleVeh(v.id)}
              className={`px-3 py-1.5 text-sm rounded-xl border transition-all ${form.enabledVehicles.includes(v.id) ? "bg-slate-800 text-white border-slate-800" : "border-slate-200 text-slate-600 hover:border-slate-400"}`}>
              {v.plate} ({v.brand} {v.model})
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-500 mb-2">{t.instructor.availability}</label>
        <div className="space-y-2">
          {dayKeys.map((dk, i) => (
            <div key={dk} className="flex items-center gap-3">
              <button onClick={() => toggleDay(dk)}
                className={`w-20 text-xs px-2 py-1.5 rounded-lg border transition-all text-center ${form.availability[dk] ? "bg-emerald-100 border-emerald-300 text-emerald-700" : "bg-slate-100 border-slate-200 text-slate-400"}`}>
                {dayNames[i]?.slice(0, 3)}
              </button>
              {form.availability[dk] && (
                <>
                  <input type="time" value={form.availability[dk].from} onChange={e => setDayTime(dk, "from", e.target.value)} className="px-2 py-1 rounded-lg border border-slate-300 text-sm" />
                  <span className="text-slate-400">—</span>
                  <input type="time" value={form.availability[dk].to} onChange={e => setDayTime(dk, "to", e.target.value)} className="px-2 py-1 rounded-lg border border-slate-300 text-sm" />
                </>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="flex gap-2 justify-end">
        <Btn variant="secondary" onClick={onCancel}>{t.common.cancel}</Btn>
        <Btn onClick={() => onSave(form)} disabled={!form.name || !form.surname}>{t.common.save}</Btn>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// VEHICLES
// ═══════════════════════════════════════════════════════════════════════════════
function Vehicles({ data, update }) {
  const [showForm, setShowForm] = useState(false);
  const [editVeh, setEditVeh] = useState(null);

  const saveVehicle = (v) => {
    if (v.id) {
      update(d => ({ ...d, vehicles: d.vehicles.map(x => x.id === v.id ? v : x) }));
    } else {
      update(d => ({ ...d, vehicles: [...d.vehicles, { ...v, id: uid() }] }));
    }
    setShowForm(false);
    setEditVeh(null);
  };

  return (
    <div className="max-w-4xl space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="font-semibold text-slate-800">{t.vehicle.title}</h2>
        <Btn onClick={() => { setEditVeh(null); setShowForm(true); }}><Icon name="plus" size={16} />{t.vehicle.newVehicle}</Btn>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.vehicles.map(v => (
          <Card key={v.id} className="p-5" onClick={() => { setEditVeh(v); setShowForm(true); }}>
            <div className="flex items-start justify-between mb-2">
              <div className="font-bold text-slate-800">{v.brand} {v.model}</div>
              <VehicleStatusBadge status={v.status} />
            </div>
            <div className="text-sm text-slate-600 mb-1 font-mono">{v.plate}</div>
            <div className="text-xs text-slate-500">{t.vehicle.types[v.type]}</div>
            <div className="flex gap-1 mt-2">
              {(v.licenseCategories || []).map(c => <Badge key={c} color="blue">{c}</Badge>)}
            </div>
          </Card>
        ))}
      </div>

      <Modal open={showForm} onClose={() => { setShowForm(false); setEditVeh(null); }} title={editVeh ? "Modifica Veicolo" : t.vehicle.newVehicle}>
        <VehicleForm vehicle={editVeh} onSave={saveVehicle} onCancel={() => { setShowForm(false); setEditVeh(null); }} />
      </Modal>
    </div>
  );
}

function VehicleForm({ vehicle, onSave, onCancel }) {
  const [form, setForm] = useState(vehicle || {
    plate: "", type: "car", brand: "", model: "", status: "active", licenseCategories: ["B"],
  });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const toggleCat = (c) => set("licenseCategories", form.licenseCategories.includes(c) ? form.licenseCategories.filter(x => x !== c) : [...form.licenseCategories, c]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Input label={t.vehicle.plate} value={form.plate} onChange={e => set("plate", e.target.value.toUpperCase())} />
        <Select label={t.vehicle.type} value={form.type} onChange={e => set("type", e.target.value)} options={Object.entries(t.vehicle.types).map(([k, v]) => ({ value: k, label: v }))} />
        <Input label={t.vehicle.brand} value={form.brand} onChange={e => set("brand", e.target.value)} />
        <Input label={t.vehicle.model} value={form.model} onChange={e => set("model", e.target.value)} />
      </div>
      <Select label={t.common.status} value={form.status} onChange={e => set("status", e.target.value)} options={Object.entries(t.vehicle.statuses).map(([k, v]) => ({ value: k, label: v }))} />
      <div>
        <label className="block text-xs font-medium text-slate-500 mb-2">{t.vehicle.licenseCategories}</label>
        <div className="flex flex-wrap gap-2">
          {LICENSE_CATS.map(c => (
            <button key={c} onClick={() => toggleCat(c)}
              className={`px-3 py-1.5 text-sm rounded-xl border transition-all ${form.licenseCategories.includes(c) ? "bg-slate-800 text-white border-slate-800" : "border-slate-200 text-slate-600 hover:border-slate-400"}`}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className="flex gap-2 justify-end">
        <Btn variant="secondary" onClick={onCancel}>{t.common.cancel}</Btn>
        <Btn onClick={() => onSave(form)} disabled={!form.plate || !form.brand}>{t.common.save}</Btn>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// EXAMS
// ═══════════════════════════════════════════════════════════════════════════════
function Exams({ data, update }) {
  const [showForm, setShowForm] = useState(false);

  const saveExam = (e) => {
    if (e.id) {
      update(d => ({ ...d, exams: d.exams.map(x => x.id === e.id ? e : x) }));
    } else {
      const attempt = data.exams.filter(x => x.clientId === e.clientId && x.type === e.type).length + 1;
      update(d => ({ ...d, exams: [...d.exams, { ...e, id: uid(), attempt }] }));
    }
    setShowForm(false);
  };

  const updateResult = (id, result) => {
    update(d => ({ ...d, exams: d.exams.map(e => e.id === id ? { ...e, result } : e) }));
  };

  const sorted = [...data.exams].sort((a, b) => new Date(b.date) - new Date(a.date));
  const getClient = id => data.clients.find(c => c.id === id);

  return (
    <div className="max-w-4xl space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="font-semibold text-slate-800">{t.exam.title}</h2>
        <Btn onClick={() => setShowForm(true)}><Icon name="plus" size={16} />{t.exam.newExam}</Btn>
      </div>

      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-slate-200 bg-slate-50">
            <th className="text-left p-3 font-medium text-slate-500">Candidato</th>
            <th className="text-left p-3 font-medium text-slate-500">Tipo</th>
            <th className="text-left p-3 font-medium text-slate-500">Data</th>
            <th className="text-left p-3 font-medium text-slate-500">Tentativo</th>
            <th className="text-left p-3 font-medium text-slate-500">Esito</th>
            <th className="p-3"></th>
          </tr></thead>
          <tbody className="divide-y divide-slate-100">
            {sorted.map(e => {
              const cl = getClient(e.clientId);
              return (
                <tr key={e.id} className="hover:bg-slate-50">
                  <td className="p-3 font-medium text-slate-800">{cl?.name} {cl?.surname}</td>
                  <td className="p-3"><Badge color={e.type === "theory" ? "blue" : "purple"}>{e.type === "theory" ? "Teoria" : "Pratica"}</Badge></td>
                  <td className="p-3 text-slate-600">{fmt(e.date)}</td>
                  <td className="p-3 text-slate-600">#{e.attempt}</td>
                  <td className="p-3"><ExamBadge result={e.result} /></td>
                  <td className="p-3">
                    {e.result === "pending" && (
                      <div className="flex gap-1">
                        <Btn variant="success" size="sm" onClick={() => updateResult(e.id, "passed")}>✓</Btn>
                        <Btn variant="danger" size="sm" onClick={() => updateResult(e.id, "failed")}>✗</Btn>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {sorted.length === 0 && <EmptyState icon="exams" text={t.common.noData} />}
      </Card>

      <Modal open={showForm} onClose={() => setShowForm(false)} title={t.exam.newExam}>
        <ExamForm clients={data.clients} onSave={saveExam} onCancel={() => setShowForm(false)} />
      </Modal>
    </div>
  );
}

function ExamForm({ clients, onSave, onCancel }) {
  const [form, setForm] = useState({ clientId: "", type: "theory", date: "", result: "pending" });
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-slate-500 mb-1">Candidato</label>
        <ClientSearch clients={clients} value={form.clientId} onChange={id => setForm(f => ({ ...f, clientId: id }))} />
      </div>
      <Select label="Tipo esame" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} options={[{ value: "theory", label: "Teoria" }, { value: "practical", label: "Pratica" }]} />
      <Input label="Data esame" type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
      <div className="flex gap-2 justify-end">
        <Btn variant="secondary" onClick={onCancel}>{t.common.cancel}</Btn>
        <Btn onClick={() => onSave(form)} disabled={!form.clientId || !form.date}>{t.common.save}</Btn>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PAYMENTS
// ═══════════════════════════════════════════════════════════════════════════════
function Payments({ data, update }) {
  const [showForm, setShowForm] = useState(false);

  const addPayment = (p) => {
    update(d => ({ ...d, payments: [...d.payments, { ...p, id: uid() }] }));
    setShowForm(false);
  };

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthPayments = data.payments.filter(p => new Date(p.date) >= monthStart);
  const monthIncome = monthPayments.reduce((s, p) => s + p.amount, 0);

  const clientBalances = useMemo(() => {
    return data.clients.map(c => {
      const paid = data.payments.filter(p => p.clientId === c.id).reduce((s, p) => s + p.amount, 0);
      return { ...c, paid, balance: (c.packageAmount || 0) - paid };
    }).filter(c => c.balance > 0).sort((a, b) => b.balance - a.balance);
  }, [data.clients, data.payments]);

  const getClient = id => data.clients.find(c => c.id === id);

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="font-semibold text-slate-800">{t.payment.title}</h2>
        <Btn onClick={() => setShowForm(true)}><Icon name="plus" size={16} />{t.payment.newPayment}</Btn>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <StatCard label={t.payment.monthlyIncome} value={money(monthIncome)} icon="payments" color="emerald" />
        <StatCard label={t.payment.pendingPayments} value={`${clientBalances.length} clienti`} icon="alert" color="amber" />
      </div>

      {/* Pending balances */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 bg-slate-50">
          <h3 className="font-medium text-slate-600 text-sm">Clienti con saldo in sospeso</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {clientBalances.map(c => (
            <div key={c.id} className="px-5 py-3 flex justify-between items-center">
              <div>
                <div className="font-medium text-sm text-slate-800">{c.name} {c.surname}</div>
                <div className="text-xs text-slate-500">Pacchetto: {money(c.packageAmount)} | Versato: {money(c.paid)}</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold text-red-600">{money(c.balance)}</div>
              </div>
            </div>
          ))}
          {clientBalances.length === 0 && <EmptyState icon="payments" text="Tutti i saldi sono regolari" />}
        </div>
      </Card>

      {/* Recent payments */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 bg-slate-50">
          <h3 className="font-medium text-slate-600 text-sm">Ultimi pagamenti</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {[...data.payments].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 15).map(p => {
            const cl = getClient(p.clientId);
            return (
              <div key={p.id} className="px-5 py-3 flex justify-between items-center text-sm">
                <div>
                  <div className="font-medium text-slate-800">{cl?.name} {cl?.surname}</div>
                  <div className="text-xs text-slate-500">{fmt(p.date)} • {t.payment.methods[p.method]}</div>
                </div>
                <span className="font-bold text-emerald-600">{money(p.amount)}</span>
              </div>
            );
          })}
        </div>
      </Card>

      <Modal open={showForm} onClose={() => setShowForm(false)} title={t.payment.newPayment}>
        <div className="space-y-4">
          <GlobalPaymentForm clients={data.clients} onSave={addPayment} onCancel={() => setShowForm(false)} />
        </div>
      </Modal>
    </div>
  );
}

function GlobalPaymentForm({ clients, onSave, onCancel }) {
  const [form, setForm] = useState({ clientId: "", date: new Date().toISOString().slice(0, 10), amount: "", method: "cash" });
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-slate-500 mb-1">{t.booking.selectClient}</label>
        <ClientSearch clients={clients} value={form.clientId} onChange={id => setForm(f => ({ ...f, clientId: id }))} />
      </div>
      <Input label={t.common.date} type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
      <Input label={`${t.payment.amount} (€)`} type="number" step="0.01" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
      <Select label={t.payment.method} value={form.method} onChange={e => setForm(f => ({ ...f, method: e.target.value }))} options={PAYMENT_METHODS.map(m => ({ value: m, label: t.payment.methods[m] }))} />
      <div className="flex gap-2 justify-end">
        <Btn variant="secondary" onClick={onCancel}>{t.common.cancel}</Btn>
        <Btn onClick={() => onSave({ ...form, amount: parseFloat(form.amount) || 0 })} disabled={!form.clientId || !form.amount}>{t.common.save}</Btn>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// REPORTS
// ═══════════════════════════════════════════════════════════════════════════════
function Reports({ data }) {
  const now = new Date();

  // Drives per instructor
  const drivesPerInstructor = data.instructors.map(i => ({
    name: `${i.name} ${i.surname}`,
    count: data.bookings.filter(b => b.instructorId === i.id).length,
  }));

  // Exam pass rate
  const finishedExams = data.exams.filter(e => e.result !== "pending");
  const passRate = finishedExams.length > 0 ? (finishedExams.filter(e => e.result === "passed").length / finishedExams.length * 100).toFixed(0) : 0;

  // Active vs completed
  const activeCount = data.clients.filter(c => c.practiceStatus === "active").length;
  const completedCount = data.clients.filter(c => c.practiceStatus === "completed").length;
  const suspendedCount = data.clients.filter(c => c.practiceStatus === "suspended").length;

  // Monthly income (last 6 months)
  const monthlyIncome = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    const income = data.payments.filter(p => { const pd = new Date(p.date); return pd >= d && pd <= end; }).reduce((s, p) => s + p.amount, 0);
    monthlyIncome.push({ month: d.toLocaleDateString("it-IT", { month: "short", year: "2-digit" }), income });
  }
  const maxIncome = Math.max(...monthlyIncome.map(m => m.income), 1);

  // Weekly drives (last 4 weeks)
  const weeklyDrives = [];
  for (let i = 3; i >= 0; i--) {
    const ws2 = addDays(startOfWeek(now), -i * 7);
    const we2 = addDays(ws2, 7);
    const count = data.bookings.filter(b => { const d2 = new Date(b.dateTime); return d2 >= ws2 && d2 < we2; }).length;
    weeklyDrives.push({ label: `Sett. ${fmt(ws2).slice(0, 5)}`, count });
  }
  const maxDrives = Math.max(...weeklyDrives.map(w => w.count), 1);

  return (
    <div className="max-w-5xl space-y-6">
      <h2 className="font-semibold text-slate-800">{t.report.title}</h2>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Drives per instructor */}
        <Card className="p-5">
          <h3 className="font-semibold text-sm text-slate-800 mb-4">{t.report.drivesPerInstructor}</h3>
          <div className="space-y-3">
            {drivesPerInstructor.map((d, i) => (
              <div key={i}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-700">{d.name}</span>
                  <span className="font-bold text-slate-800">{d.count}</span>
                </div>
                <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-slate-700 rounded-full transition-all" style={{ width: `${Math.max(2, (d.count / Math.max(...drivesPerInstructor.map(x => x.count), 1)) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Exam pass rate */}
        <Card className="p-5">
          <h3 className="font-semibold text-sm text-slate-800 mb-4">{t.report.examPassRate}</h3>
          <div className="flex items-center justify-center py-6">
            <div className="relative w-32 h-32">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#e2e8f0" strokeWidth="3" />
                <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#059669" strokeWidth="3" strokeDasharray={`${passRate} ${100 - passRate}`} strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-2xl font-bold text-slate-800">{passRate}%</div>
                <div className="text-xs text-slate-500">superati</div>
              </div>
            </div>
          </div>
          <div className="text-center text-sm text-slate-500">
            {finishedExams.filter(e => e.result === "passed").length} superati su {finishedExams.length} sostenuti
          </div>
        </Card>

        {/* Client status */}
        <Card className="p-5">
          <h3 className="font-semibold text-sm text-slate-800 mb-4">{t.report.activeVsCompleted}</h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-4 bg-emerald-50 rounded-xl">
              <div className="text-2xl font-bold text-emerald-700">{activeCount}</div>
              <div className="text-xs text-slate-500 mt-1">In corso</div>
            </div>
            <div className="p-4 bg-blue-50 rounded-xl">
              <div className="text-2xl font-bold text-blue-700">{completedCount}</div>
              <div className="text-xs text-slate-500 mt-1">Completati</div>
            </div>
            <div className="p-4 bg-amber-50 rounded-xl">
              <div className="text-2xl font-bold text-amber-700">{suspendedCount}</div>
              <div className="text-xs text-slate-500 mt-1">Sospesi</div>
            </div>
          </div>
        </Card>

        {/* Monthly income chart */}
        <Card className="p-5">
          <h3 className="font-semibold text-sm text-slate-800 mb-4">{t.report.incomePerPeriod}</h3>
          <div className="flex items-end gap-3 h-40">
            {monthlyIncome.map((m, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div className="text-[10px] font-bold text-slate-800">{money(m.income)}</div>
                <div className="w-full bg-emerald-500 rounded-t-lg transition-all" style={{ height: `${Math.max(4, (m.income / maxIncome) * 120)}px` }} />
                <div className="text-[10px] text-slate-500 mt-1">{m.month}</div>
              </div>
            ))}
          </div>
        </Card>

        {/* Weekly drives chart */}
        <Card className="p-5 lg:col-span-2">
          <h3 className="font-semibold text-sm text-slate-800 mb-4">{t.report.drivesPerPeriod}</h3>
          <div className="flex items-end gap-4 h-32">
            {weeklyDrives.map((w, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div className="text-sm font-bold text-slate-800">{w.count}</div>
                <div className="w-full bg-slate-700 rounded-t-lg transition-all" style={{ height: `${Math.max(4, (w.count / maxDrives) * 100)}px` }} />
                <div className="text-[10px] text-slate-500 mt-1">{w.label}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// SETTINGS
// ═══════════════════════════════════════════════════════════════════════════════
function Settings({ data, update, resetDemo }) {
  const [confirmReset, setConfirmReset] = useState(false);

  const setDayHours = (dk, field, val) => {
    update(d => ({
      ...d, operatingHours: { ...d.operatingHours, [dk]: { ...d.operatingHours[dk], [field]: val } }
    }));
  };
  const toggleDay = (dk) => {
    update(d => ({
      ...d, operatingHours: { ...d.operatingHours, [dk]: d.operatingHours[dk] ? null : { from: "08:00", to: "18:00" } }
    }));
  };

  return (
    <div className="max-w-2xl space-y-6">
      <h2 className="font-semibold text-slate-800">{t.settings.title}</h2>

      <Card className="p-5">
        <h3 className="font-semibold text-sm text-slate-800 mb-4">{t.settings.operatingHours}</h3>
        <p className="text-xs text-slate-500 mb-4">{t.settings.slotDuration}</p>
        <div className="space-y-2">
          {dayKeys.map((dk, i) => (
            <div key={dk} className="flex items-center gap-3">
              <button onClick={() => toggleDay(dk)}
                className={`w-24 text-xs px-3 py-2 rounded-lg border transition-all text-center font-medium ${data.operatingHours[dk] ? "bg-emerald-100 border-emerald-300 text-emerald-700" : "bg-slate-100 border-slate-200 text-slate-400"}`}>
                {dayNames[i]}
              </button>
              {data.operatingHours[dk] ? (
                <>
                  <input type="time" value={data.operatingHours[dk].from} onChange={e => setDayHours(dk, "from", e.target.value)} className="px-3 py-2 rounded-lg border border-slate-300 text-sm" />
                  <span className="text-slate-400">—</span>
                  <input type="time" value={data.operatingHours[dk].to} onChange={e => setDayHours(dk, "to", e.target.value)} className="px-3 py-2 rounded-lg border border-slate-300 text-sm" />
                </>
              ) : (
                <span className="text-xs text-slate-400 italic">Chiuso</span>
              )}
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="font-semibold text-sm text-slate-800 mb-3">{t.settings.resetDemo}</h3>
        {!confirmReset ? (
          <Btn variant="danger" onClick={() => setConfirmReset(true)}>{t.settings.resetDemo}</Btn>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-red-600">{t.settings.resetConfirm}</p>
            <div className="flex gap-2">
              <Btn variant="danger" onClick={() => { resetDemo(); setConfirmReset(false); }}>{t.common.confirm}</Btn>
              <Btn variant="secondary" onClick={() => setConfirmReset(false)}>{t.common.cancel}</Btn>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
