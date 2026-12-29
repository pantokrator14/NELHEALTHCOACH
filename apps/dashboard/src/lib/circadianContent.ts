// apps/dashboard/src/lib/circadianContent.ts
// Contenido didáctico completo en 6 idiomas (es, en, fr, it, pt, de) para la
// Biblioteca Avanzada de Biología Circadiana (Plan 2 y Plan 3).
// Importado exclusivamente en /dashboard/circadian para no incrementar el bundle del resto del dashboard.

import type {
  BlueLightCascadeLabels,
  MasterClockDiagramLabels,
  MetabolicSplitLabels,
  TemperatureCurveLabels,
} from '@/components/dashboard/CircadianDiagrams';

export type CircadianLocale = 'es' | 'en' | 'fr' | 'it' | 'pt' | 'de';
export type CircadianLessonKey = 'intro' | 'mod1' | 'mod2' | 'mod3' | 'mod4' | 'mod5';
export type CircadianBlockKey = 'morning' | 'midday' | 'sunset' | 'night';

export function resolveCircadianLocale(raw?: string | null): CircadianLocale {
  const base = (raw || 'es').toLowerCase().trim().split('-')[0];
  if (base === 'en' || base === 'fr' || base === 'it' || base === 'pt' || base === 'de') {
    return base;
  }
  return 'es';
}

export interface CircadianCalloutItem {
  title: string;
  text: string;
}

export interface CircadianSectionCard {
  badge?: string;
  title: string;
  lead?: string;
  mechanismsTitle?: string;
  mechanisms?: CircadianCalloutItem[];
  protocolTitle?: string;
  protocolSteps?: string[];
  practicalNote?: CircadianCalloutItem;
  accent: 'amber' | 'sky' | 'orange' | 'indigo' | 'emerald' | 'rose';
}

export interface CircadianChecklistBlockContent {
  id: CircadianBlockKey;
  title: string;
  hours: string;
  accent: 'amber' | 'sky' | 'orange' | 'indigo';
  milestones: string[];
  items: Array<{
    id: string;
    label: string;
  }>;
}

export interface CircadianLocaleBundle {
  ui: {
    pageTitle: string;
    exclusiveBadge: string;
    coachPreviewBadge: string;
    coachPreviewBanner: string;
    heroTitle: string;
    heroSubtitle: string;
    downloadPdfBtn: string;
    downloadingPdfBtn: string;
    lessonsProgressLabel: string;
    todayExecutionLabel: string;
    streakLabel: string;
    streakValue: (days: number) => string;
    weeklyAdherenceLabel: string;
    markLessonDone: string;
    lessonCompletedBtn: string;
    prevLesson: string;
    nextLesson: string;
    backToDashboard: string;
    motto: string;
    brandAuthor: string;
    selectDayLabel: string;
    todayTag: string;
    completeAllBlockBtn: string;
    blockCompletedBadge: string;
    milestonesHeading: string;
    actionsHeading: string;
    saveErrorToast: string;
    pdfErrorToast: string;
    liveBlockEyebrow: string;
    liveBlockNowBadge: string;
    liveBlockNextBadge: string;
    liveBlockActionBtn: string;
    liveBlockProgressLabel: (done: number, total: number) => string;
    ecosystemEyebrow: string;
    ecosystemTitle: string;
    ecosystemSubtitle: string;
    ecosystemRecipesTitle: string;
    ecosystemRecipesDesc: string;
    ecosystemExercisesTitle: string;
    ecosystemExercisesDesc: string;
    ecosystemScannerTitle: string;
    ecosystemScannerDesc: string;
  };
  tabs: Record<CircadianLessonKey, { shortLabel: string; title: string; readTime: string }>;
  diagrams: {
    masterClock: MasterClockDiagramLabels;
    blueLight: BlueLightCascadeLabels;
    metabolicSplit: MetabolicSplitLabels;
    tempCurve: TemperatureCurveLabels;
  };
  intro: {
    paragraphs: string[];
    zeitgebersTitle: string;
    zeitgebers: CircadianCalloutItem[];
    disruptionTitle: string;
    disruptionSubtitle: string;
    disruptionConsequences: CircadianCalloutItem[];
  };
  mod1: {
    lead: string;
    cards: CircadianSectionCard[];
  };
  mod2: {
    enemyTitle: string;
    enemyLead: string;
    pathophysiologyTitle: string;
    pathophysiologyBullets: string[];
    protocolTitle: string;
    protocolLead: string;
    protocolCards: CircadianCalloutItem[];
    clinicalNote: CircadianCalloutItem;
  };
  mod3: {
    lead: string;
    premiseHighlight: string;
    cards: CircadianSectionCard[];
  };
  mod4: {
    cards: CircadianSectionCard[];
  };
  mod5: {
    lead: string;
    blocks: CircadianChecklistBlockContent[];
  };
}

const ES_BUNDLE: CircadianLocaleBundle = {
  ui: {
    pageTitle: 'Biblioteca Avanzada de Biología Circadiana - NELHEALTHCOACH',
    exclusiveBadge: 'Área Privada · Plan 2 y Plan 3',
    coachPreviewBadge: 'Vista de Asesor (Solo lectura)',
    coachPreviewBanner:
      'Estás visualizando la Biblioteca Avanzada de Biología Circadiana en modo referencia para asesores. Los suscriptores activos de los Planes 2 y 3 registran aquí su progreso diario.',
    heroTitle: 'Biblioteca Avanzada de Biología Circadiana',
    heroSubtitle: 'Protocolos Maestros de Luz, Tiempo y Sincronización Celular — NEL Health Coach',
    downloadPdfBtn: 'Descargar Checklist PDF Interactivo',
    downloadingPdfBtn: 'Generando PDF...',
    lessonsProgressLabel: 'Progreso de Lectura',
    todayExecutionLabel: 'Ejecución Hoy',
    streakLabel: 'Racha Circadiana',
    streakValue: (d) => (d === 1 ? '1 día' : `${d} días`),
    weeklyAdherenceLabel: 'Adherencia 7d',
    markLessonDone: 'Marcar lección como completada',
    lessonCompletedBtn: 'Lección completada',
    prevLesson: 'Lección anterior',
    nextLesson: 'Siguiente lección',
    backToDashboard: 'Volver al Inicio',
    motto: '«Tu comida, tu mejor medicina»',
    brandAuthor: 'NEL Health Coach · Manuel Martínez',
    selectDayLabel: 'Registro de los últimos 7 días (tu zona horaria local):',
    todayTag: 'Hoy',
    completeAllBlockBtn: 'Marcar bloque completo',
    blockCompletedBadge: 'Bloque sincronizado',
    milestonesHeading: 'Hitos Biológicos',
    actionsHeading: 'Acciones Prácticas Obligatorias',
    saveErrorToast: 'No se pudo guardar el progreso. Inténtalo de nuevo.',
    pdfErrorToast: 'No se pudo descargar el PDF interactivo.',
    liveBlockEyebrow: 'Tu Bloque Biológico Ahora',
    liveBlockNowBadge: 'Ventana activa',
    liveBlockNextBadge: 'Próxima ventana',
    liveBlockActionBtn: 'Ir al checklist del bloque',
    liveBlockProgressLabel: (done, total) => `${done} de ${total} hábitos sincronizados hoy`,
    ecosystemEyebrow: 'Ecosistema NEL Health Coach',
    ecosystemTitle: 'Conecta tu Ritmo Circadiano con tu Rutina Diaria',
    ecosystemSubtitle: 'La biología circadiana potencia cada pilar de tu transformación: alinea luz, horario de comidas, movimiento y elección real de alimentos.',
    ecosystemRecipesTitle: 'Recetas Personalizadas',
    ecosystemRecipesDesc: 'Alinea tus comidas con tu ventana solar y cierre digestivo.',
    ecosystemExercisesTitle: 'Plan de Ejercicios',
    ecosystemExercisesDesc: 'Sincroniza el movimiento para potenciar sensibilidad a la insulina y sueño.',
    ecosystemScannerTitle: 'Escáner Nutricional',
    ecosystemScannerDesc: 'Evalúa la calidad de tu plato según tu ventana metabólica.',
  },
  tabs: {
    intro: { shortLabel: 'Introducción', title: 'El Reloj Maestro y los Relojes Periféricos', readTime: '4 min' },
    mod1: { shortLabel: 'Módulo 1', title: 'Arquitectura de la Luz Solar', readTime: '5 min' },
    mod2: { shortLabel: 'Módulo 2', title: 'Higiene Lumínica Nocturna y Melatonina', readTime: '5 min' },
    mod3: { shortLabel: 'Módulo 3', title: 'Crononutrición y Ventanas Metabólicas', readTime: '5 min' },
    mod4: { shortLabel: 'Módulo 4', title: 'Termorregulación, Hidratación y Descanso', readTime: '4 min' },
    mod5: { shortLabel: 'Módulo 5 · Checklist', title: 'Checklist Diario de Ejecución Circadiana', readTime: 'Tracker' },
  },
  diagrams: {
    masterClock: {
      title: 'Arquitectura Jerárquica del Sistema Circadiano',
      sunlight: 'LUZ SOLAR (Espectrometría Ocular)',
      iprgc: 'Fotorreceptores Retinianos ipRGC (Melanopsina)',
      scnTitle: 'NÚCLEO SUPRAQUIASMÁTICO (NSQ)',
      scnBadge: 'Reloj Maestro · ~20,000 Neuronas (Hipotálamo)',
      liver: 'Hígado',
      liverSub: 'Metabolismo y Glucógeno',
      pancreas: 'Páncreas',
      pancreasSub: 'Secreción de Insulina',
      gut: 'Intestino',
      gutSub: 'Microbiota y Absorción',
      peripheralBadge: 'Relojes Periféricos Tisulares y Mitocondriales',
      foodZeitgebers: 'ALIMENTACIÓN · TEMPERATURA · MOVIMIENTO (Zeitgebers)',
      genesBadge: 'Genes Reloj: CLOCK · BMAL1 · PER · CRY',
    },
    blueLight: {
      title: 'Impacto Fisiopatológico de la Luz Azul en el Ciclo de Sueño',
      step1: 'Luz Azul Nocturna Artificial (LED / Pantallas)',
      step1Wave: '450–480 nm',
      step2: 'Estimulación de Melanopsina en Células ipRGC',
      step3: 'Inhibición Inmediata en la Glándula Pineal',
      step4: 'Supresión Aguda de la Melatonina',
      step4Tag: 'Hasta por 2 horas (120 min)',
      step5: 'Fragmentación del Sueño Profundo (Fase N3)',
      step5Tag: 'Pérdida de ondas Delta',
    },
    metabolicSplit: {
      title: 'Eficiencia Metabólica: Día vs. Noche',
      solarTitle: 'FASE SOLAR (Mañana – Mediodía)',
      solarWindow: 'Óptimo Metabólico',
      solarBullets: [
        'Mayor sensibilidad tisular a la insulina (pico de receptores GLUT4)',
        'Alta tolerancia celular a la glucosa y máxima eficiencia pancreática',
        'Vaciamiento gástrico activo y termogénesis eficiente',
      ],
      nightTitle: 'FASE NOCTURNA (Tarde – Noche)',
      nightWindow: 'Cierre Metabólico',
      nightBullets: [
        'Resistencia fisiológica a la insulina (antagonismo melatonina–insulina)',
        'Menor secreción pancreática de insulina ante carbohidratos',
        'Digestión lenta, hiperglucemia prolongada y acumulación visceral',
      ],
    },
    tempCurve: {
      title: 'Curva Circadiana de Temperatura Central y Sueño Profundo',
      dayPlateau: 'Meseta Diurna (37.0 °C)',
      warmShowerTrigger: 'Ducha Tibia 38–40 °C (-90 min)',
      nadirLabel: 'NADIR TÉRMICO (36.0 °C)',
      nadirHours: '04:00 – 05:00 AM · Máxima Reparación',
      morningPeak: 'Pico Matutino (CAR)',
      dropBadge: 'Descenso requerido: ~1 °C (2 °F)',
    },
  },
  intro: {
    paragraphs: [
      'La biología humana no opera en el vacío; funciona guiada por una orquesta biológica perfectamente coordinada de 24 horas. El director de esta orquesta es el Núcleo Supraquiasmático (NSQ), una estructura anatómica compuesta por aproximadamente 20,000 neuronas situada en el hipotálamo, justo por encima del quiasma óptico.',
      'Mientras que el NSQ lee el tiempo a través de la espectrometría de la luz que llega a los ojos, casi todos los órganos y tejidos —incluyendo el hígado, el páncreas, el tracto gastrointestinal y las mitocondrias— poseen relojes periféricos regidos por la expresión periódica de genes de reloj (CLOCK, BMAL1, PER, CRY).',
    ],
    zeitgebersTitle: 'Los 3 Zeitgebers Primarios («Dadores de Tiempo» Evolutivos)',
    zeitgebers: [
      { title: '1. Luz', text: 'La señal fotónica primaria que calibra directamente el ritmo central en el hipotálamo.' },
      { title: '2. Alimentación (Ingesta de nutrientes)', text: 'El temporizador clave que sincroniza los órganos metabólicos y tejidos periféricos.' },
      { title: '3. Temperatura y Movimiento', text: 'Moduladores sistémicos del tono neurológico, autonómico y muscular.' },
    ],
    disruptionTitle: 'Cronodisrupción: Cuando el Reloj Central y los Periféricos se Desacoplan',
    disruptionSubtitle:
      'Cuando existe una desincronización entre la señal de luz recibida por el NSQ y la ingesta de nutrientes procesada por los relojes periféricos, las consecuencias metabólicas son profundas e independientes de las calorías de la dieta:',
    disruptionConsequences: [
      {
        title: 'Bloqueo de la Lipólisis',
        text: 'La alteración de los ritmos de cortisol y la falta de supresión nocturna de la glucogenólisis impiden el acceso eficiente a las reservas de grasa corporal.',
      },
      {
        title: 'Elevación del Cortisol Basal',
        text: 'La ausencia de un pico fotónico matutino desplaza la curva de cortisol hacia la tarde y la noche, generando catabolismo muscular e inflamación crónica de bajo grado.',
      },
      {
        title: 'Resistencia a la Insulina',
        text: 'La ingesta fuera de la ventana lumínica óptima reduce la sensibilidad celular a la glucosa de forma fisiológica, independientemente de la calidad del alimento.',
      },
      {
        title: 'Destrucción de la Arquitectura del Sueño',
        text: 'La fragmentación del sueño de ondas lentas (fase N3) y la fase REM reduce la liberación de hormona del crecimiento (GH) e impide la consolidación de la memoria y el drenaje neurotóxico.',
      },
    ],
  },
  mod1: {
    lead: 'La luz natural es la señal biológica de mayor potencia en el planeta. La atmósfera filtra dinámicamente la radiación solar a lo largo del día, emitiendo longitudes de onda específicas según la elevación del sol.',
    cards: [
      {
        badge: 'Primeros 30–60 min tras despertar',
        title: '1. Amanecer y Luz Matutina',
        lead: 'Al amanecer, el espectro solar combina de forma equilibrada luz azul natural de baja intensidad con infrarrojo cercano.',
        accent: 'amber',
        mechanismsTitle: 'Mecanismo de Acción y Respuesta Neurohormonal',
        mechanisms: [
          {
            title: 'Vía Retinohipotalámica (ipRGC · Melanopsina)',
            text: 'La luz penetra en el ojo sin filtros y estimula las células ganglionares intrínsecamente fotosensibles (ipRGC), enviando un impulso directo al NSQ.',
          },
          {
            title: 'Pico Saludable de Cortisol Matutino (CAR)',
            text: 'La Respuesta de Despertar del Cortisol sincroniza la presión arterial, eleva la temperatura corporal central y enciende la agudeza mental.',
          },
          {
            title: 'Síntesis de Serotonina y Activación de Dopamina',
            text: 'Aumenta la serotonina matutina (sustrato bioquímico directo para sintetizar melatonina por la noche) y establece el tono dopaminérgico de motivación, enfoque y energía metabólica.',
          },
        ],
        protocolTitle: 'Protocolo Práctico Matutino',
        protocolSteps: [
          'Sal al aire libre dentro de los primeros 30 a 60 minutos tras levantarte.',
          'No utilices gafas de sol, lentes de contacto con filtro UV ni mires a través de ventanas o cristales (el vidrio bloquea hasta el 80% de las frecuencias clave).',
          'Tiempo de exposición: 15 a 30 minutos (mínimo 15 minutos, máximo 30 minutos). Nunca mires directamente al sol; mantén la mirada relajada hacia el horizonte.',
        ],
      },
      {
        badge: 'Elevación solar > 45°',
        title: '2. Luz Solar del Mediodía e Infrarrojo Cercano (NIR)',
        lead: 'Cuando el sol supera los 45 grados sobre el horizonte, las frecuencias ultravioleta B (UVB) y el infrarrojo cercano (750–1400 nm) alcanzan su punto máximo.',
        accent: 'sky',
        mechanismsTitle: 'Mecanismos Subcelulares y Mitocondriales',
        mechanisms: [
          {
            title: 'Síntesis Endógena de Vitamina D3 Sulfatada',
            text: 'Los rayos UVB interactúan con el 7-deshidrocolesterol cutáneo para sintetizar vitamina D3 sulfatada hidrosoluble de alta biodisponibilidad.',
          },
          {
            title: 'Melatonina Subcelular (Mitocondrial)',
            text: 'La radiación NIR (750–1400 nm) penetra varios centímetros en piel y tejidos, estimulando melatonina intramitocondrial: el antioxidante intracelular más potente frente al estrés oxidativo (ROS).',
          },
        ],
        protocolTitle: 'Protocolo Práctico de Mediodía',
        protocolSteps: [
          'Expón áreas extensas de piel (brazos, torso, piernas) a la luz solar del mediodía sin bloqueador solar comercial.',
          'Tiempo de exposición: 10 a 20 minutos por lado según tu fototipo de piel de Fitzpatrick, evitando siempre la eritematosis (enrojecimiento o quemadura).',
          'Nota práctica: La ropa ligera de algodón natural permite el paso de parte de la radiación infrarroja cercana (NIR).',
        ],
      },
      {
        badge: 'Espectro 600–700 nm',
        title: '3. Atardecer (Luz Roja y Ámbar Natural)',
        lead: 'Durante la puesta de sol, la atmósfera filtra las longitudes de onda cortas (azul/verde), dejando un espectro dominado por luz roja (600–700 nm) e infrarroja.',
        accent: 'orange',
        mechanismsTitle: 'Señalización Pineal de Cierre',
        mechanisms: [
          {
            title: 'Transición Espectral en ipRGC',
            text: 'Las células ipRGC detectan la desaparición del espectro azul y el predominio rojo. El NSQ interpreta esta firma como el cierre de la jornada solar, preparando a la glándula pineal para secretar melatonina.',
          },
        ],
        protocolTitle: 'Protocolo Práctico de Atardecer',
        protocolSteps: [
          'Observa el atardecer al aire libre durante 10 a 20 minutos (mínimo 10 minutos, máximo 20 minutos).',
          'Efecto protector: Esta exposición amortigua y reduce la sensibilidad de los receptores ipRGC frente a la luz artificial durante las primeras horas de la noche.',
        ],
        practicalNote: {
          title: 'Nota Práctica — Protección de Melatonina',
          text: 'La luz blanca o azul bloquea la producción de melatonina. Evita el uso de celular, TV o cualquier fuente de luz blanca/azul durante 1 hora y media (mínimo) a 2 horas (máximo) antes de dormir.',
        },
      },
    ],
  },
  mod2: {
    enemyTitle: '1. El Enemigo Invisible: Luz Azul Artificial Nocturna',
    enemyLead:
      'Evolutivamente, la única luz nocturna conocida por el ser humano fue el fuego (espectro exclusivamente rojo/naranja, <2000 Kelvin). La iluminación LED moderna y las pantallas digitales emiten un pico concentrado de luz azul no natural (450–480 nm) en plena noche biológica.',
    pathophysiologyTitle: 'Fisiopatología de la Exposición Nocturna',
    pathophysiologyBullets: [
      'Una sola exposición de 15 minutos a iluminación LED brillante o pantallas suprime de inmediato la liberación pineal de melatonina hasta por 120 minutos.',
      'Dispara una elevación anómala del cortisol nocturno y de la glucosa en sangre durante el descanso.',
      'Destruye la arquitectura profunda del sueño al suprimir las ondas lentas Delta (Fase N3), bloqueando la reparación tisular, la síntesis proteica y la consolidación inmunológica.',
    ],
    protocolTitle: '2. Protocolo Nocturno NEL (2 a 3 horas antes de dormir)',
    protocolLead:
      'El objetivo es recrear el entorno lumínico ancestral en casa para blindar tu curva fisiológica de melatonina:',
    protocolCards: [
      {
        title: 'Iluminación del Hogar (<1500K)',
        text: 'Apaga todas las luces de techo (LED empotrados o tubos). Utiliza únicamente lámparas de pie o de mesa situadas por debajo del nivel de los ojos con bombillas rojas puras o incandescentes ámbar (<1500K).',
      },
      {
        title: 'Filtro Rojo Puro al 100% en Dispositivos',
        text: 'Programa filtros de corrección de color rojo puro al 100% en el sistema operativo de teléfonos, tabletas y ordenadores (el modo lectura o «Night Shift» convencional no es suficiente).',
      },
      {
        title: 'Lentes Blue Blockers Certificados (400–550 nm)',
        text: 'Usa lentes con bloqueo certificado del 100% del espectro azul y verde (400–550 nm) desde el atardecer o al menos 2 horas antes de acostarte si hay luz artificial que no puedas apagar.',
      },
      {
        title: 'Oscuridad Total en el Dormitorio (<5 lux)',
        text: 'Instala cortinas blackout o usa un antifaz de seda ajustado. Cubre cualquier LED parásito de cargadores o electrodomésticos: incluso 5 lux alteran la profundidad del sueño a través de párpados y piel.',
      },
    ],
    clinicalNote: {
      title: 'Nota Clínica — Impacto a Largo Plazo de la Luz Blanca/Azul',
      text: 'La exposición constante a la luz blanca o azul durante la noche produce inflamación crónica a largo plazo —especialmente en personas con alteración metabólica— y suprime no solo la melatonina, sino también otros factores endocrinos esenciales para el sueño reparador.',
    },
  },
  mod3: {
    lead: 'La crononutrición estudia la interacción entre los ritmos circadianos y el procesamiento celular de los nutrientes.',
    premiseHighlight:
      'Premisa Fundamental: El impacto metabólico de un alimento no está determinado únicamente por su composición macroquímica, sino por la hora biológica en que es ingerido.',
    cards: [
      {
        badge: 'GLUT4 vs. Melatonina',
        title: '1. Sensibilidad a la Insulina según la Hora del Día',
        accent: 'emerald',
        mechanismsTitle: 'Ritmo Intrínseco de Tolerancia a la Glucosa',
        mechanisms: [
          {
            title: 'Fase Solar (Mañana y Mediodía)',
            text: 'Máxima sensibilidad a la insulina en el músculo esquelético gracias al pico de expresión de transportadores GLUT4 y a la máxima actividad enzimática pancreática.',
          },
          {
            title: 'Fase Nocturna (Antagonismo Melatonina–Insulina)',
            text: 'Al caer el sol y elevarse la melatonina, el páncreas frena drásticamente la secreción de insulina. Melatonina e insulina son funcionalmente antagónicas: cenar carbohidratos o comidas copiosas de noche provoca hiperglucemia prolongada, hipertrigliceridemia y grasa visceral.',
          },
        ],
      },
      {
        badge: 'eTRE · Cierre 3–5 h Pre-Sueño',
        title: '2. Sincronización del Ayuno Intermitente con el Sol (eTRE)',
        lead: 'Alinea estrictamente tu ventana de alimentación con la fase de luz natural (Alimentación Restringida en el Tiempo Temprana):',
        accent: 'indigo',
        protocolTitle: 'Ventanas Sugeridas y Regla de Oro',
        protocolSteps: [
          'Modelo 16:8 Temprano: Ventana de alimentación de 08:00 a 16:00 o de 09:00 a 17:00.',
          'Modelo 14:10 Estándar: Ventana de alimentación de 08:00 a 18:00.',
          'Regla del Cierre Digestivo Absoluto: La última ingesta calórica debe finalizar entre 3 y 5 horas antes de acostarte (máximo 5 horas), dependiendo del tipo de alimento y del estado metabólico de cada persona.',
        ],
        mechanismsTitle: 'Beneficios Fisiológicos del Cierre Digestivo Nocturno',
        mechanisms: [
          {
            title: 'Autofagia Nocturna (↓ mTOR · ↑ AMPK)',
            text: 'Permite el descenso de la vía mTOR y la activación de AMPK para el reciclaje y limpieza celular y mitocondrial.',
          },
          {
            title: 'Vaciamiento Gástrico y Descenso Térmico',
            text: 'Evita que el flujo sanguíneo y la energía metabólica se desvíen a la digestión durante la noche, facilitando la caída térmica central.',
          },
          {
            title: 'Activación del Sistema Glinfático Cerebral',
            text: 'Durante el sueño profundo los astrocitos reducen su volumen para que el líquido cefalorraquídeo drene neurotoxinas (como placas beta-amiloides). Solo opera a plena capacidad con insulina y temperatura en mínimos basales.',
          },
        ],
      },
    ],
  },
  mod4: {
    cards: [
      {
        badge: 'Nadir 04:00–05:00 AM',
        title: '1. Curva de Temperatura Corporal Central',
        lead: 'Regulada directamente por el NSQ, la temperatura interna comienza a descender 2 horas antes del sueño espontáneo hasta alcanzar su mínimo (nadir) entre las 04:00 y las 05:00 AM.',
        accent: 'indigo',
        mechanismsTitle: 'Fisiología Térmica del Sueño Profundo',
        mechanisms: [
          {
            title: 'Umbral de Inicio del Sueño (-1 °C / -2 °F)',
            text: 'El organismo necesita reducir su temperatura central aproximadamente 1 °C (2 °F) para entrar y sostener el sueño profundo N3.',
          },
          {
            title: 'Efecto Rebote de la Ducha Tibia (38–40 °C)',
            text: 'Tomar un baño o ducha tibia 90 minutos antes de dormir induce vasodilatación periférica masiva. Al salir, el calor interno se disipa rápidamente por palmas de manos y plantas de pies, acelerando la somnolencia fisiológica.',
          },
          {
            title: 'Entorno Térmico del Dormitorio (16–19 °C / 60–67 °F)',
            text: 'Mantén la habitación fresca entre 16 °C y 19 °C. Un dormitorio cálido fragmenta microestructuralmente el descanso y bloquea las fases REM y N3.',
          },
        ],
      },
      {
        badge: 'Electrolitos y Prevención de Nicturia',
        title: '2. Hidratación Estructurada y Minerales',
        lead: 'El equilibrio hidroelectrolítico gobierna la conductividad del sistema nervioso autónomo y la estabilidad cardiovascular nocturna.',
        accent: 'sky',
        protocolTitle: 'Protocolo Hídrico Circadiano en 3 Reglas',
        protocolSteps: [
          'Front-Loading de Hidratación: Concentra el 70–80% de tu volumen total de agua diario durante la mañana y las primeras horas de la tarde.',
          'Mineralización Celular: Añade minerales traza o una pizca de sal marina sin refinar (sal celta o sal del Himalaya) al agua matutina para optimizar la hidratación intracelular y respaldar las glándulas suprarrenales.',
          'Corte de Fluidos Nocturno (2 h pre-sueño): Reduce drásticamente los líquidos en las 2 horas previas a dormir para evitar el llenado vesical y prevenir la nicturia (despertarse a orinar), causa mayor de fragmentación del sueño.',
        ],
      },
    ],
  },
  mod5: {
    lead: 'Utiliza este tracker interactivo diario para sincronizar tus ritmos biológicos y maximizar tus resultados en los programas de Transformación Celular (Plan 2) y Maestría y Longevidad (Plan 3).',
    blocks: [
      {
        id: 'morning',
        title: 'Mañana',
        hours: '06:00 – 10:00',
        accent: 'amber',
        milestones: ['Pico de Cortisol (CAR)', 'Activación Dopaminérgica', 'Sincronización NSQ'],
        items: [
          { id: 'morning_sun', label: 'Sal al aire libre 15–30 min (mín. 15, máx. 30) sin gafas de sol ni cristales.' },
          { id: 'morning_water', label: 'Bebe 500 ml de agua filtrada con una pizca de sal marina sin refinar (sal celta o sal del Himalaya).' },
          { id: 'morning_movement', label: 'Realiza actividad física o movimiento bajo luz natural.' },
          { id: 'morning_breakfast', label: 'Desayuno denso en proteínas y grasas saludables (si aplica).' },
        ],
      },
      {
        id: 'midday',
        title: 'Mediodía / Tarde',
        hours: '12:00 – 17:00',
        accent: 'sky',
        milestones: ['Síntesis Vitamina D3', 'Melatonina Mitocondrial', 'Máxima Sensibilidad a Insulina'],
        items: [
          { id: 'midday_sun', label: 'Expón la piel al sol 15–20 min sin protector solar comercial (sin quemarte).' },
          { id: 'midday_meal', label: 'Ingiere la comida principal (ubica aquí los carbohidratos complejos).' },
          { id: 'midday_hydration', label: 'Mantén la hidratación mineral activa durante este bloque.' },
        ],
      },
      {
        id: 'sunset',
        title: 'Atardecer',
        hours: '17:30 – 19:30',
        accent: 'orange',
        milestones: ['Señal de Cierre del NSQ', 'Descenso de Temperatura'],
        items: [
          { id: 'sunset_gaze', label: 'Contempla la puesta de sol al aire libre durante 10–20 minutos (mín. 10, máx. 20).' },
          { id: 'sunset_fasting', label: 'Realiza la última ingesta calórica (cierre digestivo 3–5 h pre-sueño según alimento y estado metabólico).' },
          { id: 'sunset_fluids', label: 'Detén la ingesta de fluidos abundantes.' },
        ],
      },
      {
        id: 'night',
        title: 'Noche',
        hours: '20:00 – Descanso',
        accent: 'indigo',
        milestones: ['Secreción de Melatonina', 'Activación Glinfática', 'Fases REM / N3'],
        items: [
          { id: 'night_lights', label: 'Activa iluminación cálida/roja (<1500K); atenúa y apaga luces de techo.' },
          { id: 'night_blockers', label: 'Usa lentes Blue Blockers (400–550 nm) si utilizas pantallas.' },
          { id: 'night_shower', label: 'Toma una ducha o baño tibio (38–40 °C) 90 minutos antes de dormir.' },
          { id: 'night_bedroom', label: 'Mantén la habitación a 16–19 °C y en oscuridad absoluta (<5 lux).' },
        ],
      },
    ],
  },
};

const EN_BUNDLE: CircadianLocaleBundle = {
  ui: {
    pageTitle: 'Advanced Circadian Biology Library - NELHEALTHCOACH',
    exclusiveBadge: 'Private Member Area · Plan 2 & Plan 3',
    coachPreviewBadge: 'Advisor Reference View (Read-only)',
    coachPreviewBanner:
      'You are viewing the Advanced Circadian Biology Library in advisor reference mode. Active Plan 2 and Plan 3 subscribers track their daily execution here.',
    heroTitle: 'Advanced Circadian Biology Library',
    heroSubtitle: 'Master Protocols of Light, Timing & Cellular Synchronization — NEL Health Coach',
    downloadPdfBtn: 'Download Interactive Checklist PDF',
    downloadingPdfBtn: 'Generating PDF...',
    lessonsProgressLabel: 'Reading Progress',
    todayExecutionLabel: "Today's Execution",
    streakLabel: 'Circadian Streak',
    streakValue: (d) => (d === 1 ? '1 day' : `${d} days`),
    weeklyAdherenceLabel: '7d Adherence',
    markLessonDone: 'Mark lesson as completed',
    lessonCompletedBtn: 'Lesson completed',
    prevLesson: 'Previous lesson',
    nextLesson: 'Next lesson',
    backToDashboard: 'Back to Home',
    motto: '"Your food, your best medicine"',
    brandAuthor: 'NEL Health Coach · Manuel Martínez',
    selectDayLabel: 'Last 7 days log (your local timezone):',
    todayTag: 'Today',
    completeAllBlockBtn: 'Check entire block',
    blockCompletedBadge: 'Synchronized block',
    milestonesHeading: 'Biological Milestones',
    actionsHeading: 'Mandatory Practical Actions',
    saveErrorToast: 'Could not save progress. Please try again.',
    pdfErrorToast: 'Could not download interactive PDF.',
    liveBlockEyebrow: 'Your Biological Block Right Now',
    liveBlockNowBadge: 'Active window',
    liveBlockNextBadge: 'Next window',
    liveBlockActionBtn: 'Open block checklist',
    liveBlockProgressLabel: (done, total) => `${done} of ${total} habits synced today`,
    ecosystemEyebrow: 'NEL Health Coach Ecosystem',
    ecosystemTitle: 'Connect Your Circadian Rhythm with Your Daily Routine',
    ecosystemSubtitle: 'Circadian biology amplifies every pillar of your transformation: align sunlight, meal timing, movement, and real food quality.',
    ecosystemRecipesTitle: 'Personalized Recipes',
    ecosystemRecipesDesc: 'Align your meals with your solar window and digestive cutoff.',
    ecosystemExercisesTitle: 'Exercise Plan',
    ecosystemExercisesDesc: 'Time your training to boost insulin sensitivity and deep sleep.',
    ecosystemScannerTitle: 'Nutrition Scanner',
    ecosystemScannerDesc: 'Evaluate your plate quality according to your metabolic window.',
  },
  tabs: {
    intro: { shortLabel: 'Introduction', title: 'The Master Clock & Peripheral Clocks', readTime: '4 min' },
    mod1: { shortLabel: 'Module 1', title: 'Sunlight Architecture (Primary Synchronizer)', readTime: '5 min' },
    mod2: { shortLabel: 'Module 2', title: 'Nocturnal Light Hygiene & Melatonin Protection', readTime: '5 min' },
    mod3: { shortLabel: 'Module 3', title: 'Chrononutrition & Metabolic Windows', readTime: '5 min' },
    mod4: { shortLabel: 'Module 4', title: 'Thermoregulation, Mineral Hydration & Deep Rest', readTime: '4 min' },
    mod5: { shortLabel: 'Module 5 · Checklist', title: 'Daily Circadian Execution Checklist', readTime: 'Tracker' },
  },
  diagrams: {
    masterClock: {
      title: 'Hierarchical Circadian System Architecture',
      sunlight: 'SUNLIGHT (Ocular Spectrometry)',
      iprgc: 'Retinal ipRGC Photoreceptors (Melanopsin)',
      scnTitle: 'SUPRACHIASMATIC NUCLEUS (SCN)',
      scnBadge: 'Master Clock · ~20,000 Neurons (Hypothalamus)',
      liver: 'Liver',
      liverSub: 'Metabolism & Glycogen',
      pancreas: 'Pancreas',
      pancreasSub: 'Insulin Secretion',
      gut: 'Intestine',
      gutSub: 'Microbiome & Absorption',
      peripheralBadge: 'Tissue & Mitochondrial Peripheral Clocks',
      foodZeitgebers: 'NUTRITION · TEMPERATURE · MOVEMENT (Zeitgebers)',
      genesBadge: 'Clock Genes: CLOCK · BMAL1 · PER · CRY',
    },
    blueLight: {
      title: 'Impact of Nocturnal Blue Light on the Sleep Cycle',
      step1: 'Artificial Nocturnal Blue Light (LEDs / Screens)',
      step1Wave: '450–480 nm',
      step2: 'Melanopsin Stimulation in Retinal ipRGCs',
      step3: 'Immediate Inhibition in the Pineal Gland',
      step4: 'Acute Melatonin Suppression',
      step4Tag: 'For up to 2 hours (120 min)',
      step5: 'Deep Sleep Fragmentation (Stage N3)',
      step5Tag: 'Loss of Delta slow waves',
    },
    metabolicSplit: {
      title: 'Metabolic Efficiency: Day vs. Night',
      solarTitle: 'SOLAR PHASE (Morning – Midday)',
      solarWindow: 'Metabolic Peak',
      solarBullets: [
        'Peak skeletal muscle insulin sensitivity (GLUT4 receptor expression)',
        'High glucose tolerance and maximum pancreatic enzymatic efficiency',
        'Active gastric emptying and efficient thermogenesis',
      ],
      nightTitle: 'NOCTURNAL PHASE (Evening – Night)',
      nightWindow: 'Metabolic Closure',
      nightBullets: [
        'Physiological insulin resistance (melatonin–insulin antagonism)',
        'Reduced pancreatic insulin release in response to carbohydrates',
        'Slow digestion, prolonged hyperglycemia, and visceral fat storage',
      ],
    },
    tempCurve: {
      title: '24-Hour Core Body Temperature & Sleep Curve',
      dayPlateau: 'Daytime Plateau (37.0 °C)',
      warmShowerTrigger: 'Warm Shower 38–40 °C (-90 min)',
      nadirLabel: 'THERMAL NADIR (36.0 °C)',
      nadirHours: '04:00 – 05:00 AM · Peak Cellular Repair',
      morningPeak: 'Morning Peak (CAR)',
      dropBadge: 'Required drop: ~1 °C (2 °F)',
    },
  },
  intro: {
    paragraphs: [
      'Human biology does not operate in a vacuum; it is guided by a finely coordinated 24-hour biological orchestra. Its conductor is the Suprachiasmatic Nucleus (SCN), an anatomical structure of roughly 20,000 neurons in the hypothalamus directly above the optic chiasm.',
      'While the SCN reads time through the spectrometry of light entering the eyes, nearly every organ and tissue—including the liver, pancreas, gastrointestinal tract, and mitochondria—harbors peripheral clocks governed by periodic clock genes (CLOCK, BMAL1, PER, CRY).',
    ],
    zeitgebersTitle: 'The 3 Primary Evolutionary Zeitgebers ("Time Givers")',
    zeitgebers: [
      { title: '1. Light', text: 'The primary photonic cue that calibrates the central hypothalamic pacemaker.' },
      { title: '2. Nutrition (Nutrient Timing)', text: 'The dominant timer synchronizing metabolic organs and peripheral tissues.' },
      { title: '3. Temperature & Movement', text: 'Systemic modulators of neurological, autonomic, and muscular tone.' },
    ],
    disruptionTitle: 'Chronodisruption: Desynchronization Between Master & Peripheral Clocks',
    disruptionSubtitle:
      'When light signals received by the SCN clash with nutrient intake processed by peripheral clocks, deep metabolic consequences arise independently of caloric intake:',
    disruptionConsequences: [
      {
        title: 'Blocked Lipolysis',
        text: 'Altered cortisol rhythms and lack of nocturnal glycogenolysis suppression block efficient access to stored body fat.',
      },
      {
        title: 'Elevated Basal Cortisol',
        text: 'Missing the morning photonic peak shifts the cortisol curve into the evening and night, driving muscle catabolism and chronic low-grade inflammation.',
      },
      {
        title: 'Physiological Insulin Resistance',
        text: 'Eating outside the optimal daylight window lowers cellular glucose sensitivity regardless of food quality.',
      },
      {
        title: 'Destroyed Sleep Architecture',
        text: 'Fragmented slow-wave (N3) and REM sleep reduces Growth Hormone (GH) release and impairs memory consolidation and neurotoxic clearance.',
      },
    ],
  },
  mod1: {
    lead: 'Natural sunlight is the most potent biological signal on Earth. The atmosphere dynamically filters solar radiation across the day, delivering distinct wavelengths as solar elevation changes.',
    cards: [
      {
        badge: 'First 30–60 min after waking',
        title: '1. Sunrise & Morning Sunlight',
        lead: 'At sunrise, sunlight delivers a balanced ratio of gentle blue wavelengths paired with healing near-infrared light.',
        accent: 'amber',
        mechanismsTitle: 'Mechanism of Action & Neurohormonal Cascade',
        mechanisms: [
          {
            title: 'Retinohypothalamic Pathway (ipRGC · Melanopsin)',
            text: 'Unfiltered outdoor light stimulates intrinsically photosensitive retinal ganglion cells (ipRGCs) expressing melanopsin, firing directly to the SCN.',
          },
          {
            title: 'Healthy Cortisol Awakening Response (CAR)',
            text: 'Synchronizes blood pressure, raises core body temperature, and activates sharp cognitive focus.',
          },
          {
            title: 'Serotonin Synthesis & Dopamine Activation',
            text: 'Morning light boosts daytime serotonin (the direct biochemical precursor to nighttime melatonin) and sets dopaminergic drive, focus, and metabolic energy.',
          },
        ],
        protocolTitle: 'Practical Morning Protocol',
        protocolSteps: [
          'Go outdoors within the first 30 to 60 minutes after waking up.',
          'Do not wear sunglasses, UV-blocking contact lenses, or look through windows/windshields (glass blocks up to 80% of key wavelengths).',
          'Exposure time: 15 to 30 minutes (minimum 15 minutes, maximum 30 minutes). Never stare directly at the sun; keep your gaze relaxed toward the horizon.',
        ],
      },
      {
        badge: 'Solar elevation > 45°',
        title: '2. Midday Sunlight & Near-Infrared (NIR)',
        lead: 'When the sun rises above 45 degrees, Ultraviolet B (UVB) and Near-Infrared (NIR, 750–1400 nm) reach peak intensity.',
        accent: 'sky',
        mechanismsTitle: 'Subcellular & Mitochondrial Mechanisms',
        mechanisms: [
          {
            title: 'Endogenous Sulfated Vitamin D3 Synthesis',
            text: 'UVB rays interact with cutaneous 7-dehydrocholesterol to produce water-soluble sulfated vitamin D3.',
          },
          {
            title: 'Subcellular (Mitochondrial) Melatonin',
            text: 'NIR radiation (750–1400 nm) penetrates several centimeters into skin and deep tissues, stimulating intramitochondrial melatonin—the most potent intracellular antioxidant neutralizing reactive oxygen species (ROS).',
          },
        ],
        protocolTitle: 'Practical Midday Protocol',
        protocolSteps: [
          'Expose large skin areas (arms, torso, legs) to midday sunlight without commercial chemical sunscreens.',
          'Exposure time: 10 to 20 minutes per side depending on your Fitzpatrick skin phototype, strictly avoiding erythema (redness or sunburn).',
          'Note: Lightweight natural cotton clothing still allows partial transmission of Near-Infrared (NIR) wavelengths.',
        ],
      },
      {
        badge: '600–700 nm Spectrum',
        title: '3. Sunset (Natural Red & Amber Light)',
        lead: 'At sunset, the atmosphere filters out short blue/green wavelengths, leaving a spectrum dominated by red (600–700 nm) and infrared light.',
        accent: 'orange',
        mechanismsTitle: 'Pineal Closing Signal',
        mechanisms: [
          {
            title: 'ipRGC Spectral Transition',
            text: 'ipRGCs detect the absence of blue light and the shift toward red. The SCN reads this transition as the close of the solar day, priming the pineal gland for melatonin synthesis.',
          },
        ],
        protocolTitle: 'Practical Sunset Protocol',
        protocolSteps: [
          'Watch the sunset outdoors for 10 to 20 minutes (minimum 10 minutes, maximum 20 minutes).',
          'Protective buffer: Sunset exposure desensitizes ipRGCs against artificial blue light during the early hours of the night.',
        ],
        practicalNote: {
          title: 'Practical Note — Protecting Melatonin',
          text: 'White and blue light block melatonin production. Avoid phones, TV, or any white/blue light sources for 1.5 hours (minimum) to 2 hours (maximum) before bedtime.',
        },
      },
    ],
  },
  mod2: {
    enemyTitle: '1. The Invisible Enemy: Artificial Nocturnal Blue Light',
    enemyLead:
      'Evolutionarily, fire (<2000 Kelvin, purely red/amber spectrum) was humanity’s only nighttime light source. Modern LEDs and digital screens inject concentrated unnatural blue wavelengths (450–480 nm) into biological night.',
    pathophysiologyTitle: 'Pathophysiology of Nighttime Exposure',
    pathophysiologyBullets: [
      'A single 15-minute exposure to bright overhead LEDs or screens immediately suppresses pineal melatonin release for up to 120 minutes.',
      'Triggers anomalous nighttime spikes in cortisol and fasting blood glucose.',
      'Disrupts sleep architecture by suppressing slow Delta waves (Stage N3 deep sleep), impairing tissue repair, protein synthesis, and immune consolidation.',
    ],
    protocolTitle: '2. NEL Evening Protocol (2 to 3 Hours Before Bed)',
    protocolLead:
      'Recreate an ancestral lighting environment at home to safeguard your physiological melatonin curve:',
    protocolCards: [
      {
        title: 'Home Lighting (<1500K Below Eye Level)',
        text: 'Turn off all overhead ceiling lights. Use floor or table lamps positioned below eye level fitted with pure red or amber incandescent bulbs (<1500K).',
      },
      {
        title: '100% Pure Red OS Screen Filters',
        text: 'Schedule 100% pure red color-tint filters at the operating-system level on phones, tablets, and computers (standard "Night Shift" or reading mode is insufficient).',
      },
      {
        title: 'Certified Blue Blockers (400–550 nm)',
        text: 'Wear glasses certified to block 100% of blue and green light (400–550 nm) from sunset or at least 2 hours before bed whenever artificial light cannot be avoided.',
      },
      {
        title: 'Total Bedroom Darkness (<5 lux)',
        text: 'Use blackout curtains or a contoured silk sleep mask. Cover every stray LED on chargers or appliances—even 5 lux of dim light degrades sleep depth through eyelids and skin.',
      },
    ],
    clinicalNote: {
      title: 'Clinical Note — Long-Term Impact of White/Blue Light',
      text: 'Constant nocturnal exposure to white or blue light promotes long-term chronic inflammation—especially in metabolically impaired individuals—and suppresses not only melatonin, but also other key endocrine factors that govern restorative sleep.',
    },
  },
  mod3: {
    lead: 'Chrononutrition examines the interplay between circadian rhythms and cellular nutrient processing.',
    premiseHighlight:
      'Core Premise: The metabolic impact of food is determined not only by its macronutrient composition, but by the biological hour at which it is consumed.',
    cards: [
      {
        badge: 'GLUT4 vs. Melatonin',
        title: '1. Time-of-Day Insulin Sensitivity',
        accent: 'emerald',
        mechanismsTitle: 'Intrinsic Circadian Glucose Rhythm',
        mechanisms: [
          {
            title: 'Solar Phase (Morning & Midday)',
            text: 'High skeletal muscle insulin sensitivity driven by peak GLUT4 receptor expression and optimal pancreatic enzymatic output.',
          },
          {
            title: 'Nocturnal Phase (Melatonin–Insulin Antagonism)',
            text: 'As daylight fades and melatonin rises, pancreatic insulin secretion drops sharply. Melatonin and insulin are functionally antagonistic: late-night carbs or heavy dinners drive prolonged hyperglycemia, hypertriglyceridemia, and visceral fat accumulation.',
          },
        ],
      },
      {
        badge: 'eTRE · 3–5 h Pre-Sleep Cutoff',
        title: '2. Sun-Aligned Intermittent Fasting (eTRE)',
        lead: 'Align your feeding window strictly with natural daylight (Early Time-Restricted Eating):',
        accent: 'indigo',
        protocolTitle: 'Suggested Windows & Golden Cutoff Rule',
        protocolSteps: [
          'Early 16:8 Model: Feeding window from 08:00 to 16:00 or 09:00 to 17:00.',
          'Standard 14:10 Model: Feeding window from 08:00 to 18:00.',
          'Absolute Digestive Cutoff Rule: Finish your last caloric intake 3 to 5 hours before bedtime (maximum 5 hours), depending on the type of meal and your metabolic state.',
        ],
        mechanismsTitle: 'Physiological Benefits of Digestive Closure',
        mechanisms: [
          {
            title: 'Nocturnal Autophagy (↓ mTOR · ↑ AMPK)',
            text: 'Downregulates mTOR signaling and activates AMPK for deep cellular and mitochondrial cleanup.',
          },
          {
            title: 'Gastric Emptying & Thermal Drop',
            text: 'Prevents metabolic energy from being diverted into active digestion overnight, allowing core temperature to fall smoothly.',
          },
          {
            title: 'Brain Glymphatic System Activation',
            text: 'Astrocytes shrink during deep sleep so cerebrospinal fluid can flush metabolic waste (including beta-amyloid plaques)—a process requiring basal insulin and low core temperature.',
          },
        ],
      },
    ],
  },
  mod4: {
    cards: [
      {
        badge: 'Nadir 04:00–05:00 AM',
        title: '1. Core Body Temperature Curve',
        lead: 'Tightly regulated by the SCN, core temperature begins dropping ~2 hours before spontaneous sleep onset, reaching its nadir between 04:00 and 05:00 AM.',
        accent: 'indigo',
        mechanismsTitle: 'Thermal Physiology of Deep Sleep',
        mechanisms: [
          {
            title: 'Deep Sleep Initiation (~1 °C / 2 °F Drop)',
            text: 'Your body must lower its internal temperature by roughly 1 °C (2 °F) to initiate and sustain deep slow-wave sleep.',
          },
          {
            title: 'Warm Bath/Shower Strategy (38–40 °C at -90 min)',
            text: 'A warm shower or bath 90 minutes before bed triggers massive peripheral vasodilation. Stepping out rapidly dumps internal heat through hands and feet, accelerating sleepiness.',
          },
          {
            title: 'Bedroom Thermal Environment (16–19 °C / 60–67 °F)',
            text: 'Keep your bedroom cool between 16 °C and 19 °C (60–67 °F). Warm rooms fragment sleep and block transitions into REM and Stage N3.',
          },
        ],
      },
      {
        badge: 'Electrolytes & Nocturia Prevention',
        title: '2. Structured Mineral Hydration',
        lead: 'Fluid-electrolyte balance governs autonomic nervous system conductivity and nocturnal cardiovascular recovery.',
        accent: 'sky',
        protocolTitle: '3-Step Circadian Hydration Protocol',
        protocolSteps: [
          'Hydration Front-Loading: Consume 70–80% of your total daily water intake during the morning and early afternoon.',
          'Cellular Mineralization: Add trace minerals or a pinch of unrefined sea salt (Celtic salt or Himalayan salt) to morning water to optimize intracellular hydration and adrenal support.',
          'Evening Fluid Cutoff (2 h pre-sleep): Significantly taper fluids during the final 2 hours before bed to prevent bladder filling and nocturia—one of the primary causes of sleep micro-fragmentation.',
        ],
      },
    ],
  },
  mod5: {
    lead: 'Use this interactive daily tracker to synchronize your biological rhythms and maximize your results in Cellular Transformation (Plan 2) and Mastery & Longevity (Plan 3).',
    blocks: [
      {
        id: 'morning',
        title: 'Morning',
        hours: '06:00 – 10:00',
        accent: 'amber',
        milestones: ['Cortisol Awakening Peak (CAR)', 'Dopaminergic Activation', 'SCN Synchronization'],
        items: [
          { id: 'morning_sun', label: 'Step outdoors for 15–30 min (min 15, max 30) without sunglasses or glass windows.' },
          { id: 'morning_water', label: 'Drink 500 ml of filtered water with a pinch of unrefined sea salt (Celtic or Himalayan salt).' },
          { id: 'morning_movement', label: 'Perform physical activity or movement under natural daylight.' },
          { id: 'morning_breakfast', label: 'Eat a breakfast dense in protein and healthy fats (if applicable).' },
        ],
      },
      {
        id: 'midday',
        title: 'Midday / Afternoon',
        hours: '12:00 – 17:00',
        accent: 'sky',
        milestones: ['Vitamin D3 Synthesis', 'Mitochondrial Melatonin', 'Peak Insulin Sensitivity'],
        items: [
          { id: 'midday_sun', label: 'Expose skin to sun for 15–20 min without commercial sunscreen (avoiding burn).' },
          { id: 'midday_meal', label: 'Eat your main meal (place complex carbohydrates in this window).' },
          { id: 'midday_hydration', label: 'Keep mineral hydration active throughout this block.' },
        ],
      },
      {
        id: 'sunset',
        title: 'Sunset',
        hours: '17:30 – 19:30',
        accent: 'orange',
        milestones: ['SCN Closing Signal', 'Core Temperature Drop'],
        items: [
          { id: 'sunset_gaze', label: 'Watch the sunset outdoors for 10–20 minutes (min 10, max 20).' },
          { id: 'sunset_fasting', label: 'Complete your last caloric intake (digestive cutoff 3–5 h pre-sleep depending on meal and metabolic state).' },
          { id: 'sunset_fluids', label: 'Stop heavy fluid intake.' },
        ],
      },
      {
        id: 'night',
        title: 'Night',
        hours: '20:00 – Sleep',
        accent: 'indigo',
        milestones: ['Melatonin Secretion', 'Glymphatic Activation', 'REM / N3 Deep Phases'],
        items: [
          { id: 'night_lights', label: 'Switch to warm/red lighting (<1500K); dim and turn off overhead lights.' },
          { id: 'night_blockers', label: 'Wear Blue Blocker glasses (400–550 nm) if viewing screens.' },
          { id: 'night_shower', label: 'Take a warm shower/bath (38–40 °C) 90 minutes before sleep.' },
          { id: 'night_bedroom', label: 'Keep bedroom at 16–19 °C (60–67 °F) in complete darkness.' },
        ],
      },
    ],
  },
};

const FR_BUNDLE: CircadianLocaleBundle = {
  ui: {
    pageTitle: 'Bibliothèque Avancée de Biologie Circadienne - NELHEALTHCOACH',
    exclusiveBadge: 'Espace Privé · Plans 2 et 3',
    coachPreviewBadge: 'Vue Conseiller (Lecture seule)',
    coachPreviewBanner:
      "Vous consultez la Bibliothèque Avancée de Biologie Circadienne en mode référence conseiller. Les abonnés actifs des Plans 2 et 3 suivent ici leur exécution quotidienne.",
    heroTitle: 'Bibliothèque Avancée de Biologie Circadienne',
    heroSubtitle: 'Protocoles Maîtres de Lumière, Temps et Synchronisation Cellulaire — NEL Health Coach',
    downloadPdfBtn: 'Télécharger la Checklist PDF Interactive',
    downloadingPdfBtn: 'Génération du PDF...',
    lessonsProgressLabel: 'Progression de Lecture',
    todayExecutionLabel: "Exécution Aujourd'hui",
    streakLabel: 'Série Circadienne',
    streakValue: (d) => (d === 1 ? '1 jour' : `${d} jours`),
    weeklyAdherenceLabel: 'Adhérence 7j',
    markLessonDone: 'Marquer la leçon comme terminée',
    lessonCompletedBtn: 'Leçon terminée',
    prevLesson: 'Leçon précédente',
    nextLesson: 'Leçon suivante',
    backToDashboard: "Retour à l'accueil",
    motto: '« Votre alimentation, votre meilleur remède »',
    brandAuthor: 'NEL Health Coach · Manuel Martínez',
    selectDayLabel: 'Suivi des 7 derniers jours (votre fuseau horaire local) :',
    todayTag: "Aujourd'hui",
    completeAllBlockBtn: 'Valider tout le bloc',
    blockCompletedBadge: 'Bloc synchronisé',
    milestonesHeading: 'Jalons Biologiques',
    actionsHeading: 'Actions Pratiques Obligatoires',
    saveErrorToast: "Impossible d'enregistrer la progression. Veuillez réessayer.",
    pdfErrorToast: 'Impossible de télécharger le PDF interactif.',
    liveBlockEyebrow: 'Votre Bloc Biologique Actuel',
    liveBlockNowBadge: 'Fenêtre active',
    liveBlockNextBadge: 'Prochaine fenêtre',
    liveBlockActionBtn: 'Ouvrir la checklist du bloc',
    liveBlockProgressLabel: (done, total) => `${done} sur ${total} habitudes synchronisées aujourd'hui`,
    ecosystemEyebrow: 'Écosystème NEL Health Coach',
    ecosystemTitle: 'Connectez Votre Rythme Circadien à Votre Routine',
    ecosystemSubtitle: 'La biologie circadienne démultiplie chaque pilier de votre transformation : lumière, horaires des repas, mouvement et qualité nutritionnelle.',
    ecosystemRecipesTitle: 'Recettes Personnalisées',
    ecosystemRecipesDesc: 'Alignez vos repas avec votre fenêtre solaire et fermeture digestive.',
    ecosystemExercisesTitle: "Plan d'Exercices",
    ecosystemExercisesDesc: "Synchronisez l'activité physique pour la sensibilité à l'insuline et le sommeil.",
    ecosystemScannerTitle: 'Scanner Nutritionnel',
    ecosystemScannerDesc: 'Évaluez la qualité de votre assiette selon votre fenêtre métabolique.',
  },
  tabs: {
    intro: { shortLabel: 'Introduction', title: "L'Horloge Maîtresse et les Horloges Périphériques", readTime: '4 min' },
    mod1: { shortLabel: 'Module 1', title: 'Architecture de la Lumière Solaire', readTime: '5 min' },
    mod2: { shortLabel: 'Module 2', title: 'Hygiène Lumineuse Nocturne et Mélatonine', readTime: '5 min' },
    mod3: { shortLabel: 'Module 3', title: 'Chrononutrition et Fenêtres Métaboliques', readTime: '5 min' },
    mod4: { shortLabel: 'Module 4', title: 'Thermorégulation, Hydratation et Sommeil Profond', readTime: '4 min' },
    mod5: { shortLabel: 'Module 5 · Checklist', title: "Checklist Quotidienne d'Exécution Circadienne", readTime: 'Tracker' },
  },
  diagrams: {
    masterClock: {
      title: 'Architecture Hiérarchique du Système Circadien',
      sunlight: 'LUMIÈRE SOLAIRE (Spectrométrie Oculaire)',
      iprgc: 'Photorécepteurs Rétiniens ipRGC (Mélanopsine)',
      scnTitle: 'NOYAU SUPRACHIASMATIQUE (NSQ)',
      scnBadge: 'Horloge Maîtresse · ~20 000 Neurones (Hypothalamus)',
      liver: 'Foie',
      liverSub: 'Métabolisme et Glycogène',
      pancreas: 'Pancréas',
      pancreasSub: "Sécrétion d'Insuline",
      gut: 'Intestin',
      gutSub: 'Microbiote et Absorption',
      peripheralBadge: 'Horloges Périphériques Tissulaires et Mitochondriales',
      foodZeitgebers: 'ALIMENTATION · TEMPÉRATURE · MOUVEMENT (Zeitgebers)',
      genesBadge: 'Gènes Horloges : CLOCK · BMAL1 · PER · CRY',
    },
    blueLight: {
      title: 'Impact de la Lumière Bleue Nocturne sur le Cycle du Sommeil',
      step1: 'Lumière Bleue Artificielle Nocturne (LED / Écrans)',
      step1Wave: '450–480 nm',
      step2: 'Stimulation de la Mélanopsine dans les ipRGC',
      step3: 'Inhibition Immédiate de la Glande Pinéale',
      step4: 'Suppression Aiguë de la Mélatonine',
      step4Tag: "Jusqu'à 2 heures (120 min)",
      step5: 'Fragmentation du Sommeil Profond (Stade N3)',
      step5Tag: 'Perte des ondes Delta',
    },
    metabolicSplit: {
      title: 'Efficacité Métabolique : Jour vs Nuit',
      solarTitle: 'PHASE SOLAIRE (Matin – Midi)',
      solarWindow: 'Pic Métabolique',
      solarBullets: [
        "Sensibilité maximale à l'insuline musculaire (récepteurs GLUT4)",
        'Haute tolérance au glucose et efficacité enzymatique pancréatique',
        'Vidange gastrique active et thermogenèse optimale',
      ],
      nightTitle: 'PHASE NOCTURNE (Soir – Nuit)',
      nightWindow: 'Fermeture Métabolique',
      nightBullets: [
        "Résistance physiologique à l'insuline (antagonisme mélatonine–insuline)",
        "Sécrétion d'insuline réduite face aux glucides nocturnes",
        'Digestion lente, hyperglycémie prolongée et graisse viscérale',
      ],
    },
    tempCurve: {
      title: 'Courbe Circadienne de Température Centrale et Sommeil',
      dayPlateau: 'Plateau Diurne (37,0 °C)',
      warmShowerTrigger: 'Douche Tiède 38–40 °C (-90 min)',
      nadirLabel: 'NADIR THERMIQUE (36,0 °C)',
      nadirHours: '04:00 – 05:00 · Réparation Maximale',
      morningPeak: 'Pic Matinal (CAR)',
      dropBadge: 'Baisse requise : ~1 °C (2 °F)',
    },
  },
  intro: {
    paragraphs: [
      "La biologie humaine n'opère pas dans le vide ; elle est guidée par un orchestre biologique de 24 heures parfaitement coordonné. Son chef d'orchestre est le Noyau Suprachiasmatique (NSQ), composé d'environ 20 000 neurones dans l'hypothalamus, juste au-dessus du chiasma optique.",
      "Tandis que le NSQ lit l'heure grâce au spectre lumineux capté par les yeux, presque tous les organes — foie, pancréas, tube digestif et mitochondries — possèdent des horloges périphériques régies par les gènes d'horloge (CLOCK, BMAL1, PER, CRY).",
    ],
    zeitgebersTitle: 'Les 3 Zeitgebers Primaires (« Donneurs de Temps » Évolutifs)',
    zeitgebers: [
      { title: '1. Lumière', text: 'Le signal photonique primaire qui calibre directement le rythme central hypothalamique.' },
      { title: '2. Alimentation (Apport nutritionnel)', text: 'Le synchroniseur majeur des tissus métaboliques et organes périphériques.' },
      { title: '3. Température et Mouvement', text: 'Modulateurs systémiques du tonus neurologique, autonome et musculaire.' },
    ],
    disruptionTitle: 'Chronodisruption : Désynchronisation entre NSQ et Organes Périphériques',
    disruptionSubtitle:
      "Lorsqu'il existe un décalage entre le signal lumineux reçu par le NSQ et la prise alimentaire, les conséquences métaboliques sont profondes et indépendantes des calories :",
    disruptionConsequences: [
      {
        title: 'Blocage de la Lipolyse',
        text: "L'altération du rythme du cortisol et l'absence de suppression nocturne de la glycogénolyse freinent l'accès aux réserves adipeuses.",
      },
      {
        title: 'Élévation du Cortisol Basal',
        text: 'Sans pic lumineux matinal, le cortisol se décale vers le soir, générant catabolisme musculaire et inflammation chronique de bas grade.',
      },
      {
        title: "Résistance Physiologique à l'Insuline",
        text: 'Manger hors de la fenêtre lumineuse réduit la sensibilité cellulaire au glucose, quelle que soit la qualité des aliments.',
      },
      {
        title: "Destruction de l'Architecture du Sommeil",
        text: "La fragmentation des phases N3 et REM réduit l'hormone de croissance (GH), la consolidation mémorielle et le drainage neurotoxique.",
      },
    ],
  },
  mod1: {
    lead: "La lumière naturelle est le signal biologique le plus puissant sur Terre. L'atmosphère filtre dynamiquement le rayonnement solaire selon l'élévation du soleil.",
    cards: [
      {
        badge: '30–60 premières min après le réveil',
        title: '1. Lever du Soleil et Lumière Matinale',
        lead: "À l'aube, le spectre solaire associe une lumière bleue douce équilibrée et du proche infrarouge.",
        accent: 'amber',
        mechanismsTitle: "Mécanisme d'Action et Réponse Neurohormonale",
        mechanisms: [
          {
            title: 'Voie Rétinohypothalamique (ipRGC · Mélanopsine)',
            text: 'La lumière naturelle stimule les cellules ganglionnaires ipRGC exprimant la mélanopsine, envoyant un signal direct au NSQ.',
          },
          {
            title: 'Pic Sain de Cortisol Matinal (CAR)',
            text: "Synchronise la pression artérielle, élève la température centrale et active l'acuité mentale.",
          },
          {
            title: 'Sérotonine et Activation Dopaminergique',
            text: 'Augmente la sérotonine diurne (précurseur direct de la mélatonine nocturne) et établit la motivation, la concentration et la vitalité.',
          },
        ],
        protocolTitle: 'Protocole Pratique Matinal',
        protocolSteps: [
          "Sortez à l'extérieur dans les 30 à 60 minutes suivant le lever.",
          "Ne portez pas de lunettes de soleil, de lentilles anti-UV et ne regardez pas à travers une vitre (le verre bloque jusqu'à 80 % des fréquences clés).",
          "Durée d'exposition : 15 à 30 minutes (minimum 15 minutes, maximum 30 minutes). Ne fixez jamais le soleil ; regardez vers l'horizon.",
        ],
      },
      {
        badge: 'Élévation solaire > 45°',
        title: '2. Soleil de Midi et Proche Infrarouge (NIR)',
        lead: 'Au-dessus de 45 degrés, les rayons UVB et le proche infrarouge (NIR, 750–1400 nm) atteignent leur intensité maximale.',
        accent: 'sky',
        mechanismsTitle: 'Mécanismes Subcellulaires et Mitochondriaux',
        mechanisms: [
          {
            title: 'Synthèse Endogène de Vitamine D3 Sulfatée',
            text: 'Les UVB interagissent avec le 7-déhydrocholestérol cutané pour produire de la vitamine D3 sulfatée hydrosoluble.',
          },
          {
            title: 'Mélatonine Subcellulaire (Mitochondriale)',
            text: 'Le rayonnement NIR (750–1400 nm) pénètre plusieurs centimètres dans les tissus et stimule la mélatonine intramitochondriale pour neutraliser les radicaux libres (ROS).',
          },
        ],
        protocolTitle: 'Protocole Pratique de Midi',
        protocolSteps: [
          'Exposez de larges zones cutanées (bras, torse, jambes) au soleil de midi sans crème solaire chimique.',
          'Durée : 10 à 20 minutes par côté selon votre phototype de Fitzpatrick, en évitant tout érythème (rougeur ou brûlure).',
          'Les vêtements légers en coton naturel laissent passer une partie du proche infrarouge (NIR).',
        ],
      },
      {
        badge: 'Spectre 600–700 nm',
        title: '3. Coucher du Soleil (Lumière Rouge et Ambrée)',
        lead: "Au crépuscule, l'atmosphère filtre le bleu/vert pour laisser dominer le rouge (600–700 nm) et l'infrarouge.",
        accent: 'orange',
        mechanismsTitle: 'Signal Pinéal de Fermeture',
        mechanisms: [
          {
            title: 'Transition Spectrale des ipRGC',
            text: "L'absence de bleu indique au NSQ la fin de la journée solaire, préparant la glande pinéale à sécréter la mélatonine.",
          },
        ],
        protocolTitle: 'Protocole du Coucher du Soleil',
        protocolSteps: [
          "Observez le coucher du soleil à l'extérieur pendant 10 à 20 minutes (minimum 10 min, maximum 20 min).",
          'Effet protecteur : Réduit la sensibilité des ipRGC face à la lumière artificielle en début de soirée.',
        ],
        practicalNote: {
          title: 'Note Pratique — Protection de la Mélatonine',
          text: "La lumière blanche ou bleue bloque la production de mélatonine. Évitez téléphone, télévision ou toute lumière blanche/bleue pendant 1 h 30 (minimum) à 2 h (maximum) avant de dormir.",
        },
      },
    ],
  },
  mod2: {
    enemyTitle: "1. L'Ennemi Invisible : Lumière Bleue Artificielle Nocturne",
    enemyLead:
      "Au cours de l'évolution, le feu (<2000 Kelvin, spectre rouge/orangé) était l'unique source lumineuse nocturne. Les LED modernes et les écrans émettent un pic concentré de lumière bleue (450–480 nm) en pleine nuit biologique.",
    pathophysiologyTitle: "Physiopathologie de l'Exposition Nocturne",
    pathophysiologyBullets: [
      "Une seule exposition de 15 minutes aux LED vives ou écrans supprime immédiatement la mélatonine pinéale jusqu'à 120 minutes.",
      'Provoque une hausse anormale du cortisol et de la glycémie nocturnes.',
      'Altère le sommeil profond en supprimant les ondes lentes Delta (Stade N3), moment clé de la réparation tissulaire et immunitaire.',
    ],
    protocolTitle: '2. Protocole Nocturne NEL (2 à 3 heures avant le coucher)',
    protocolLead:
      "Recréez un environnement lumineux ancestral à domicile pour préserver votre courbe physiologique de mélatonine :",
    protocolCards: [
      {
        title: 'Éclairage Domestique (<1500K sous les yeux)',
        text: 'Éteignez tous les plafonniers LED. Allumez des lampes basses équipées d’ampoules rouges pures ou ambrées (<1500K).',
      },
      {
        title: 'Filtre Rouge Pur 100 % sur les Appareils',
        text: 'Activez un filtre couleur rouge pur à 100 % au niveau du système (le mode « Night Shift » classique ne suffit pas).',
      },
      {
        title: 'Lunettes Blue Blockers Certifiées (400–550 nm)',
        text: 'Portez des verres bloquant 100 % du spectre bleu et vert (400–550 nm) au moins 2 heures avant le coucher en cas de lumière artificielle.',
      },
      {
        title: 'Obscurité Totale dans la Chambre (<5 lux)',
        text: 'Installez des rideaux occultants blackout ou un masque en soie. Masquez toutes les LED parasites : même 5 lux altèrent le sommeil profond.',
      },
    ],
    clinicalNote: {
      title: 'Note Clinique — Effet à Long Terme de la Lumière Blanche/Bleue',
      text: "L'exposition constante à la lumière blanche ou bleue le soir favorise une inflammation chronique à long terme — surtout chez les personnes métaboliquement fragiles — et supprime non seulement la mélatonine mais aussi d'autres facteurs endocriniens essentiels au sommeil.",
    },
  },
  mod3: {
    lead: "La chrononutrition étudie l'interaction entre les rythmes circadiens et le métabolisme des nutriments.",
    premiseHighlight:
      "Principe Clé : L'impact métabolique d'un aliment dépend non seulement de ses macronutriments, mais aussi de l'heure biologique à laquelle il est ingéré.",
    cards: [
      {
        badge: 'GLUT4 vs Mélatonine',
        title: "1. Sensibilité à l'Insuline selon l'Heure",
        accent: 'emerald',
        mechanismsTitle: 'Rythme Circadien de la Tolérance au Glucose',
        mechanisms: [
          {
            title: 'Phase Solaire (Matin et Midi)',
            text: "Haute sensibilité musculaire à l'insuline portée par l'expression maximale des récepteurs GLUT4 et l'efficacité pancréatique.",
          },
          {
            title: 'Phase Nocturne (Antagonisme Mélatonine–Insuline)',
            text: "Lorsque la mélatonine monte, le pancréas freine la sécrétion d'insuline. Des repas riches le soir causent hyperglycémie prolongée, hypertriglycéridémie et graisse viscérale.",
          },
        ],
      },
      {
        badge: 'eTRE · Arrêt 3–5 h Pré-Sommeil',
        title: '2. Jeûne Intermittent Aligné sur le Soleil (eTRE)',
        lead: 'Alignez votre fenêtre alimentaire sur la lumière du jour (Alimentation Restreinte dans le Temps Précoce) :',
        accent: 'indigo',
        protocolTitle: "Fenêtres Conseillées et Règle d'Or",
        protocolSteps: [
          'Modèle 16:8 Précoce : Fenêtre alimentaire de 08h00 à 16h00 ou de 09h00 à 17h00.',
          'Modèle 14:10 Standard : Fenêtre alimentaire de 08h00 à 18h00.',
          "Règle de Fermeture Digestive Absolue : Dernier apport calorique entre 3 et 5 heures avant le coucher (maximum 5 heures), selon le type d'aliment et votre état métabolique.",
        ],
        mechanismsTitle: 'Bénéfices Physiologiques du Repos Digestif Nocturne',
        mechanisms: [
          {
            title: 'Autophagie Nocturne (↓ mTOR · ↑ AMPK)',
            text: "Baisse de mTOR et activation de l'AMPK pour le recyclage cellulaire et mitochondrial.",
          },
          {
            title: 'Vidange Gastrique et Baisse Thermique',
            text: "Évite de détourner l'énergie métabolique vers la digestion la nuit, permettant l'abaissement thermique central.",
          },
          {
            title: 'Activation du Système Glymphatique Cérébral',
            text: "Permet au liquide céphalorachidien d'éliminer les déchets métaboliques (plaques bêta-amyloïdes) lorsque l'insuline et la température sont au plus bas.",
          },
        ],
      },
    ],
  },
  mod4: {
    cards: [
      {
        badge: 'Nadir 04h00–05h00',
        title: '1. Courbe de Température Corporelle Centrale',
        lead: "Régulée par le NSQ, la température interne baisse environ 2 heures avant l'endormissement pour atteindre son nadir entre 04h00 et 05h00.",
        accent: 'indigo',
        mechanismsTitle: 'Physiologie Thermique du Sommeil Profond',
        mechanisms: [
          {
            title: 'Seuil du Sommeil Profond (-1 °C / -2 °F)',
            text: 'Le corps doit abaisser sa température interne d’environ 1 °C (2 °F) pour initier le sommeil profond.',
          },
          {
            title: 'Stratégie de la Douche Tiède (38–40 °C à -90 min)',
            text: 'Un bain ou une douche tiède 90 min avant le coucher crée une vasodilatation périphérique massive qui dissipe rapidement la chaleur par les mains et les pieds.',
          },
          {
            title: 'Température de la Chambre (16–19 °C / 60–67 °F)',
            text: 'Maintenez la chambre fraîche entre 16 °C et 19 °C. Une pièce chaude fragmente le sommeil et bloque les phases REM et N3.',
          },
        ],
      },
      {
        badge: 'Électrolytes et Anti-Nycturie',
        title: '2. Hydratation Structurée et Minéraux',
        lead: "L'équilibre hydro-électrolytique régule le système nerveux autonome et la récupération cardiovasculaire nocturne.",
        accent: 'sky',
        protocolTitle: "Protocole d'Hydratation Circadienne",
        protocolSteps: [
          'Front-Loading Hydrique : Buvez 70 à 80 % de votre volume quotidien entre le matin et le début d’après-midi.',
          "Minéralisation : Ajoutez des oligo-éléments ou une pincée de sel marin non raffiné (sel celtique ou sel de l'Himalaya) à l'eau du matin pour l'hydratation cellulaire et les surrénales.",
          'Arrêt Nocturne des Liquides (2 h avant le coucher) : Réduisez fortement les boissons 2 h avant de dormir afin de prévenir la nycturie.',
        ],
      },
    ],
  },
  mod5: {
    lead: 'Utilisez ce suivi quotidien interactif pour synchroniser vos rythmes biologiques dans les programmes Transformation Cellulaire (Plan 2) et Maîtrise & Longévité (Plan 3).',
    blocks: [
      {
        id: 'morning',
        title: 'Matin',
        hours: '06:00 – 10:00',
        accent: 'amber',
        milestones: ['Pic de Cortisol (CAR)', 'Activation Dopaminergique', 'Synchronisation NSQ'],
        items: [
          { id: 'morning_sun', label: "Sortez à l'extérieur 15–30 min (min. 15, max. 30) sans lunettes de soleil ni vitres." },
          { id: 'morning_water', label: "Buvez 500 ml d'eau filtrée avec une pincée de sel marin non raffiné (sel celtique ou de l'Himalaya)." },
          { id: 'morning_movement', label: 'Pratiquez une activité physique ou du mouvement sous lumière naturelle.' },
          { id: 'morning_breakfast', label: 'Petit-déjeuner dense en protéines et graisses saines (si applicable).' },
        ],
      },
      {
        id: 'midday',
        title: 'Midi / Après-midi',
        hours: '12:00 – 17:00',
        accent: 'sky',
        milestones: ['Synthèse Vitamine D3', 'Mélatonine Mitochondriale', "Sensibilité Maximale à l'Insuline"],
        items: [
          { id: 'midday_sun', label: 'Exposez la peau au soleil 15–20 min sans écran solaire chimique.' },
          { id: 'midday_meal', label: 'Prenez le repas principal (glucides complexes dans ce créneau).' },
          { id: 'midday_hydration', label: "Maintenez l'hydratation minérale active durant ce bloc." },
        ],
      },
      {
        id: 'sunset',
        title: 'Coucher du soleil',
        hours: '17:30 – 19:30',
        accent: 'orange',
        milestones: ['Signal de Fermeture NSQ', 'Baisse de Température'],
        items: [
          { id: 'sunset_gaze', label: "Observez le coucher du soleil à l'extérieur pendant 10–20 minutes (min. 10, max. 20)." },
          { id: 'sunset_fasting', label: "Dernier apport calorique (fermeture digestive 3–5 h pré-sommeil selon repas et état métabolique)." },
          { id: 'sunset_fluids', label: 'Arrêtez la consommation abondante de liquides.' },
        ],
      },
      {
        id: 'night',
        title: 'Nuit',
        hours: '20:00 – Repos',
        accent: 'indigo',
        milestones: ['Sécrétion de Mélatonine', 'Activation Glymphatique', 'Phases REM / N3'],
        items: [
          { id: 'night_lights', label: 'Activez un éclairage chaud/rouge (<1500K) ; éteignez les plafonniers.' },
          { id: 'night_blockers', label: 'Portez des lunettes Blue Blockers (400–550 nm) devant les écrans.' },
          { id: 'night_shower', label: 'Douche ou bain tiède (38–40 °C) 90 minutes avant de dormir.' },
          { id: 'night_bedroom', label: "Gardez la chambre à 16–19 °C et dans l'obscurité totale." },
        ],
      },
    ],
  },
};

const IT_BUNDLE: CircadianLocaleBundle = {
  ui: {
    pageTitle: 'Biblioteca Avanzata di Biologia Circadiana - NELHEALTHCOACH',
    exclusiveBadge: 'Area Privata · Piani 2 e 3',
    coachPreviewBadge: 'Vista Consulente (Sola lettura)',
    coachPreviewBanner:
      'Stai visualizzando la Biblioteca Avanzata di Biologia Circadiana in modalità riferimento per consulenti. Gli iscritti attivi ai Piani 2 e 3 registrano qui i loro progressi giornalieri.',
    heroTitle: 'Biblioteca Avanzata di Biologia Circadiana',
    heroSubtitle: 'Protocolli Maestri di Luce, Tempo e Sincronizzazione Cellulare — NEL Health Coach',
    downloadPdfBtn: 'Scarica Checklist PDF Interattiva',
    downloadingPdfBtn: 'Generazione PDF...',
    lessonsProgressLabel: 'Progresso di Lettura',
    todayExecutionLabel: 'Esecuzione Oggi',
    streakLabel: 'Serie Circadiana',
    streakValue: (d) => (d === 1 ? '1 giorno' : `${d} giorni`),
    weeklyAdherenceLabel: 'Aderenza 7g',
    markLessonDone: 'Segna lezione come completata',
    lessonCompletedBtn: 'Lezione completata',
    prevLesson: 'Lezione precedente',
    nextLesson: 'Lezione successiva',
    backToDashboard: 'Torna alla Home',
    motto: '«Il tuo cibo, la tua migliore medicina»',
    brandAuthor: 'NEL Health Coach · Manuel Martínez',
    selectDayLabel: 'Registro degli ultimi 7 giorni (tuo fuso orario locale):',
    todayTag: 'Oggi',
    completeAllBlockBtn: 'Completa intero blocco',
    blockCompletedBadge: 'Blocco sincronizzato',
    milestonesHeading: 'Traguardi Biologici',
    actionsHeading: 'Azioni Pratiche Obbligatorie',
    saveErrorToast: 'Impossibile salvare i progressi. Riprova.',
    pdfErrorToast: 'Impossibile scaricare il PDF interattivo.',
    liveBlockEyebrow: 'Il Tuo Blocco Biologico Ora',
    liveBlockNowBadge: 'Finestra attiva',
    liveBlockNextBadge: 'Prossima finestra',
    liveBlockActionBtn: 'Vai alla checklist del blocco',
    liveBlockProgressLabel: (done, total) => `${done} di ${total} abitudini sincronizzate oggi`,
    ecosystemEyebrow: 'Ecosistema NEL Health Coach',
    ecosystemTitle: 'Collega il Ritmo Circadiano alla Tua Routine Quotidiana',
    ecosystemSubtitle: 'La biologia circadiana potenzia ogni pilastro della trasformazione: allinea luce solare, orario dei pasti, movimento e qualità del cibo.',
    ecosystemRecipesTitle: 'Ricette Personalizzate',
    ecosystemRecipesDesc: 'Allinea i pasti alla finestra solare e alla chiusura digestiva.',
    ecosystemExercisesTitle: 'Piano di Esercizi',
    ecosystemExercisesDesc: 'Sincronizza il movimento per sensibilità insulinica e sonno profondo.',
    ecosystemScannerTitle: 'Scanner Nutrizionale',
    ecosystemScannerDesc: 'Valuta la qualità del tuo piatto in base alla finestra metabolica.',
  },
  tabs: {
    intro: { shortLabel: 'Introduzione', title: "L'Orologio Maestro e gli Orologi Periferici", readTime: '4 min' },
    mod1: { shortLabel: 'Modulo 1', title: 'Architettura della Luce Solare', readTime: '5 min' },
    mod2: { shortLabel: 'Modulo 2', title: 'Igiene Luminosa Notturna e Melatonina', readTime: '5 min' },
    mod3: { shortLabel: 'Modulo 3', title: 'Crononutrizione e Finestre Metaboliche', readTime: '5 min' },
    mod4: { shortLabel: 'Modulo 4', title: 'Termoregolazione, Idratazione e Sonno Profondo', readTime: '4 min' },
    mod5: { shortLabel: 'Modulo 5 · Checklist', title: 'Checklist Giornaliera di Esecuzione Circadiana', readTime: 'Tracker' },
  },
  diagrams: {
    masterClock: {
      title: 'Architettura Gerarchica del Sistema Circadiano',
      sunlight: 'LUCE SOLARE (Spettrometria Oculare)',
      iprgc: 'Fotorecettori Retinici ipRGC (Melanopsina)',
      scnTitle: 'NUCLEO SOPRACHIASMATICO (NSQ)',
      scnBadge: 'Orologio Maestro · ~20.000 Neuroni (Ipotalamo)',
      liver: 'Fegato',
      liverSub: 'Metabolismo e Glicogeno',
      pancreas: 'Pancreas',
      pancreasSub: 'Secrezione di Insulina',
      gut: 'Intestino',
      gutSub: 'Microbiota e Assorbimento',
      peripheralBadge: 'Orologi Periferici Tissutali e Mitocondriali',
      foodZeitgebers: 'ALIMENTAZIONE · TEMPERATURA · MOVIMENTO (Zeitgeber)',
      genesBadge: 'Geni Orologio: CLOCK · BMAL1 · PER · CRY',
    },
    blueLight: {
      title: 'Impatto della Luce Blu Notturna sul Ciclo del Sonno',
      step1: 'Luce Blu Artificiale Notturna (LED / Schermi)',
      step1Wave: '450–480 nm',
      step2: 'Stimolazione della Melanopsina nelle ipRGC',
      step3: 'Inibizione Immediata della Ghiandola Pineale',
      step4: 'Soppressione Acuta della Melatonina',
      step4Tag: 'Fino a 2 ore (120 min)',
      step5: 'Frammentazione del Sonno Profondo (Fase N3)',
      step5Tag: 'Perdita di onde Delta',
    },
    metabolicSplit: {
      title: 'Efficienza Metabolica: Giorno vs Notte',
      solarTitle: 'FASE SOLARE (Mattina – Mezzogiorno)',
      solarWindow: 'Picco Metabolico',
      solarBullets: [
        'Massima sensibilità insulinica muscolare (recettori GLUT4)',
        'Alta tolleranza al glucosio ed efficienza enzimatica pancreatica',
        'Svuotamento gastrico attivo e termogenesi ottimale',
      ],
      nightTitle: 'FASE NOTTURNA (Sera – Notte)',
      nightWindow: 'Chiusura Metabolica',
      nightBullets: [
        'Resistenza fisiologica all’insulina (antagonismo melatonina–insulina)',
        'Ridotta secrezione insulinica in risposta ai carboidrati serali',
        'Digestione lenta, iperglicemia prolungata e grasso viscerale',
      ],
    },
    tempCurve: {
      title: 'Curva Circadiana della Temperatura Centrale e del Sonno',
      dayPlateau: 'Plateau Diurno (37,0 °C)',
      warmShowerTrigger: 'Doccia Tiepida 38–40 °C (-90 min)',
      nadirLabel: 'NADIR TERMICO (36,0 °C)',
      nadirHours: '04:00 – 05:00 · Massima Riparazione',
      morningPeak: 'Picco Mattutino (CAR)',
      dropBadge: 'Calo richiesto: ~1 °C (2 °F)',
    },
  },
  intro: {
    paragraphs: [
      "La biologia umana non opera nel vuoto; è guidata da un'orchestra biologica di 24 ore perfettamente coordinata. Il direttore è il Nucleo Soprachiasmatico (NSQ), composto da circa 20.000 neuroni nell'ipotalamo, subito sopra il chiasma ottico.",
      "Mentre il NSQ legge il tempo attraverso lo spettro della luce che entra negli occhi, quasi tutti gli organi — fegato, pancreas, tratto gastrointestinale e mitocondri — possiedono orologi periferici regolati dai geni orologio (CLOCK, BMAL1, PER, CRY).",
    ],
    zeitgebersTitle: 'I 3 Zeitgeber Primari («Datori di Tempo» Evolutivi)',
    zeitgebers: [
      { title: '1. Luce', text: 'Il segnale fotonico primario che calibra il ritmo centrale ipotalamico.' },
      { title: '2. Alimentazione (Assunzione di nutrienti)', text: 'Il sincronizzatore chiave degli organi metabolici e dei tessuti periferici.' },
      { title: '3. Temperatura e Movimento', text: 'Modulatori sistemici del tono neurologico, autonomico e muscolare.' },
    ],
    disruptionTitle: 'Cronodisruzione: Disallineamento tra NSQ e Orologi Periferici',
    disruptionSubtitle:
      'Quando il segnale luminoso ricevuto dal NSQ entra in conflitto con gli orari dei pasti, emergono conseguenze metaboliche profonde indipendenti dalle calorie:',
    disruptionConsequences: [
      {
        title: 'Blocco della Lipolisi',
        text: "L'alterazione del cortisolo e la mancata soppressione notturna della glicogenolisi ostacolano l'accesso alle riserve di grasso.",
      },
      {
        title: 'Aumento del Cortisolo Basale',
        text: 'Senza il picco luminoso mattutino, la curva del cortisolo si sposta alla sera generando catabolismo muscolare e infiammazione cronica.',
      },
      {
        title: 'Resistenza Insulinica Fisiologica',
        text: 'Mangiare fuori dalla finestra diurna riduce la sensibilità cellulare al glucosio indipendentemente dalla qualità del cibo.',
      },
      {
        title: "Distruzione dell'Architettura del Sonno",
        text: "La frammentazione delle fasi N3 e REM riduce l'ormone della crescita (GH), la memoria e il drenaggio neurotossico.",
      },
    ],
  },
  mod1: {
    lead: "La luce solare naturale è il segnale biologico più potente del pianeta. L'atmosfera filtra dinamicamente la radiazione solare durante la giornata.",
    cards: [
      {
        badge: 'Primi 30–60 min dopo il risveglio',
        title: '1. Alba e Luce Mattutina',
        lead: "All'alba lo spettro solare unisce luce blu naturale a bassa intensità e vicino infrarosso.",
        accent: 'amber',
        mechanismsTitle: "Meccanismo d'Azione e Risposta Neuro-ormonale",
        mechanisms: [
          {
            title: 'Via Retino-ipotalamica (ipRGC · Melanopsina)',
            text: 'La luce naturale stimola le cellule gangliari ipRGC con melanopsina, inviando un impulso diretto al NSQ.',
          },
          {
            title: 'Picco Sano di Cortisolo Mattutino (CAR)',
            text: 'Sincronizza la pressione arteriosa, innalza la temperatura centrale e accende la lucidità mentale.',
          },
          {
            title: 'Sintesi di Serotonina e Dopamina',
            text: 'Aumenta la serotonina diurna (precursore biochimico della melatonina notturna) e attiva motivazione, focus ed energia.',
          },
        ],
        protocolTitle: 'Protocollo Pratico Mattutino',
        protocolSteps: [
          "Esci all'aperto entro i primi 30–60 minuti dal risveglio.",
          'Non usare occhiali da sole, lenti con filtro UV né guardare attraverso finestre o vetri (il vetro blocca fino all’80% delle frequenze chiave).',
          'Durata: 15–30 minuti (minimo 15 minuti, massimo 30 minuti). Non fissare mai il sole; guarda verso l’orizzonte.',
        ],
      },
      {
        badge: 'Elevazione solare > 45°',
        title: '2. Luce di Mezzogiorno e Vicino Infrarosso (NIR)',
        lead: 'Oltre i 45 gradi sull’orizzonte, i raggi UVB e il vicino infrarosso (NIR, 750–1400 nm) raggiungono il picco.',
        accent: 'sky',
        mechanismsTitle: 'Meccanismi Subcellulari e Mitocondriali',
        mechanisms: [
          {
            title: 'Sintesi Endogena di Vitamina D3 Solfatata',
            text: 'I raggi UVB interagiscono con il 7-deidrocolesterolo cutaneo producendo vitamina D3 solfatata idrosolubile.',
          },
          {
            title: 'Melatonina Subcellulare (Mitocondriale)',
            text: 'La radiazione NIR (750–1400 nm) penetra nei tessuti stimolando la melatonina mitocondriale, potente antiossidante contro i radicali liberi (ROS).',
          },
        ],
        protocolTitle: 'Protocollo Pratico di Mezzogiorno',
        protocolSteps: [
          'Esponi ampie aree di pelle (braccia, busto, gambe) al sole di mezzogiorno senza filtri solari chimici commerciali.',
          'Durata: 10–20 minuti per lato in base al fototipo di Fitzpatrick, evitando sempre eritemi o scottature.',
          'Indumenti leggeri in cotone naturale lasciano passare parte del vicino infrarosso (NIR).',
        ],
      },
      {
        badge: 'Spettro 600–700 nm',
        title: '3. Tramonto (Luce Rossa e Ambrata Naturale)',
        lead: 'Al tramonto l’atmosfera filtra blu e verde, lasciando prevalere luce rossa (600–700 nm) e infrarossa.',
        accent: 'orange',
        mechanismsTitle: 'Segnale Pineale di Chiusura',
        mechanisms: [
          {
            title: 'Transizione Spettrale nelle ipRGC',
            text: 'L’assenza di luce blu comunica al NSQ la fine del giorno solare, preparando la ghiandola pineale a produrre melatonina.',
          },
        ],
        protocolTitle: 'Protocollo del Tramonto',
        protocolSteps: [
          "Osserva il tramonto all'aperto per 10–20 minuti (minimo 10 min, massimo 20 min).",
          'Riduce la sensibilità delle ipRGC alla luce blu artificiale nelle prime ore serali.',
        ],
        practicalNote: {
          title: 'Nota Pratica — Protezione della Melatonina',
          text: 'La luce bianca o blu blocca la produzione di melatonina. Evita smartphone, TV o qualsiasi luce bianca/blu da 1 ora e mezza (minimo) a 2 ore (massimo) prima di dormire.',
        },
      },
    ],
  },
  mod2: {
    enemyTitle: '1. Il Nemico Invisibile: Luce Blu Artificiale Notturna',
    enemyLead:
      'Evolutivamente il fuoco (<2000 Kelvin, spettro rosso/arancio) era l’unica luce notturna. LED moderni e schermi emettono luce blu concentrata (450–480 nm) durante la notte biologica.',
    pathophysiologyTitle: "Fisiopatologia dell'Esposizione Notturna",
    pathophysiologyBullets: [
      'Solo 15 minuti di LED brillanti o schermi sopprimono immediatamente la melatonina pineale fino a 120 minuti.',
      'Innesca un aumento anomalo di cortisolo e glicemia durante la notte.',
      'Sopprime le onde lente Delta (Fase N3), compromettendo riparazione tissutale, sintesi proteica e sistema immunitario.',
    ],
    protocolTitle: '2. Protocollo Notturno NEL (2–3 ore prima di dormire)',
    protocolLead:
      "Ricrea un ambiente luminoso ancestrale in casa per proteggere la curva fisiologica della melatonina:",
    protocolCards: [
      {
        title: 'Illuminazione Domestica (<1500K sotto gli occhi)',
        text: 'Spegni le luci a soffitto. Usa lampade da terra o da tavolo sotto il livello degli occhi con lampadine rosse pure o ambrate (<1500K).',
      },
      {
        title: 'Filtro Rosso Puro 100% sui Dispositivi',
        text: 'Attiva il filtro colore rosso al 100% nel sistema operativo di smartphone, tablet e PC (il semplice Night Shift non basta).',
      },
      {
        title: 'Occhiali Blue Blockers Certificati (400–550 nm)',
        text: 'Indossa lenti certificate al 100% contro spettro blu e verde (400–550 nm) almeno 2 ore prima di coricarti.',
      },
      {
        title: 'Buio Totale in Camera (<5 lux)',
        text: 'Usa tende blackout o una mascherina di seta. Copri ogni LED di caricabatterie o elettrodomestici: anche 5 lux disturbano il sonno.',
      },
    ],
    clinicalNote: {
      title: 'Nota Clinica — Impatto a Lungo Termine della Luce Bianca/Blu',
      text: 'L’esposizione costante alla luce bianca o blu di sera favorisce infiammazione cronica nel lungo periodo — soprattutto nei soggetti con alterazioni metaboliche — e sopprime non solo la melatonina ma anche altri fattori endocrini chiave del sonno.',
    },
  },
  mod3: {
    lead: "La crononutrizione studia l'interazione tra ritmi circadiani e metabolismo dei nutrienti.",
    premiseHighlight:
      "Premessa Chiave: L'impatto metabolico di un alimento non dipende solo dai suoi macronutrienti, ma dall'ora biologica in cui viene consumato.",
    cards: [
      {
        badge: 'GLUT4 vs Melatonina',
        title: "1. Sensibilità all'Insulina in base all'Ora del Giorno",
        accent: 'emerald',
        mechanismsTitle: 'Ritmo Circadiano della Tolleranza al Glucosio',
        mechanisms: [
          {
            title: 'Fase Solare (Mattina e Mezzogiorno)',
            text: 'Alta sensibilità insulinica nel muscolo scheletrico grazie al picco dei recettori GLUT4 e alla massima efficienza pancreatica.',
          },
          {
            title: 'Fase Notturna (Antagonismo Melatonina–Insulina)',
            text: 'Con l’aumento serale della melatonina il pancreas riduce la secrezione di insulina. Carboidrati o cene abbondanti di notte causano iperglicemia prolungata e grasso viscerale.',
          },
        ],
      },
      {
        badge: 'eTRE · Chiusura 3–5 h Pre-Sonno',
        title: '2. Digiuno Intermittente Allineato al Sole (eTRE)',
        lead: 'Allinea la finestra alimentare alla luce naturale (Early Time-Restricted Eating):',
        accent: 'indigo',
        protocolTitle: "Finestre Consigliate e Regola d'Oro",
        protocolSteps: [
          'Modello 16:8 Precoce: Finestra alimentare dalle 08:00 alle 16:00 o dalle 09:00 alle 17:00.',
          'Modello 14:10 Standard: Finestra alimentare dalle 08:00 alle 18:00.',
          'Regola della Chiusura Digestiva Assoluta: Ultimo apporto calorico tra 3 e 5 ore prima di coricarsi (massimo 5 ore), in base al tipo di pasto e allo stato metabolico personale.',
        ],
        mechanismsTitle: 'Benefici Fisiologici della Chiusura Digestiva',
        mechanisms: [
          {
            title: 'Autofagia Notturna (↓ mTOR · ↑ AMPK)',
            text: 'Riduce mTOR e attiva AMPK per la pulizia cellulare e mitocondriale.',
          },
          {
            title: 'Svuotamento Gastrico e Calo Termico',
            text: 'Evita che energia e flusso ematico siano impegnati nella digestione notturna, favorendo il calo della temperatura centrale.',
          },
          {
            title: 'Attivazione del Sistema Glinfatico Cerebrale',
            text: 'Il liquido cerebrospinale drena scorie metaboliche (placche beta-amiloidi) solo quando insulina e temperatura sono ai minimi basali.',
          },
        ],
      },
    ],
  },
  mod4: {
    cards: [
      {
        badge: 'Nadir 04:00–05:00',
        title: '1. Curva della Temperatura Corporea Centrale',
        lead: 'Regolata dal NSQ, la temperatura interna scende circa 2 ore prima del sonno raggiungendo il nadir tra le 04:00 e le 05:00.',
        accent: 'indigo',
        mechanismsTitle: 'Fisiologia Termica del Sonno Profondo',
        mechanisms: [
          {
            title: 'Avvio del Sonno Profondo (-1 °C / -2 °F)',
            text: 'Il corpo deve ridurre la temperatura interna di circa 1 °C (2 °F) per entrare nel sonno profondo.',
          },
          {
            title: 'Strategia della Doccia Tiepida (38–40 °C a -90 min)',
            text: 'Un bagno o doccia tiepida 90 min prima di dormire provoca vasodilatazione periferica massiva, dissipando calore da mani e piedi.',
          },
          {
            title: 'Ambiente Termico della Camera (16–19 °C / 60–67 °F)',
            text: 'Mantieni la stanza fresca tra 16 °C e 19 °C. Il caldo frammenta il riposo e blocca le fasi REM e N3.',
          },
        ],
      },
      {
        badge: 'Elettroliti e Prevenzione Nicturia',
        title: '2. Idratazione Strutturata e Minerali',
        lead: "L'equilibrio idro-elettrolitico regola il sistema nervoso autonomo e la funzione cardiovascolare notturna.",
        accent: 'sky',
        protocolTitle: 'Protocollo di Idratazione Circadiana',
        protocolSteps: [
          "Front-Loading dell'Idratazione: Bevi il 70–80% dell'acqua giornaliera tra mattina e primo pomeriggio.",
          'Mineralizzazione: Aggiungi oligoelementi o un pizzico di sale marino non raffinato (sale celtico o sale dell’Himalaya) all’acqua mattutina per idratazione cellulare e surreni.',
          'Stop Liquidi Serale (2 h pre-sonno): Riduci drasticamente i liquidi nelle 2 ore prima di dormire per prevenire la nicturia.',
        ],
      },
    ],
  },
  mod5: {
    lead: 'Usa questo tracker giornaliero interattivo per sincronizzare i tuoi ritmi biologici nei programmi Trasformazione Cellulare (Piano 2) e Maestria & Longevità (Piano 3).',
    blocks: [
      {
        id: 'morning',
        title: 'Mattina',
        hours: '06:00 – 10:00',
        accent: 'amber',
        milestones: ['Picco di Cortisolo (CAR)', 'Attivazione Dopaminergica', 'Sincronizzazione NSQ'],
        items: [
          { id: 'morning_sun', label: "Esci all'aperto 15–30 min (min. 15, max. 30) senza occhiali da sole né vetri." },
          { id: 'morning_water', label: 'Bevi 500 ml di acqua filtrata con un pizzico di sale marino non raffinato (sale celtico o dell’Himalaya).' },
          { id: 'morning_movement', label: 'Svolgi attività fisica o movimento alla luce naturale.' },
          { id: 'morning_breakfast', label: 'Colazione densa di proteine e grassi sani (se prevista).' },
        ],
      },
      {
        id: 'midday',
        title: 'Mezzogiorno / Pomeriggio',
        hours: '12:00 – 17:00',
        accent: 'sky',
        milestones: ['Sintesi Vitamina D3', 'Melatonina Mitocondriale', 'Massima Sensibilità Insulinica'],
        items: [
          { id: 'midday_sun', label: 'Esponi la pelle al sole 15–20 min senza crema solare commerciale.' },
          { id: 'midday_meal', label: 'Consuma il pasto principale (carboidrati complessi in questa finestra).' },
          { id: 'midday_hydration', label: "Mantieni attiva l'idratazione minerale durante questo blocco." },
        ],
      },
      {
        id: 'sunset',
        title: 'Tramonto',
        hours: '17:30 – 19:30',
        accent: 'orange',
        milestones: ['Segnale di Chiusura NSQ', 'Calo della Temperatura'],
        items: [
          { id: 'sunset_gaze', label: "Osserva il tramonto all'aperto per 10–20 minuti (min. 10, max. 20)." },
          { id: 'sunset_fasting', label: "Completa l'ultimo pasto calorico (chiusura digestiva 3–5 h pre-sonno secondo pasto e stato metabolico)." },
          { id: 'sunset_fluids', label: "Interrompi l'assunzione abbondante di liquidi." },
        ],
      },
      {
        id: 'night',
        title: 'Notte',
        hours: '20:00 – Riposo',
        accent: 'indigo',
        milestones: ['Secrezione di Melatonina', 'Attivazione Glinfatica', 'Fasi REM / N3'],
        items: [
          { id: 'night_lights', label: 'Attiva luci calde/rosse (<1500K); spegni le luci a soffitto.' },
          { id: 'night_blockers', label: 'Indossa occhiali Blue Blockers (400–550 nm) se usi schermi.' },
          { id: 'night_shower', label: 'Doccia o bagno tiepido (38–40 °C) 90 minuti prima di dormire.' },
          { id: 'night_bedroom', label: 'Mantieni la camera a 16–19 °C e nel buio assoluto.' },
        ],
      },
    ],
  },
};

const PT_BUNDLE: CircadianLocaleBundle = {
  ui: {
    pageTitle: 'Biblioteca Avançada de Biologia Circadiana - NELHEALTHCOACH',
    exclusiveBadge: 'Área Privada · Planos 2 e 3',
    coachPreviewBadge: 'Visão do Consultor (Somente leitura)',
    coachPreviewBanner:
      'Você está visualizando a Biblioteca Avançada de Biologia Circadiana em modo de referência para consultores. Assinantes ativos dos Planos 2 e 3 registram seu progresso diário aqui.',
    heroTitle: 'Biblioteca Avançada de Biologia Circadiana',
    heroSubtitle: 'Protocolos Mestres de Luz, Tempo e Sincronização Celular — NEL Health Coach',
    downloadPdfBtn: 'Baixar Checklist PDF Interativo',
    downloadingPdfBtn: 'Gerando PDF...',
    lessonsProgressLabel: 'Progresso de Leitura',
    todayExecutionLabel: 'Execução Hoje',
    streakLabel: 'Sequência Circadiana',
    streakValue: (d) => (d === 1 ? '1 dia' : `${d} dias`),
    weeklyAdherenceLabel: 'Adesão 7d',
    markLessonDone: 'Marcar lição como concluída',
    lessonCompletedBtn: 'Lição concluída',
    prevLesson: 'Lição anterior',
    nextLesson: 'Próxima lição',
    backToDashboard: 'Voltar ao Início',
    motto: '«Sua comida, seu melhor remédio»',
    brandAuthor: 'NEL Health Coach · Manuel Martínez',
    selectDayLabel: 'Registro dos últimos 7 dias (seu fuso horário local):',
    todayTag: 'Hoje',
    completeAllBlockBtn: 'Marcar bloco completo',
    blockCompletedBadge: 'Bloco sincronizado',
    milestonesHeading: 'Marcos Biológicos',
    actionsHeading: 'Ações Práticas Obrigatórias',
    saveErrorToast: 'Não foi possível salvar o progresso. Tente novamente.',
    pdfErrorToast: 'Não foi possível baixar o PDF interativo.',
    liveBlockEyebrow: 'Seu Bloco Biológico Agora',
    liveBlockNowBadge: 'Janela ativa',
    liveBlockNextBadge: 'Próxima janela',
    liveBlockActionBtn: 'Ir para o checklist do bloco',
    liveBlockProgressLabel: (done, total) => `${done} de ${total} hábitos sincronizados hoje`,
    ecosystemEyebrow: 'Ecossistema NEL Health Coach',
    ecosystemTitle: 'Conecte Seu Ritmo Circadiano à Sua Rotina Diária',
    ecosystemSubtitle: 'A biologia circadiana potencializa cada pilar da sua transformação: alinhe luz solar, horário das refeições, movimento e qualidade real dos alimentos.',
    ecosystemRecipesTitle: 'Receitas Personalizadas',
    ecosystemRecipesDesc: 'Alinhe suas refeições à janela solar e ao fechamento digestivo.',
    ecosystemExercisesTitle: 'Plano de Exercícios',
    ecosystemExercisesDesc: 'Sincronize o movimento para otimizar sensibilidade à insulina e sono.',
    ecosystemScannerTitle: 'Scanner Nutricional',
    ecosystemScannerDesc: 'Avalie a qualidade do seu prato de acordo com sua janela metabólica.',
  },
  tabs: {
    intro: { shortLabel: 'Introdução', title: 'O Relógio Mestre e os Relógios Periféricos', readTime: '4 min' },
    mod1: { shortLabel: 'Módulo 1', title: 'Arquitetura da Luz Solar', readTime: '5 min' },
    mod2: { shortLabel: 'Módulo 2', title: 'Higiene Luminosa Noturna e Melatonina', readTime: '5 min' },
    mod3: { shortLabel: 'Módulo 3', title: 'Crononutrição e Janelas Metabólicas', readTime: '5 min' },
    mod4: { shortLabel: 'Módulo 4', title: 'Termorregulação, Hidratação e Descanso Profundo', readTime: '4 min' },
    mod5: { shortLabel: 'Módulo 5 · Checklist', title: 'Checklist Diário de Execução Circadiana', readTime: 'Tracker' },
  },
  diagrams: {
    masterClock: {
      title: 'Arquitetura Hierárquica do Sistema Circadiano',
      sunlight: 'LUZ SOLAR (Espectrometria Ocular)',
      iprgc: 'Fotorreceptores Retinianos ipRGC (Melanopsina)',
      scnTitle: 'NÚCLEO SUPRAQUIASMÁTICO (NSQ)',
      scnBadge: 'Relógio Mestre · ~20.000 Neurônios (Hipotálamo)',
      liver: 'Fígado',
      liverSub: 'Metabolismo e Glicogênio',
      pancreas: 'Pâncreas',
      pancreasSub: 'Secreção de Insulina',
      gut: 'Intestino',
      gutSub: 'Microbiota e Absorção',
      peripheralBadge: 'Relógios Periféricos Teciduais e Mitocondriais',
      foodZeitgebers: 'ALIMENTAÇÃO · TEMPERATURA · MOVIMENTO (Zeitgebers)',
      genesBadge: 'Genes Relógio: CLOCK · BMAL1 · PER · CRY',
    },
    blueLight: {
      title: 'Impacto da Luz Azul Noturna no Ciclo do Sono',
      step1: 'Luz Azul Artificial Noturna (LEDs / Telas)',
      step1Wave: '450–480 nm',
      step2: 'Estimulação da Melanopsina nas Células ipRGC',
      step3: 'Inibição Imediata na Glândula Pineal',
      step4: 'Supressão Aguda da Melatonina',
      step4Tag: 'Por até 2 horas (120 min)',
      step5: 'Fragmentação do Sono Profundo (Fase N3)',
      step5Tag: 'Perda de ondas Delta',
    },
    metabolicSplit: {
      title: 'Eficiência Metabólica: Dia vs. Noite',
      solarTitle: 'FASE SOLAR (Manhã – Meio-dia)',
      solarWindow: 'Pico Metabólico',
      solarBullets: [
        'Maior sensibilidade muscular à insulina (pico de receptores GLUT4)',
        'Alta tolerância à glicose e máxima eficiência enzimática pancreática',
        'Esvaziamento gástrico ativo e termogênese eficiente',
      ],
      nightTitle: 'FASE NOTURNA (Tarde – Noite)',
      nightWindow: 'Fechamento Metabólico',
      nightBullets: [
        'Resistência fisiológica à insulina (antagonismo melatonina–insulina)',
        'Menor secreção pancreática de insulina diante de carboidratos',
        'Digestão lenta, hiperglicemia prolongada e gordura visceral',
      ],
    },
    tempCurve: {
      title: 'Curva Circadiana de Temperatura Central e Sono Profundo',
      dayPlateau: 'Platô Diurno (37,0 °C)',
      warmShowerTrigger: 'Banho Morno 38–40 °C (-90 min)',
      nadirLabel: 'NADIR TÉRMICO (36,0 °C)',
      nadirHours: '04:00 – 05:00 · Reparo Máximo',
      morningPeak: 'Pico Matinal (CAR)',
      dropBadge: 'Queda necessária: ~1 °C (2 °F)',
    },
  },
  intro: {
    paragraphs: [
      'A biologia humana não opera no vazio; funciona guiada por uma orquestra biológica de 24 horas perfeitamente coordenada. O maestro dessa orquestra é o Núcleo Supraquiasmático (NSQ), composto por cerca de 20.000 neurônios no hipotálamo, logo acima do quiasma óptico.',
      'Enquanto o NSQ lê o tempo pelo espectro de luz que chega aos olhos, quase todos os órgãos — fígado, pâncreas, trato gastrointestinal e mitocôndrias — possuem relógios periféricos regidos por genes relógio (CLOCK, BMAL1, PER, CRY).',
    ],
    zeitgebersTitle: 'Os 3 Zeitgebers Primários («Doadores de Tempo» Evolutivos)',
    zeitgebers: [
      { title: '1. Luz', text: 'O sinal fotônico primário que calibra diretamente o ritmo central no hipotálamo.' },
      { title: '2. Alimentação (Ingestão de nutrientes)', text: 'O temporizador chave dos órgãos metabólicos e tecidos periféricos.' },
      { title: '3. Temperatura e Movimento', text: 'Moduladores sistêmicos do tônus neurológico, autonômico e muscular.' },
    ],
    disruptionTitle: 'Cronodisrupção: Dessincronização entre NSQ e Relógios Periféricos',
    disruptionSubtitle:
      'Quando o sinal de luz recebido pelo NSQ entra em conflito com a ingestão alimentar, surgem consequências metabólicas profundas e independentes das calorias:',
    disruptionConsequences: [
      {
        title: 'Bloqueio da Lipólise',
        text: 'A alteração do cortisol e a falta de supressão noturna da glicogenólise impedem o acesso eficiente às reservas de gordura.',
      },
      {
        title: 'Elevação do Cortisol Basal',
        text: 'Sem o pico fotônico matinal, a curva de cortisol desloca-se para a noite, gerando catabolismo muscular e inflamação crônica.',
      },
      {
        title: 'Resistência Fisiológica à Insulina',
        text: 'Comer fora da janela solar reduz a sensibilidade celular à glicose independentemente da qualidade do alimento.',
      },
      {
        title: 'Destruição da Arquitetura do Sono',
        text: 'A fragmentação das fases N3 e REM reduz o hormônio do crescimento (GH), a memória e a drenagem neurotóxica.',
      },
    ],
  },
  mod1: {
    lead: 'A luz natural é o sinal biológico mais potente do planeta. A atmosfera filtra dinamicamente a radiação solar ao longo do dia conforme a elevação do sol.',
    cards: [
      {
        badge: 'Primeiros 30–60 min após acordar',
        title: '1. Amanhecer e Luz Matinal',
        lead: 'Ao amanhecer, o espectro solar combina luz azul natural suave com infravermelho próximo.',
        accent: 'amber',
        mechanismsTitle: 'Mecanismo de Ação e Resposta Neuro-hormonal',
        mechanisms: [
          {
            title: 'Via Retino-hipotalâmica (ipRGC · Melanopsina)',
            text: 'A luz natural estimula as células ganglionares ipRGC com melanopsina, enviando um impulso direto ao NSQ.',
          },
          {
            title: 'Pico Saudável de Cortisol Matinal (CAR)',
            text: 'Sincroniza a pressão arterial, eleva a temperatura central e ativa a clareza mental.',
          },
          {
            title: 'Serotonina e Ativação Dopaminérgica',
            text: 'Aumenta a serotonina matinal (precursora direta da melatonina noturna) e define motivação, foco e energia metabólica.',
          },
        ],
        protocolTitle: 'Protocolo Prático Matinal',
        protocolSteps: [
          'Saia ao ar livre nos primeiros 30 a 60 minutos após levantar.',
          'Não use óculos de sol, lentes com filtro UV nem olhe através de vidros ou janelas (o vidro bloqueia até 80% das frequências-chave).',
          'Tempo de exposição: 15 a 30 minutos (mínimo 15 minutos, máximo 30 minutos). Nunca olhe diretamente para o sol; mantenha o olhar no horizonte.',
        ],
      },
      {
        badge: 'Elevação solar > 45°',
        title: '2. Sol do Meio-dia e Infravermelho Próximo (NIR)',
        lead: 'Acima de 45 graus no horizonte, os raios UVB e o infravermelho próximo (NIR, 750–1400 nm) atingem seu pico.',
        accent: 'sky',
        mechanismsTitle: 'Mecanismos Subcelulares e Mitocondriais',
        mechanisms: [
          {
            title: 'Síntese Endógena de Vitamina D3 Sulfatada',
            text: 'Os raios UVB interagem com o 7-dehidrocolesterol na pele produzindo vitamina D3 sulfatada hidrossolúvel.',
          },
          {
            title: 'Melatonina Subcelular (Mitocondrial)',
            text: 'A radiação NIR (750–1400 nm) penetra centímetros nos tecidos e estimula melatonina intramitocondrial contra espécies reativas de oxigênio (ROS).',
          },
        ],
        protocolTitle: 'Protocolo Prático do Meio-dia',
        protocolSteps: [
          'Exponha áreas amplas de pele (braços, tronco, pernas) ao sol do meio-dia sem protetor solar químico comercial.',
          'Tempo: 10 a 20 minutos por lado conforme seu fototipo de Fitzpatrick, evitando sempre vermelhidão ou queimadura.',
          'Roupas leves de algodão natural permitem a passagem parcial do infravermelho próximo (NIR).',
        ],
      },
      {
        badge: 'Espectro 600–700 nm',
        title: '3. Pôr do Sol (Luz Vermelha e Âmbar Natural)',
        lead: 'No pôr do sol a atmosfera filtra ondas curtas azuis/verdes, deixando predominar luz vermelha (600–700 nm) e infravermelha.',
        accent: 'orange',
        mechanismsTitle: 'Sinalização Pineal de Encerramento',
        mechanisms: [
          {
            title: 'Transição Espectral nas ipRGC',
            text: 'A ausência de luz azul sinaliza ao NSQ o encerramento do dia solar, preparando a glândula pineal para produzir melatonina.',
          },
        ],
        protocolTitle: 'Protocolo do Pôr do Sol',
        protocolSteps: [
          'Observe o pôr do sol ao ar livre por 10 a 20 minutos (mínimo 10 min, máximo 20 min).',
          'Reduz a sensibilidade das ipRGC à luz azul artificial nas primeiras horas da noite.',
        ],
        practicalNote: {
          title: 'Nota Prática — Proteção da Melatonina',
          text: 'A luz branca ou azul bloqueia a produção de melatonina. Evite celular, TV ou qualquer fonte de luz branca/azul por 1 hora e meia (mínimo) a 2 horas (máximo) antes de dormir.',
        },
      },
    ],
  },
  mod2: {
    enemyTitle: '1. O Inimigo Invisível: Luz Azul Artificial Noturna',
    enemyLead:
      'Evolutivamente, o fogo (<2000 Kelvin, espectro vermelho/laranja) foi a única luz noturna humana. LEDs modernos e telas emitem luz azul concentrada (450–480 nm) em plena noite biológica.',
    pathophysiologyTitle: 'Fisiopatologia da Exposição Noturna',
    pathophysiologyBullets: [
      'Apenas 15 minutos de LED brilhante ou telas suprimem imediatamente a melatonina pineal por até 120 minutos.',
      'Provoca elevação anômala de cortisol e glicose sanguínea durante a noite.',
      'Suprime as ondas lentas Delta (Fase N3), prejudicando reparo tecidual, síntese proteica e consolidação imunológica.',
    ],
    protocolTitle: '2. Protocolo Noturno NEL (2 a 3 horas antes de dormir)',
    protocolLead:
      'Recrie o ambiente luminoso ancestral em casa para blindar sua curva fisiológica de melatonina:',
    protocolCards: [
      {
        title: 'Iluminação Residencial (<1500K abaixo dos olhos)',
        text: 'Apague luzes de teto. Use luminárias baixas com lâmpadas vermelhas puras ou âmbar incandescentes (<1500K).',
      },
      {
        title: 'Filtro Vermelho Puro 100% nos Dispositivos',
        text: 'Ative filtro de cor vermelha pura a 100% no sistema operacional de celulares, tablets e computadores (apenas Night Shift não basta).',
      },
      {
        title: 'Óculos Blue Blockers Certificados (400–550 nm)',
        text: 'Use lentes certificadas com bloqueio de 100% do espectro azul e verde (400–550 nm) pelo menos 2 horas antes de deitar.',
      },
      {
        title: 'Escuridão Total no Quarto (<5 lux)',
        text: 'Instale cortinas blackout ou máscara de seda. Cubra qualquer LED de carregadores ou aparelhos: até 5 lux alteram a profundidade do sono.',
      },
    ],
    clinicalNote: {
      title: 'Nota Clínica — Impacto a Longo Prazo da Luz Branca/Azul',
      text: 'A exposição constante à luz branca ou azul à noite gera inflamação crônica a longo prazo — especialmente em pessoas com alteração metabólica — e suprime não só a melatonina, mas também outros fatores endócrinos essenciais ao sono reparador.',
    },
  },
  mod3: {
    lead: 'A crononutrição estuda a interação entre ritmos circadianos e processamento celular de nutrientes.',
    premiseHighlight:
      'Premissa Fundamental: O impacto metabólico de um alimento não depende apenas de seus macronutrientes, mas da hora biológica em que é ingerido.',
    cards: [
      {
        badge: 'GLUT4 vs. Melatonina',
        title: '1. Sensibilidade à Insulina conforme a Hora do Dia',
        accent: 'emerald',
        mechanismsTitle: 'Ritmo Circadiano da Tolerância à Glicose',
        mechanisms: [
          {
            title: 'Fase Solar (Manhã e Meio-dia)',
            text: 'Alta sensibilidade muscular à insulina impulsionada pelo pico de receptores GLUT4 e máxima eficiência pancreática.',
          },
          {
            title: 'Fase Noturna (Antagonismo Melatonina–Insulina)',
            text: 'Com a subida noturna da melatonina, o pâncreas reduz drasticamente a secreção de insulina. Carboidratos ou jantares pesados geram hiperglicemia prolongada e gordura visceral.',
          },
        ],
      },
      {
        badge: 'eTRE · Fechamento 3–5 h Pré-Sono',
        title: '2. Jejum Intermitente Sincronizado com o Sol (eTRE)',
        lead: 'Alinhe estritamente sua janela alimentar à luz natural (Early Time-Restricted Eating):',
        accent: 'indigo',
        protocolTitle: 'Janelas Sugeridas e Regra de Ouro',
        protocolSteps: [
          'Modelo 16:8 Precoce: Janela alimentar das 08:00 às 16:00 ou das 09:00 às 17:00.',
          'Modelo 14:10 Padrão: Janela alimentar das 08:00 às 18:00.',
          'Regra do Fechamento Digestivo Absoluto: Última ingestão calórica entre 3 e 5 horas antes de dormir (máximo 5 horas), conforme o tipo de alimento e o estado metabólico de cada pessoa.',
        ],
        mechanismsTitle: 'Benefícios Fisiológicos do Fechamento Digestivo',
        mechanisms: [
          {
            title: 'Autofagia Noturna (↓ mTOR · ↑ AMPK)',
            text: 'Reduz mTOR e ativa AMPK para limpeza e reciclagem celular e mitocondrial.',
          },
          {
            title: 'Esvaziamento Gástrico e Queda Térmica',
            text: 'Evita desviar energia metabólica para a digestão durante o descanso, permitindo a redução da temperatura central.',
          },
          {
            title: 'Ativação do Sistema Glinfático Cerebral',
            text: 'O líquido cefalorraquidiano limpa resíduos metabólicos (placas beta-amiloides) apenas quando insulina e temperatura estão em mínimos basais.',
          },
        ],
      },
    ],
  },
  mod4: {
    cards: [
      {
        badge: 'Nadir 04:00–05:00',
        title: '1. Curva de Temperatura Corporal Central',
        lead: 'Regulada pelo NSQ, a temperatura interna começa a cair cerca de 2 horas antes do sono até atingir o nadir entre 04:00 e 05:00.',
        accent: 'indigo',
        mechanismsTitle: 'Fisiologia Térmica do Sono Profundo',
        mechanisms: [
          {
            title: 'Início do Sono Profundo (-1 °C / -2 °F)',
            text: 'O corpo precisa reduzir sua temperatura interna em cerca de 1 °C (2 °F) para iniciar o sono profundo.',
          },
          {
            title: 'Estratégia do Banho Morno (38–40 °C a -90 min)',
            text: 'Um banho morno 90 minutos antes de dormir gera vasodilatação periférica intensa, dissipando calor por mãos e pés.',
          },
          {
            title: 'Ambiente Térmico do Quarto (16–19 °C / 60–67 °F)',
            text: 'Mantenha o quarto fresco entre 16 °C e 19 °C. Ambientes quentes fragmentam o descanso e bloqueiam as fases REM e N3.',
          },
        ],
      },
      {
        badge: 'Eletrólitos e Prevenção de Noctúria',
        title: '2. Hidratação Estruturada e Minerais',
        lead: 'O equilíbrio hidroeletrolítico regula o sistema nervoso autônomo e a função cardiovascular noturna.',
        accent: 'sky',
        protocolTitle: 'Protocolo de Hidratação Circadiana',
        protocolSteps: [
          'Front-Loading de Hidratação: Consuma 70–80% da água diária durante a manhã e início da tarde.',
          'Mineralização: Adicione minerais traço ou uma pitada de sal marinho não refinado (sal celta ou sal do Himalaia) à água matinal para hidratação celular e suporte adrenal.',
          'Corte Noturno de Líquidos (2 h pré-sono): Reduza líquidos nas 2 horas antes de deitar para prevenir a noctúria.',
        ],
      },
    ],
  },
  mod5: {
    lead: 'Use este tracker diário interativo para sincronizar seus ritmos biológicos nos programas Transformação Celular (Plano 2) e Maestria & Longevidade (Plano 3).',
    blocks: [
      {
        id: 'morning',
        title: 'Manhã',
        hours: '06:00 – 10:00',
        accent: 'amber',
        milestones: ['Pico de Cortisol (CAR)', 'Ativação Dopaminérgica', 'Sincronização NSQ'],
        items: [
          { id: 'morning_sun', label: 'Saia ao ar livre 15–30 min (mín. 15, máx. 30) sem óculos escuros nem janelas.' },
          { id: 'morning_water', label: 'Beba 500 ml de água filtrada com uma pitada de sal marinho não refinado (sal celta ou sal do Himalaia).' },
          { id: 'morning_movement', label: 'Realize atividade física ou movimento sob luz natural.' },
          { id: 'morning_breakfast', label: 'Café da manhã denso em proteínas e gorduras saudáveis (se aplicável).' },
        ],
      },
      {
        id: 'midday',
        title: 'Meio-dia / Tarde',
        hours: '12:00 – 17:00',
        accent: 'sky',
        milestones: ['Síntese de Vitamina D3', 'Melatonina Mitocondrial', 'Máxima Sensibilidade à Insulina'],
        items: [
          { id: 'midday_sun', label: 'Exponha a pele ao sol 15–20 min sem protetor solar comercial.' },
          { id: 'midday_meal', label: 'Faça a refeição principal (carboidratos complexos neste bloco).' },
          { id: 'midday_hydration', label: 'Mantenha a hidratação mineral ativa durante este período.' },
        ],
      },
      {
        id: 'sunset',
        title: 'Pôr do sol',
        hours: '17:30 – 19:30',
        accent: 'orange',
        milestones: ['Sinal de Encerramento NSQ', 'Queda de Temperatura'],
        items: [
          { id: 'sunset_gaze', label: 'Contemple o pôr do sol ao ar livre por 10–20 minutos (mín. 10, máx. 20).' },
          { id: 'sunset_fasting', label: 'Faça a última ingestão calórica (fechamento digestivo 3–5 h pré-sono conforme refeição e estado metabólico).' },
          { id: 'sunset_fluids', label: 'Interrompa a ingestão abundante de líquidos.' },
        ],
      },
      {
        id: 'night',
        title: 'Noite',
        hours: '20:00 – Descanso',
        accent: 'indigo',
        milestones: ['Secreção de Melatonina', 'Ativação Glinfática', 'Fases REM / N3'],
        items: [
          { id: 'night_lights', label: 'Ative iluminação quente/vermelha (<1500K); apague luzes de teto.' },
          { id: 'night_blockers', label: 'Use óculos Blue Blockers (400–550 nm) se utilizar telas.' },
          { id: 'night_shower', label: 'Banho morno (38–40 °C) 90 minutos antes de dormir.' },
          { id: 'night_bedroom', label: 'Mantenha o quarto a 16–19 °C e em escuridão absoluta.' },
        ],
      },
    ],
  },
};

const DE_BUNDLE: CircadianLocaleBundle = {
  ui: {
    pageTitle: 'Fortgeschrittene Bibliothek der Circadianen Biologie - NELHEALTHCOACH',
    exclusiveBadge: 'Mitgliederbereich · Plan 2 & Plan 3',
    coachPreviewBadge: 'Berateransicht (Schreibgeschützt)',
    coachPreviewBanner:
      'Sie betrachten die Bibliothek der Circadianen Biologie im Referenzmodus für Berater. Aktive Teilnehmer der Pläne 2 und 3 erfassen hier ihre tägliche Umsetzung.',
    heroTitle: 'Fortgeschrittene Bibliothek der Circadianen Biologie',
    heroSubtitle: 'Meisterprotokolle für Licht, Zeit und Zelluläre Synchronisation — NEL Health Coach',
    downloadPdfBtn: 'Interaktive Checkliste als PDF herunterladen',
    downloadingPdfBtn: 'PDF wird erstellt...',
    lessonsProgressLabel: 'Lesefortschritt',
    todayExecutionLabel: 'Umsetzung Heute',
    streakLabel: 'Circadiane Serie',
    streakValue: (d) => (d === 1 ? '1 Tag' : `${d} Tage`),
    weeklyAdherenceLabel: '7T-Konstanz',
    markLessonDone: 'Lektion als abgeschlossen markieren',
    lessonCompletedBtn: 'Lektion abgeschlossen',
    prevLesson: 'Vorherige Lektion',
    nextLesson: 'Nächste Lektion',
    backToDashboard: 'Zurück zur Übersicht',
    motto: '„Deine Nahrung, deine beste Medizin"',
    brandAuthor: 'NEL Health Coach · Manuel Martínez',
    selectDayLabel: 'Verlauf der letzten 7 Tage (Ihre lokale Zeitzone):',
    todayTag: 'Heute',
    completeAllBlockBtn: 'Gesamten Block abhaken',
    blockCompletedBadge: 'Synchronisierter Block',
    milestonesHeading: 'Biologische Meilensteine',
    actionsHeading: 'Verbindliche Praktische Maßnahmen',
    saveErrorToast: 'Fortschritt konnte nicht gespeichert werden. Bitte erneut versuchen.',
    pdfErrorToast: 'Interaktives PDF konnte nicht heruntergeladen werden.',
    liveBlockEyebrow: 'Dein Biologischer Block Jetzt',
    liveBlockNowBadge: 'Aktives Zeitfenster',
    liveBlockNextBadge: 'Nächstes Zeitfenster',
    liveBlockActionBtn: 'Zum Block-Checklist',
    liveBlockProgressLabel: (done, total) => `${done} von ${total} Gewohnheiten heute synchronisiert`,
    ecosystemEyebrow: 'NEL Health Coach Ökosystem',
    ecosystemTitle: 'Verbinde Deinen Zirkadianen Rhythmus mit Deinem Alltag',
    ecosystemSubtitle: 'Zirkadiane Biologie verstärkt jede Säule deiner Transformation: synchronisiere Sonnenlicht, Essenszeiten, Bewegung und echte Lebensmittelqualität.',
    ecosystemRecipesTitle: 'Personalisierte Rezepte',
    ecosystemRecipesDesc: 'Stimme deine Mahlzeiten auf Sonnenfenster und Verdauungsschluss ab.',
    ecosystemExercisesTitle: 'Trainingsplan',
    ecosystemExercisesDesc: 'Timing deiner Bewegung für Insulinsensitivität und Tiefschlaf.',
    ecosystemScannerTitle: 'Ernährungsscanner',
    ecosystemScannerDesc: 'Bewerte die Qualität deines Tellers passend zum Stoffwechselfenster.',
  },
  tabs: {
    intro: { shortLabel: 'Einführung', title: 'Die Hauptuhr und die Peripheren Uhren', readTime: '4 Min.' },
    mod1: { shortLabel: 'Modul 1', title: 'Architektur des Sonnenlichts', readTime: '5 Min.' },
    mod2: { shortLabel: 'Modul 2', title: 'Nächtliche Lichthygiene & Melatoninschutz', readTime: '5 Min.' },
    mod3: { shortLabel: 'Modul 3', title: 'Chrononutrition & Metabolische Zeitfenster', readTime: '5 Min.' },
    mod4: { shortLabel: 'Modul 4', title: 'Thermoregulation, Mineralhydratation & Tiefschlaf', readTime: '4 Min.' },
    mod5: { shortLabel: 'Modul 5 · Checkliste', title: 'Tägliche Circadiane Umsetzungs-Checkliste', readTime: 'Tracker' },
  },
  diagrams: {
    masterClock: {
      title: 'Hierarchische Architektur des Circadianen Systems',
      sunlight: 'SONNENLICHT (Okuläre Spektrometrie)',
      iprgc: 'Retinale ipRGC-Photorezeptoren (Melanopsin)',
      scnTitle: 'NUCLEUS SUPRACHIASMATICUS (SCN)',
      scnBadge: 'Hauptuhr · ~20.000 Neuronen (Hypothalamus)',
      liver: 'Leber',
      liverSub: 'Stoffwechsel & Glykogen',
      pancreas: 'Bauchspeicheldrüse',
      pancreasSub: 'Insulinausschüttung',
      gut: 'Darm',
      gutSub: 'Mikrobiom & Resorption',
      peripheralBadge: 'Periphere Gewebe- und Mitochondrien-Uhren',
      foodZeitgebers: 'ERNÄHRUNG · TEMPERATUR · BEWEGUNG (Zeitgeber)',
      genesBadge: 'Uhr-Gene: CLOCK · BMAL1 · PER · CRY',
    },
    blueLight: {
      title: 'Einfluss von Nächtlichem Blaulicht auf den Schlafzyklus',
      step1: 'Künstliches Nächtliches Blaulicht (LEDs / Bildschirme)',
      step1Wave: '450–480 nm',
      step2: 'Melanopsin-Stimulation in retinalen ipRGCs',
      step3: 'Sofortige Hemmung der Zirbeldrüse (Epiphyse)',
      step4: 'Akute Melatonin-Unterdrückung',
      step4Tag: 'Für bis zu 2 Stunden (120 Min.)',
      step5: 'Fragmentierung des Tiefschlafs (Stadium N3)',
      step5Tag: 'Verlust von Delta-Wellen',
    },
    metabolicSplit: {
      title: 'Metabolische Effizienz: Tag vs. Nacht',
      solarTitle: 'SOLARE PHASE (Morgen – Mittag)',
      solarWindow: 'Metabolisches Optimum',
      solarBullets: [
        'Maximale muskuläre Insulinsensitivität (GLUT4-Rezeptoren)',
        'Hohe Glukosetoleranz und enzymatische Pankreas-Effizienz',
        'Aktive Magenentleerung und optimale Thermogenese',
      ],
      nightTitle: 'NÄCHTLICHE PHASE (Abend – Nacht)',
      nightWindow: 'Metabolische Ruhe',
      nightBullets: [
        'Physiologische Insulinresistenz (Melatonin-Insulin-Antagonismus)',
        'Reduzierte Insulinausschüttung bei abendlichen Kohlenhydraten',
        'Langsame Verdauung, anhaltende Hyperglykämie & Viszeralfett',
      ],
    },
    tempCurve: {
      title: 'Circadiane Körperkerntemperatur- & Schlafkurve',
      dayPlateau: 'Tagesplateau (37,0 °C)',
      warmShowerTrigger: 'Warme Dusche 38–40 °C (-90 Min.)',
      nadirLabel: 'THERMISCHER NADIR (36,0 °C)',
      nadirHours: '04:00 – 05:00 Uhr · Maximale Zellreparatur',
      morningPeak: 'Morgenspitze (CAR)',
      dropBadge: 'Erforderlicher Abfall: ~1 °C (2 °F)',
    },
  },
  intro: {
    paragraphs: [
      'Die menschliche Biologie arbeitet nicht im luftleeren Raum; sie folgt einem präzise abgestimmten 24-Stunden-Orchester. Dirigent ist der Nucleus suprachiasmaticus (SCN), ein Verband aus rund 20.000 Neuronen im Hypothalamus direkt über der Sehnervenkreuzung.',
      'Während der SCN die Zeit über das Lichtspektrum der Augen abliest, besitzen nahezu alle Organe — Leber, Bauchspeicheldrüse, Magen-Darm-Trakt und Mitochondrien — periphere Uhren, gesteuert durch Uhr-Gene (CLOCK, BMAL1, PER, CRY).',
    ],
    zeitgebersTitle: 'Die 3 Primären Evolutionären Zeitgeber',
    zeitgebers: [
      { title: '1. Licht', text: 'Das primäre photonische Signal, das den zentralen Taktgeber im Hypothalamus kalibriert.' },
      { title: '2. Ernährung (Nährstoff-Timing)', text: 'Der entscheidende Taktgeber für Stoffwechselorgane und periphere Gewebe.' },
      { title: '3. Temperatur & Bewegung', text: 'Systemische Modulatoren des neurologischen, autonomen und muskulären Tonus.' },
    ],
    disruptionTitle: 'Chronodisruption: Entkopplung von Hauptuhr und Peripheren Uhren',
    disruptionSubtitle:
      'Steht das Lichtsignal am SCN im Widerspruch zur Nahrungsaufnahme der peripheren Uhren, entstehen tiefgreifende Stoffwechselfolgen unabhängig von der Kalorienmenge:',
    disruptionConsequences: [
      {
        title: 'Blockierte Lipolyse',
        text: 'Gestörte Cortisolrhythmen und fehlende nächtliche Glykogenolyse-Hemmung blockieren den Zugriff auf Körperfettreserven.',
      },
      {
        title: 'Erhöhtes Basales Cortisol',
        text: 'Ohne morgendlichen Lichtimpuls verschiebt sich Cortisol in den Abend, was Muskelabbau und stille Entzündungen fördert.',
      },
      {
        title: 'Physiologische Insulinresistenz',
        text: 'Essen außerhalb des Tageslichtfensters senkt die zelluläre Glukosesensitivität unabhängig von der Lebensmittelqualität.',
      },
      {
        title: 'Zerstörte Schlafarchitektur',
        text: 'Fragmentierter Tiefschlaf (N3) und REM-Schlaf mindern Wachstumshormon (GH), Gedächtnisbildung und neurotoxische Reinigung.',
      },
    ],
  },
  mod1: {
    lead: 'Natürliches Sonnenlicht ist das stärkste biologische Signal der Erde. Die Atmosphäre filtert die Solarstrahlung dynamisch je nach Sonnenstand.',
    cards: [
      {
        badge: 'Erste 30–60 Min. nach dem Aufwachen',
        title: '1. Sonnenaufgang & Morgenlicht',
        lead: 'Am Morgen vereint das Sonnenspektrum sanftes blaues Licht mit regenerierendem Nahinfrarot.',
        accent: 'amber',
        mechanismsTitle: 'Wirkmechanismus & Neurohormonelle Antwort',
        mechanisms: [
          {
            title: 'Retinohypothalamischer Pfad (ipRGC · Melanopsin)',
            text: 'Ungefiltertes Tageslicht stimuliert Melanopsin-haltige ipRGC-Ganglienzellen der Netzhaut und sendet direkte Impulse an den SCN.',
          },
          {
            title: 'Gesunde Cortisol-Aufwachreaktion (CAR)',
            text: 'Synchronisiert den Blutdruck, hebt die Körperkerntemperatur und aktiviert mentale Klarheit.',
          },
          {
            title: 'Serotoninsynthese & Dopamin-Aktivierung',
            text: 'Steigert morgendliches Serotonin (direkte biochemische Vorstufe für nächtliches Melatonin) sowie Fokus, Antrieb und Stoffwechselenergie.',
          },
        ],
        protocolTitle: 'Praktisches Morgenprotokoll',
        protocolSteps: [
          'Gehen Sie innerhalb der ersten 30 bis 60 Minuten nach dem Aufstehen ins Freie.',
          'Keine Sonnenbrille, keine UV-Kontaktlinsen und kein Blick durch Fensterglas (Glas blockiert bis zu 80 % der Schlüsselfrequenzen).',
          'Dauer: 15 bis 30 Minuten (mindestens 15 Minuten, maximal 30 Minuten). Niemals direkt in die Sonne blicken, sondern entspannt Richtung Horizont.',
        ],
      },
      {
        badge: 'Sonnenstand > 45°',
        title: '2. Mittagssonne & Nahinfrarot (NIR)',
        lead: 'Über 45 Grad Sonnenhöhe erreichen UVB-Strahlung und Nahinfrarot (NIR, 750–1400 nm) ihr Maximum.',
        accent: 'sky',
        mechanismsTitle: 'Subzelluläre & Mitochondriale Mechanismen',
        mechanisms: [
          {
            title: 'Endogene Sulfatierte Vitamin-D3-Synthese',
            text: 'UVB-Strahlen bilden mit 7-Dehydrocholesterol in der Haut wasserlösliches sulfatiertes Vitamin D3.',
          },
          {
            title: 'Subzelluläres (Mitochondriales) Melatonin',
            text: 'NIR-Strahlung (750–1400 nm) dringt tief ins Gewebe ein und stimuliert mitochondriales Melatonin gegen reaktive Sauerstoffspezies (ROS).',
          },
        ],
        protocolTitle: 'Praktisches Mittagsprotokoll',
        protocolSteps: [
          'Großflächige Hautpartien (Arme, Oberkörper, Beine) ohne kommerzielle chemische Sonnencreme der Mittagssonne aussetzen.',
          'Dauer: 10–20 Minuten pro Seite je nach Fitzpatrick-Hauttyp; Rötung oder Sonnenbrand strikt vermeiden.',
          'Leichte Kleidung aus natürlicher Baumwolle lässt Teile der Nahinfrarotstrahlung (NIR) passieren.',
        ],
      },
      {
        badge: 'Spektrum 600–700 nm',
        title: '3. Sonnenuntergang (Natürliches Rot- & Bernsteinlicht)',
        lead: 'Beim Sonnenuntergang filtert die Atmosphäre Blau/Grün heraus; rotes (600–700 nm) und infrarotes Licht dominieren.',
        accent: 'orange',
        mechanismsTitle: 'Abschlusssignal für die Zirbeldrüse',
        mechanisms: [
          {
            title: 'Spektraler Übergang in den ipRGCs',
            text: 'Das Fehlen von Blaulicht signalisiert dem SCN das Ende des Lichttages und bereitet die Melatoninproduktion vor.',
          },
        ],
        protocolTitle: 'Sonnenuntergangs-Protokoll',
        protocolSteps: [
          'Betrachten Sie den Sonnenuntergang 10 bis 20 Minuten im Freien (mind. 10 Min., max. 20 Min.).',
          'Schutzeffekt: Senkt die Empfindlichkeit der ipRGCs gegenüber künstlichem Blaulicht am frühen Abend.',
        ],
        practicalNote: {
          title: 'Praxishinweis — Melatoninschutz',
          text: 'Weißes und blaues Licht blockiert die Melatoninproduktion. Vermeide Smartphone, Fernseher und weißes/blaues Licht mindestens 1,5 bis maximal 2 Stunden vor dem Schlafengehen.',
        },
      },
    ],
  },
  mod2: {
    enemyTitle: '1. Der Unsichtbare Feind: Künstliches Nächtliches Blaulicht',
    enemyLead:
      'Evolutionär kannte der Mensch nachts nur Feuer (<2000 Kelvin, rein rot/orange). Moderne LEDs und Bildschirme emittieren konzentriertes Blaulicht (450–480 nm) mitten in der biologischen Nacht.',
    pathophysiologyTitle: 'Pathophysiologie Nächtlicher Lichtexposition',
    pathophysiologyBullets: [
      'Bereits 15 Minuten helles LED- oder Bildschirmlicht unterdrücken die Melatoninausschüttung sofort für bis zu 120 Minuten.',
      'Verursacht nächtliche Anstiege von Cortisol und Blutzucker.',
      'Unterdrückt langsame Delta-Wellen (Tiefschlaf N3) und beeinträchtigt Gewebereparatur, Proteinsynthese und Immunfunktion.',
    ],
    protocolTitle: '2. NEL-Abendprotokoll (2 bis 3 Stunden vor dem Schlafen)',
    protocolLead:
      'Schaffen Sie abends eine ursprüngliche Lichtumgebung zum Schutz Ihrer natürlichen Melatoninkurve:',
    protocolCards: [
      {
        title: 'Wohnraumbeleuchtung (<1500K unter Augenhöhe)',
        text: 'Deckenlichter ausschalten. Nur tiefe Steh- oder Tischlampen mit rein roten oder bernsteinfarbenen Glühbirnen (<1500K) nutzen.',
      },
      {
        title: '100 % Reiner Rotfilter auf Endgeräten',
        text: 'Aktivieren Sie 100 % rote Farbkorrekturfilter im Betriebssystem von Smartphone, Tablet und PC (normaler Night-Shift-Modus genügt nicht).',
      },
      {
        title: 'Zertifizierte Blue-Blocker-Brille (400–550 nm)',
        text: 'Tragen Sie ab Sonnenuntergang bzw. 2 Std. vor dem Schlafen Gläser mit 100 % Blockade des blau-grünen Spektrums (400–550 nm).',
      },
      {
        title: 'Absolute Dunkelheit im Schlafzimmer (<5 Lux)',
        text: 'Blackout-Vorhänge oder Seidenschlafmaske nutzen. Alle Lade- und Geräte-LEDs abkleben: selbst 5 Lux stören die Schlaftiefe.',
      },
    ],
    clinicalNote: {
      title: 'Klinischer Hinweis — Langzeitwirkung von Weiß-/Blaulicht',
      text: 'Dauerhafte abendliche Exposition gegenüber weißem oder blauem Licht fördert langfristig chronische Entzündungen — besonders bei stoffwechselbelasteten Menschen — und hemmt nicht nur Melatonin, sondern auch weitere zentrale Schlafhormone.',
    },
  },
  mod3: {
    lead: 'Die Chrononutrition untersucht das Zusammenspiel von circadianen Rhythmen und Nährstoffverwertung.',
    premiseHighlight:
      'Kernprinzip: Die Stoffwechselwirkung einer Mahlzeit hängt nicht nur von ihren Makronährstoffen ab, sondern maßgeblich von der biologischen Tageszeit.',
    cards: [
      {
        badge: 'GLUT4 vs. Melatonin',
        title: '1. Tageszeitabhängige Insulinsensitivität',
        accent: 'emerald',
        mechanismsTitle: 'Circadianer Glukosetoleranz-Rhythmus',
        mechanisms: [
          {
            title: 'Solare Phase (Morgen & Mittag)',
            text: 'Hohe muskuläre Insulinsensitivität durch maximale GLUT4-Rezeptorexpression und optimale Pankreas-Enzymaktivität.',
          },
          {
            title: 'Nächtliche Phase (Melatonin-Insulin-Antagonismus)',
            text: 'Steigt abends Melatonin, drosselt die Bauchspeicheldrüse die Insulinausschüttung drastisch. Späte Kohlenhydrate führen zu langer Hyperglykämie und Viszeralfett.',
          },
        ],
      },
      {
        badge: 'eTRE · 3–5 Std. Verdauungsschluss',
        title: '2. Sonnen-Synchronisiertes Intervallfasten (eTRE)',
        lead: 'Richten Sie Ihr Essfenster strikt am natürlichen Tageslicht aus (Early Time-Restricted Eating):',
        accent: 'indigo',
        protocolTitle: 'Empfohlene Zeitfenster & Goldene Regel',
        protocolSteps: [
          'Frühes 16:8-Modell: Essfenster von 08:00 bis 16:00 Uhr oder 09:00 bis 17:00 Uhr.',
          'Standard 14:10-Modell: Essfenster von 08:00 bis 18:00 Uhr.',
          'Absoluter Verdauungsschluss: Letzte Kalorienaufnahme 3 bis 5 Stunden vor dem Zubettgehen (maximal 5 Stunden), je nach Art der Mahlzeit und persönlichem Stoffwechselzustand.',
        ],
        mechanismsTitle: 'Physiologische Vorteile des Verdauungsschlusses',
        mechanisms: [
          {
            title: 'Nächtliche Autophagie (↓ mTOR · ↑ AMPK)',
            text: 'Senkt mTOR und aktiviert AMPK für tiefgreifende Zell- und Mitochondrienreinigung.',
          },
          {
            title: 'Magenentleerung & Temperaturabfall',
            text: 'Verhindert nächtliche Verdauungsarbeit und ermöglicht das Absinken der Körperkerntemperatur.',
          },
          {
            title: 'Aktivierung des Glymphatischen Systems',
            text: 'Gehirnflüssigkeit spült Stoffwechselabfälle (z. B. Beta-Amyloid-Plaques) nur bei basal niedrigem Insulin und niedriger Kerntemperatur.',
          },
        ],
      },
    ],
  },
  mod4: {
    cards: [
      {
        badge: 'Nadir 04:00–05:00 Uhr',
        title: '1. Kurve der Körperkerntemperatur',
        lead: 'Vom SCN gesteuert, sinkt die Kerntemperatur ca. 2 Stunden vor dem Einschlafen ab und erreicht zwischen 04:00 und 05:00 Uhr ihren Tiefpunkt (Nadir).',
        accent: 'indigo',
        mechanismsTitle: 'Thermische Physiologie des Tiefschlafs',
        mechanisms: [
          {
            title: 'Tiefschlaf-Schwelle (-1 °C / -2 °F)',
            text: 'Der Körper muss seine Innentemperatur um ca. 1 °C (2 °F) senken, um Tiefschlaf einzuleiten.',
          },
          {
            title: 'Warmes Dusch-/Badeprotokoll (38–40 °C bei -90 Min.)',
            text: 'Ein warmes Bad 90 Min. vor dem Schlafen bewirkt starke periphere Gefäßweitstellung und leitet Wärme rasch über Hände und Füße ab.',
          },
          {
            title: 'Schlafzimmer-Temperatur (16–19 °C / 60–67 °F)',
            text: 'Halten Sie das Schlafzimmer kühl zwischen 16 °C und 19 °C. Wärme fragmentiert den Schlaf und blockiert REM- und N3-Phasen.',
          },
        ],
      },
      {
        badge: 'Elektrolyte & Nykturie-Schutz',
        title: '2. Strukturierte Mineral-Hydratation',
        lead: 'Der Wasser-Elektrolyt-Haushalt steuert das autonome Nervensystem und die nächtliche Herz-Kreislauf-Erholung.',
        accent: 'sky',
        protocolTitle: 'Circadianes Hydratations-Protokoll',
        protocolSteps: [
          'Hydratations-Front-Loading: Trinken Sie 70–80 % Ihrer täglichen Wassermenge am Morgen und frühen Nachmittag.',
          'Mineralisierung: Geben Sie Spurenelemente oder eine Prise unraffiniertes Meersalz (keltisches Salz oder Himalayasalz) ins Morgenwasser für Zellhydratation und Nebennieren.',
          'Abendlicher Flüssigkeitsstopp (2 Std. vor Schlaf): Reduzieren Sie Getränke 2 Std. vor dem Zubettgehen deutlich, um Nykturie zu vermeiden.',
        ],
      },
    ],
  },
  mod5: {
    lead: 'Nutzen Sie diesen interaktiven Tages-Tracker zur Synchronisation Ihrer biologischen Rhythmen in den Programmen Zelluläre Transformation (Plan 2) und Meisterschaft & Langlebigkeit (Plan 3).',
    blocks: [
      {
        id: 'morning',
        title: 'Morgen',
        hours: '06:00 – 10:00',
        accent: 'amber',
        milestones: ['Cortisol-Aufwachreaktion (CAR)', 'Dopaminerge Aktivierung', 'SCN-Synchronisation'],
        items: [
          { id: 'morning_sun', label: '15–30 Min. ins Freie (mind. 15, max. 30) ohne Sonnenbrille oder Fensterglas.' },
          { id: 'morning_water', label: '500 ml gefiltertes Wasser mit einer Prise unraffiniertem Meersalz (keltisches oder Himalayasalz) trinken.' },
          { id: 'morning_movement', label: 'Körperliche Bewegung unter natürlichem Tageslicht ausführen.' },
          { id: 'morning_breakfast', label: 'Protein- und fettreiches Frühstück einnehmen (falls zutreffend).' },
        ],
      },
      {
        id: 'midday',
        title: 'Mittag / Nachmittag',
        hours: '12:00 – 17:00',
        accent: 'sky',
        milestones: ['Vitamin-D3-Synthese', 'Mitochondriales Melatonin', 'Maximale Insulinsensitivität'],
        items: [
          { id: 'midday_sun', label: 'Haut 15–20 Min. ohne kommerzielle Sonnencreme der Sonne aussetzen.' },
          { id: 'midday_meal', label: 'Hauptmahlzeit einnehmen (komplexe Kohlenhydrate in diesem Fenster).' },
          { id: 'midday_hydration', label: 'Mineralische Hydratation in diesem Zeitblock aktiv halten.' },
        ],
      },
      {
        id: 'sunset',
        title: 'Sonnenuntergang',
        hours: '17:30 – 19:30',
        accent: 'orange',
        milestones: ['SCN-Abschlusssignal', 'Kerntemperaturabfall'],
        items: [
          { id: 'sunset_gaze', label: 'Sonnenuntergang 10–20 Minuten (mind. 10, max. 20) im Freien betrachten.' },
          { id: 'sunset_fasting', label: 'Letzte Kalorienaufnahme abschließen (Verdauungsschluss 3–5 Std. vor Schlaf je nach Mahlzeit & Stoffwechsel).' },
          { id: 'sunset_fluids', label: 'Größere Flüssigkeitszufuhr beenden.' },
        ],
      },
      {
        id: 'night',
        title: 'Nacht',
        hours: '20:00 – Schlaf',
        accent: 'indigo',
        milestones: ['Melatoninausschüttung', 'Glymphatische Aktivierung', 'REM- / N3-Tiefschlaf'],
        items: [
          { id: 'night_lights', label: 'Warmes/rotes Licht (<1500K) aktivieren; Deckenlichter ausschalten.' },
          { id: 'night_blockers', label: 'Blue-Blocker-Brille (400–550 nm) bei Bildschirmnutzung tragen.' },
          { id: 'night_shower', label: 'Warmes Bad / warme Dusche (38–40 °C) 90 Minuten vor dem Schlafen.' },
          { id: 'night_bedroom', label: 'Schlafzimmer bei 16–19 °C und völliger Dunkelheit halten.' },
        ],
      },
    ],
  },
};

export const CIRCADIAN_BUNDLES: Readonly<Record<CircadianLocale, CircadianLocaleBundle>> = {
  es: ES_BUNDLE,
  en: EN_BUNDLE,
  fr: FR_BUNDLE,
  it: IT_BUNDLE,
  pt: PT_BUNDLE,
  de: DE_BUNDLE,
};
