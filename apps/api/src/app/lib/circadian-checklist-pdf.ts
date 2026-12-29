// apps/api/src/app/lib/circadian-checklist-pdf.ts
// Generador de PDF Interactivo (AcroForm + imprimible) en 6 idiomas para el
// Módulo 5: Checklist Diario de Ejecución Circadiana (Plan 2 y Plan 3).

import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

export type SupportedCircadianPdfLang = 'es' | 'en' | 'fr' | 'it' | 'pt' | 'de';

const SUPPORTED_PDF_LANGS = new Set<SupportedCircadianPdfLang>([
  'es',
  'en',
  'fr',
  'it',
  'pt',
  'de',
]);

export function normalizeCircadianPdfLang(raw?: string | null): SupportedCircadianPdfLang {
  if (!raw) return 'es';
  const base = raw.toLowerCase().trim().split('-')[0] as SupportedCircadianPdfLang;
  return SUPPORTED_PDF_LANGS.has(base) ? base : 'es';
}

interface PdfBlockCopy {
  id: string;
  timeTitle: string;
  timeRange: string;
  accentColor: string;
  bgTint: string;
  milestones: string[];
  actions: string[];
}

interface PdfChecklistTranslation {
  libraryTitle: string;
  moduleTitle: string;
  subtitle: string;
  exclusiveBadge: string;
  memberLabel: string;
  weekOfLabel: string;
  colBlock: string;
  colMilestones: string;
  colActions: string;
  colDone: string;
  weeklyTrackerTitle: string;
  weeklyTrackerHint: string;
  weekDays: [string, string, string, string, string, string, string];
  motto: string;
  blocks: [PdfBlockCopy, PdfBlockCopy, PdfBlockCopy, PdfBlockCopy];
}

const PDF_COPY: Record<SupportedCircadianPdfLang, PdfChecklistTranslation> = {
  es: {
    libraryTitle: 'BIBLIOTECA AVANZADA DE BIOLOGÍA CIRCADIANA',
    moduleTitle: 'Módulo 5: Checklist Diario de Ejecución Circadiana',
    subtitle: 'Protocolos Maestros de Luz, Tiempo y Sincronización Celular — Plan 2 y Plan 3',
    exclusiveBadge: 'ÁREA PRIVADA · PLANES 2 Y 3',
    memberLabel: 'Miembro:',
    weekOfLabel: 'Fecha / Semana:',
    colBlock: 'Bloque Horario',
    colMilestones: 'Hito Biológico',
    colActions: 'Acción Práctica Obligatoria (Interactivo / Imprimible)',
    colDone: 'Bloque',
    weeklyTrackerTitle: 'Control Semanal de Consistencia Circadiana (7 Días)',
    weeklyTrackerHint: 'Marca cada día en que completes al menos 3 de los 4 bloques horarios:',
    weekDays: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
    motto: '"Tu comida, tu mejor medicina" — NEL Health Coach',
    blocks: [
      {
        id: 'morning',
        timeTitle: 'Mañana',
        timeRange: '06:00 – 10:00',
        accentColor: '#D97706',
        bgTint: '#FFFBEB',
        milestones: ['Pico de Cortisol (CAR)', 'Activación Dopaminérgica', 'Sincronización NSQ'],
        actions: [
          'Sal al aire libre 15–30 min (mín. 15, máx. 30) sin gafas ni cristales.',
          'Bebe 500 ml de agua filtrada con una pizca de sal marina (sal celta o del Himalaya).',
          'Realiza actividad física o movimiento bajo luz natural.',
          'Desayuno denso en proteínas y grasas saludables (si aplica).',
        ],
      },
      {
        id: 'midday',
        timeTitle: 'Mediodía / Tarde',
        timeRange: '12:00 – 17:00',
        accentColor: '#0284C7',
        bgTint: '#F0F9FF',
        milestones: ['Síntesis Vitamina D3', 'Melatonina Mitocondrial', 'Máxima Sensibilidad a Insulina'],
        actions: [
          'Expón la piel al sol 15–20 min sin protector solar (evitando eritema).',
          'Ingiere la comida principal (carbohidratos complejos aquí).',
          'Mantén la hidratación mineral activa durante este bloque.',
        ],
      },
      {
        id: 'sunset',
        timeTitle: 'Atardecer',
        timeRange: '17:30 – 19:30',
        accentColor: '#EA580C',
        bgTint: '#FFF7ED',
        milestones: ['Señal de Cierre del NSQ', 'Descenso de Temperatura'],
        actions: [
          'Contempla la puesta de sol al aire libre durante 10–20 min (mín. 10, máx. 20).',
          'Última ingesta calórica (cierre digestivo 3–5 h pre-sueño según alimento y metabolismo).',
          'Detén la ingesta de fluidos abundantes.',
        ],
      },
      {
        id: 'night',
        timeTitle: 'Noche',
        timeRange: '20:00 – Descanso',
        accentColor: '#3730A3',
        bgTint: '#EEF2FF',
        milestones: ['Secreción de Melatonina', 'Activación Glinfática', 'Fases REM / N3'],
        actions: [
          'Activa iluminación cálida/roja (<1500K); apaga luces de techo.',
          'Usa lentes Blue Blockers (400–550 nm) si usas pantallas.',
          'Ducha o baño tibio (38–40 °C) 90 minutos antes de dormir.',
          'Mantén la habitación a 16–19 °C y en oscuridad absoluta (<5 lux).',
        ],
      },
    ],
  },
  en: {
    libraryTitle: 'ADVANCED CIRCADIAN BIOLOGY LIBRARY',
    moduleTitle: 'Module 5: Daily Circadian Execution Checklist',
    subtitle: 'Master Protocols of Light, Timing & Cellular Synchronization — Plan 2 & Plan 3',
    exclusiveBadge: 'PRIVATE AREA · PLANS 2 & 3',
    memberLabel: 'Member:',
    weekOfLabel: 'Date / Week:',
    colBlock: 'Time Block',
    colMilestones: 'Biological Milestone',
    colActions: 'Mandatory Practical Actions (Interactive / Printable)',
    colDone: 'Block',
    weeklyTrackerTitle: '7-Day Circadian Consistency Tracker',
    weeklyTrackerHint: 'Check each day you complete at least 3 of the 4 daily time blocks:',
    weekDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    motto: '"Your food, your best medicine" — NEL Health Coach',
    blocks: [
      {
        id: 'morning',
        timeTitle: 'Morning',
        timeRange: '06:00 – 10:00',
        accentColor: '#D97706',
        bgTint: '#FFFBEB',
        milestones: ['Cortisol Awakening Peak (CAR)', 'Dopaminergic Activation', 'SCN Synchronization'],
        actions: [
          'Step outdoors for 15–30 min (min 15, max 30) without sunglasses or glass windows.',
          'Drink 500 ml of filtered water with a pinch of unrefined sea salt (Celtic or Himalayan salt).',
          'Perform physical activity or movement under natural daylight.',
          'Eat a breakfast rich in protein and healthy fats (if applicable).',
        ],
      },
      {
        id: 'midday',
        timeTitle: 'Midday / Afternoon',
        timeRange: '12:00 – 17:00',
        accentColor: '#0284C7',
        bgTint: '#F0F9FF',
        milestones: ['Vitamin D3 Synthesis', 'Mitochondrial Melatonin', 'Peak Insulin Sensitivity'],
        actions: [
          'Expose skin to midday sun 15–20 min without commercial sunscreen.',
          'Eat your main meal (place complex carbohydrates in this window).',
          'Keep mineral hydration active throughout this block.',
        ],
      },
      {
        id: 'sunset',
        timeTitle: 'Sunset',
        timeRange: '17:30 – 19:30',
        accentColor: '#EA580C',
        bgTint: '#FFF7ED',
        milestones: ['SCN Closing Signal', 'Core Temperature Drop'],
        actions: [
          'Watch the sunset outdoors for 10–20 min (min 10, max 20).',
          'Complete your last caloric intake (digestive cutoff 3–5 h pre-sleep by food & metabolism).',
          'Stop heavy fluid intake to prevent nocturia.',
        ],
      },
      {
        id: 'night',
        timeTitle: 'Night',
        timeRange: '20:00 – Sleep',
        accentColor: '#3730A3',
        bgTint: '#EEF2FF',
        milestones: ['Melatonin Secretion', 'Glymphatic Activation', 'REM / N3 Deep Phases'],
        actions: [
          'Switch to warm/red low lighting (<1500K); turn off overhead LEDs.',
          'Wear 100% Blue Blockers (400–550 nm) if viewing screens.',
          'Take a warm shower/bath (38–40 °C) 90 minutes before bed.',
          'Keep bedroom at 16–19 °C (60–67 °F) in complete darkness.',
        ],
      },
    ],
  },
  fr: {
    libraryTitle: 'BIBLIOTHÈQUE AVANCÉE DE BIOLOGIE CIRCADIENNE',
    moduleTitle: "Module 5 : Checklist Quotidienne d'Exécution Circadienne",
    subtitle: 'Protocoles Maîtres de Lumière, Temps et Synchronisation Cellulaire — Plans 2 et 3',
    exclusiveBadge: 'ESPACE PRIVÉ · PLANS 2 ET 3',
    memberLabel: 'Membre :',
    weekOfLabel: 'Date / Semaine :',
    colBlock: 'Bloc Horaire',
    colMilestones: 'Jalon Biologique',
    colActions: 'Actions Pratiques Obligatoires (Interactif / Imprimable)',
    colDone: 'Bloc',
    weeklyTrackerTitle: 'Suivi Hebdomadaire de Régularité Circadienne (7 Jours)',
    weeklyTrackerHint: 'Cochez chaque jour où vous validez au moins 3 des 4 blocs horaires :',
    weekDays: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
    motto: '« Votre alimentation, votre meilleur remède » — NEL Health Coach',
    blocks: [
      {
        id: 'morning',
        timeTitle: 'Matin',
        timeRange: '06:00 – 10:00',
        accentColor: '#D97706',
        bgTint: '#FFFBEB',
        milestones: ['Pic de Cortisol (CAR)', 'Activation Dopaminergique', 'Synchronisation NSQ'],
        actions: [
          "Sortez à l'extérieur 15–30 min (min. 15, max. 30) sans lunettes de soleil ni vitres.",
          "Buvez 500 ml d'eau filtrée avec une pincée de sel marin (sel celtique ou de l'Himalaya).",
          'Pratiquez une activité physique ou du mouvement sous lumière naturelle.',
          'Petit-déjeuner riche en protéines et graisses saines (si applicable).',
        ],
      },
      {
        id: 'midday',
        timeTitle: 'Midi / Après-midi',
        timeRange: '12:00 – 17:00',
        accentColor: '#0284C7',
        bgTint: '#F0F9FF',
        milestones: ['Synthèse Vitamine D3', 'Mélatonine Mitochondriale', "Sensibilité Maximale à l'Insuline"],
        actions: [
          'Exposez la peau au soleil 15–20 min sans écran solaire chimique.',
          'Prenez votre repas principal (glucides complexes dans ce créneau).',
          "Maintenez l'hydratation minérale active durant ce bloc.",
        ],
      },
      {
        id: 'sunset',
        timeTitle: 'Coucher du soleil',
        timeRange: '17:30 – 19:30',
        accentColor: '#EA580C',
        bgTint: '#FFF7ED',
        milestones: ['Signal de Fermeture NSQ', 'Baisse Thermique'],
        actions: [
          "Observez le coucher du soleil à l'extérieur pendant 10–20 min (min. 10, max. 20).",
          'Dernier apport calorique (arrêt digestif 3–5 h pré-sommeil selon aliment et métabolisme).',
          "Arrêtez la consommation abondante de liquides.",
        ],
      },
      {
        id: 'night',
        timeTitle: 'Nuit',
        timeRange: '20:00 – Repos',
        accentColor: '#3730A3',
        bgTint: '#EEF2FF',
        milestones: ['Sécrétion de Mélatonine', 'Activation Glymphatique', 'Phases REM / N3'],
        actions: [
          'Activez un éclairage chaud/rouge (<1500K) ; éteignez les plafonniers.',
          "Portez des lunettes Blue Blockers (400–550 nm) devant les écrans.",
          'Douche ou bain tiède (38–40 °C) 90 minutes avant de dormir.',
          "Gardez la chambre entre 16 et 19 °C et dans l'obscurité totale.",
        ],
      },
    ],
  },
  it: {
    libraryTitle: 'BIBLIOTECA AVANZATA DI BIOLOGIA CIRCADIANA',
    moduleTitle: 'Modulo 5: Checklist Giornaliera di Esecuzione Circadiana',
    subtitle: 'Protocolli Maestri di Luce, Tempo e Sincronizzazione Cellulare — Piani 2 e 3',
    exclusiveBadge: 'AREA PRIVATA · PIANI 2 E 3',
    memberLabel: 'Membro:',
    weekOfLabel: 'Data / Settimana:',
    colBlock: 'Fascia Oraria',
    colMilestones: 'Traguardo Biologico',
    colActions: 'Azioni Pratiche Obbligatorie (Interattivo / Stampabile)',
    colDone: 'Blocco',
    weeklyTrackerTitle: 'Monitoraggio Settimanale di Costanza Circadiana (7 Giorni)',
    weeklyTrackerHint: 'Spunta ogni giorno in cui completi almeno 3 delle 4 fasce orarie:',
    weekDays: ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'],
    motto: '"Il tuo cibo, la tua migliore medicina" — NEL Health Coach',
    blocks: [
      {
        id: 'morning',
        timeTitle: 'Mattina',
        timeRange: '06:00 – 10:00',
        accentColor: '#D97706',
        bgTint: '#FFFBEB',
        milestones: ['Picco di Cortisolo (CAR)', 'Attivazione Dopaminergica', 'Sincronizzazione NSQ'],
        actions: [
          "Esci all'aperto per 15–30 min (min. 15, max. 30) senza occhiali da sole né vetri.",
          'Bevi 500 ml di acqua filtrata con un pizzico di sale marino (sale celtico o dell’Himalaya).',
          'Svolgi attività fisica o movimento alla luce naturale.',
          'Colazione ricca di proteine e grassi sani (se prevista).',
        ],
      },
      {
        id: 'midday',
        timeTitle: 'Mezzogiorno / Pomeriggio',
        timeRange: '12:00 – 17:00',
        accentColor: '#0284C7',
        bgTint: '#F0F9FF',
        milestones: ['Sintesi Vitamina D3', 'Melatonina Mitocondriale', 'Massima Sensibilità Insulinica'],
        actions: [
          'Esponi la pelle al sole 15–20 min senza crema solare commerciale.',
          'Consuma il pasto principale (carboidrati complessi in questa finestra).',
          "Mantieni attiva l'idratazione minerale durante questo blocco.",
        ],
      },
      {
        id: 'sunset',
        timeTitle: 'Tramonto',
        timeRange: '17:30 – 19:30',
        accentColor: '#EA580C',
        bgTint: '#FFF7ED',
        milestones: ['Segnale di Chiusura NSQ', 'Calo della Temperatura'],
        actions: [
          "Osserva il tramonto all'aperto per 10–20 min (min. 10, max. 20).",
          "Ultimo pasto calorico (chiusura digestiva 3–5 h pre-sonno in base a cibo e metabolismo).",
          "Interrompi l'assunzione abbondante di liquidi.",
        ],
      },
      {
        id: 'night',
        timeTitle: 'Notte',
        timeRange: '20:00 – Riposo',
        accentColor: '#3730A3',
        bgTint: '#EEF2FF',
        milestones: ['Secrezione di Melatonina', 'Attivazione Glinfatica', 'Fasi REM / N3'],
        actions: [
          'Attiva luci calde/rosse basse (<1500K); spegni le luci a soffitto.',
          'Indossa occhiali Blue Blockers (400–550 nm) se usi schermi.',
          'Doccia o bagno tiepido (38–40 °C) 90 minuti prima di dormire.',
          'Mantieni la camera a 16–19 °C e nel buio assoluto.',
        ],
      },
    ],
  },
  pt: {
    libraryTitle: 'BIBLIOTECA AVANÇADA DE BIOLOGIA CIRCADIANA',
    moduleTitle: 'Módulo 5: Checklist Diário de Execução Circadiana',
    subtitle: 'Protocolos Mestres de Luz, Tempo e Sincronização Celular — Planos 2 e 3',
    exclusiveBadge: 'ÁREA PRIVADA · PLANOS 2 E 3',
    memberLabel: 'Membro:',
    weekOfLabel: 'Data / Semana:',
    colBlock: 'Bloco Horário',
    colMilestones: 'Marco Biológico',
    colActions: 'Ações Práticas Obrigatórias (Interativo / Imprimível)',
    colDone: 'Bloco',
    weeklyTrackerTitle: 'Controle Semanal de Consistência Circadiana (7 Dias)',
    weeklyTrackerHint: 'Marque cada dia em que concluir pelo menos 3 dos 4 blocos horários:',
    weekDays: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
    motto: '"Sua comida, seu melhor remédio" — NEL Health Coach',
    blocks: [
      {
        id: 'morning',
        timeTitle: 'Manhã',
        timeRange: '06:00 – 10:00',
        accentColor: '#D97706',
        bgTint: '#FFFBEB',
        milestones: ['Pico de Cortisol (CAR)', 'Ativação Dopaminérgica', 'Sincronização NSQ'],
        actions: [
          'Saia ao ar livre 15–30 min (mín. 15, máx. 30) sem óculos escuros nem janelas.',
          'Beba 500 ml de água filtrada com uma pitada de sal marinho (sal celta ou do Himalaia).',
          'Realize atividade física ou movimento sob luz natural.',
          'Café da manhã denso em proteínas e gorduras saudáveis (se aplicável).',
        ],
      },
      {
        id: 'midday',
        timeTitle: 'Meio-dia / Tarde',
        timeRange: '12:00 – 17:00',
        accentColor: '#0284C7',
        bgTint: '#F0F9FF',
        milestones: ['Síntese de Vitamina D3', 'Melatonina Mitocondrial', 'Máxima Sensibilidade à Insulina'],
        actions: [
          'Exponha a pele ao sol 15–20 min sem protetor solar comercial.',
          'Faça a refeição principal (carboidratos complexos neste bloco).',
          'Mantenha a hidratação mineral ativa durante este período.',
        ],
      },
      {
        id: 'sunset',
        timeTitle: 'Pôr do sol',
        timeRange: '17:30 – 19:30',
        accentColor: '#EA580C',
        bgTint: '#FFF7ED',
        milestones: ['Sinal de Encerramento NSQ', 'Queda de Temperatura'],
        actions: [
          'Contemple o pôr do sol ao ar livre durante 10–20 min (mín. 10, máx. 20).',
          'Última ingestão calórica (fechamento digestivo 3–5 h pré-sono conforme alimento e metabolismo).',
          'Interrompa a ingestão abundante de líquidos.',
        ],
      },
      {
        id: 'night',
        timeTitle: 'Noite',
        timeRange: '20:00 – Descanso',
        accentColor: '#3730A3',
        bgTint: '#EEF2FF',
        milestones: ['Secreção de Melatonina', 'Ativação Glinfática', 'Fases REM / N3'],
        actions: [
          'Ative iluminação quente/vermelha (<1500K); apague luzes de teto.',
          'Use óculos Blue Blockers (400–550 nm) se utilizar telas.',
          'Banho morno (38–40 °C) 90 minutos antes de dormir.',
          'Mantenha o quarto a 16–19 °C e em escuridão absoluta.',
        ],
      },
    ],
  },
  de: {
    libraryTitle: 'FORTGESCHRITTENE BIBLIOTHEK DER CIRCADIANEN BIOLOGIE',
    moduleTitle: 'Modul 5: Tägliche Circadiane Umsetzungs-Checkliste',
    subtitle: 'Meisterprotokolle für Licht, Zeit und Zelluläre Synchronisation — Plan 2 & Plan 3',
    exclusiveBadge: 'MITGLIEDERBEREICH · PLAN 2 & 3',
    memberLabel: 'Mitglied:',
    weekOfLabel: 'Datum / Woche:',
    colBlock: 'Zeitblock',
    colMilestones: 'Biologischer Meilenstein',
    colActions: 'Verbindliche Praktische Maßnahmen (Interaktiv / Druckbar)',
    colDone: 'Block',
    weeklyTrackerTitle: 'Wöchentlicher Circadianer Konstanz-Tracker (7 Tage)',
    weeklyTrackerHint: 'Markieren Sie jeden Tag, an dem mindestens 3 der 4 Zeitblöcke erfüllt wurden:',
    weekDays: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
    motto: '„Deine Nahrung, deine beste Medizin" — NEL Health Coach',
    blocks: [
      {
        id: 'morning',
        timeTitle: 'Morgen',
        timeRange: '06:00 – 10:00',
        accentColor: '#D97706',
        bgTint: '#FFFBEB',
        milestones: ['Cortisol-Aufwachreaktion (CAR)', 'Dopaminerge Aktivierung', 'SCN-Synchronisation'],
        actions: [
          '15–30 Min. (min. 15, max. 30) ins Freie ohne Sonnenbrille oder Fensterglas.',
          '500 ml gefiltertes Wasser mit einer Prise Meersalz (keltisches oder Himalayasalz) trinken.',
          'Körperliche Bewegung unter natürlichem Tageslicht ausführen.',
          'Protein- und fettreiches Frühstück einnehmen (falls zutreffend).',
        ],
      },
      {
        id: 'midday',
        timeTitle: 'Mittag / Nachmittag',
        timeRange: '12:00 – 17:00',
        accentColor: '#0284C7',
        bgTint: '#F0F9FF',
        milestones: ['Vitamin-D3-Synthese', 'Mitochondriales Melatonin', 'Maximale Insulinsensitivität'],
        actions: [
          'Haut 15–20 Min. ohne kommerzielle Sonnencreme der Mittagssonne aussetzen.',
          'Hauptmahlzeit einnehmen (komplexe Kohlenhydrate in diesem Fenster).',
          'Mineralische Hydratation in diesem Zeitblock aktiv aufrechterhalten.',
        ],
      },
      {
        id: 'sunset',
        timeTitle: 'Sonnenuntergang',
        timeRange: '17:30 – 19:30',
        accentColor: '#EA580C',
        bgTint: '#FFF7ED',
        milestones: ['SCN-Abschlusssignal', 'Kerntemperaturabfall'],
        actions: [
          'Sonnenuntergang 10–20 Min. (min. 10, max. 20) im Freien betrachten.',
          'Letzte Kalorienaufnahme (Verdauungsschluss 3–5 Std. vor Schlaf je nach Mahlzeit & Stoffwechsel).',
          'Größere Flüssigkeitszufuhr beenden.',
        ],
      },
      {
        id: 'night',
        timeTitle: 'Nacht',
        timeRange: '20:00 – Schlaf',
        accentColor: '#3730A3',
        bgTint: '#EEF2FF',
        milestones: ['Melatoninausschüttung', 'Glymphatische Aktivierung', 'REM- / N3-Tiefschlaf'],
        actions: [
          'Warmes/rotes tiefes Licht (<1500K) aktivieren; Deckenlichter ausschalten.',
          'Blue-Blocker-Brille (400–550 nm) bei Bildschirmnutzung tragen.',
          'Warmes Bad / warme Dusche (38–40 °C) 90 Minuten vor dem Schlafen.',
          'Schlafzimmer bei 16–19 °C und völliger Dunkelheit halten.',
        ],
      },
    ],
  },
};

function resolveFontPaths(): { regular: string | null; bold: string | null } {
  const reg = path.join(process.cwd(), 'src', 'app', 'lib', 'pdf-fonts', 'noto-sans-v27-latin-regular.ttf');
  const bld = path.join(process.cwd(), 'src', 'app', 'lib', 'pdf-fonts', 'NotoSans-Bold.ttf');
  if (fs.existsSync(reg) && fs.existsSync(bld)) {
    return { regular: reg, bold: bld };
  }
  return { regular: null, bold: null };
}

function resolveLogoPath(): string | null {
  const logoPath = path.join(process.cwd(), 'public', 'images', 'logo1.png');
  return fs.existsSync(logoPath) ? logoPath : null;
}

export interface GenerateCircadianChecklistPdfOptions {
  lang?: string | null;
  clientName?: string | null;
  activePlanName?: string | null;
  dateKey?: string | null;
  checkedItemIds?: string[];
}

export function generateCircadianChecklistPDF(
  options: GenerateCircadianChecklistPdfOptions = {}
): Promise<Buffer> {
  const lang = normalizeCircadianPdfLang(options.lang);
  const copy = PDF_COPY[lang];
  const checkedSet = new Set<string>(options.checkedItemIds || []);

  return new Promise((resolve, reject) => {
    try {
      const PAGE_WIDTH = 612;
      const PAGE_HEIGHT = 792;
      const MARGIN_X = 34;
      const USABLE_W = PAGE_WIDTH - MARGIN_X * 2; // 544

      const doc = new PDFDocument({
        size: 'LETTER',
        margins: { top: 28, bottom: 20, left: MARGIN_X, right: MARGIN_X },
        info: {
          Title: `${copy.libraryTitle} — ${copy.moduleTitle}`,
          Author: 'NEL Health Coach — Manuel Martínez',
          Subject: copy.subtitle,
        },
        autoFirstPage: true,
      });

      const buffers: Buffer[] = [];
      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      // Registrar tipografía Unicode si está disponible
      const fonts = resolveFontPaths();
      let fontRegular = 'Helvetica';
      let fontBold = 'Helvetica-Bold';
      if (fonts.regular && fonts.bold) {
        try {
          doc.registerFont('NotoRegular', fonts.regular);
          doc.registerFont('NotoBold', fonts.bold);
          fontRegular = 'NotoRegular';
          fontBold = 'NotoBold';
        } catch {
          fontRegular = 'Helvetica';
          fontBold = 'Helvetica-Bold';
        }
      }

      // Inicializar AcroForm para casillas interactivas rellenables desde móvil/escritorio
      doc.font(fontRegular);
      let hasAcroForm = false;
      try {
        doc.initForm();
        hasAcroForm = true;
      } catch {
        hasAcroForm = false;
      }

      // ── 1. HEADER BANNER CORPORATIVO NELHEALTHCOACH ──
      doc.save().rect(0, 0, PAGE_WIDTH, 22).fill('#009DDC').restore();
      doc.save().rect(0, 22, PAGE_WIDTH, 66).fill('#005B8C').restore();

      doc.font(fontBold).fontSize(8).fillColor('#E0F2FE');
      doc.text(copy.exclusiveBadge, MARGIN_X, 6, { width: USABLE_W, align: 'right' });

      const logoPath = resolveLogoPath();
      let titleX = MARGIN_X;
      if (logoPath) {
        try {
          doc.image(logoPath, MARGIN_X, 31, { width: 82 });
          titleX = MARGIN_X + 94;
        } catch {
          titleX = MARGIN_X;
        }
      }

      const headerTextW = PAGE_WIDTH - MARGIN_X - titleX;
      doc.font(fontBold).fontSize(11).fillColor('#BAE6FD');
      doc.text(copy.libraryTitle, titleX, 29, { width: headerTextW });

      doc.font(fontBold).fontSize(14).fillColor('#FFFFFF');
      doc.text(copy.moduleTitle, titleX, 45, { width: headerTextW });

      doc.font(fontRegular).fontSize(8.5).fillColor('#E0F2FE');
      doc.text(copy.subtitle, titleX, 65, { width: headerTextW });

      // ── 2. BARRA DE MIEMBRO Y FECHA (CON CAMPOS RELLENABLES) ──
      let y = 98;
      doc.save().roundedRect(MARGIN_X, y, USABLE_W, 26, 5).fillAndStroke('#F8FAFC', '#CBD5E1').restore();

      doc.font(fontBold).fontSize(8.5).fillColor('#0F172A');
      doc.text(copy.memberLabel, MARGIN_X + 10, y + 8);

      const memberVal = [options.clientName?.trim(), options.activePlanName?.trim()]
        .filter(Boolean)
        .join(' · ');

      if (hasAcroForm) {
        try {
          doc.formText('member_name', MARGIN_X + 62, y + 5, 225, 16, {
            value: memberVal || '',
            fontSize: 8.5,
          });
        } catch {
          doc.font(fontRegular).fontSize(8.5).fillColor('#334155').text(memberVal || '__________________________', MARGIN_X + 62, y + 8);
        }
      } else {
        doc.font(fontRegular).fontSize(8.5).fillColor('#334155').text(memberVal || '__________________________', MARGIN_X + 62, y + 8);
      }

      doc.font(fontBold).fontSize(8.5).fillColor('#0F172A');
      doc.text(copy.weekOfLabel, MARGIN_X + 305, y + 8);

      if (hasAcroForm) {
        try {
          doc.formText('target_date', MARGIN_X + 392, y + 5, 140, 16, {
            value: options.dateKey || '',
            fontSize: 8.5,
          });
        } catch {
          doc.font(fontRegular).fontSize(8.5).fillColor('#334155').text(options.dateKey || '____ / ____ / ______', MARGIN_X + 392, y + 8);
        }
      } else {
        doc.font(fontRegular).fontSize(8.5).fillColor('#334155').text(options.dateKey || '____ / ____ / ______', MARGIN_X + 392, y + 8);
      }

      y += 34;

      // ── 3. ENCABEZADO DE TABLA DEL CHECKLIST ──
      const COL1_W = 104; // Bloque horario
      const COL2_W = 132; // Hito biológico
      const COL4_W = 46;  // Estado general del bloque
      const COL3_W = USABLE_W - COL1_W - COL2_W - COL4_W; // 262 - Acciones

      doc.save().roundedRect(MARGIN_X, y, USABLE_W, 22, 4).fill('#0F172A').restore();
      doc.font(fontBold).fontSize(8).fillColor('#FFFFFF');
      doc.text(copy.colBlock, MARGIN_X + 8, y + 6, { width: COL1_W - 12 });
      doc.text(copy.colMilestones, MARGIN_X + COL1_W + 6, y + 6, { width: COL2_W - 12 });
      doc.text(copy.colActions, MARGIN_X + COL1_W + COL2_W + 6, y + 6, { width: COL3_W - 12 });
      doc.text(copy.colDone, MARGIN_X + COL1_W + COL2_W + COL3_W, y + 6, {
        width: COL4_W,
        align: 'center',
      });

      y += 26;

      // Mapear IDs canónicos por bloque para pre-marcar si el cliente ya completó acciones hoy
      const canonicalIdsByBlock: Record<string, string[]> = {
        morning: ['morning_sun', 'morning_water', 'morning_movement', 'morning_breakfast'],
        midday: ['midday_sun', 'midday_meal', 'midday_hydration'],
        sunset: ['sunset_gaze', 'sunset_fasting', 'sunset_fluids'],
        night: ['night_lights', 'night_blockers', 'night_shower', 'night_bedroom'],
      };

      // ── 4. FILAS DE LOS 4 BLOQUES HORARIOS ──
      for (const block of copy.blocks) {
        const rowH = block.actions.length === 4 ? 116 : 94;
        const x1 = MARGIN_X;
        const x2 = x1 + COL1_W;
        const x3 = x2 + COL2_W;
        const x4 = x3 + COL3_W;

        // Fondo suave + barra lateral de color del bloque
        doc.save().roundedRect(x1, y, USABLE_W, rowH, 6).fillAndStroke(block.bgTint, '#CBD5E1').restore();
        doc.save().rect(x1, y, 5, rowH).fill(block.accentColor).restore();

        // Líneas divisorias verticales
        doc
          .save()
          .moveTo(x2, y)
          .lineTo(x2, y + rowH)
          .moveTo(x3, y)
          .lineTo(x3, y + rowH)
          .moveTo(x4, y)
          .lineTo(x4, y + rowH)
          .lineWidth(0.6)
          .strokeColor('#CBD5E1')
          .stroke()
          .restore();

        // Columna 1: Bloque Horario
        doc.font(fontBold).fontSize(10).fillColor(block.accentColor);
        doc.text(block.timeTitle, x1 + 11, y + 14, { width: COL1_W - 16 });
        doc.font(fontBold).fontSize(8.5).fillColor('#334155');
        doc.text(`(${block.timeRange})`, x1 + 11, doc.y + 2, { width: COL1_W - 16 });

        // Columna 2: Hitos Biológicos
        let my = y + 12;
        for (const milestone of block.milestones) {
          doc.font(fontBold).fontSize(7.8).fillColor('#1E293B');
          doc.text(`• ${milestone}`, x2 + 7, my, { width: COL2_W - 14, lineGap: 1 });
          my = doc.y + 4;
        }

        // Columna 3: Acciones Prácticas Obligatorias con checkbox individual
        const itemIds = canonicalIdsByBlock[block.id] || [];
        let ay = y + 10;
        block.actions.forEach((actionText, idx) => {
          const itemId = itemIds[idx] || `${block.id}_${idx}`;
          const isChecked = checkedSet.has(itemId);
          const boxX = x3 + 8;
          const boxY = ay + 1;

          // Borde imprimible nítido
          doc.save().roundedRect(boxX, boxY, 11, 11, 2).fillAndStroke('#FFFFFF', block.accentColor).restore();

          if (hasAcroForm) {
            try {
              doc.formCheckbox(`chk_${itemId}`, boxX + 0.5, boxY + 0.5, 10, 10, {
                checked: isChecked,
              });
            } catch {
              if (isChecked) {
                doc.font(fontBold).fontSize(8).fillColor(block.accentColor).text('X', boxX + 2.5, boxY + 1);
              }
            }
          } else if (isChecked) {
            doc.font(fontBold).fontSize(8).fillColor(block.accentColor).text('X', boxX + 2.5, boxY + 1);
          }

          doc.font(fontRegular).fontSize(8).fillColor('#0F172A');
          doc.text(actionText, boxX + 16, ay, {
            width: COL3_W - 30,
            lineGap: 0.5,
          });
          ay = Math.max(doc.y + 4, boxY + 16);
        });

        // Columna 4: Casilla maestra del bloque horario [ ]
        const allBlockChecked =
          itemIds.length > 0 && itemIds.every((itemId) => checkedSet.has(itemId));
        const masterSize = 16;
        const masterX = x4 + (COL4_W - masterSize) / 2;
        const masterY = y + (rowH - masterSize) / 2;

        doc
          .save()
          .roundedRect(masterX, masterY, masterSize, masterSize, 3)
          .lineWidth(1.2)
          .fillAndStroke('#FFFFFF', block.accentColor)
          .restore();

        if (hasAcroForm) {
          try {
            doc.formCheckbox(`chk_block_${block.id}`, masterX + 1, masterY + 1, masterSize - 2, masterSize - 2, {
              checked: allBlockChecked,
            });
          } catch {
            // Borde imprimible ya dibujado
          }
        }

        y += rowH + 6;
      }

      // ── 5. TRACKER SEMANAL DE 7 DÍAS ──
      y += 2;
      const weeklyH = 54;
      doc.save().roundedRect(MARGIN_X, y, USABLE_W, weeklyH, 6).fillAndStroke('#F8FAFC', '#CBD5E1').restore();

      doc.font(fontBold).fontSize(8.8).fillColor('#005B8C');
      doc.text(copy.weeklyTrackerTitle, MARGIN_X + 12, y + 7, { width: USABLE_W - 24 });

      doc.font(fontRegular).fontSize(7.5).fillColor('#475569');
      doc.text(copy.weeklyTrackerHint, MARGIN_X + 12, y + 19, { width: USABLE_W - 24 });

      const daySlotW = (USABLE_W - 24) / 7;
      copy.weekDays.forEach((dayLabel, idx) => {
        const dx = MARGIN_X + 12 + idx * daySlotW;
        const dy = y + 33;
        doc.save().roundedRect(dx, dy, 12, 12, 2).fillAndStroke('#FFFFFF', '#005B8C').restore();
        if (hasAcroForm) {
          try {
            doc.formCheckbox(`chk_weekday_${idx + 1}`, dx + 0.5, dy + 0.5, 11, 11, {
              checked: false,
            });
          } catch {
            // Borde ya dibujado
          }
        }
        doc.font(fontBold).fontSize(8).fillColor('#1E293B').text(dayLabel, dx + 16, dy + 1.5);
      });

      // ── 6. FOOTER INSTITUCIONAL (SIN SALTO DE PÁGINA EXTRA) ──
      const oldBottom = doc.page.margins.bottom;
      doc.page.margins.bottom = -100;

      const footerH = 44;
      const footerY = PAGE_HEIGHT - footerH;
      doc.save().rect(0, footerY, PAGE_WIDTH, footerH).fill('#263238').restore();

      doc.font(fontBold).fontSize(9).fillColor('#38BDF8');
      doc.text(copy.motto, 0, footerY + 8, { width: PAGE_WIDTH, align: 'center' });

      doc.font(fontRegular).fontSize(7.2).fillColor('#E2E8F0');
      doc.text(
        'NELHEALTHCOACH LLC  ·  33450 Shifting Sands Trail, Cathedral City, CA 92234  ·  SMS/WhatsApp: +1 (760) 879 2821  ·  www.nelhealthcoach.com',
        0,
        footerY + 23,
        { width: PAGE_WIDTH, align: 'center' }
      );

      doc.page.margins.bottom = oldBottom;
      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
