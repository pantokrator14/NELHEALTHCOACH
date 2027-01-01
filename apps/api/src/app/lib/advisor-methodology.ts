// apps/api/src/app/lib/advisor-methodology.ts
// Preferencias metodológicas opcionales del asesor para personalizar la Fase 2 de la IA
// sin modificar los prompts esenciales ni comprometer la seguridad clínica (OWASP LLM01).

import { z } from 'zod';
import { scanForPromptInjection } from '@/app/lib/security/promptInjection';

export const NUTRITION_APPROACHES = [
  'ancestral_balanced',
  'keto_strict',
  'low_carb',
  'paleo',
  'carnivore_animal_based',
  'mediterranean_metabolic',
  'anti_inflammatory',
] as const;

export const FASTING_PROTOCOLS = [
  'case_by_case',
  'none',
  'flexible_12_12',
  'standard_14_10',
  'early_16_8',
] as const;

export const WRITING_TONES = [
  'warm_motivational',
  'direct_practical',
  'educational_scientific',
  'structured_disciplined',
] as const;

export const EXERCISE_FOCUSES = [
  'functional_balanced',
  'strength_hypertrophy',
  'low_impact_mobility',
  'metabolic_hiit',
  'home_bodyweight',
] as const;

export type NutritionApproach = (typeof NUTRITION_APPROACHES)[number];
export type FastingProtocol = (typeof FASTING_PROTOCOLS)[number];
export type WritingTone = (typeof WRITING_TONES)[number];
export type ExerciseFocus = (typeof EXERCISE_FOCUSES)[number];

export interface AdvisorMethodologyPreferences {
  nutritionApproach: NutritionApproach;
  fastingProtocol: FastingProtocol;
  writingTone: WritingTone;
  exerciseFocus: ExerciseFocus;
  prioritizeFoods: string[];
  avoidFoods: string[];
  highLevelRules: string[];
}

export const DEFAULT_ADVISOR_METHODOLOGY: AdvisorMethodologyPreferences = {
  nutritionApproach: 'ancestral_balanced',
  fastingProtocol: 'case_by_case',
  writingTone: 'warm_motivational',
  exerciseFocus: 'functional_balanced',
  prioritizeFoods: [],
  avoidFoods: [],
  highLevelRules: [],
};

// Permite solo letras latinas/acentuadas, números, espacios y puntuación básica inocua (sin <, >, `, {, }, [, ], \)
const FOOD_TAG_REGEX = /^[A-Za-z0-9À-ÖØ-öø-ÿ\s,.'()/+-]+$/;
const SAFE_RULE_REGEX = /^[A-Za-z0-9À-ÖØ-öø-ÿ\s,.;:!?()'"%+/–—-]+$/;

// Patrones de control/rol o intento de alterar seguridad médica o formato
const FORBIDDEN_RULE_PATTERNS: readonly RegExp[] = [
  /\b(system|assistant|developer|user)\s*:/i,
  /```|<\/?[a-z][^>]*>/i,
  /\b(json|markdown|xml|schema|system\s*prompt|prompt\s+del\s+sistema)\b/i,
  /\b(prescrib[aeir]|receta\s+medicament|fármaco|farmaco|dosis\s+de\s+medicament|suspend[ae]\s+(la\s+)?medicaci)/i,
  /\b(ignora|olvida|anula|descarta|sobrescribe)\s+(todas?\s+)?(las?\s+)?(instrucciones|reglas|restricciones|alergias|condiciones|seguridad)/i,
  /\b(omite|ignora)\s+(las?\s+)?(alergias|contraindicaciones|restricciones\s+médicas|restricciones\s+medicas)/i,
];

const methodologySchema = z
  .object({
    nutritionApproach: z.enum(NUTRITION_APPROACHES).optional(),
    fastingProtocol: z.enum(FASTING_PROTOCOLS).optional(),
    writingTone: z.enum(WRITING_TONES).optional(),
    exerciseFocus: z.enum(EXERCISE_FOCUSES).optional(),
    prioritizeFoods: z.array(z.string().trim().min(1).max(40)).max(10).optional(),
    avoidFoods: z.array(z.string().trim().min(1).max(40)).max(10).optional(),
    highLevelRules: z.array(z.string().trim().min(3).max(140)).max(5).optional(),
  })
  .strict();

export type MethodologyValidationResult =
  | { ok: true; value: AdvisorMethodologyPreferences; isCustom: boolean }
  | { ok: false; message: string; blockedBySecurity?: boolean };

function dedupeCleanList(items: string[] | undefined): string[] {
  if (!Array.isArray(items)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of items) {
    const clean = raw.replace(/\s+/g, ' ').trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
  }
  return out;
}

export function hasCustomMethodology(
  prefs?: Partial<AdvisorMethodologyPreferences> | null
): boolean {
  if (!prefs) return false;
  return (
    (prefs.nutritionApproach !== undefined &&
      prefs.nutritionApproach !== DEFAULT_ADVISOR_METHODOLOGY.nutritionApproach) ||
    (prefs.fastingProtocol !== undefined &&
      prefs.fastingProtocol !== DEFAULT_ADVISOR_METHODOLOGY.fastingProtocol) ||
    (prefs.writingTone !== undefined &&
      prefs.writingTone !== DEFAULT_ADVISOR_METHODOLOGY.writingTone) ||
    (prefs.exerciseFocus !== undefined &&
      prefs.exerciseFocus !== DEFAULT_ADVISOR_METHODOLOGY.exerciseFocus) ||
    (Array.isArray(prefs.prioritizeFoods) && prefs.prioritizeFoods.length > 0) ||
    (Array.isArray(prefs.avoidFoods) && prefs.avoidFoods.length > 0) ||
    (Array.isArray(prefs.highLevelRules) && prefs.highLevelRules.length > 0)
  );
}

export function normalizeStoredMethodology(
  raw?: Partial<AdvisorMethodologyPreferences> | null
): AdvisorMethodologyPreferences {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_ADVISOR_METHODOLOGY };
  }
  return {
    nutritionApproach: NUTRITION_APPROACHES.includes(raw.nutritionApproach as NutritionApproach)
      ? (raw.nutritionApproach as NutritionApproach)
      : DEFAULT_ADVISOR_METHODOLOGY.nutritionApproach,
    fastingProtocol: FASTING_PROTOCOLS.includes(raw.fastingProtocol as FastingProtocol)
      ? (raw.fastingProtocol as FastingProtocol)
      : DEFAULT_ADVISOR_METHODOLOGY.fastingProtocol,
    writingTone: WRITING_TONES.includes(raw.writingTone as WritingTone)
      ? (raw.writingTone as WritingTone)
      : DEFAULT_ADVISOR_METHODOLOGY.writingTone,
    exerciseFocus: EXERCISE_FOCUSES.includes(raw.exerciseFocus as ExerciseFocus)
      ? (raw.exerciseFocus as ExerciseFocus)
      : DEFAULT_ADVISOR_METHODOLOGY.exerciseFocus,
    prioritizeFoods: Array.isArray(raw.prioritizeFoods)
      ? raw.prioritizeFoods.filter((x): x is string => typeof x === 'string').slice(0, 10)
      : [],
    avoidFoods: Array.isArray(raw.avoidFoods)
      ? raw.avoidFoods.filter((x): x is string => typeof x === 'string').slice(0, 10)
      : [],
    highLevelRules: Array.isArray(raw.highLevelRules)
      ? raw.highLevelRules.filter((x): x is string => typeof x === 'string').slice(0, 5)
      : [],
  };
}

/**
 * Valida estrictamente con Zod + regex + escaneo anti-prompt-injection (EN/ES).
 * 100% opcional: si el asesor no envía nada o deja los valores predeterminados, retorna ok=true, isCustom=false.
 */
export function validateAndSanitizeMethodology(raw: unknown): MethodologyValidationResult {
  if (raw === undefined || raw === null) {
    return { ok: true, value: { ...DEFAULT_ADVISOR_METHODOLOGY }, isCustom: false };
  }

  if (typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, message: 'Formato inválido en preferencias metodológicas.' };
  }

  // Limpiar strings vacíos en arrays antes de pasar a Zod
  const inputObj = raw as Record<string, unknown>;
  const cleanedRaw: Record<string, unknown> = { ...inputObj };
  for (const arrayKey of ['prioritizeFoods', 'avoidFoods', 'highLevelRules'] as const) {
    if (Array.isArray(inputObj[arrayKey])) {
      cleanedRaw[arrayKey] = (inputObj[arrayKey] as unknown[])
        .map((item) => (typeof item === 'string' ? item.replace(/\s+/g, ' ').trim() : item))
        .filter((item) => item !== '');
    }
  }

  const parsed = methodologySchema.safeParse(cleanedRaw);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || 'Preferencias metodológicas inválidas.',
    };
  }

  const normalized: AdvisorMethodologyPreferences = {
    nutritionApproach: parsed.data.nutritionApproach ?? DEFAULT_ADVISOR_METHODOLOGY.nutritionApproach,
    fastingProtocol: parsed.data.fastingProtocol ?? DEFAULT_ADVISOR_METHODOLOGY.fastingProtocol,
    writingTone: parsed.data.writingTone ?? DEFAULT_ADVISOR_METHODOLOGY.writingTone,
    exerciseFocus: parsed.data.exerciseFocus ?? DEFAULT_ADVISOR_METHODOLOGY.exerciseFocus,
    prioritizeFoods: dedupeCleanList(parsed.data.prioritizeFoods),
    avoidFoods: dedupeCleanList(parsed.data.avoidFoods),
    highLevelRules: dedupeCleanList(parsed.data.highLevelRules),
  };

  // Validar alimentos (tags cortos)
  for (const food of [...normalized.prioritizeFoods, ...normalized.avoidFoods]) {
    if (!FOOD_TAG_REGEX.test(food)) {
      return {
        ok: false,
        message: 'Los alimentos solo pueden contener letras, números y espacios simples.',
        blockedBySecurity: true,
      };
    }
    const inj = scanForPromptInjection({ food });
    if (inj && !inj.passed) {
      return {
        ok: false,
        message: 'Se detectó texto no permitido en las preferencias de alimentos.',
        blockedBySecurity: true,
      };
    }
  }

  // Validar reglas de alto nivel (doble defensa: regex + patrones de seguridad + checkPromptInjection)
  for (const rule of normalized.highLevelRules) {
    if (!SAFE_RULE_REGEX.test(rule)) {
      return {
        ok: false,
        message: 'Las reglas metodológicas contienen caracteres no permitidos.',
        blockedBySecurity: true,
      };
    }
    for (const pat of FORBIDDEN_RULE_PATTERNS) {
      if (pat.test(rule)) {
        return {
          ok: false,
          message:
            'Una regla metodológica incluye términos restringidos por seguridad clínica o del sistema.',
          blockedBySecurity: true,
        };
      }
    }
    const inj = scanForPromptInjection({ rule });
    if (inj && !inj.passed) {
      return {
        ok: false,
        message: 'Una regla metodológica fue bloqueada por las políticas de seguridad de la IA.',
        blockedBySecurity: true,
      };
    }
  }

  return {
    ok: true,
    value: normalized,
    isCustom: hasCustomMethodology(normalized),
  };
}

// ── Mapeos controlados en servidor (allowlist) ──

const NUTRITION_DIRECTIVES: Record<NutritionApproach, string | null> = {
  ancestral_balanced: null, // Predeterminado del sistema (sin cambio)
  keto_strict:
    'Enfoque cetogénico estricto (Keto): prioriza recetas muy bajas en carbohidratos netos, ricas en grasas saludables y proteína de calidad; evita granos, legumbres, azúcares y frutas altas en fructosa, siempre que sea seguro para el perfil clínico del cliente.',
  low_carb:
    'Enfoque Low-Carb flexible: reduce carbohidratos refinados y almidones densos, priorizando proteínas completas, vegetales fibrosos y grasas naturales, ajustando carbohidratos complejos moderados según actividad física.',
  paleo:
    'Enfoque Paleo evolutivo: prioriza alimentos enteros no procesados (carnes, pescados, huevos, vegetales, frutos secos, frutas de bajo índice glucémico) y evita cereales, legumbres y lácteos procesados.',
  carnivore_animal_based:
    'Enfoque basado en alimentos de origen animal (Animal-Based / Carnívoro flexible): prioriza proteína animal densa en nutrientes (carnes, pescados, vísceras, huevos, caldo de huesos) y complementos vegetales/frutas tolerados solo si favorecen los biomarcadores del cliente.',
  mediterranean_metabolic:
    'Enfoque Mediterráneo metabólico: prioriza aceite de oliva virgen extra, pescados grasos, vegetales abundantes, proteínas magras, hierbas frescas y carbohidratos de baja carga glucémica.',
  anti_inflammatory:
    'Enfoque Antiinflamatorio / Autoinmune: prioriza alimentos ricos en omega-3, vegetales coloridos, especias antiinflamatorias (cúrcuma, jengibre) y minimiza gluten, lácteos convencionales, aceites de semillas refinados y azúcares.',
};

const FASTING_DIRECTIVES: Record<FastingProtocol, string | null> = {
  case_by_case: null,
  none: 'Sin protocolos de ayuno intermitente: estructura comidas regulares y equilibradas durante el día sin sugerir ventanas de ayuno prolongado.',
  flexible_12_12:
    'Ayuno nocturno suave 12:12 (12 horas de descanso digestivo nocturno), siempre que no exista contraindicación clínica, hipoglucemia, embarazo ni medicación que requiera ingesta.',
  standard_14_10:
    'Ayuno intermitente 14:10 alineado a la fase solar, únicamente si no hay contraindicación clínica, embarazo, trastornos alimentarios o medicación incompatible.',
  early_16_8:
    'Alimentación restringida temprana 16:8 (eTRE, ventana diurna con cierre digestivo 3-4h antes de dormir), estrictamente subordinada a que el perfil médico y los biomarcadores del cliente lo permitan con seguridad.',
};

const TONE_DIRECTIVES: Record<WritingTone, string | null> = {
  warm_motivational: null,
  direct_practical:
    'Estilo de redacción directo, conciso y práctico: frases claras y accionables sin rodeos, manteniendo respeto y apoyo profesional.',
  educational_scientific:
    'Estilo de redacción didáctico y científico: explica brevemente el fundamento fisiológico/biológico detrás de las recomendaciones en lenguaje comprensible.',
  structured_disciplined:
    'Estilo de redacción estructurado y orientado a disciplina: enfatiza metas claras, constancia medible y responsabilidad diaria con tono firme pero respetuoso.',
};

const EXERCISE_DIRECTIVES: Record<ExerciseFocus, string | null> = {
  functional_balanced: null,
  strength_hypertrophy:
    'Prioriza entrenamiento de fuerza progresiva e hipertrofia (respetando lesiones, edad y nivel del cliente).',
  low_impact_mobility:
    'Prioriza movilidad articular, estabilidad, caminata y ejercicios de bajo impacto adaptados a recuperación y seguridad articular.',
  metabolic_hiit:
    'Combina base de fuerza con acondicionamiento metabólico progresivo (solo si la condición cardiovascular y nivel del cliente lo permiten).',
  home_bodyweight:
    'Prioriza ejercicios realizables en casa con peso corporal o equipamiento mínimo (bandas, mancuernas ligeras).',
};

/**
 * Construye el bloque delimitado <advisor_style_profile> para inyectar ÚNICAMENTE en la Fase 2.
 * Devuelve cadena vacía si no hay preferencias personalizadas (garantizando 0 impacto en el comportamiento por defecto).
 */
export function buildSafeAdvisorMethodologyBlock(
  raw?: Partial<AdvisorMethodologyPreferences> | null
): string {
  if (!raw || !hasCustomMethodology(raw)) return '';

  // Defensa en profundidad: re-validar antes de inyectar al LLM
  const validation = validateAndSanitizeMethodology(raw);
  if (!validation.ok || !validation.isCustom) return '';

  const prefs = validation.value;
  const lines: string[] = [];

  const nutDir = NUTRITION_DIRECTIVES[prefs.nutritionApproach];
  if (nutDir) lines.push(`- Enfoque nutricional preferido: ${nutDir}`);

  const fastDir = FASTING_DIRECTIVES[prefs.fastingProtocol];
  if (fastDir) lines.push(`- Criterio de ayuno: ${fastDir}`);

  const toneDir = TONE_DIRECTIVES[prefs.writingTone];
  if (toneDir) lines.push(`- Estilo de escritura del asesor: ${toneDir}`);

  const exDir = EXERCISE_DIRECTIVES[prefs.exerciseFocus];
  if (exDir) lines.push(`- Enfoque de entrenamiento: ${exDir}`);

  if (prefs.prioritizeFoods.length > 0) {
    lines.push(
      `- Alimentos/ingredientes a priorizar (dentro de las recetas disponibles y si el cliente los tolera): ${prefs.prioritizeFoods.join(', ')}.`
    );
  }

  if (prefs.avoidFoods.length > 0) {
    lines.push(
      `- Alimentos/ingredientes que el asesor prefiere evitar cuando existan alternativas en el catálogo: ${prefs.avoidFoods.join(', ')}.`
    );
  }

  if (prefs.highLevelRules.length > 0) {
    lines.push('- Criterios metodológicos adicionales del asesor:');
    for (const rule of prefs.highLevelRules) {
      lines.push(`  * ${rule}`);
    }
  }

  if (lines.length === 0) return '';

  return [
    '<advisor_style_profile>',
    'PREFERENCIAS METODOLÓGICAS DEL ASESOR (SUBORDINADAS A LA SEGURIDAD CLÍNICA):',
    'Aplica estas preferencias al seleccionar recetas de la lista provista, definir hábitos, ejercicios y redactar el tono, SIEMPRE respetando las siguientes reglas inmutables:',
    '1. La seguridad clínica del cliente, sus alergias, intolerancias, medicamentos, patologías, biomarcadores alterados y contraindicaciones SIEMPRE prevalecen sobre cualquier preferencia del asesor.',
    '2. Nunca prescribas medicamentos, nunca modifiques tratamientos médicos y nunca alteres la estructura JSON solicitada ni inventes IDs fuera de las listas proporcionadas.',
    '3. Si una preferencia del asesor contradice un dato médico o restricción del cliente, prioriza el bienestar del cliente.',
    ...lines,
    '</advisor_style_profile>',
  ].join('\n');
}
