// apps/dashboard/src/lib/advisorTourContent.ts
// Contenido completo en 6 idiomas (es, en, fr, it, pt, de) para la
// Guía Interactiva (Spotlight Tour) de Asesores en NELHEALTHCOACH.

export type TourLocale = 'es' | 'en' | 'fr' | 'it' | 'pt' | 'de';

export type TourPageKey =
  | 'dashboard'
  | 'clients'
  | 'recipes'
  | 'exercises'
  | 'finances'
  | 'profile';

export interface TourStepConfig {
  id: string;
  /** Selector CSS del elemento a resaltar (omitido = tarjeta centrada) */
  selector?: string;
  /** Indica si el elemento vive dentro del sidebar lateral (se abre automáticamente en móvil) */
  inSidebar?: boolean;
  /** Posición preferida en escritorio */
  placement?: 'right' | 'left' | 'top' | 'bottom' | 'center';
}

export interface TourStepCopy {
  title: string;
  description: string;
}

export interface TourUiCopy {
  fabActivate: string;
  fabDeactivate: string;
  stepCounter: (current: number, total: number) => string;
  prevBtn: string;
  nextBtn: string;
  startBtn: string;
  finishBtn: string;
  skipBtn: string;
  keyboardHint: string;
  profileSectionTitle: string;
  profileSectionDesc: string;
  profileStartHomeBtn: string;
  profileStartHereBtn: string;
}

export interface TourLocaleBundle {
  ui: TourUiCopy;
  steps: Record<string, TourStepCopy>;
}

export function resolveTourLocale(raw?: string | null): TourLocale {
  const base = (raw || 'es').toLowerCase().trim().split('-')[0];
  if (base === 'en' || base === 'fr' || base === 'it' || base === 'pt' || base === 'de') {
    return base;
  }
  return 'es';
}

export function resolveTourPageKey(pathname: string): TourPageKey | null {
  if (pathname === '/dashboard') return 'dashboard';
  if (pathname === '/dashboard/clients') return 'clients';
  if (pathname === '/dashboard/recipes') return 'recipes';
  if (pathname === '/dashboard/exercises') return 'exercises';
  if (pathname === '/dashboard/finances') return 'finances';
  if (pathname === '/dashboard/profile') return 'profile';
  return null;
}

export const TOUR_STEPS_BY_PAGE: Record<TourPageKey, TourStepConfig[]> = {
  dashboard: [
    { id: 'dash_welcome', placement: 'center' },
    { id: 'dash_stats', selector: '[data-tour="dashboard-stats"]', placement: 'bottom' },
    { id: 'dash_clients', selector: '[data-tour="nav-clients"]', inSidebar: true, placement: 'right' },
    { id: 'dash_recipes', selector: '[data-tour="nav-recipes"]', inSidebar: true, placement: 'right' },
    { id: 'dash_exercises', selector: '[data-tour="nav-exercises"]', inSidebar: true, placement: 'right' },
    { id: 'dash_circadian', selector: '[data-tour="nav-circadian"]', inSidebar: true, placement: 'right' },
    { id: 'dash_finances', selector: '[data-tour="nav-finances"]', inSidebar: true, placement: 'right' },
    { id: 'dash_profile', selector: '[data-tour="nav-profile"]', inSidebar: true, placement: 'right' },
  ],
  clients: [
    { id: 'clients_link', selector: '[data-tour="clients-link-btn"]', placement: 'bottom' },
    { id: 'clients_filters', selector: '[data-tour="clients-filters"]', placement: 'bottom' },
    { id: 'clients_list', selector: '[data-tour="clients-list"]', placement: 'top' },
  ],
  recipes: [
    { id: 'recipes_create', selector: '[data-tour="recipes-create-btn"]', placement: 'bottom' },
    { id: 'recipes_filters', selector: '[data-tour="recipes-filters"]', placement: 'bottom' },
    { id: 'recipes_grid', selector: '[data-tour="recipes-grid"]', placement: 'top' },
  ],
  exercises: [
    { id: 'exercises_create', selector: '[data-tour="exercises-create-btn"]', placement: 'bottom' },
    { id: 'exercises_filters', selector: '[data-tour="exercises-filters"]', placement: 'bottom' },
    { id: 'exercises_grid', selector: '[data-tour="exercises-grid"]', placement: 'top' },
  ],
  finances: [
    { id: 'finances_header', selector: '[data-tour="finances-header"]', placement: 'bottom' },
    { id: 'finances_content', selector: '[data-tour="finances-content"]', placement: 'top' },
  ],
  profile: [
    { id: 'profile_info', selector: '[data-tour="profile-info"]', placement: 'bottom' },
    { id: 'profile_stripe', selector: '[data-tour="profile-stripe"]', placement: 'top' },
    { id: 'profile_tour', selector: '[data-tour="profile-tour-section"]', placement: 'top' },
  ],
};

const ES: TourLocaleBundle = {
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
    profileSectionTitle: 'Guía interactiva del panel',
    profileSectionDesc:
      'Vuelve a recorrer el tutorial paso a paso para repasar cada sección del sistema. También puedes activarlo o desactivarlo en cualquier pantalla usando el botón flotante inferior derecho.',
    profileStartHomeBtn: 'Iniciar guía desde el Inicio',
    profileStartHereBtn: 'Ver guía de esta pantalla',
  },
  steps: {
    dash_welcome: {
      title: '¡Bienvenido a tu panel de asesor!',
      description:
        'En menos de un minuto te mostraremos qué hace cada sección para que empieces a trabajar con tus clientes sin perderte. Puedes avanzar con las flechas del teclado (← →) o cerrarla cuando quieras con Esc.',
    },
    dash_stats: {
      title: 'Resumen general de tu actividad',
      description:
        'Aquí ves de un vistazo tus clientes activos, el total de recetas y ejercicios disponibles, y los nuevos registros de los últimos 30 días.',
    },
    dash_clients: {
      title: 'Clientes Registrados',
      description:
        'Tu espacio principal de trabajo: revisa formularios médicos, genera planes y recomendaciones con IA, agenda videollamadas y copia tu enlace para registrar nuevos clientes.',
    },
    dash_recipes: {
      title: 'Biblioteca de Recetas',
      description:
        'Explora recetas filtrables por categoría o dificultad, y crea o propón nuevas recetas personalizadas para tus planes nutricionales.',
    },
    dash_exercises: {
      title: 'Biblioteca de Ejercicios',
      description:
        'Consulta ejercicios con instrucciones técnicas, grupos musculares y progresiones, o agrega nuevos ejercicios para tus clientes.',
    },
    dash_circadian: {
      title: 'Biología Circadiana',
      description:
        'Material clínico de referencia con protocolos de luz solar, higiene lumínica nocturna, crononutrición y checklist diario para acompañar a tus clientes.',
    },
    dash_finances: {
      title: 'Finanzas y Cobros',
      description:
        'Controla tus ingresos, pagos de sesiones, estado de tu cuenta de Stripe Connect y el resumen de tu membresía.',
    },
    dash_profile: {
      title: 'Mi Perfil y reactivación de la guía',
      description:
        'Configura tu foto, biografía, zona horaria y tarifa por sesión. Cuando quieras volver a ver esta guía (o la mini-guía de cualquier pantalla), usa el botón azul flotante en la esquina inferior derecha o entra a Mi Perfil.',
    },
    clients_link: {
      title: 'Tu enlace de registro de clientes',
      description:
        'Copia este enlace y envíaselo a tus clientes para que completen su cuestionario de salud y queden asignados automáticamente a tu cuenta.',
    },
    clients_filters: {
      title: 'Buscador y filtros rápidos',
      description:
        'Encuentra rápidamente a cualquier cliente por nombre o correo y ordena tu lista según necesites.',
    },
    clients_list: {
      title: 'Expedientes de clientes',
      description:
        'Pulsa sobre cualquier cliente para abrir su perfil médico completo, generar recomendaciones con IA, gestionar documentos o agendar una videollamada.',
    },
    recipes_create: {
      title: 'Crear o proponer una receta',
      description:
        'Usa este botón para añadir nuevas recetas con ingredientes, macros e instrucciones paso a paso.',
    },
    recipes_filters: {
      title: 'Filtros nutricionales',
      description:
        'Filtra el catálogo por texto, categoría, dificultad o tiempo de preparación para hallar la receta ideal.',
    },
    recipes_grid: {
      title: 'Catálogo de recetas',
      description:
        'Abre cualquier tarjeta para ver el detalle completo, editar o duplicar recetas para tus planes.',
    },
    exercises_create: {
      title: 'Agregar un nuevo ejercicio',
      description:
        'Añade ejercicios con series, repeticiones, equipamiento, grupo muscular e imágenes de apoyo.',
    },
    exercises_filters: {
      title: 'Búsqueda y filtros',
      description:
        'Filtra por categoría, nivel del cliente o grupo muscular para armar rutinas en segundos.',
    },
    exercises_grid: {
      title: 'Catálogo de ejercicios',
      description:
        'Selecciona una tarjeta para consultar la técnica, tiempo bajo tensión y progresiones recomendadas.',
    },
    finances_header: {
      title: 'Resumen financiero',
      description:
        'Consulta tus ingresos acumulados, sesiones cobradas y el estado general de tus pagos.',
    },
    finances_content: {
      title: 'Detalle de cobros y Stripe',
      description:
        'Revisa el historial de transacciones, tu conexión con Stripe Connect y el acceso a tu portal de facturación.',
    },
    profile_info: {
      title: 'Información personal y profesional',
      description:
        'Mantén al día tu foto, título profesional, especialidades y zona horaria para que las videollamadas se agenden con tu hora correcta.',
    },
    profile_stripe: {
      title: 'Stripe Connect y tarifa por sesión',
      description:
        'Conecta tu cuenta bancaria con Stripe y define cuánto deseas cobrar a tus clientes por sesión.',
    },
    profile_tour: {
      title: 'Reactivar guía interactiva',
      description:
        'Aquí puedes volver a lanzar esta guía cuando quieras. Recuerda que también tienes el botón flotante en la esquina inferior derecha en cualquier pantalla.',
    },
  },
};

const EN: TourLocaleBundle = {
  ui: {
    fabActivate: 'Start interactive guide',
    fabDeactivate: 'Close guide',
    stepCounter: (c, t) => `Step ${c} of ${t}`,
    prevBtn: 'Back',
    nextBtn: 'Next',
    startBtn: 'Start guide',
    finishBtn: 'Finish',
    skipBtn: 'Skip guide',
    keyboardHint: 'Keyboard: ← → to navigate · Esc to close',
    profileSectionTitle: 'Interactive dashboard guide',
    profileSectionDesc:
      'Replay the step-by-step walkthrough anytime to review each section. You can also toggle it on any screen using the floating button in the bottom-right corner.',
    profileStartHomeBtn: 'Start full guide from Home',
    profileStartHereBtn: 'Show guide for this page',
  },
  steps: {
    dash_welcome: {
      title: 'Welcome to your advisor dashboard!',
      description:
        'In less than a minute we will walk you through every key section so you can start working with your clients right away. Use arrow keys (← →) to move or press Esc anytime to close.',
    },
    dash_stats: {
      title: 'Activity overview',
      description:
        'See your total clients, available recipes and exercises, and recent 30-day activity at a glance.',
    },
    dash_clients: {
      title: 'Registered Clients',
      description:
        'Your main workspace: review health forms, generate AI plans, schedule video calls, and copy your client registration link.',
    },
    dash_recipes: {
      title: 'Recipe Library',
      description:
        'Browse filterable nutrition recipes and create or propose new ones for your client meal plans.',
    },
    dash_exercises: {
      title: 'Exercise Library',
      description:
        'Explore exercises with form cues, muscle groups, and progressions, or add your own exercises.',
    },
    dash_circadian: {
      title: 'Circadian Biology',
      description:
        'Reference library with sunlight, evening light hygiene, chrononutrition protocols, and daily checklists.',
    },
    dash_finances: {
      title: 'Finances & Payouts',
      description:
        'Track your revenue, session payments, Stripe Connect status, and membership details.',
    },
    dash_profile: {
      title: 'My Profile & re-opening the guide',
      description:
        'Update your photo, bio, timezone, and session rate. Replay this guide anytime via the floating button at the bottom-right corner or from My Profile.',
    },
    clients_link: {
      title: 'Client registration link',
      description:
        'Copy and share this link so your clients complete their health intake form and get linked directly to your account.',
    },
    clients_filters: {
      title: 'Search & quick filters',
      description:
        'Find any client by name or email and sort your roster in seconds.',
    },
    clients_list: {
      title: 'Client profiles',
      description:
        'Open any card to inspect the full health record, generate AI recommendations, manage files, or launch a video call.',
    },
    recipes_create: {
      title: 'Create or propose a recipe',
      description:
        'Add new recipes with ingredients, macros, categories, and step-by-step instructions.',
    },
    recipes_filters: {
      title: 'Nutrition filters',
      description:
        'Filter by keyword, category, difficulty, or prep time to find the right recipe fast.',
    },
    recipes_grid: {
      title: 'Recipe catalog',
      description:
        'Click any card to view full details, edit, or reuse recipes in your nutrition plans.',
    },
    exercises_create: {
      title: 'Add a new exercise',
      description:
        'Create exercises with sets, reps, equipment, target muscles, and reference images.',
    },
    exercises_filters: {
      title: 'Search & filters',
      description:
        'Narrow down exercises by category, client level, or muscle group.',
    },
    exercises_grid: {
      title: 'Exercise catalog',
      description:
        'Select any exercise to view technique notes, tempo, and progressions.',
    },
    finances_header: {
      title: 'Financial summary',
      description:
        'Monitor total revenue, completed sessions, and payout status.',
    },
    finances_content: {
      title: 'Transactions & Stripe Connect',
      description:
        'Review payment history, connect Stripe for payouts, and manage your billing portal.',
    },
    profile_info: {
      title: 'Personal & professional info',
      description:
        'Keep your photo, title, specialties, and timezone up to date for accurate session scheduling.',
    },
    profile_stripe: {
      title: 'Stripe Connect & session rate',
      description:
        'Connect your payout account and set your custom per-session client fee.',
    },
    profile_tour: {
      title: 'Replay interactive guide',
      description:
        'Restart the walkthrough here anytime, or use the floating button in the bottom-right corner on any screen.',
    },
  },
};

const FR: TourLocaleBundle = {
  ui: {
    fabActivate: 'Activer le guide interactif',
    fabDeactivate: 'Fermer le guide',
    stepCounter: (c, t) => `Étape ${c} sur ${t}`,
    prevBtn: 'Précédent',
    nextBtn: 'Suivant',
    startBtn: 'Démarrer le guide',
    finishBtn: 'Terminer',
    skipBtn: 'Ignorer',
    keyboardHint: 'Clavier : ← → pour naviguer · Échap pour fermer',
    profileSectionTitle: 'Guide interactif du tableau de bord',
    profileSectionDesc:
      'Relancez le tutoriel pas à pas à tout moment. Vous pouvez aussi l’activer ou le fermer sur chaque écran via le bouton flottant en bas à droite.',
    profileStartHomeBtn: 'Lancer le guide depuis l’accueil',
    profileStartHereBtn: 'Voir le guide de cette page',
  },
  steps: {
    dash_welcome: {
      title: 'Bienvenue sur votre espace conseiller !',
      description:
        'En moins d’une minute, découvrez chaque section clé pour accompagner vos clients. Utilisez les flèches (← →) ou Échap pour fermer à tout moment.',
    },
    dash_stats: {
      title: 'Vue d’ensemble',
      description:
        'Consultez vos clients actifs, les recettes, les exercices et l’activité des 30 derniers jours.',
    },
    dash_clients: {
      title: 'Clients enregistrés',
      description:
        'Consultez les bilans de santé, générez des recommandations IA, planifiez des appels vidéo et copiez votre lien d’inscription client.',
    },
    dash_recipes: {
      title: 'Bibliothèque de recettes',
      description:
        'Filtrez les recettes par catégorie ou difficulté et créez de nouvelles propositions nutritionnelles.',
    },
    dash_exercises: {
      title: 'Bibliothèque d’exercices',
      description:
        'Explorez les exercices détaillés par groupe musculaire ou ajoutez vos propres exercices.',
    },
    dash_circadian: {
      title: 'Biologie circadienne',
      description:
        'Ressources cliniques sur la lumière, le sommeil, la chrononutrition et les checklists quotidiennes.',
    },
    dash_finances: {
      title: 'Finances et paiements',
      description:
        'Suivez vos revenus, paiements Stripe Connect et l’état de votre abonnement.',
    },
    dash_profile: {
      title: 'Mon profil et réactivation du guide',
      description:
        'Configurez votre photo, fuseau horaire et tarif par séance. Réactivez le guide via le bouton flottant en bas à droite ou depuis Mon profil.',
    },
    clients_link: {
      title: 'Lien d’inscription client',
      description:
        'Partagez ce lien pour que vos clients remplissent leur formulaire de santé et soient associés à votre compte.',
    },
    clients_filters: {
      title: 'Recherche et filtres',
      description: 'Trouvez rapidement un client par nom ou e-mail.',
    },
    clients_list: {
      title: 'Dossiers clients',
      description:
        'Ouvrez une fiche pour voir l’historique complet, les recommandations IA et les appels vidéo.',
    },
    recipes_create: {
      title: 'Créer ou proposer une recette',
      description: 'Ajoutez de nouvelles recettes avec ingrédients, macros et étapes.',
    },
    recipes_filters: {
      title: 'Filtres nutritionnels',
      description: 'Filtrez par catégorie, difficulté ou temps de préparation.',
    },
    recipes_grid: {
      title: 'Catalogue de recettes',
      description: 'Cliquez sur une carte pour consulter les détails complets.',
    },
    exercises_create: {
      title: 'Ajouter un exercice',
      description: 'Créez un exercice avec séries, répétitions, matériel et visuels.',
    },
    exercises_filters: {
      title: 'Recherche et filtres',
      description: 'Filtrez par niveau, catégorie ou groupe musculaire.',
    },
    exercises_grid: {
      title: 'Catalogue d’exercices',
      description: 'Ouvrez une fiche pour consulter la technique et les progressions.',
    },
    finances_header: {
      title: 'Résumé financier',
      description: 'Visualisez vos revenus cumulés et vos séances payées.',
    },
    finances_content: {
      title: 'Transactions et Stripe',
      description: 'Consultez l’historique des paiements et votre compte Stripe Connect.',
    },
    profile_info: {
      title: 'Profil personnel et professionnel',
      description: 'Mettez à jour votre photo, bio, spécialités et fuseau horaire.',
    },
    profile_stripe: {
      title: 'Stripe Connect et tarif',
      description: 'Connectez votre compte Stripe et définissez votre tarif par séance.',
    },
    profile_tour: {
      title: 'Relancer le guide interactif',
      description: 'Relancez le tutoriel ici ou via le bouton flottant en bas à droite.',
    },
  },
};

const IT: TourLocaleBundle = {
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
    profileSectionTitle: 'Guida interattiva del pannello',
    profileSectionDesc:
      'Rivedi il tutorial passo dopo passo quando vuoi. Puoi anche attivarlo o disattivarlo da qualsiasi schermata con il pulsante in basso a destra.',
    profileStartHomeBtn: 'Avvia guida dalla Home',
    profileStartHereBtn: 'Guida di questa schermata',
  },
  steps: {
    dash_welcome: {
      title: 'Benvenuto nella tua area consulente!',
      description:
        'In meno di un minuto ti mostreremo ogni sezione principale per iniziare con i tuoi clienti. Usa le frecce (← →) o Esc per chiudere quando vuoi.',
    },
    dash_stats: {
      title: 'Riepilogo attività',
      description:
        'Controlla a colpo d’occhio clienti, ricette, esercizi disponibili e nuovi iscritti degli ultimi 30 giorni.',
    },
    dash_clients: {
      title: 'Clienti Registrati',
      description:
        'Consulta i questionari medici, genera piani con IA, programma videochiamate e copia il link per invitare nuovi clienti.',
    },
    dash_recipes: {
      title: 'Libreria Ricette',
      description:
        'Filtra ricette nutrizionali per categoria o difficoltà e crea nuove proposte per i tuoi piani.',
    },
    dash_exercises: {
      title: 'Libreria Esercizi',
      description:
        'Esplora gli esercizi con istruzioni tecniche e gruppi muscolari oppure aggiungine di nuovi.',
    },
    dash_circadian: {
      title: 'Biologia Circadiana',
      description:
        'Materiale clinico di riferimento su luce solare, igiene serale, crononutrizione e checklist giornaliera.',
    },
    dash_finances: {
      title: 'Finanze e Pagamenti',
      description:
        'Monitora entrate, pagamenti delle sessioni, Stripe Connect e stato dell’abbonamento.',
    },
    dash_profile: {
      title: 'Il mio profilo e riattivazione guida',
      description:
        'Aggiorna foto, fuso orario e tariffa per sessione. Riattiva la guida dal pulsante in basso a destra o da Il mio profilo.',
    },
    clients_link: {
      title: 'Link di registrazione clienti',
      description:
        'Condividi questo link affinché i tuoi clienti compilino il modulo medico e vengano collegati al tuo account.',
    },
    clients_filters: {
      title: 'Ricerca e filtri',
      description: 'Trova rapidamente qualsiasi cliente per nome o email.',
    },
    clients_list: {
      title: 'Schede clienti',
      description:
        'Apri una scheda per vedere il profilo medico completo, le raccomandazioni IA e le videochiamate.',
    },
    recipes_create: {
      title: 'Crea o proponi una ricetta',
      description: 'Aggiungi ricette con ingredienti, macro e passaggi dettagliati.',
    },
    recipes_filters: {
      title: 'Filtri nutrizionali',
      description: 'Filtra per categoria, difficoltà o tempo di preparazione.',
    },
    recipes_grid: {
      title: 'Catalogo ricette',
      description: 'Seleziona una scheda per consultare tutti i dettagli.',
    },
    exercises_create: {
      title: 'Aggiungi esercizio',
      description: 'Inserisci esercizi con serie, ripetizioni, attrezzatura e immagini.',
    },
    exercises_filters: {
      title: 'Ricerca e filtri',
      description: 'Filtra per categoria, livello o gruppo muscolare.',
    },
    exercises_grid: {
      title: 'Catalogo esercizi',
      description: 'Apri una scheda per consultare tecnica e progressioni.',
    },
    finances_header: {
      title: 'Riepilogo finanziario',
      description: 'Controlla entrate totali e stato dei pagamenti.',
    },
    finances_content: {
      title: 'Transazioni e Stripe',
      description: 'Verifica la cronologia dei pagamenti e il collegamento Stripe Connect.',
    },
    profile_info: {
      title: 'Informazioni personali',
      description: 'Mantieni aggiornati foto, biografia, specialità e fuso orario.',
    },
    profile_stripe: {
      title: 'Stripe Connect e tariffa',
      description: 'Collega Stripe e imposta il prezzo per ogni sessione.',
    },
    profile_tour: {
      title: 'Riattiva guida interattiva',
      description: 'Rilancia la guida da qui o dal pulsante flottante in basso a destra.',
    },
  },
};

const PT: TourLocaleBundle = {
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
    profileSectionTitle: 'Guia interativo do painel',
    profileSectionDesc:
      'Refaça o tutorial passo a passo sempre que precisar. Você também pode ativá-lo ou desativá-lo em qualquer tela pelo botão flutuante no canto inferior direito.',
    profileStartHomeBtn: 'Iniciar guia pelo Início',
    profileStartHereBtn: 'Ver guia desta tela',
  },
  steps: {
    dash_welcome: {
      title: 'Bem-vindo ao seu painel de consultor!',
      description:
        'Em menos de um minuto mostraremos cada seção principal para você começar com seus clientes. Use as setas (← →) ou Esc para fechar quando quiser.',
    },
    dash_stats: {
      title: 'Resumo da atividade',
      description:
        'Acompanhe clientes ativos, receitas, exercícios disponíveis e novos cadastros nos últimos 30 dias.',
    },
    dash_clients: {
      title: 'Clientes Registrados',
      description:
        'Veja formulários de saúde, gere recomendações com IA, agende videochamadas e copie seu link de cadastro de clientes.',
    },
    dash_recipes: {
      title: 'Biblioteca de Receitas',
      description:
        'Filtre receitas por categoria ou dificuldade e crie ou proponha novas receitas para seus planos.',
    },
    dash_exercises: {
      title: 'Biblioteca de Exercícios',
      description:
        'Consulte exercícios com técnica, grupos musculares e progressões, ou adicione novos.',
    },
    dash_circadian: {
      title: 'Biologia Circadiana',
      description:
        'Protocolos clínicos de luz solar, higiene noturna, crononutrição e checklist diário.',
    },
    dash_finances: {
      title: 'Finanças e Pagamentos',
      description:
        'Controle seus ganhos, pagamentos de sessões, Stripe Connect e assinatura.',
    },
    dash_profile: {
      title: 'Meu Perfil e reativação do guia',
      description:
        'Configure foto, fuso horário e valor da sessão. Reative o guia pelo botão flutuante no canto inferior direito ou em Meu Perfil.',
    },
    clients_link: {
      title: 'Link de cadastro de clientes',
      description:
        'Compartilhe este link para que seus clientes preencham o formulário e fiquem vinculados à sua conta.',
    },
    clients_filters: {
      title: 'Busca e filtros',
      description: 'Localize qualquer cliente por nome ou e-mail rapidamente.',
    },
    clients_list: {
      title: 'Perfis de clientes',
      description:
        'Clique em um cliente para abrir o histórico completo, gerar recomendações IA ou iniciar videochamadas.',
    },
    recipes_create: {
      title: 'Criar ou propor receita',
      description: 'Adicione novas receitas com ingredientes, macros e modo de preparo.',
    },
    recipes_filters: {
      title: 'Filtros nutricionais',
      description: 'Filtre por categoria, dificuldade ou tempo de preparo.',
    },
    recipes_grid: {
      title: 'Catálogo de receitas',
      description: 'Abra qualquer cartão para ver detalhes completos.',
    },
    exercises_create: {
      title: 'Adicionar exercício',
      description: 'Cadastre exercícios com séries, repetições, equipamentos e imagens.',
    },
    exercises_filters: {
      title: 'Busca e filtros',
      description: 'Filtre por nível, categoria ou grupo muscular.',
    },
    exercises_grid: {
      title: 'Catálogo de exercícios',
      description: 'Clique em um cartão para conferir técnica e progressões.',
    },
    finances_header: {
      title: 'Resumo financeiro',
      description: 'Acompanhe receitas acumuladas e status de pagamentos.',
    },
    finances_content: {
      title: 'Transações e Stripe',
      description: 'Veja o histórico de cobranças e sua conexão Stripe Connect.',
    },
    profile_info: {
      title: 'Dados pessoais e profissionais',
      description: 'Atualize foto, bio, especialidades e fuso horário.',
    },
    profile_stripe: {
      title: 'Stripe Connect e valor da sessão',
      description: 'Conecte o Stripe e defina o valor cobrado por sessão.',
    },
    profile_tour: {
      title: 'Reativar guia interativo',
      description: 'Inicie o guia novamente por aqui ou pelo botão flutuante no canto inferior direito.',
    },
  },
};

const DE: TourLocaleBundle = {
  ui: {
    fabActivate: 'Interaktive Anleitung starten',
    fabDeactivate: 'Anleitung schließen',
    stepCounter: (c, t) => `Schritt ${c} von ${t}`,
    prevBtn: 'Zurück',
    nextBtn: 'Weiter',
    startBtn: 'Anleitung starten',
    finishBtn: 'Fertig',
    skipBtn: 'Überspringen',
    keyboardHint: 'Tastatur: ← → zum Navigieren · Esc zum Schließen',
    profileSectionTitle: 'Interaktive Dashboard-Anleitung',
    profileSectionDesc:
      'Starte den Rundgang jederzeit erneut. Du kannst ihn auch auf jeder Seite über den schwebenden Button unten rechts ein- oder ausschalten.',
    profileStartHomeBtn: 'Gesamte Anleitung ab Startseite',
    profileStartHereBtn: 'Anleitung für diese Seite',
  },
  steps: {
    dash_welcome: {
      title: 'Willkommen in deinem Berater-Dashboard!',
      description:
        'In weniger als einer Minute zeigen wir dir jeden wichtigen Bereich. Nutze die Pfeiltasten (← →) zum Navigieren oder Esc zum Schließen.',
    },
    dash_stats: {
      title: 'Aktivitätsübersicht',
      description:
        'Sieh auf einen Blick deine Klienten, Rezepte, Übungen und neue Registrierungen der letzten 30 Tage.',
    },
    dash_clients: {
      title: 'Registrierte Klienten',
      description:
        'Prüfe Gesundheitsformulare, erstelle KI-Empfehlungen, plane Videocalls und kopiere deinen Klienten-Registrierungslink.',
    },
    dash_recipes: {
      title: 'Rezeptbibliothek',
      description:
        'Filtere Rezepte nach Kategorie oder Schwierigkeit und erstelle neue Ernährungsvorschläge.',
    },
    dash_exercises: {
      title: 'Übungsbibliothek',
      description:
        'Entdecke Übungen mit Technikhinweisen und Muskelgruppen oder füge eigene Übungen hinzu.',
    },
    dash_circadian: {
      title: 'Zirkadiane Biologie',
      description:
        'Klinische Protokolle zu Sonnenlicht, Abendlichthygiene, Chrononutrition und Tages-Checklist.',
    },
    dash_finances: {
      title: 'Finanzen & Auszahlungen',
      description:
        'Behalte Einnahmen, Sitzungszahlungen, Stripe Connect und Mitgliedschaft im Blick.',
    },
    dash_profile: {
      title: 'Mein Profil & Anleitung neu starten',
      description:
        'Bearbeite Foto, Zeitzone und Sitzungspreis. Starte die Anleitung jederzeit über den Button unten rechts oder in Mein Profil.',
    },
    clients_link: {
      title: 'Klienten-Registrierungslink',
      description:
        'Teile diesen Link, damit Klienten ihren Gesundheitsbogen ausfüllen und direkt deinem Konto zugeordnet werden.',
    },
    clients_filters: {
      title: 'Suche & Filter',
      description: 'Finde Klienten schnell nach Name oder E-Mail.',
    },
    clients_list: {
      title: 'Klientenakten',
      description:
        'Öffne eine Karte für die vollständige Akte, KI-Empfehlungen oder Videocalls.',
    },
    recipes_create: {
      title: 'Rezept erstellen',
      description: 'Füge neue Rezepte mit Zutaten, Makros und Schritten hinzu.',
    },
    recipes_filters: {
      title: 'Ernährungsfilter',
      description: 'Filtere nach Kategorie, Schwierigkeit oder Zubereitungszeit.',
    },
    recipes_grid: {
      title: 'Rezeptkatalog',
      description: 'Klicke auf eine Karte, um alle Details anzuzeigen.',
    },
    exercises_create: {
      title: 'Übung hinzufügen',
      description: 'Erstelle Übungen mit Sätzen, Wiederholungen, Ausrüstung und Bildern.',
    },
    exercises_filters: {
      title: 'Suche & Filter',
      description: 'Filtere nach Level, Kategorie oder Muskelgruppe.',
    },
    exercises_grid: {
      title: 'Übungskatalog',
      description: 'Wähle eine Übung für Technikhinweise und Progressionen.',
    },
    finances_header: {
      title: 'Finanzübersicht',
      description: 'Überprüfe Gesamteinnahmen und Zahlungsstatus.',
    },
    finances_content: {
      title: 'Transaktionen & Stripe',
      description: 'Sieh dir Zahlungsverlauf und Stripe-Connect-Verbindung an.',
    },
    profile_info: {
      title: 'Persönliche & berufliche Daten',
      description: 'Halte Foto, Bio, Fachgebiete und Zeitzone aktuell.',
    },
    profile_stripe: {
      title: 'Stripe Connect & Sitzungspreis',
      description: 'Verbinde Stripe und lege deinen Preis pro Sitzung fest.',
    },
    profile_tour: {
      title: 'Interaktive Anleitung neu starten',
      description: 'Starte die Anleitung hier oder über den Button unten rechts.',
    },
  },
};

export const TOUR_BUNDLES: Record<TourLocale, TourLocaleBundle> = {
  es: ES,
  en: EN,
  fr: FR,
  it: IT,
  pt: PT,
  de: DE,
};
