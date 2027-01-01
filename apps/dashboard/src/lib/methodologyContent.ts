// apps/dashboard/src/lib/methodologyContent.ts
// Contenido completo en 6 idiomas (es, en, fr, it, pt, de) para la pantalla y tarjeta
// de "Preferencias metodológicas" del asesor (100% opcional).

import type {
  AdvisorMethodologyPreferences,
  ExerciseFocus,
  FastingProtocol,
  NutritionApproach,
  WritingTone,
} from './api';
import { resolveTourLocale, type TourLocale } from './advisorTourContent';

export { resolveTourLocale, type TourLocale };

export const DEFAULT_METHODOLOGY_PREFS: AdvisorMethodologyPreferences = {
  nutritionApproach: 'ancestral_balanced',
  fastingProtocol: 'case_by_case',
  writingTone: 'warm_motivational',
  exerciseFocus: 'functional_balanced',
  prioritizeFoods: [],
  avoidFoods: [],
  highLevelRules: [],
};

export interface MethodologyLocaleCopy {
  title: string;
  subtitle: string;
  optionalBadge: string;
  optionalHint: string;
  clinicalSafetyNote: string;
  nutritionLabel: string;
  fastingLabel: string;
  toneLabel: string;
  exerciseLabel: string;
  prioritizeLabel: string;
  prioritizePlaceholder: string;
  avoidLabel: string;
  avoidPlaceholder: string;
  rulesLabel: string;
  rulesPlaceholder: string;
  rulesHint: string;
  addBtn: string;
  removeAria: string;
  limitReached: string;
  invalidCharsHint: string;
  backBtn: string;
  skipBtn: string;
  continueBtn: string;
  cancelBtn: string;
  saveBtn: string;
  savingBtn: string;
  resetBtn: string;
  savedMsg: string;
  saveErrorMsg: string;
  nutritionOptions: Record<NutritionApproach, string>;
  fastingOptions: Record<FastingProtocol, string>;
  toneOptions: Record<WritingTone, string>;
  exerciseOptions: Record<ExerciseFocus, string>;
}

const ES: MethodologyLocaleCopy = {
  title: 'Preferencias metodológicas',
  subtitle:
    'Define de forma opcional tu enfoque nutricional, estilo de escritura y criterios de trabajo para que la IA adapte sus sugerencias a tu método.',
  optionalBadge: 'Opcional',
  optionalHint:
    'Puedes elegir una, varias o ninguna opción. Si omites este paso o dejas los valores por defecto, el sistema usará la configuración estándar de NELHEALTHCOACH.',
  clinicalSafetyNote:
    'Seguridad clínica garantizada: las alergias, patologías, medicamentos y biomarcadores del cliente siempre prevalecen sobre cualquier preferencia metodológica.',
  nutritionLabel: 'Enfoque nutricional principal',
  fastingLabel: 'Criterio de ayuno intermitente',
  toneLabel: 'Estilo de escritura y tono',
  exerciseLabel: 'Enfoque de entrenamiento',
  prioritizeLabel: 'Alimentos o ingredientes a priorizar (opcional, máx. 10)',
  prioritizePlaceholder: 'Ej: caldo de huesos, sardinas, aceite de oliva',
  avoidLabel: 'Alimentos o ingredientes que prefieres evitar (opcional, máx. 10)',
  avoidPlaceholder: 'Ej: avena, lácteos de vaca, edulcorantes',
  rulesLabel: 'Reglas de alto nivel propias (opcional, máx. 5)',
  rulesPlaceholder: 'Ej: Recomendar caminata de 15 min después de la cena',
  rulesHint:
    'Frases breves (máx. 140 caracteres) sobre hábitos o enfoque. No incluyas prescripciones médicas ni instrucciones técnicas.',
  addBtn: 'Agregar',
  removeAria: 'Eliminar elemento',
  limitReached: 'Límite máximo alcanzado',
  invalidCharsHint: 'Usa texto simple sin caracteres especiales como <, > o comillas invertidas.',
  backBtn: '← Volver',
  skipBtn: 'Omitir y usar predeterminado',
  continueBtn: 'Continuar',
  cancelBtn: 'Cancelar registro',
  saveBtn: 'Guardar preferencias',
  savingBtn: 'Guardando...',
  resetBtn: 'Restablecer predeterminado',
  savedMsg: 'Preferencias metodológicas guardadas exitosamente.',
  saveErrorMsg: 'No se pudieron guardar las preferencias metodológicas.',
  nutritionOptions: {
    ancestral_balanced: 'Ancestral equilibrado (Predeterminado)',
    keto_strict: 'Keto estricto (Cetogénico)',
    low_carb: 'Low-Carb flexible',
    paleo: 'Paleo evolutivo',
    carnivore_animal_based: 'Carnívoro / Basado en proteína animal',
    mediterranean_metabolic: 'Mediterráneo metabólico',
    anti_inflammatory: 'Antiinflamatorio / Autoinmune',
  },
  fastingOptions: {
    case_by_case: 'Según cada cliente (Predeterminado)',
    none: 'Sin ayuno intermitente',
    flexible_12_12: 'Ayuno nocturno suave 12:12',
    standard_14_10: 'Ayuno 14:10 alineado al sol',
    early_16_8: 'Ayuno temprano 16:8 (eTRE)',
  },
  toneOptions: {
    warm_motivational: 'Cercano y motivador (Predeterminado)',
    direct_practical: 'Directo, conciso y práctico',
    educational_scientific: 'Didáctico y científico',
    structured_disciplined: 'Estructurado y orientado a disciplina',
  },
  exerciseOptions: {
    functional_balanced: 'Funcional equilibrado (Predeterminado)',
    strength_hypertrophy: 'Fuerza progresiva e hipertrofia',
    low_impact_mobility: 'Movilidad y bajo impacto',
    metabolic_hiit: 'Acondicionamiento metabólico / HIIT',
    home_bodyweight: 'Entrenamiento en casa / peso corporal',
  },
};

const EN: MethodologyLocaleCopy = {
  title: 'Methodological preferences',
  subtitle:
    'Optionally define your nutritional approach, writing style, and core criteria so the AI adapts its suggestions to your coaching method.',
  optionalBadge: 'Optional',
  optionalHint:
    'You can select one, several, or none. If you skip this step or keep the defaults, the system will use NELHEALTHCOACH’s standard configuration.',
  clinicalSafetyNote:
    'Clinical safety guaranteed: client allergies, medical conditions, medications, and biomarkers always override any methodological preference.',
  nutritionLabel: 'Primary nutritional approach',
  fastingLabel: 'Intermittent fasting stance',
  toneLabel: 'Writing style and tone',
  exerciseLabel: 'Training focus',
  prioritizeLabel: 'Foods or ingredients to prioritize (optional, max 10)',
  prioritizePlaceholder: 'E.g., bone broth, sardines, extra-virgin olive oil',
  avoidLabel: 'Foods or ingredients you prefer to avoid (optional, max 10)',
  avoidPlaceholder: 'E.g., oats, cow dairy, artificial sweeteners',
  rulesLabel: 'High-level methodological rules (optional, max 5)',
  rulesPlaceholder: 'E.g., Suggest a 15-minute walk after dinner',
  rulesHint:
    'Short sentences (max 140 chars) about habits or coaching focus. Do not include medical prescriptions or technical prompt instructions.',
  addBtn: 'Add',
  removeAria: 'Remove item',
  limitReached: 'Maximum limit reached',
  invalidCharsHint: 'Use plain text without special delimiters like <, >, or backticks.',
  backBtn: '← Back',
  skipBtn: 'Skip and use default',
  continueBtn: 'Continue',
  cancelBtn: 'Cancel registration',
  saveBtn: 'Save preferences',
  savingBtn: 'Saving...',
  resetBtn: 'Reset to default',
  savedMsg: 'Methodological preferences saved successfully.',
  saveErrorMsg: 'Could not save methodological preferences.',
  nutritionOptions: {
    ancestral_balanced: 'Balanced ancestral (Default)',
    keto_strict: 'Strict Keto (Ketogenic)',
    low_carb: 'Flexible Low-Carb',
    paleo: 'Evolutionary Paleo',
    carnivore_animal_based: 'Carnivore / Animal-based',
    mediterranean_metabolic: 'Metabolic Mediterranean',
    anti_inflammatory: 'Anti-inflammatory / Autoimmune',
  },
  fastingOptions: {
    case_by_case: 'Case by case (Default)',
    none: 'No intermittent fasting',
    flexible_12_12: 'Gentle overnight 12:12',
    standard_14_10: 'Sun-aligned 14:10 fasting',
    early_16_8: 'Early 16:8 time-restricted eating',
  },
  toneOptions: {
    warm_motivational: 'Warm and motivating (Default)',
    direct_practical: 'Direct, concise, and practical',
    educational_scientific: 'Educational and scientific',
    structured_disciplined: 'Structured and discipline-focused',
  },
  exerciseOptions: {
    functional_balanced: 'Balanced functional (Default)',
    strength_hypertrophy: 'Progressive strength & hypertrophy',
    low_impact_mobility: 'Mobility & low impact',
    metabolic_hiit: 'Metabolic conditioning / HIIT',
    home_bodyweight: 'Home workouts / bodyweight',
  },
};

const FR: MethodologyLocaleCopy = {
  title: 'Préférences méthodologiques',
  subtitle:
    'Définissez de manière facultative votre approche nutritionnelle, votre style de rédaction et vos critères clés afin que l’IA adapte ses propositions à votre méthode.',
  optionalBadge: 'Facultatif',
  optionalHint:
    'Vous pouvez choisir une, plusieurs ou aucune option. Si vous passez cette étape ou laissez les valeurs par défaut, la configuration standard de NELHEALTHCOACH sera utilisée.',
  clinicalSafetyNote:
    'Sécurité clinique garantie : les allergies, pathologies, traitements et biomarqueurs du client prévalent toujours sur toute préférence méthodologique.',
  nutritionLabel: 'Approche nutritionnelle principale',
  fastingLabel: 'Approche du jeûne intermittent',
  toneLabel: 'Style de rédaction et ton',
  exerciseLabel: 'Orientation d’entraînement',
  prioritizeLabel: 'Aliments ou ingrédients à privilégier (facultatif, max. 10)',
  prioritizePlaceholder: 'Ex : bouillon d’os, sardines, huile d’olive',
  avoidLabel: 'Aliments ou ingrédients à éviter (facultatif, max. 10)',
  avoidPlaceholder: 'Ex : avoine, produits laitiers de vache, édulcorants',
  rulesLabel: 'Règles méthodologiques de haut niveau (facultatif, max. 5)',
  rulesPlaceholder: 'Ex : Recommander une marche de 15 min après le dîner',
  rulesHint:
    'Phrases courtes (max. 140 caractères) sur vos habitudes clés. N’incluez ni prescriptions médicales ni instructions techniques.',
  addBtn: 'Ajouter',
  removeAria: 'Supprimer l’élément',
  limitReached: 'Limite maximale atteinte',
  invalidCharsHint: 'Utilisez du texte simple sans caractères spéciaux comme <, > ou accents graves.',
  backBtn: '← Retour',
  skipBtn: 'Ignorer et utiliser par défaut',
  continueBtn: 'Continuer',
  cancelBtn: 'Annuler l’inscription',
  saveBtn: 'Enregistrer les préférences',
  savingBtn: 'Enregistrement...',
  resetBtn: 'Réinitialiser par défaut',
  savedMsg: 'Préférences méthodologiques enregistrées avec succès.',
  saveErrorMsg: 'Impossible d’enregistrer les préférences méthodologiques.',
  nutritionOptions: {
    ancestral_balanced: 'Ancestral équilibré (Par défaut)',
    keto_strict: 'Keto strict (Cétogène)',
    low_carb: 'Low-Carb flexible',
    paleo: 'Paléo évolutif',
    carnivore_animal_based: 'Carnivore / Base animale',
    mediterranean_metabolic: 'Méditerranéen métabolique',
    anti_inflammatory: 'Anti-inflammatoire / Auto-immun',
  },
  fastingOptions: {
    case_by_case: 'Au cas par cas (Par défaut)',
    none: 'Sans jeûne intermittent',
    flexible_12_12: 'Jeûne nocturne doux 12:12',
    standard_14_10: 'Jeûne 14:10 aligné au soleil',
    early_16_8: 'Jeûne précoce 16:8 (eTRE)',
  },
  toneOptions: {
    warm_motivational: 'Chaleureux et motivant (Par défaut)',
    direct_practical: 'Direct, concis et pratique',
    educational_scientific: 'Pédagogique et scientifique',
    structured_disciplined: 'Structuré et axé discipline',
  },
  exerciseOptions: {
    functional_balanced: 'Fonctionnel équilibré (Par défaut)',
    strength_hypertrophy: 'Force progressive et hypertrophie',
    low_impact_mobility: 'Mobilité et faible impact',
    metabolic_hiit: 'Conditionnement métabolique / HIIT',
    home_bodyweight: 'À domicile / poids du corps',
  },
};

const IT: MethodologyLocaleCopy = {
  title: 'Preferenze metodologiche',
  subtitle:
    'Definisci in modo facoltativo il tuo approccio nutrizionale, lo stile di scrittura e i criteri principali affinché l’IA adatti i suggerimenti al tuo metodo.',
  optionalBadge: 'Facoltativo',
  optionalHint:
    'Puoi scegliere una, più opzioni o nessuna. Se salti questo passaggio o lasci i valori predefiniti, il sistema utilizzerà la configurazione standard di NELHEALTHCOACH.',
  clinicalSafetyNote:
    'Sicurezza clinica garantita: allergie, patologie, farmaci e biomarcatori del cliente prevalgono sempre su qualsiasi preferenza metodologica.',
  nutritionLabel: 'Approccio nutrizionale principale',
  fastingLabel: 'Criterio di digiuno intermittente',
  toneLabel: 'Stile di scrittura e tono',
  exerciseLabel: 'Focus di allenamento',
  prioritizeLabel: 'Alimenti o ingredienti da privilegiare (facoltativo, max 10)',
  prioritizePlaceholder: 'Es: brodo d’ossa, sardine, olio extravergine',
  avoidLabel: 'Alimenti o ingredienti da evitare (facoltativo, max 10)',
  avoidPlaceholder: 'Es: avena, latticini vaccini, dolcificanti',
  rulesLabel: 'Regole metodologiche ad alto livello (facoltativo, max 5)',
  rulesPlaceholder: 'Es: Consigliare una camminata di 15 min dopo cena',
  rulesHint:
    'Frasi brevi (max 140 caratteri) su abitudini o metodo. Non inserire prescrizioni mediche o istruzioni tecniche.',
  addBtn: 'Aggiungi',
  removeAria: 'Rimuovi elemento',
  limitReached: 'Limite massimo raggiunto',
  invalidCharsHint: 'Usa testo semplice senza caratteri speciali come <, > o backtick.',
  backBtn: '← Indietro',
  skipBtn: 'Salta e usa predefinito',
  continueBtn: 'Continua',
  cancelBtn: 'Annulla registrazione',
  saveBtn: 'Salva preferenze',
  savingBtn: 'Salvataggio...',
  resetBtn: 'Ripristina predefiniti',
  savedMsg: 'Preferenze metodologiche salvate con successo.',
  saveErrorMsg: 'Impossibile salvare le preferenze metodologiche.',
  nutritionOptions: {
    ancestral_balanced: 'Ancestrale equilibrato (Predefinito)',
    keto_strict: 'Keto rigoroso (Chetogenico)',
    low_carb: 'Low-Carb flessibile',
    paleo: 'Paleo evolutivo',
    carnivore_animal_based: 'Carnivoro / Base animale',
    mediterranean_metabolic: 'Mediterraneo metabolico',
    anti_inflammatory: 'Antinfiammatorio / Autoimmune',
  },
  fastingOptions: {
    case_by_case: 'Caso per caso (Predefinito)',
    none: 'Nessun digiuno intermittente',
    flexible_12_12: 'Digiuno notturno leggero 12:12',
    standard_14_10: 'Digiuno 14:10 allineato al sole',
    early_16_8: 'Digiuno precoce 16:8 (eTRE)',
  },
  toneOptions: {
    warm_motivational: 'Caloroso e motivante (Predefinito)',
    direct_practical: 'Diretto, conciso e pratico',
    educational_scientific: 'Didattico e scientifico',
    structured_disciplined: 'Strutturato e orientato alla disciplina',
  },
  exerciseOptions: {
    functional_balanced: 'Funzionale equilibrato (Predefinito)',
    strength_hypertrophy: 'Forza progressiva e ipertrofia',
    low_impact_mobility: 'Mobilità e basso impatto',
    metabolic_hiit: 'Condizionamento metabolico / HIIT',
    home_bodyweight: 'Allenamento a casa / corpo libero',
  },
};

const PT: MethodologyLocaleCopy = {
  title: 'Preferências metodológicas',
  subtitle:
    'Defina de forma opcional sua abordagem nutricional, estilo de escrita e critérios de trabalho para que a IA adapte as sugestões ao seu método.',
  optionalBadge: 'Opcional',
  optionalHint:
    'Você pode escolher uma, várias ou nenhuma opção. Se pular esta etapa ou manter os padrões, o sistema usará a configuração padrão da NELHEALTHCOACH.',
  clinicalSafetyNote:
    'Segurança clínica garantida: alergias, patologias, medicamentos e biomarcadores do cliente sempre prevalecem sobre qualquer preferência metodológica.',
  nutritionLabel: 'Abordagem nutricional principal',
  fastingLabel: 'Critério de jejum intermitente',
  toneLabel: 'Estilo de escrita e tom',
  exerciseLabel: 'Foco de treinamento',
  prioritizeLabel: 'Alimentos ou ingredientes a priorizar (opcional, máx. 10)',
  prioritizePlaceholder: 'Ex.: caldo de ossos, sardinhas, azeite de oliva',
  avoidLabel: 'Alimentos ou ingredientes a evitar (opcional, máx. 10)',
  avoidPlaceholder: 'Ex.: aveia, laticínios de vaca, adoçantes',
  rulesLabel: 'Regras metodológicas de alto nível (opcional, máx. 5)',
  rulesPlaceholder: 'Ex.: Recomendar caminhada de 15 min após o jantar',
  rulesHint:
    'Frases curtas (máx. 140 caracteres) sobre hábitos ou foco. Não inclua prescrições médicas nem instruções técnicas.',
  addBtn: 'Adicionar',
  removeAria: 'Remover item',
  limitReached: 'Limite máximo atingido',
  invalidCharsHint: 'Use texto simples sem caracteres especiais como <, > ou crase.',
  backBtn: '← Voltar',
  skipBtn: 'Pular e usar padrão',
  continueBtn: 'Continuar',
  cancelBtn: 'Cancelar cadastro',
  saveBtn: 'Salvar preferências',
  savingBtn: 'Salvando...',
  resetBtn: 'Restaurar padrão',
  savedMsg: 'Preferências metodológicas salvas com sucesso.',
  saveErrorMsg: 'Não foi possível salvar as preferências metodológicas.',
  nutritionOptions: {
    ancestral_balanced: 'Ancestral equilibrado (Padrão)',
    keto_strict: 'Keto estrito (Cetogênico)',
    low_carb: 'Low-Carb flexível',
    paleo: 'Paleo evolutivo',
    carnivore_animal_based: 'Carnívoro / Base animal',
    mediterranean_metabolic: 'Mediterrâneo metabólico',
    anti_inflammatory: 'Anti-inflamatório / Autoimune',
  },
  fastingOptions: {
    case_by_case: 'Caso a caso (Padrão)',
    none: 'Sem jejum intermitente',
    flexible_12_12: 'Jejum noturno suave 12:12',
    standard_14_10: 'Jejum 14:10 alinhado ao sol',
    early_16_8: 'Jejum precoce 16:8 (eTRE)',
  },
  toneOptions: {
    warm_motivational: 'Acolhedor e motivador (Padrão)',
    direct_practical: 'Direto, conciso e prático',
    educational_scientific: 'Didático e científico',
    structured_disciplined: 'Estruturado e focado em disciplina',
  },
  exerciseOptions: {
    functional_balanced: 'Funcional equilibrado (Padrão)',
    strength_hypertrophy: 'Força progressiva e hipertrofia',
    low_impact_mobility: 'Mobilidade e baixo impacto',
    metabolic_hiit: 'Condicionamento metabólico / HIIT',
    home_bodyweight: 'Treino em casa / peso corporal',
  },
};

const DE: MethodologyLocaleCopy = {
  title: 'Methodische Präferenzen',
  subtitle:
    'Lege optional deinen Ernährungsansatz, deinen Schreibstil und zentrale Leitlinien fest, damit die KI ihre Empfehlungen an deine Arbeitsweise anpasst.',
  optionalBadge: 'Optional',
  optionalHint:
    'Du kannst eine, mehrere oder keine Option auswählen. Wenn du diesen Schritt überspringst oder die Standardwerte behältst, gilt die Standardkonfiguration von NELHEALTHCOACH.',
  clinicalSafetyNote:
    'Klinische Sicherheit garantiert: Allergien, Erkrankungen, Medikamente und Biomarker der Klienten haben immer Vorrang vor jeder methodischen Präferenz.',
  nutritionLabel: 'Primärer Ernährungsansatz',
  fastingLabel: 'Umgang mit Intervallfasten',
  toneLabel: 'Schreibstil und Tonalität',
  exerciseLabel: 'Trainingsschwerpunkt',
  prioritizeLabel: 'Bevorzugte Lebensmittel oder Zutaten (optional, max. 10)',
  prioritizePlaceholder: 'Z. B.: Knochenbrühe, Sardinen, Olivenöl',
  avoidLabel: 'Lebensmittel oder Zutaten, die du lieber vermeidest (optional, max. 10)',
  avoidPlaceholder: 'Z. B.: Hafer, Kuhmilchprodukte, Süßstoffe',
  rulesLabel: 'Eigene Leitlinien auf hoher Ebene (optional, max. 5)',
  rulesPlaceholder: 'Z. B.: 15 Minuten Spaziergang nach dem Abendessen empfehlen',
  rulesHint:
    'Kurze Sätze (max. 140 Zeichen) zu Gewohnheiten oder Fokus. Keine medizinischen Verschreibungen oder technischen Prompt-Anweisungen.',
  addBtn: 'Hinzufügen',
  removeAria: 'Element entfernen',
  limitReached: 'Maximale Anzahl erreicht',
  invalidCharsHint: 'Verwende einfachen Text ohne Sonderzeichen wie <, > oder Backticks.',
  backBtn: '← Zurück',
  skipBtn: 'Überspringen und Standard nutzen',
  continueBtn: 'Weiter',
  cancelBtn: 'Registrierung abbrechen',
  saveBtn: 'Präferenzen speichern',
  savingBtn: 'Speichern...',
  resetBtn: 'Auf Standard zurücksetzen',
  savedMsg: 'Methodische Präferenzen erfolgreich gespeichert.',
  saveErrorMsg: 'Methodische Präferenzen konnten nicht gespeichert werden.',
  nutritionOptions: {
    ancestral_balanced: 'Ausgewogen ancestral (Standard)',
    keto_strict: 'Striktes Keto (Ketogen)',
    low_carb: 'Flexibles Low-Carb',
    paleo: 'Evolutionäres Paleo',
    carnivore_animal_based: 'Karnivor / Tierbasiert',
    mediterranean_metabolic: 'Metabolisch Mediterran',
    anti_inflammatory: 'Entzündungshemmend / Autoimmun',
  },
  fastingOptions: {
    case_by_case: 'Individuell je Fall (Standard)',
    none: 'Kein Intervallfasten',
    flexible_12_12: 'Sanftes Nachtfasten 12:12',
    standard_14_10: 'Sonnenbasiertes Fasten 14:10',
    early_16_8: 'Frühes 16:8-Fasten (eTRE)',
  },
  toneOptions: {
    warm_motivational: 'Herzlich und motivierend (Standard)',
    direct_practical: 'Direkt, prägnant und praktisch',
    educational_scientific: 'Didaktisch und wissenschaftlich',
    structured_disciplined: 'Strukturiert und disziplinorientiert',
  },
  exerciseOptions: {
    functional_balanced: 'Ausgewogen funktional (Standard)',
    strength_hypertrophy: 'Progressives Krafttraining & Hypertrophie',
    low_impact_mobility: 'Mobilität & gelenkschonend',
    metabolic_hiit: 'Metabolisches Training / HIIT',
    home_bodyweight: 'Heimtraining / eigenes Körpergewicht',
  },
};

export const METHODOLOGY_COPY: Record<TourLocale, MethodologyLocaleCopy> = {
  es: ES,
  en: EN,
  fr: FR,
  it: IT,
  pt: PT,
  de: DE,
};
