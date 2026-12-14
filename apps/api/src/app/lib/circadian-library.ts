// apps/api/src/app/lib/circadian-library.ts
// Lógica central, allowlists, cálculo de adherencia/rachas y validación Zod
// para la Biblioteca Avanzada de Biología Circadiana (exclusiva Plan 2 y Plan 3).

import { z } from 'zod';
import { DEFAULT_COACH_TIMEZONE, isValidTimeZone } from './timezone';

export const CIRCADIAN_LESSON_IDS = [
  'intro',
  'mod1',
  'mod2',
  'mod3',
  'mod4',
  'mod5',
] as const;

export type CircadianLessonId = (typeof CIRCADIAN_LESSON_IDS)[number];

export const CIRCADIAN_BLOCK_IDS = [
  'morning',
  'midday',
  'sunset',
  'night',
] as const;

export type CircadianBlockId = (typeof CIRCADIAN_BLOCK_IDS)[number];

export const CIRCADIAN_CHECKLIST_ITEM_IDS = [
  'morning_sun',
  'morning_water',
  'morning_movement',
  'morning_breakfast',
  'midday_sun',
  'midday_meal',
  'midday_hydration',
  'sunset_gaze',
  'sunset_fasting',
  'sunset_fluids',
  'night_lights',
  'night_blockers',
  'night_shower',
  'night_bedroom',
] as const;

export type CircadianChecklistItemId = (typeof CIRCADIAN_CHECKLIST_ITEM_IDS)[number];

export const CIRCADIAN_BLOCK_ITEMS: Readonly<Record<CircadianBlockId, readonly CircadianChecklistItemId[]>> = {
  morning: ['morning_sun', 'morning_water', 'morning_movement', 'morning_breakfast'],
  midday: ['midday_sun', 'midday_meal', 'midday_hydration'],
  sunset: ['sunset_gaze', 'sunset_fasting', 'sunset_fluids'],
  night: ['night_lights', 'night_blockers', 'night_shower', 'night_bedroom'],
};

export const MAX_CIRCADIAN_DAILY_LOGS = 90;
// Un día cuenta para la racha circadiana cuando se ejecuta al menos el 50% del protocolo (7 de 14 acciones).
export const STREAK_MIN_ITEMS_THRESHOLD = 7;

const LESSON_SET = new Set<string>(CIRCADIAN_LESSON_IDS);
const ITEM_SET = new Set<string>(CIRCADIAN_CHECKLIST_ITEM_IDS);
const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export interface StoredCircadianDailyLog {
  dateKey: string;
  completedItems: string[];
  updatedAt?: Date | string;
}

export interface StoredCircadianProgress {
  completedLessons?: string[];
  dailyLogs?: StoredCircadianDailyLog[];
}

export interface CircadianDaySummary {
  dateKey: string;
  completedItems: CircadianChecklistItemId[];
  completedCount: number;
  totalCount: number;
  pct: number;
  completedBlocks: CircadianBlockId[];
}

export interface CircadianProgressSummary {
  completedLessons: CircadianLessonId[];
  completedLessonsCount: number;
  totalLessonsCount: number;
  todayDateKey: string;
  todayItems: CircadianChecklistItemId[];
  todayCompletedCount: number;
  todayTotalCount: number;
  todayPct: number;
  todayCompletedBlocks: CircadianBlockId[];
  streakDays: number;
  weeklyAdherencePct: number;
  recentDays: CircadianDaySummary[];
}

export function getLocalDateKey(timezone?: string | null, date: Date = new Date()): string {
  const safeTz = isValidTimeZone(timezone) ? timezone.trim() : DEFAULT_COACH_TIMEZONE;
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: safeTz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);
    const year = parts.find((p) => p.type === 'year')?.value;
    const month = parts.find((p) => p.type === 'month')?.value;
    const day = parts.find((p) => p.type === 'day')?.value;
    if (year && month && day) {
      return `${year}-${month}-${day}`;
    }
  } catch {
    // Fallback UTC
  }
  return date.toISOString().slice(0, 10);
}

function parseDateKeyToUtcNoonMs(dateKey: string): number | null {
  if (!DATE_KEY_REGEX.test(dateKey)) return null;
  const [yStr, mStr, dStr] = dateKey.split('-');
  const year = Number(yStr);
  const month = Number(mStr);
  const day = Number(dStr);
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return null;
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const dt = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() !== month - 1 ||
    dt.getUTCDate() !== day
  ) {
    return null;
  }
  return dt.getTime();
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const baseMs = parseDateKeyToUtcNoonMs(dateKey);
  const safeMs = baseMs ?? Date.now();
  const shifted = new Date(safeMs + deltaDays * 24 * 60 * 60 * 1000);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isDateKeyWithinWindow(
  candidateKey: string,
  todayDateKey: string,
  maxPastDays = 14,
  maxFutureDays = 0
): boolean {
  const candidateMs = parseDateKeyToUtcNoonMs(candidateKey);
  const todayMs = parseDateKeyToUtcNoonMs(todayDateKey);
  if (candidateMs === null || todayMs === null) return false;
  const diffDays = Math.round((candidateMs - todayMs) / (24 * 60 * 60 * 1000));
  return diffDays >= -maxPastDays && diffDays <= maxFutureDays;
}

export function sanitizeCompletedLessons(raw?: unknown): CircadianLessonId[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<CircadianLessonId>();
  for (const id of raw) {
    if (typeof id === 'string' && LESSON_SET.has(id)) {
      seen.add(id as CircadianLessonId);
    }
  }
  return CIRCADIAN_LESSON_IDS.filter((id) => seen.has(id));
}

export function sanitizeCompletedItems(raw?: unknown): CircadianChecklistItemId[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<CircadianChecklistItemId>();
  for (const id of raw) {
    if (typeof id === 'string' && ITEM_SET.has(id)) {
      seen.add(id as CircadianChecklistItemId);
    }
  }
  return CIRCADIAN_CHECKLIST_ITEM_IDS.filter((id) => seen.has(id));
}

function getCompletedBlocksForItems(items: readonly CircadianChecklistItemId[]): CircadianBlockId[] {
  const itemSet = new Set<CircadianChecklistItemId>(items);
  return CIRCADIAN_BLOCK_IDS.filter((blockId) =>
    CIRCADIAN_BLOCK_ITEMS[blockId].every((itemId) => itemSet.has(itemId))
  );
}

export function computeCircadianProgressSummary(
  rawProgress: StoredCircadianProgress | null | undefined,
  todayDateKey: string
): CircadianProgressSummary {
  const completedLessons = sanitizeCompletedLessons(rawProgress?.completedLessons);
  const totalCount = CIRCADIAN_CHECKLIST_ITEM_IDS.length;

  const logMap = new Map<string, CircadianChecklistItemId[]>();
  if (Array.isArray(rawProgress?.dailyLogs)) {
    for (const entry of rawProgress.dailyLogs) {
      if (entry && typeof entry.dateKey === 'string' && DATE_KEY_REGEX.test(entry.dateKey)) {
        logMap.set(entry.dateKey, sanitizeCompletedItems(entry.completedItems));
      }
    }
  }

  const todayItems = logMap.get(todayDateKey) || [];
  const todayCompletedCount = todayItems.length;
  const todayPct = Math.round((todayCompletedCount / totalCount) * 100);
  const todayCompletedBlocks = getCompletedBlocksForItems(todayItems);

  // Últimos 7 días ordenados cronológicamente (hace 6 días → hoy)
  const recentDays: CircadianDaySummary[] = [];
  let sum7Completed = 0;
  for (let offset = -6; offset <= 0; offset++) {
    const dk = shiftDateKey(todayDateKey, offset);
    const items = logMap.get(dk) || [];
    sum7Completed += items.length;
    recentDays.push({
      dateKey: dk,
      completedItems: items,
      completedCount: items.length,
      totalCount,
      pct: Math.round((items.length / totalCount) * 100),
      completedBlocks: getCompletedBlocksForItems(items),
    });
  }

  const weeklyAdherencePct = Math.round((sum7Completed / (7 * totalCount)) * 100);

  // Racha de días consecutivos con >= STREAK_MIN_ITEMS_THRESHOLD acciones
  // Si hoy aún no alcanza el umbral, mantenemos viva la racha alcanzada hasta ayer.
  let streakDays = 0;
  let cursorOffset = todayCompletedCount >= STREAK_MIN_ITEMS_THRESHOLD ? 0 : -1;
  while (streakDays < MAX_CIRCADIAN_DAILY_LOGS) {
    const dk = shiftDateKey(todayDateKey, cursorOffset);
    const count = (logMap.get(dk) || []).length;
    if (count >= STREAK_MIN_ITEMS_THRESHOLD) {
      streakDays++;
      cursorOffset--;
    } else {
      break;
    }
  }

  return {
    completedLessons,
    completedLessonsCount: completedLessons.length,
    totalLessonsCount: CIRCADIAN_LESSON_IDS.length,
    todayDateKey,
    todayItems,
    todayCompletedCount,
    todayTotalCount: totalCount,
    todayPct,
    todayCompletedBlocks,
    streakDays,
    weeklyAdherencePct,
    recentDays,
  };
}

export const circadianMutationSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('toggle_lesson'),
    lessonId: z.enum(CIRCADIAN_LESSON_IDS),
    completed: z.boolean().optional(),
  }),
  z.object({
    action: z.literal('toggle_item'),
    itemId: z.enum(CIRCADIAN_CHECKLIST_ITEM_IDS),
    dateKey: z.string().regex(DATE_KEY_REGEX).optional(),
    completed: z.boolean().optional(),
  }),
  z.object({
    action: z.literal('toggle_block'),
    blockId: z.enum(CIRCADIAN_BLOCK_IDS),
    dateKey: z.string().regex(DATE_KEY_REGEX).optional(),
    completed: z.boolean().optional(),
  }),
]);

export type CircadianMutationInput = z.infer<typeof circadianMutationSchema>;

export function applyCircadianMutation(
  current: StoredCircadianProgress | null | undefined,
  mutation: CircadianMutationInput,
  todayDateKey: string
): { completedLessons: CircadianLessonId[]; dailyLogs: Array<{ dateKey: string; completedItems: CircadianChecklistItemId[]; updatedAt: Date }> } {
  const lessonSet = new Set<CircadianLessonId>(sanitizeCompletedLessons(current?.completedLessons));
  const logsByDate = new Map<string, { completedItems: CircadianChecklistItemId[]; updatedAt: Date }>();

  if (Array.isArray(current?.dailyLogs)) {
    for (const entry of current.dailyLogs) {
      if (entry && typeof entry.dateKey === 'string' && parseDateKeyToUtcNoonMs(entry.dateKey) !== null) {
        const sanitized = sanitizeCompletedItems(entry.completedItems);
        if (sanitized.length > 0) {
          logsByDate.set(entry.dateKey, {
            completedItems: sanitized,
            updatedAt: entry.updatedAt ? new Date(entry.updatedAt) : new Date(),
          });
        }
      }
    }
  }

  if (mutation.action === 'toggle_lesson') {
    const shouldComplete =
      typeof mutation.completed === 'boolean'
        ? mutation.completed
        : !lessonSet.has(mutation.lessonId);
    if (shouldComplete) {
      lessonSet.add(mutation.lessonId);
    } else {
      lessonSet.delete(mutation.lessonId);
    }
  } else if (mutation.action === 'toggle_item') {
    const dk = mutation.dateKey || todayDateKey;
    const currentSet = new Set<CircadianChecklistItemId>(logsByDate.get(dk)?.completedItems || []);
    const shouldComplete =
      typeof mutation.completed === 'boolean'
        ? mutation.completed
        : !currentSet.has(mutation.itemId);
    if (shouldComplete) {
      currentSet.add(mutation.itemId);
    } else {
      currentSet.delete(mutation.itemId);
    }
    const ordered = CIRCADIAN_CHECKLIST_ITEM_IDS.filter((id) => currentSet.has(id));
    if (ordered.length > 0) {
      logsByDate.set(dk, { completedItems: ordered, updatedAt: new Date() });
    } else {
      logsByDate.delete(dk);
    }
  } else if (mutation.action === 'toggle_block') {
    const dk = mutation.dateKey || todayDateKey;
    const currentSet = new Set<CircadianChecklistItemId>(logsByDate.get(dk)?.completedItems || []);
    const blockItems = CIRCADIAN_BLOCK_ITEMS[mutation.blockId];
    const allChecked = blockItems.every((id) => currentSet.has(id));
    const shouldComplete =
      typeof mutation.completed === 'boolean' ? mutation.completed : !allChecked;
    for (const id of blockItems) {
      if (shouldComplete) {
        currentSet.add(id);
      } else {
        currentSet.delete(id);
      }
    }
    const ordered = CIRCADIAN_CHECKLIST_ITEM_IDS.filter((id) => currentSet.has(id));
    if (ordered.length > 0) {
      logsByDate.set(dk, { completedItems: ordered, updatedAt: new Date() });
    } else {
      logsByDate.delete(dk);
    }
  }

  const sortedDailyLogs = Array.from(logsByDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-MAX_CIRCADIAN_DAILY_LOGS)
    .map(([dateKey, val]) => ({
      dateKey,
      completedItems: val.completedItems,
      updatedAt: val.updatedAt,
    }));

  return {
    completedLessons: CIRCADIAN_LESSON_IDS.filter((id) => lessonSet.has(id)),
    dailyLogs: sortedDailyLogs,
  };
}
