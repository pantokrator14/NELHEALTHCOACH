// apps/dashboard/src/lib/clientTourContent.ts
// Contenido completo en 6 idiomas (es, en, fr, it, pt, de) para la
// Guía Interactiva (Spotlight Tour) de Clientes en NELHEALTHCOACH.
// Los pasos se adaptan dinámicamente a las funciones habilitadas por el plan activo del cliente.

import { resolveTourLocale, type TourLocale, type TourStepCopy, type TourUiCopy } from './advisorTourContent';

export { resolveTourLocale, type TourLocale };

export type ClientTourPageKey =
  | 'dashboard'
  | 'plans'
  | 'recipes'
  | 'exercises'
  | 'scanner'
  | 'circadian'
  | 'my-profile';

export interface ClientTourFeatureFlags {
  hasLibraryAccess: boolean;
  hasScanner: boolean;
  hasCircadian: boolean;
  hasHealthForm: boolean;
}

export interface ClientTourStepConfig {
  id: string;
  selector?: string;
  inSidebar?: boolean;
  placement?: 'right' | 'left' | 'top' | 'bottom' | 'center';
  /** Si se define, el paso solo aparece cuando la condición del plan se cumple */
  requires?: keyof ClientTourFeatureFlags;
}

export interface ClientTourLocaleBundle {
  ui: TourUiCopy;
  steps: Record<string, TourStepCopy>;
}

export function resolveClientTourPageKey(pathname: string): ClientTourPageKey | null {
  if (pathname === '/dashboard') return 'dashboard';
  if (pathname === '/dashboard/plans') return 'plans';
  if (pathname === '/dashboard/recipes') return 'recipes';
  if (pathname === '/dashboard/exercises') return 'exercises';
  if (pathname === '/dashboard/scanner') return 'scanner';
  if (pathname === '/dashboard/circadian') return 'circadian';
  if (pathname === '/dashboard/my-profile') return 'my-profile';
  return null;
}

export const CLIENT_TOUR_STEPS_BY_PAGE: Record<ClientTourPageKey, ClientTourStepConfig[]> = {
  dashboard: [
    { id: 'c_welcome', placement: 'center' },
    { id: 'c_summary', selector: '[data-tour="client-plan-summary"]', placement: 'bottom' },
    { id: 'c_nav_plans', selector: '[data-tour="client-nav-plans"]', inSidebar: true, placement: 'right' },
    {
      id: 'c_nav_recipes',
      selector: '[data-tour="client-nav-recipes"]',
      inSidebar: true,
      placement: 'right',
      requires: 'hasLibraryAccess',
    },
    {
      id: 'c_nav_exercises',
      selector: '[data-tour="client-nav-exercises"]',
      inSidebar: true,
      placement: 'right',
      requires: 'hasLibraryAccess',
    },
    {
      id: 'c_nav_scanner',
      selector: '[data-tour="client-nav-scanner"]',
      inSidebar: true,
      placement: 'right',
      requires: 'hasScanner',
    },
    {
      id: 'c_nav_circadian',
      selector: '[data-tour="client-nav-circadian"]',
      inSidebar: true,
      placement: 'right',
      requires: 'hasCircadian',
    },
    { id: 'c_nav_profile', selector: '[data-tour="client-nav-profile"]', inSidebar: true, placement: 'right' },
  ],
  plans: [
    { id: 'c_plans_header', selector: '[data-tour="client-plans-header"]', placement: 'bottom' },
    { id: 'c_plans_grid', selector: '[data-tour="client-plans-grid"]', placement: 'top' },
  ],
  recipes: [
    { id: 'c_recipes_filters', selector: '[data-tour="recipes-filters"]', placement: 'bottom' },
    { id: 'c_recipes_grid', selector: '[data-tour="recipes-grid"]', placement: 'top' },
  ],
  exercises: [
    { id: 'c_exercises_filters', selector: '[data-tour="exercises-filters"]', placement: 'bottom' },
    { id: 'c_exercises_grid', selector: '[data-tour="exercises-grid"]', placement: 'top' },
  ],
  scanner: [
    { id: 'c_scanner_header', selector: '[data-tour="client-scanner-header"]', placement: 'bottom' },
    { id: 'c_scanner_upload', selector: '[data-tour="client-scanner-upload"]', placement: 'top' },
  ],
  circadian: [
    { id: 'c_circadian_hero', selector: '[data-tour="client-circadian-hero"]', placement: 'bottom' },
    { id: 'c_circadian_tabs', selector: '[data-tour="client-circadian-tabs"]', placement: 'bottom' },
  ],
  'my-profile': [
    { id: 'c_profile_recs', selector: '[data-tour="client-profile-recs"]', placement: 'top' },
    { id: 'c_profile_tour', selector: '[data-tour="client-profile-tour-section"]', placement: 'top' },
  ],
};

export function getClientTourStepsForPage(
  pageKey: ClientTourPageKey | null,
  flags: ClientTourFeatureFlags
): ClientTourStepConfig[] {
  if (!pageKey) return [];
  return (CLIENT_TOUR_STEPS_BY_PAGE[pageKey] || []).filter((step) => {
    if (!step.requires) return true;
    return Boolean(flags[step.requires]);
  });
}

const ES: ClientTourLocaleBundle = {
  ui: {
    fabActivate: 'Activar guía interactiva',
    fabDeactivate: 'Desactivar guía',
    stepCounter: (c, t) => `Paso ${c} de ${t}`,
    prevBtn: 'Anterior',
    nextBtn: 'Siguiente',
    startBtn: 'Iniciar guía',
    finishBtn: 'Finalizar',
    skipBtn: 'Omitir guía',
    keyboardHint: 'Teclado: ← → para navegar · Esc para cerrar',
    profileSectionTitle: 'Guía interactiva de tu portal',
    profileSectionDesc:
      'Vuelve a recorrer el tutorial paso a paso para repasar cada herramienta disponible en tu plan. También puedes activarlo o desactivarlo desde el botón flotante inferior derecho.',
    profileStartHomeBtn: 'Iniciar guía desde el Inicio',
    profileStartHereBtn: 'Ver guía de esta pantalla',
  },
  steps: {
    c_welcome: {
      title: '¡Bienvenido a tu portal NELHEALTHCOACH!',
      description:
        'En menos de un minuto te mostraremos dónde está cada herramienta de tu programa para que aproveches todo desde el primer día. Puedes usar las flechas (← →) o Esc para cerrar.',
    },
    c_summary: {
      title: 'Tu resumen y próximos pasos',
      description:
        'Aquí verás el estado de tu plan activo, tu formulario de salud, tus videollamadas con tu asesor y el acceso directo a tus recomendaciones personalizadas.',
    },
    c_nav_plans: {
      title: 'Planes y Programas',
      description:
        'Consulta los detalles de tu programa actual o explora otros planes para desbloquear nuevas herramientas como el Escáner Nutricional o la Biblioteca Circadiana.',
    },
    c_nav_recipes: {
      title: 'Biblioteca de Recetas',
      description:
        'Explora recetas saludables incluidas en tu plan con ingredientes, preparación y valores nutricionales.',
    },
    c_nav_exercises: {
      title: 'Biblioteca de Ejercicios',
      description:
        'Consulta ejercicios detallados con técnica, grupos musculares y nivel de dificultad para apoyar tu rutina semanal.',
    },
    c_nav_scanner: {
      title: 'Escáner Nutricional con IA',
      description:
        'Sube o toma una foto de tus comidas para recibir al instante un análisis nutricional estimado y controlar tu cuota mensual.',
    },
    c_nav_circadian: {
      title: 'Biología Circadiana',
      description:
        'Accede a los protocolos de luz solar, higiene nocturna, crononutrición, tu bloque horario en vivo, checklist diario y PDF descargable.',
    },
    c_nav_profile: {
      title: 'Mi Perfil y Recomendaciones',
      description:
        'Desde aquí entras a tu historial de salud, tus documentos médicos, tus planes aprobados por tu asesor y la opción para reactivar esta guía.',
    },
    c_plans_header: {
      title: 'Resumen de programas disponibles',
      description:
        'Compara duración, modalidad y herramientas incluidas en cada programa de NELHEALTHCOACH.',
    },
    c_plans_grid: {
      title: 'Elige o actualiza tu plan',
      description:
        'Revisa lo que incluye cada tarjeta y selecciona el programa que mejor se adapte a tu etapa actual.',
    },
    c_recipes_filters: {
      title: 'Filtra por categoría o dificultad',
      description:
        'Busca recetas por nombre, ingredientes, tiempo de preparación o nivel para encontrar rápido qué cocinar.',
    },
    c_recipes_grid: {
      title: 'Abre cualquier receta',
      description:
        'Haz clic en una tarjeta para ver los pasos completos, ingredientes y macros detallados.',
    },
    c_exercises_filters: {
      title: 'Filtra tu biblioteca de ejercicios',
      description:
        'Encuentra ejercicios según grupo muscular, equipo disponible o nivel de dificultad.',
    },
    c_exercises_grid: {
      title: 'Consulta la técnica completa',
      description:
        'Abre cualquier ejercicio para ver instrucciones, series recomendadas y progresiones.',
    },
    c_scanner_header: {
      title: 'Tu cuota mensual de escaneos',
      description:
        'Aquí ves cuántos análisis nutricionales con IA has usado este mes y cuántos te quedan disponibles en tu plan.',
    },
    c_scanner_upload: {
      title: 'Sube una foto de tu plato',
      description:
        'Toma una foto o selecciona una imagen, indica las porciones y pulsa analizar para ver calorías, macros e ingredientes detectados.',
    },
    c_circadian_hero: {
      title: 'Tu progreso circadiano y PDF',
      description:
        'Revisa tus lecciones completadas, tu racha diaria, tu adherencia semanal y descarga el checklist en PDF interactivo.',
    },
    c_circadian_tabs: {
      title: 'Navega por los 6 módulos',
      description:
        'Recorre desde el Reloj Maestro hasta el Módulo 5 con el checklist interactivo diario por bloque horario.',
    },
    c_profile_recs: {
      title: 'Tus recomendaciones personalizadas',
      description:
        'Cuando tu asesor apruebe tu plan mensual, desde este botón podrás revisar tus recomendaciones de nutrición, ejercicio y hábitos.',
    },
    c_profile_tour: {
      title: 'Reactiva la guía cuando quieras',
      description:
        'Usa estos botones o el icono flotante inferior derecho siempre que quieras repasar cómo funciona tu portal.',
    },
  },
};

const EN: ClientTourLocaleBundle = {
  ui: {
    fabActivate: 'Start interactive guide',
    fabDeactivate: 'Close guide',
    stepCounter: (c, t) => `Step ${c} of ${t}`,
    prevBtn: 'Previous',
    nextBtn: 'Next',
    startBtn: 'Start guide',
    finishBtn: 'Finish',
    skipBtn: 'Skip guide',
    keyboardHint: 'Keyboard: ← → to navigate · Esc to close',
    profileSectionTitle: 'Interactive portal guide',
    profileSectionDesc:
      'Replay the step-by-step tour to review every tool included in your plan. You can also toggle it anytime using the bottom-right floating button.',
    profileStartHomeBtn: 'Start guide from Home',
    profileStartHereBtn: 'Show guide for this page',
  },
  steps: {
    c_welcome: {
      title: 'Welcome to your NELHEALTHCOACH portal!',
      description:
        'In under a minute we will show you where every tool in your program lives so you can get started smoothly. Use arrow keys (← →) or Esc to close.',
    },
    c_summary: {
      title: 'Your summary and next steps',
      description:
        'Here you will see your active plan status, health intake form, upcoming video sessions with your advisor, and direct access to your personalized recommendations.',
    },
    c_nav_plans: {
      title: 'Plans & Programs',
      description:
        'Review your current program details or explore plans to unlock tools like the AI Meal Scanner and Circadian Biology Library.',
    },
    c_nav_recipes: {
      title: 'Recipe Library',
      description:
        'Browse healthy recipes included in your plan with full ingredients, instructions, and nutrition breakdown.',
    },
    c_nav_exercises: {
      title: 'Exercise Library',
      description:
        'Explore detailed exercises with technique cues, target muscle groups, and difficulty levels to support your weekly routine.',
    },
    c_nav_scanner: {
      title: 'AI Meal Scanner',
      description:
        'Upload or take a photo of your meal for an instant estimated nutritional breakdown and track your monthly scan quota.',
    },
    c_nav_circadian: {
      title: 'Circadian Biology',
      description:
        'Access sunlight protocols, evening light hygiene, chrononutrition, your live daily block, interactive checklist, and downloadable PDF.',
    },
    c_nav_profile: {
      title: 'My Profile & Recommendations',
      description:
        'Open your health history, medical documents, advisor-approved plans, and the option to restart this guide anytime.',
    },
    c_plans_header: {
      title: 'Program overview',
      description:
        'Compare duration, coaching format, and unlocked features across every NELHEALTHCOACH program.',
    },
    c_plans_grid: {
      title: 'Choose or upgrade your plan',
      description:
        'Review what each card includes and pick the program that best fits your current stage.',
    },
    c_recipes_filters: {
      title: 'Filter by category or difficulty',
      description:
        'Search recipes by name, ingredients, prep time, or difficulty level to quickly find your next meal.',
    },
    c_recipes_grid: {
      title: 'Open any recipe',
      description:
        'Click any card to view full preparation steps, ingredients, and detailed nutrition values.',
    },
    c_exercises_filters: {
      title: 'Filter your exercise library',
      description:
        'Find exercises by muscle group, available equipment, or difficulty level.',
    },
    c_exercises_grid: {
      title: 'Review full technique',
      description:
        'Open any exercise to inspect step-by-step guidance, sets, and progressions.',
    },
    c_scanner_header: {
      title: 'Your monthly scan quota',
      description:
        'See how many AI meal analyses you have used this month and how many remain in your plan.',
    },
    c_scanner_upload: {
      title: 'Upload a meal photo',
      description:
        'Take or select a photo, choose servings, and tap analyze to see estimated calories, macros, and detected ingredients.',
    },
    c_circadian_hero: {
      title: 'Your circadian progress & PDF',
      description:
        'Track completed lessons, daily streak, weekly adherence, and download the interactive PDF checklist.',
    },
    c_circadian_tabs: {
      title: 'Explore all 6 modules',
      description:
        'Move from the Master Clock through Module 5 with the daily time-block checklist.',
    },
    c_profile_recs: {
      title: 'Your personalized recommendations',
      description:
        'Once your advisor approves your monthly plan, open your nutrition, exercise, and habit recommendations right here.',
    },
    c_profile_tour: {
      title: 'Restart the guide anytime',
      description:
        'Use these buttons or the floating bottom-right icon whenever you want a quick refresher.',
    },
  },
};

const FR: ClientTourLocaleBundle = {
  ui: {
    fabActivate: 'Activer le guide interactif',
    fabDeactivate: 'Fermer le guide',
    stepCounter: (c, t) => `Étape ${c} sur ${t}`,
    prevBtn: 'Précédent',
    nextBtn: 'Suivant',
    startBtn: 'Démarrer le guide',
    finishBtn: 'Terminer',
    skipBtn: 'Passer le guide',
    keyboardHint: 'Clavier : ← → pour naviguer · Échap pour fermer',
    profileSectionTitle: 'Guide interactif de votre portail',
    profileSectionDesc:
      'Relancez le tutoriel étape par étape pour revoir chaque outil inclus dans votre formule. Vous pouvez aussi l’activer via le bouton flottant en bas à droite.',
    profileStartHomeBtn: 'Démarrer depuis l’Accueil',
    profileStartHereBtn: 'Voir le guide de cette page',
  },
  steps: {
    c_welcome: {
      title: 'Bienvenue sur votre portail NELHEALTHCOACH !',
      description:
        'En moins d’une minute, découvrez où se trouve chaque outil de votre programme. Utilisez les flèches (← →) ou Échap pour fermer.',
    },
    c_summary: {
      title: 'Votre résumé et prochaines étapes',
      description:
        'Retrouvez l’état de votre formule active, votre bilan de santé, vos appels vidéo avec votre conseiller et l’accès à vos recommandations.',
    },
    c_nav_plans: {
      title: 'Formules et Programmes',
      description:
        'Consultez les détails de votre programme ou débloquez de nouveaux outils comme le Scanner Nutritionnel et la Biologie Circadienne.',
    },
    c_nav_recipes: {
      title: 'Bibliothèque de Recettes',
      description:
        'Explorez les recettes santé incluses dans votre formule avec ingrédients, préparation et valeurs nutritionnelles.',
    },
    c_nav_exercises: {
      title: 'Bibliothèque d’Exercices',
      description:
        'Consultez des exercices détaillés avec la technique, les groupes musculaires et le niveau de difficulté.',
    },
    c_nav_scanner: {
      title: 'Scanner Nutritionnel IA',
      description:
        'Prenez ou importez une photo de votre repas pour obtenir une estimation nutritionnelle instantanée et suivre votre quota mensuel.',
    },
    c_nav_circadian: {
      title: 'Biologie Circadienne',
      description:
        'Accédez aux protocoles de lumière, d’hygiène nocturne, de chrononutrition, à votre bloc horaire en direct, à la checklist et au PDF.',
    },
    c_nav_profile: {
      title: 'Mon Profil et Recommandations',
      description:
        'Accédez à votre historique de santé, vos documents médicaux, vos plans approuvés par votre conseiller et la réactivation du guide.',
    },
    c_plans_header: {
      title: 'Aperçu des programmes',
      description:
        'Comparez la durée, l’accompagnement et les fonctionnalités incluses dans chaque formule NELHEALTHCOACH.',
    },
    c_plans_grid: {
      title: 'Choisir ou faire évoluer votre formule',
      description:
        'Consultez le contenu de chaque carte et sélectionnez le programme adapté à votre étape.',
    },
    c_recipes_filters: {
      title: 'Filtrer par catégorie ou difficulté',
      description:
        'Recherchez des recettes par nom, ingrédients, temps de préparation ou niveau.',
    },
    c_recipes_grid: {
      title: 'Ouvrir une recette',
      description:
        'Cliquez sur une carte pour consulter les étapes complètes, les ingrédients et les macros.',
    },
    c_exercises_filters: {
      title: 'Filtrer les exercices',
      description:
        'Trouvez des exercices selon le groupe musculaire, le matériel ou le niveau.',
    },
    c_exercises_grid: {
      title: 'Consulter la technique complète',
      description:
        'Ouvrez un exercice pour voir les consignes, séries recommandées et progressions.',
    },
    c_scanner_header: {
      title: 'Votre quota mensuel de scans',
      description:
        'Visualisez combien d’analyses IA vous avez utilisées ce mois-ci et combien il vous en reste.',
    },
    c_scanner_upload: {
      title: 'Importer la photo de votre plat',
      description:
        'Sélectionnez ou prenez une photo, indiquez les portions et lancez l’analyse pour voir calories et macros.',
    },
    c_circadian_hero: {
      title: 'Votre progression circadienne et PDF',
      description:
        'Suivez vos leçons terminées, votre série quotidienne, votre régularité hebdomadaire et téléchargez le PDF interactif.',
    },
    c_circadian_tabs: {
      title: 'Parcourir les 6 modules',
      description:
        'Naviguez de l’Horloge Maîtresse jusqu’au Module 5 avec la checklist interactive par bloc horaire.',
    },
    c_profile_recs: {
      title: 'Vos recommandations personnalisées',
      description:
        'Dès que votre conseiller approuve votre plan mensuel, consultez ici votre nutrition, vos exercices et vos habitudes.',
    },
    c_profile_tour: {
      title: 'Réactivez le guide à tout moment',
      description:
        'Utilisez ces boutons ou l’icône flottante en bas à droite dès que vous souhaitez revoir le fonctionnement du portail.',
    },
  },
};

const IT: ClientTourLocaleBundle = {
  ui: {
    fabActivate: 'Attiva guida interattiva',
    fabDeactivate: 'Chiudi guida',
    stepCounter: (c, t) => `Passo ${c} di ${t}`,
    prevBtn: 'Indietro',
    nextBtn: 'Avanti',
    startBtn: 'Avvia guida',
    finishBtn: 'Fine',
    skipBtn: 'Salta guida',
    keyboardHint: 'Tastiera: ← → per navigare · Esc per chiudere',
    profileSectionTitle: 'Guida interattiva del tuo portale',
    profileSectionDesc:
      'Ripeti il tutorial passo passo per rivedere ogni strumento incluso nel tuo piano. Puoi anche attivarlo dal pulsante fluttuante in basso a destra.',
    profileStartHomeBtn: 'Avvia guida dalla Home',
    profileStartHereBtn: 'Vedi guida di questa pagina',
  },
  steps: {
    c_welcome: {
      title: 'Benvenuto nel tuo portale NELHEALTHCOACH!',
      description:
        'In meno di un minuto ti mostreremo dove si trova ogni strumento del tuo programma. Usa le frecce (← →) o Esc per chiudere.',
    },
    c_summary: {
      title: 'Il tuo riepilogo e prossimi passi',
      description:
        'Qui trovi lo stato del piano attivo, il modulo sanitario, le videochiamate con il tuo consulente e l’accesso alle raccomandazioni personalizzate.',
    },
    c_nav_plans: {
      title: 'Piani e Programmi',
      description:
        'Controlla i dettagli del tuo programma attuale o scopri altri piani per sbloccare Scanner Nutrizionale e Biologia Circadiana.',
    },
    c_nav_recipes: {
      title: 'Libreria di Ricette',
      description:
        'Esplora ricette salutari incluse nel tuo piano con ingredienti, preparazione e valori nutrizionali.',
    },
    c_nav_exercises: {
      title: 'Libreria di Esercizi',
      description:
        'Consulta esercizi dettagliati con tecnica, gruppi muscolari e livello di difficoltà.',
    },
    c_nav_scanner: {
      title: 'Scanner Nutrizionale IA',
      description:
        'Carica o scatta una foto del tuo pasto per ottenere una stima nutrizionale immediata e monitorare la quota mensile.',
    },
    c_nav_circadian: {
      title: 'Biologia Circadiana',
      description:
        'Accedi ai protocolli di luce, igiene serale, crononutrizione, blocco orario dal vivo, checklist giornaliera e PDF.',
    },
    c_nav_profile: {
      title: 'Il Mio Profilo e Raccomandazioni',
      description:
        'Accedi alla tua storia clinica, ai documenti medici, ai piani approvati dal tuo consulente e alla riattivazione della guida.',
    },
    c_plans_header: {
      title: 'Panoramica dei programmi',
      description:
        'Confronta durata, modalità e funzionalità incluse in ogni programma NELHEALTHCOACH.',
    },
    c_plans_grid: {
      title: 'Scegli o aggiorna il tuo piano',
      description:
        'Verifica cosa include ogni scheda e scegli il programma più adatto al tuo obiettivo.',
    },
    c_recipes_filters: {
      title: 'Filtra per categoria o difficoltà',
      description:
        'Cerca ricette per nome, ingredienti, tempo di preparazione o livello.',
    },
    c_recipes_grid: {
      title: 'Apri qualsiasi ricetta',
      description:
        'Clicca su una scheda per leggere i passaggi completi, gli ingredienti e i macro.',
    },
    c_exercises_filters: {
      title: 'Filtra gli esercizi',
      description:
        'Trova esercizi per gruppo muscolare, attrezzatura disponibile o difficoltà.',
    },
    c_exercises_grid: {
      title: 'Consulta la tecnica completa',
      description:
        'Apri un esercizio per vedere istruzioni, serie consigliate e progressioni.',
    },
    c_scanner_header: {
      title: 'La tua quota mensile di scansioni',
      description:
        'Controlla quante analisi IA hai usato questo mese e quante ne restano nel tuo piano.',
    },
    c_scanner_upload: {
      title: 'Carica la foto del tuo piatto',
      description:
        'Scatta o seleziona un’immagine, imposta le porzioni e avvia l’analisi per vedere calorie e macro.',
    },
    c_circadian_hero: {
      title: 'I tuoi progressi circadiani e PDF',
      description:
        'Monitora lezioni completate, serie giornaliera, aderenza settimanale e scarica il PDF interattivo.',
    },
    c_circadian_tabs: {
      title: 'Naviga tra i 6 moduli',
      description:
        'Passa dall’Orologio Maestro al Modulo 5 con la checklist interattiva per fascia oraria.',
    },
    c_profile_recs: {
      title: 'Le tue raccomandazioni personalizzate',
      description:
        'Quando il tuo consulente approva il piano mensile, qui puoi consultare nutrizione, esercizi e abitudini.',
    },
    c_profile_tour: {
      title: 'Riattiva la guida quando vuoi',
      description:
        'Usa questi pulsanti o l’icona fluttuante in basso a destra ogni volta che desideri un ripasso.',
    },
  },
};

const PT: ClientTourLocaleBundle = {
  ui: {
    fabActivate: 'Ativar guia interativo',
    fabDeactivate: 'Desativar guia',
    stepCounter: (c, t) => `Passo ${c} de ${t}`,
    prevBtn: 'Anterior',
    nextBtn: 'Próximo',
    startBtn: 'Iniciar guia',
    finishBtn: 'Concluir',
    skipBtn: 'Pular guia',
    keyboardHint: 'Teclado: ← → para navegar · Esc para fechar',
    profileSectionTitle: 'Guia interativo do seu portal',
    profileSectionDesc:
      'Refaça o tutorial passo a passo para revisar cada ferramenta disponível no seu plano. Você também pode ativá-lo pelo botão flutuante no canto inferior direito.',
    profileStartHomeBtn: 'Iniciar guia pelo Início',
    profileStartHereBtn: 'Ver guia desta tela',
  },
  steps: {
    c_welcome: {
      title: 'Bem-vindo ao seu portal NELHEALTHCOACH!',
      description:
        'Em menos de um minuto mostraremos onde fica cada ferramenta do seu programa. Use as setas (← →) ou Esc para fechar.',
    },
    c_summary: {
      title: 'Seu resumo e próximos passos',
      description:
        'Aqui você acompanha seu plano ativo, formulário de saúde, videochamadas com seu assessor e acesso às recomendações personalizadas.',
    },
    c_nav_plans: {
      title: 'Planos e Programas',
      description:
        'Veja os detalhes do seu programa atual ou explore planos para desbloquear o Scanner Nutricional e a Biologia Circadiana.',
    },
    c_nav_recipes: {
      title: 'Biblioteca de Receitas',
      description:
        'Explore receitas saudáveis incluídas no seu plano com ingredientes, preparo e valores nutricionais.',
    },
    c_nav_exercises: {
      title: 'Biblioteca de Exercícios',
      description:
        'Consulte exercícios detalhados com técnica, grupos musculares e nível de dificuldade.',
    },
    c_nav_scanner: {
      title: 'Scanner Nutricional com IA',
      description:
        'Envie ou tire uma foto da sua refeição para obter uma análise nutricional estimada e acompanhar sua cota mensal.',
    },
    c_nav_circadian: {
      title: 'Biologia Circadiana',
      description:
        'Acesse protocolos de luz solar, higiene noturna, crononutrição, bloco horário ao vivo, checklist diário e PDF.',
    },
    c_nav_profile: {
      title: 'Meu Perfil e Recomendações',
      description:
        'Acesse seu histórico de saúde, documentos médicos, planos aprovados pelo seu assessor e a opção para reativar este guia.',
    },
    c_plans_header: {
      title: 'Visão geral dos programas',
      description:
        'Compare duração, formato de acompanhamento e ferramentas incluídas em cada programa NELHEALTHCOACH.',
    },
    c_plans_grid: {
      title: 'Escolha ou atualize seu plano',
      description:
        'Confira o que cada cartão inclui e selecione o programa ideal para o seu momento.',
    },
    c_recipes_filters: {
      title: 'Filtre por categoria ou dificuldade',
      description:
        'Busque receitas por nome, ingredientes, tempo de preparo ou nível.',
    },
    c_recipes_grid: {
      title: 'Abra qualquer receita',
      description:
        'Clique em um cartão para ver o passo a passo completo, ingredientes e macros.',
    },
    c_exercises_filters: {
      title: 'Filtre sua biblioteca de exercícios',
      description:
        'Encontre exercícios por grupo muscular, equipamento ou dificuldade.',
    },
    c_exercises_grid: {
      title: 'Consulte a técnica completa',
      description:
        'Abra qualquer exercício para ver instruções, séries recomendadas e progressões.',
    },
    c_scanner_header: {
      title: 'Sua cota mensal de escaneamentos',
      description:
        'Veja quantas análises com IA você usou neste mês e quantas ainda restam no seu plano.',
    },
    c_scanner_upload: {
      title: 'Envie a foto do seu prato',
      description:
        'Tire ou escolha uma foto, informe as porções e clique em analisar para ver calorias e macros.',
    },
    c_circadian_hero: {
      title: 'Seu progresso circadiano e PDF',
      description:
        'Acompanhe lições concluídas, sequência diária, adesão semanal e baixe o PDF interativo.',
    },
    c_circadian_tabs: {
      title: 'Navegue pelos 6 módulos',
      description:
        'Explore do Relógio Mestre até o Módulo 5 com o checklist interativo por bloco horário.',
    },
    c_profile_recs: {
      title: 'Suas recomendações personalizadas',
      description:
        'Quando seu assessor aprovar seu plano mensal, acesse aqui sua nutrição, exercícios e hábitos.',
    },
    c_profile_tour: {
      title: 'Reative o guia quando quiser',
      description:
        'Use estes botões ou o ícone flutuante no canto inferior direito sempre que quiser revisar o portal.',
    },
  },
};

const DE: ClientTourLocaleBundle = {
  ui: {
    fabActivate: 'Interaktive Anleitung starten',
    fabDeactivate: 'Anleitung schließen',
    stepCounter: (c, t) => `Schritt ${c} von ${t}`,
    prevBtn: 'Zurück',
    nextBtn: 'Weiter',
    startBtn: 'Anleitung starten',
    finishBtn: 'Abschließen',
    skipBtn: 'Überspringen',
    keyboardHint: 'Tastatur: ← → zum Navigieren · Esc zum Schließen',
    profileSectionTitle: 'Interaktive Portal-Anleitung',
    profileSectionDesc:
      'Starte die Schritt-für-Schritt-Tour jederzeit erneut, um alle Werkzeuge deines Plans zu entdecken. Du kannst sie auch über den Button unten rechts steuern.',
    profileStartHomeBtn: 'Anleitung ab Startseite starten',
    profileStartHereBtn: 'Anleitung für diese Seite anzeigen',
  },
  steps: {
    c_welcome: {
      title: 'Willkommen in deinem NELHEALTHCOACH-Portal!',
      description:
        'In weniger als einer Minute zeigen wir dir, wo jedes Werkzeug deines Programms liegt. Nutze die Pfeiltasten (← →) oder Esc zum Schließen.',
    },
    c_summary: {
      title: 'Deine Übersicht und nächste Schritte',
      description:
        'Hier siehst du deinen aktiven Plan, dein Gesundheitsformular, Videotermine mit deinem Berater und deine personalisierten Empfehlungen.',
    },
    c_nav_plans: {
      title: 'Pläne & Programme',
      description:
        'Sieh dir dein aktuelles Programm an oder entdecke Pläne mit Ernährungs-Scanner und Circadianer Biologie.',
    },
    c_nav_recipes: {
      title: 'Rezeptbibliothek',
      description:
        'Entdecke gesunde Rezepte aus deinem Plan inklusive Zutaten, Zubereitung und Nährwerten.',
    },
    c_nav_exercises: {
      title: 'Übungsbibliothek',
      description:
        'Finde detaillierte Übungen mit Technikhinweisen, Muskelgruppen und Schwierigkeitsgrad.',
    },
    c_nav_scanner: {
      title: 'KI-Ernährungs-Scanner',
      description:
        'Lade ein Foto deiner Mahlzeit hoch, um sofort eine Nährwertschätzung zu erhalten und dein Monatskontingent im Blick zu behalten.',
    },
    c_nav_circadian: {
      title: 'Circadiane Biologie',
      description:
        'Greife auf Lichtprotokolle, Abendhygiene, Chrononutrition, deinen Live-Zeitblock, die tägliche Checkliste und das PDF zu.',
    },
    c_nav_profile: {
      title: 'Mein Profil & Empfehlungen',
      description:
        'Hier findest du deine Gesundheitsakte, medizinische Dokumente, freigegebene Pläne deines Beraters und den Neustart dieser Anleitung.',
    },
    c_plans_header: {
      title: 'Programmübersicht',
      description:
        'Vergleiche Dauer, Begleitung und freigeschaltete Funktionen aller NELHEALTHCOACH-Programme.',
    },
    c_plans_grid: {
      title: 'Plan wählen oder wechseln',
      description:
        'Prüfe die Leistungen jeder Karte und wähle das Programm, das zu deinem aktuellen Ziel passt.',
    },
    c_recipes_filters: {
      title: 'Nach Kategorie oder Schwierigkeit filtern',
      description:
        'Suche Rezepte nach Name, Zutaten, Zubereitungszeit oder Niveau.',
    },
    c_recipes_grid: {
      title: 'Beliebiges Rezept öffnen',
      description:
        'Klicke auf eine Karte, um alle Zubereitungsschritte, Zutaten und Makros zu sehen.',
    },
    c_exercises_filters: {
      title: 'Übungsbibliothek filtern',
      description:
        'Finde Übungen nach Muskelgruppe, Ausrüstung oder Schwierigkeitsgrad.',
    },
    c_exercises_grid: {
      title: 'Vollständige Technik ansehen',
      description:
        'Öffne eine Übung für Anleitung, empfohlene Sätze und Progressionen.',
    },
    c_scanner_header: {
      title: 'Dein monatliches Scan-Kontingent',
      description:
        'Sieh auf einen Blick, wie viele KI-Analysen du diesen Monat genutzt hast und wie viele noch verfügbar sind.',
    },
    c_scanner_upload: {
      title: 'Foto deiner Mahlzeit hochladen',
      description:
        'Wähle ein Foto, gib die Portionen an und starte die Analyse für Kalorien und Makros.',
    },
    c_circadian_hero: {
      title: 'Dein circadianer Fortschritt & PDF',
      description:
        'Verfolge abgeschlossene Lektionen, Tages-Streak, Wochenquote und lade die interaktive PDF-Checkliste herunter.',
    },
    c_circadian_tabs: {
      title: 'Alle 6 Module durchlaufen',
      description:
        'Wechsle von der Master-Uhr bis zu Modul 5 mit der interaktiven Tages-Checkliste.',
    },
    c_profile_recs: {
      title: 'Deine personalisierten Empfehlungen',
      description:
        'Sobald dein Berater deinen Monatsplan freigibt, öffnest du hier Ernährung, Training und Gewohnheiten.',
    },
    c_profile_tour: {
      title: 'Anleitung jederzeit neu starten',
      description:
        'Nutze diese Schaltflächen oder den Button unten rechts, wann immer du eine Auffrischung möchtest.',
    },
  },
};

export const CLIENT_TOUR_BUNDLES: Record<TourLocale, ClientTourLocaleBundle> = {
  es: ES,
  en: EN,
  fr: FR,
  it: IT,
  pt: PT,
  de: DE,
};
