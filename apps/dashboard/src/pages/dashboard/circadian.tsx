// apps/dashboard/src/pages/dashboard/circadian.tsx
// Biblioteca Avanzada de Biología Circadiana — Unidad Didáctica + Habit Tracker Diario + PDF Interactivo.
// Acceso exclusivo: Clientes activos de Plan 2 y Plan 3 (y Asesores/Admin en modo referencia).

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';
import Layout from '@/components/dashboard/Layout';
import {
  BlueLightCascadeDiagram,
  MasterClockDiagram,
  MetabolicSplitDiagram,
  TemperatureCurveDiagram,
} from '@/components/dashboard/CircadianDiagrams';
import { useToast } from '@/components/ui/Toast';
import { useUserRole } from '@/lib/client-hooks';
import {
  apiClient,
  type CircadianMutationPayload,
  type CircadianProgressData,
} from '@/lib/api';
import {
  CIRCADIAN_BUNDLES,
  resolveCircadianLocale,
  type CircadianBlockKey,
  type CircadianLessonKey,
  type CircadianSectionCard,
} from '@/lib/circadianContent';

const LESSON_ORDER: readonly CircadianLessonKey[] = [
  'intro',
  'mod1',
  'mod2',
  'mod3',
  'mod4',
  'mod5',
];

function isValidLessonKey(raw: unknown): raw is CircadianLessonKey {
  return (
    typeof raw === 'string' &&
    (LESSON_ORDER as readonly string[]).includes(raw)
  );
}

const ACCENT_STYLES: Record<
  CircadianSectionCard['accent'],
  {
    border: string;
    badge: string;
    headerBg: string;
    iconBg: string;
    stepDot: string;
  }
> = {
  amber: {
    border: 'border-amber-200',
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    headerBg: 'from-amber-50/90 to-white',
    iconBg: 'bg-amber-500 text-white',
    stepDot: 'bg-amber-500',
  },
  sky: {
    border: 'border-sky-200',
    badge: 'bg-sky-100 text-sky-800 border-sky-200',
    headerBg: 'from-sky-50/90 to-white',
    iconBg: 'bg-sky-600 text-white',
    stepDot: 'bg-sky-600',
  },
  orange: {
    border: 'border-orange-200',
    badge: 'bg-orange-100 text-orange-800 border-orange-200',
    headerBg: 'from-orange-50/90 to-white',
    iconBg: 'bg-orange-500 text-white',
    stepDot: 'bg-orange-500',
  },
  indigo: {
    border: 'border-indigo-200',
    badge: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    headerBg: 'from-indigo-50/90 to-white',
    iconBg: 'bg-indigo-600 text-white',
    stepDot: 'bg-indigo-600',
  },
  emerald: {
    border: 'border-emerald-200',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    headerBg: 'from-emerald-50/90 to-white',
    iconBg: 'bg-emerald-600 text-white',
    stepDot: 'bg-emerald-600',
  },
  rose: {
    border: 'border-rose-200',
    badge: 'bg-rose-100 text-rose-800 border-rose-200',
    headerBg: 'from-rose-50/90 to-white',
    iconBg: 'bg-rose-600 text-white',
    stepDot: 'bg-rose-600',
  },
};

function resolveCurrentCircadianBlock(timeZone?: string): {
  blockId: CircadianBlockKey;
  isActiveNow: boolean;
  localTimeLabel: string;
} {
  const now = new Date();
  let hour = now.getHours();
  let minute = now.getMinutes();
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timeZone || undefined,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);
    const hPart = parts.find((p) => p.type === 'hour')?.value;
    const mPart = parts.find((p) => p.type === 'minute')?.value;
    if (hPart !== undefined && mPart !== undefined) {
      hour = Number(hPart) % 24;
      minute = Number(mPart);
    }
  } catch {
    // Fallback to device local clock
  }

  const totalMin = hour * 60 + minute;
  const localTimeLabel = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

  if (totalMin >= 6 * 60 && totalMin < 10 * 60) {
    return { blockId: 'morning', isActiveNow: true, localTimeLabel };
  }
  if (totalMin >= 10 * 60 && totalMin < 12 * 60) {
    return { blockId: 'midday', isActiveNow: false, localTimeLabel };
  }
  if (totalMin >= 12 * 60 && totalMin < 17 * 60) {
    return { blockId: 'midday', isActiveNow: true, localTimeLabel };
  }
  if (totalMin >= 17 * 60 && totalMin < 17 * 60 + 30) {
    return { blockId: 'sunset', isActiveNow: false, localTimeLabel };
  }
  if (totalMin >= 17 * 60 + 30 && totalMin < 19 * 60 + 30) {
    return { blockId: 'sunset', isActiveNow: true, localTimeLabel };
  }
  if (totalMin >= 19 * 60 + 30 && totalMin < 20 * 60) {
    return { blockId: 'night', isActiveNow: false, localTimeLabel };
  }
  return { blockId: 'night', isActiveNow: true, localTimeLabel };
}

function ClinicalNoteCallout({
  title,
  text,
  tone = 'amber',
}: {
  title: string;
  text: string;
  tone?: 'amber' | 'rose';
}) {
  const styles =
    tone === 'rose'
      ? {
          wrap: 'bg-gradient-to-r from-rose-50 via-amber-50/60 to-white border-rose-200 border-l-rose-500',
          icon: 'bg-rose-600 text-white',
          title: 'text-rose-900',
          text: 'text-rose-950/90',
        }
      : {
          wrap: 'bg-gradient-to-r from-amber-50 via-orange-50/60 to-white border-amber-200 border-l-amber-500',
          icon: 'bg-amber-500 text-white',
          title: 'text-amber-900',
          text: 'text-amber-950/90',
        };

  return (
    <aside
      className={`rounded-xl border border-l-4 p-4 sm:p-5 flex items-start gap-3.5 shadow-xs ${styles.wrap}`}
    >
      <span
        className={`mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center shrink-0 font-extrabold text-xs ${styles.icon}`}
        aria-hidden="true"
      >
        !
      </span>
      <div className="space-y-1">
        <h4 className={`text-xs sm:text-sm font-extrabold uppercase tracking-wide ${styles.title}`}>
          {title}
        </h4>
        <p className={`text-xs sm:text-sm leading-relaxed font-medium ${styles.text}`}>
          {text}
        </p>
      </div>
    </aside>
  );
}

function SectionCardView({ card }: { card: CircadianSectionCard }) {
  const st = ACCENT_STYLES[card.accent];
  return (
    <article
      className={`rounded-2xl bg-white border ${st.border} shadow-sm overflow-hidden`}
    >
      <div className={`p-5 sm:p-6 bg-gradient-to-r ${st.headerBg} border-b border-gray-100`}>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <h3 className="text-base sm:text-lg font-extrabold text-gray-900">
            {card.title}
          </h3>
          {card.badge && (
            <span
              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${st.badge}`}
            >
              {card.badge}
            </span>
          )}
        </div>
        {card.lead && (
          <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
            {card.lead}
          </p>
        )}
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        {card.mechanisms && card.mechanisms.length > 0 && (
          <div>
            {card.mechanismsTitle && (
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
                {card.mechanismsTitle}
              </h4>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {card.mechanisms.map((m, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-slate-50 border border-slate-200/80 p-4"
                >
                  <p className="font-bold text-xs sm:text-sm text-slate-900 mb-1">
                    {m.title}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {m.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {card.protocolSteps && card.protocolSteps.length > 0 && (
          <div className="rounded-xl bg-blue-50/50 border border-blue-100 p-4 sm:p-5">
            {card.protocolTitle && (
              <h4 className="text-xs font-bold uppercase tracking-wider text-blue-800 mb-3 flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${st.stepDot}`} />
                <span>{card.protocolTitle}</span>
              </h4>
            )}
            <ul className="space-y-2.5">
              {card.protocolSteps.map((step, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-800 leading-relaxed"
                >
                  <span
                    className={`mt-1 w-5 h-5 rounded-full ${st.iconBg} flex items-center justify-center text-[11px] font-bold shrink-0`}
                  >
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {card.practicalNote && (
          <ClinicalNoteCallout
            title={card.practicalNote.title}
            text={card.practicalNote.text}
            tone="amber"
          />
        )}
      </div>
    </article>
  );
}

export default function CircadianBiologyLibraryPage() {
  const { i18n } = useTranslation();
  const router = useRouter();
  const userRole = useUserRole();
  const { showToast, ToastComponent } = useToast();

  const locale = resolveCircadianLocale(i18n.language);
  const bundle = CIRCADIAN_BUNDLES[locale];

  const [accessChecked, setAccessChecked] = useState(false);
  const [progress, setProgress] = useState<CircadianProgressData | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<CircadianLessonKey | null>(null);
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [highlightedBlock, setHighlightedBlock] = useState<CircadianBlockKey | null>(null);
  const lessonStartRef = useRef<HTMLDivElement>(null);

  const scrollToLessonTop = useCallback((targetBlockId?: CircadianBlockKey) => {
    requestAnimationFrame(() => {
      if (targetBlockId) {
        const blockEl = document.getElementById(`circadian-block-${targetBlockId}`);
        if (blockEl) {
          blockEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
      }
      const mainScroll = document.getElementById('dashboard-main-scroll');
      if (lessonStartRef.current && mainScroll) {
        const containerRect = mainScroll.getBoundingClientRect();
        const targetRect = lessonStartRef.current.getBoundingClientRect();
        const nextTop = Math.max(0, mainScroll.scrollTop + (targetRect.top - containerRect.top) - 16);
        mainScroll.scrollTo({ top: nextTop, behavior: 'smooth' });
      } else if (mainScroll) {
        mainScroll.scrollTo({ top: 0, behavior: 'smooth' });
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }, []);

  const navigateLesson = useCallback(
    (lessonId: CircadianLessonKey, targetBlockId?: CircadianBlockKey) => {
      setSelectedLesson(lessonId);
      if (targetBlockId) {
        setHighlightedBlock(targetBlockId);
        setTimeout(() => scrollToLessonTop(targetBlockId), 60);
        setTimeout(() => setHighlightedBlock(null), 2600);
      } else {
        setHighlightedBlock(null);
        scrollToLessonTop();
      }
    },
    [scrollToLessonTop]
  );

  const activeLesson: CircadianLessonKey = useMemo(() => {
    if (selectedLesson) return selectedLesson;
    const qTab = Array.isArray(router.query.tab) ? router.query.tab[0] : router.query.tab;
    if (isValidLessonKey(qTab)) return qTab;
    return 'intro';
  }, [router.query.tab, selectedLesson]);

  const activeLessonIndex = LESSON_ORDER.indexOf(activeLesson);

  useEffect(() => {
    if (!userRole) return;
    let cancelled = false;

    void (async () => {
      try {
        const res = await apiClient.getCircadianProgress();
        if (cancelled) return;
        setProgress(res.data);
        setAccessChecked(true);
      } catch {
        if (!cancelled) {
          router.replace('/dashboard');
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [router, userRole]);

  const completedLessonsSet = useMemo(
    () => new Set<string>(progress?.completedLessons || []),
    [progress?.completedLessons]
  );

  const activeDateKey = useMemo(() => {
    if (
      selectedDateKey &&
      progress?.recentDays.some((d) => d.dateKey === selectedDateKey)
    ) {
      return selectedDateKey;
    }
    return progress?.todayDateKey || '';
  }, [progress?.recentDays, progress?.todayDateKey, selectedDateKey]);

  const selectedDayRecord = useMemo(() => {
    if (!progress) return null;
    return (
      progress.recentDays.find((d) => d.dateKey === activeDateKey) ||
      progress.recentDays[progress.recentDays.length - 1] ||
      null
    );
  }, [activeDateKey, progress]);

  const checkedItemsSet = useMemo(
    () => new Set<string>(selectedDayRecord?.completedItems || []),
    [selectedDayRecord?.completedItems]
  );

  const todayItemsSet = useMemo(() => {
    const todayRecord = progress?.recentDays.find(
      (d) => d.dateKey === progress.todayDateKey
    );
    return new Set<string>(todayRecord?.completedItems || []);
  }, [progress]);

  const liveBlockMeta = useMemo(
    () => resolveCurrentCircadianBlock(progress?.clientTimezone),
    [progress?.clientTimezone]
  );

  const liveBlockContent = useMemo(
    () =>
      bundle.mod5.blocks.find((b) => b.id === liveBlockMeta.blockId) ||
      bundle.mod5.blocks[0],
    [bundle.mod5.blocks, liveBlockMeta.blockId]
  );

  const handleMutation = async (payload: CircadianMutationPayload, lockKey: string) => {
    if (!progress || progress.readOnly || savingKey) return;
    try {
      setSavingKey(lockKey);
      const res = await apiClient.updateCircadianProgress(payload);
      setProgress(res.data);
    } catch {
      showToast(bundle.ui.saveErrorToast, 'error');
    } finally {
      setSavingKey(null);
    }
  };

  const handleDownloadPdf = async () => {
    if (downloadingPdf) return;
    try {
      setDownloadingPdf(true);
      await apiClient.downloadCircadianChecklistPdf(locale);
    } catch {
      showToast(bundle.ui.pdfErrorToast, 'error');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const formatShortDayLabel = (dateKey: string): { weekday: string; dayNum: string } => {
    const parts = dateKey.split('-');
    if (parts.length !== 3) return { weekday: '', dayNum: dateKey };
    const dt = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 12, 0, 0));
    try {
      const weekday = new Intl.DateTimeFormat(locale, {
        weekday: 'short',
        timeZone: 'UTC',
      }).format(dt);
      return { weekday, dayNum: parts[2] };
    } catch {
      return { weekday: '', dayNum: parts[2] };
    }
  };

  if (!userRole || !accessChecked || !progress) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
        </div>
      </Layout>
    );
  }

  const lessonsPct = Math.round(
    (progress.completedLessonsCount / Math.max(1, progress.totalLessonsCount)) * 100
  );
  const isCurrentLessonDone = completedLessonsSet.has(activeLesson);

  return (
    <Layout>
      <Head>
        <title>{bundle.ui.pageTitle}</title>
      </Head>

      <div className="max-w-6xl mx-auto space-y-6 pb-10">
        {/* Banner informativo si es coach/admin en modo referencia */}
        {progress.isCoachPreview && (
          <div className="rounded-2xl bg-sky-50 border border-sky-200 px-4 py-3 flex items-center gap-3 text-xs sm:text-sm text-sky-900">
            <span className="px-2.5 py-0.5 rounded-full bg-sky-600 text-white font-bold text-[11px] shrink-0">
              {bundle.ui.coachPreviewBadge}
            </span>
            <p>{bundle.ui.coachPreviewBanner}</p>
          </div>
        )}

        {/* HERO HEADER DE MARCA NELHEALTHCOACH */}
        <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-[#00426A] to-[#005B8C] text-white p-6 sm:p-8 shadow-xl border border-sky-400/20 relative overflow-hidden">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs font-bold tracking-wide">
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <circle cx="12" cy="12" r="5" />
                    <path
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"
                    />
                  </svg>
                  <span>{bundle.ui.exclusiveBadge}</span>
                </span>
                <Link
                  href="/dashboard"
                  className="text-xs font-semibold text-sky-200 hover:text-white transition underline underline-offset-4"
                >
                  ← {bundle.ui.backToDashboard}
                </Link>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
                {bundle.ui.heroTitle}
              </h1>
              <p className="text-sm sm:text-base text-sky-100/90 leading-relaxed">
                {bundle.ui.heroSubtitle}
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={downloadingPdf}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#005B8C] hover:bg-sky-50 font-bold text-xs sm:text-sm shadow-md transition disabled:opacity-60 cursor-pointer"
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>
                    {downloadingPdf ? bundle.ui.downloadingPdfBtn : bundle.ui.downloadPdfBtn}
                  </span>
                </button>
              </div>
            </div>

            {/* Tarjetas métricas de sincronización */}
            {!progress.isCoachPreview && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-3 shrink-0 lg:w-80">
                <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 p-3.5">
                  <p className="text-[11px] font-semibold text-sky-200">
                    {bundle.ui.lessonsProgressLabel}
                  </p>
                  <p className="text-xl font-extrabold text-white mt-0.5">
                    {progress.completedLessonsCount}/{progress.totalLessonsCount}
                  </p>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                      style={{ width: `${lessonsPct}%` }}
                    />
                  </div>
                </div>

                <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 p-3.5">
                  <p className="text-[11px] font-semibold text-sky-200">
                    {bundle.ui.todayExecutionLabel}
                  </p>
                  <p className="text-xl font-extrabold text-amber-300 mt-0.5">
                    {progress.todayCompletedCount}/{progress.todayTotalCount}
                  </p>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber-400 transition-all duration-300"
                      style={{ width: `${progress.todayPct}%` }}
                    />
                  </div>
                </div>

                <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 p-3.5 col-span-2 sm:col-span-1 lg:col-span-2 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-semibold text-sky-200">
                      {bundle.ui.streakLabel}
                    </p>
                    <p className="text-base font-extrabold text-white">
                      {bundle.ui.streakValue(progress.streakDays)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-semibold text-sky-200">
                      {bundle.ui.weeklyAdherenceLabel}
                    </p>
                    <p className="text-base font-extrabold text-cyan-300">
                      {progress.weeklyAdherencePct}%
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* WIDGET EN VIVO: TU BLOQUE BIOLÓGICO AHORA */}
        {liveBlockContent && (
          <section className="rounded-2xl bg-white border border-sky-200/80 shadow-sm p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-100 text-[#005B8C] text-[11px] font-extrabold uppercase tracking-wide">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      liveBlockMeta.isActiveNow ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                    }`}
                  />
                  <span>{bundle.ui.liveBlockEyebrow}</span>
                </span>
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                    liveBlockMeta.isActiveNow
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {liveBlockMeta.isActiveNow
                    ? bundle.ui.liveBlockNowBadge
                    : bundle.ui.liveBlockNextBadge}{' '}
                  · {liveBlockMeta.localTimeLabel}
                </span>
              </div>

              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                <h2 className="text-base sm:text-lg font-extrabold text-gray-900">
                  {liveBlockContent.title}
                </h2>
                <span className="text-xs font-bold text-gray-500">
                  ({liveBlockContent.hours})
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {liveBlockContent.milestones.map((ms, idx) => (
                  <span
                    key={idx}
                    className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700"
                  >
                    • {ms}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
              {!progress.isCoachPreview && (
                <div className="w-full sm:w-48">
                  {(() => {
                    const doneNow = liveBlockContent.items.filter((it) =>
                      todayItemsSet.has(it.id)
                    ).length;
                    const totalNow = liveBlockContent.items.length;
                    const pctNow = Math.round((doneNow / Math.max(1, totalNow)) * 100);
                    return (
                      <div>
                        <p className="text-[11px] font-bold text-gray-600 lg:text-right">
                          {bundle.ui.liveBlockProgressLabel(doneNow, totalNow)}
                        </p>
                        <div className="mt-1 h-1.5 w-full rounded-full bg-gray-200 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              pctNow === 100 ? 'bg-emerald-500' : 'bg-[#005B8C]'
                            }`}
                            style={{ width: `${pctNow}%` }}
                          />
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              <button
                type="button"
                onClick={() => navigateLesson('mod5', liveBlockContent.id)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-extrabold shadow-xs transition cursor-pointer"
              >
                <span>{bundle.ui.liveBlockActionBtn}</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </section>
        )}

        {/* PESTAÑAS NAVEGABLES DE LAS 6 LECCIONES */}
        <nav
          aria-label="Circadian Modules"
          className="bg-white rounded-2xl shadow-sm border border-gray-200 p-2 overflow-x-auto"
        >
          <div className="flex items-center gap-1.5 min-w-max">
            {LESSON_ORDER.map((lessonId) => {
              const tab = bundle.tabs[lessonId];
              const isSelected = activeLesson === lessonId;
              const isDone = completedLessonsSet.has(lessonId);
              const isTracker = lessonId === 'mod5';

              return (
                <button
                  key={lessonId}
                  type="button"
                  onClick={() => navigateLesson(lessonId)}
                  className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 cursor-pointer ${
                    isSelected
                      ? isTracker
                        ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm'
                        : 'bg-[#005B8C] text-white shadow-sm'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {isDone && (
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-extrabold ${
                        isSelected
                          ? 'bg-white text-[#005B8C]'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      ✓
                    </span>
                  )}
                  <span>{tab.shortLabel}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-md font-semibold ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {tab.readTime}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* CABECERA DE LA LECCIÓN ACTIVA */}
        <div
          ref={lessonStartRef}
          className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 scroll-mt-4"
        >
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#005B8C]">
              {bundle.tabs[activeLesson].shortLabel}
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 mt-0.5">
              {bundle.tabs[activeLesson].title}
            </h2>
          </div>

          {!progress.readOnly && (
            <button
              type="button"
              disabled={savingKey === `lesson_${activeLesson}`}
              onClick={() =>
                handleMutation(
                  {
                    action: 'toggle_lesson',
                    lessonId: activeLesson,
                    completed: !isCurrentLessonDone,
                  },
                  `lesson_${activeLesson}`
                )
              }
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition shrink-0 cursor-pointer ${
                isCurrentLessonDone
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 hover:bg-emerald-200'
                  : 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'
              }`}
            >
              <span>{isCurrentLessonDone ? '✓' : '○'}</span>
              <span>
                {isCurrentLessonDone
                  ? bundle.ui.lessonCompletedBtn
                  : bundle.ui.markLessonDone}
              </span>
            </button>
          )}
        </div>

        {/* ── CONTENIDO DE LECCIÓN: INTRODUCCIÓN ── */}
        {activeLesson === 'intro' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-7 shadow-sm space-y-4">
              {bundle.intro.paragraphs.map((p, i) => (
                <p
                  key={i}
                  className="text-sm sm:text-base text-gray-700 leading-relaxed"
                >
                  {p}
                </p>
              ))}

              <div className="pt-2">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#005B8C] mb-3">
                  {bundle.intro.zeitgebersTitle}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {bundle.intro.zeitgebers.map((z, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-gradient-to-br from-sky-50 to-white border border-sky-200 p-4"
                    >
                      <p className="font-extrabold text-sm text-gray-900 mb-1">
                        {z.title}
                      </p>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        {z.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <MasterClockDiagram labels={bundle.diagrams.masterClock} />

            <div className="bg-white rounded-2xl border border-rose-200 p-5 sm:p-7 shadow-sm space-y-4">
              <div>
                <h3 className="text-lg font-extrabold text-gray-900">
                  {bundle.intro.disruptionTitle}
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 mt-1 leading-relaxed">
                  {bundle.intro.disruptionSubtitle}
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {bundle.intro.disruptionConsequences.map((c, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-rose-50/60 border border-rose-200/80 p-4"
                  >
                    <p className="font-bold text-sm text-rose-900 mb-1">
                      {c.title}
                    </p>
                    <p className="text-xs text-gray-700 leading-relaxed">
                      {c.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── CONTENIDO DE LECCIÓN: MÓDULO 1 (LUZ SOLAR) ── */}
        {activeLesson === 'mod1' && (
          <div className="space-y-5">
            <div className="rounded-2xl bg-gradient-to-r from-amber-50 via-sky-50 to-orange-50 border border-amber-200/80 p-5 text-sm text-gray-800 leading-relaxed font-medium">
              {bundle.mod1.lead}
            </div>
            {bundle.mod1.cards.map((card, idx) => (
              <SectionCardView key={idx} card={card} />
            ))}
          </div>
        )}

        {/* ── CONTENIDO DE LECCIÓN: MÓDULO 2 (HIGIENE LUMÍNICA NOCTURNA) ── */}
        {activeLesson === 'mod2' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-indigo-200 p-5 sm:p-6 shadow-sm space-y-4">
              <h3 className="text-lg font-extrabold text-gray-900">
                {bundle.mod2.enemyTitle}
              </h3>
              <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                {bundle.mod2.enemyLead}
              </p>

              <BlueLightCascadeDiagram labels={bundle.diagrams.blueLight} />

              <div className="rounded-xl bg-rose-50/70 border border-rose-200 p-4 sm:p-5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-rose-800 mb-2.5">
                  {bundle.mod2.pathophysiologyTitle}
                </h4>
                <ul className="space-y-2">
                  {bundle.mod2.pathophysiologyBullets.map((b, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-800 leading-relaxed"
                    >
                      <span className="mt-1 w-4 h-4 rounded-full bg-rose-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                        !
                      </span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-sm space-y-4">
              <div>
                <h3 className="text-lg font-extrabold text-gray-900">
                  {bundle.mod2.protocolTitle}
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 mt-1">
                  {bundle.mod2.protocolLead}
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {bundle.mod2.protocolCards.map((pc, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-gradient-to-br from-slate-900 to-indigo-950 text-white p-4 sm:p-5 border border-indigo-700/60"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="w-6 h-6 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-300 flex items-center justify-center text-xs font-extrabold">
                        {idx + 1}
                      </span>
                      <h4 className="font-bold text-sm text-amber-200">
                        {pc.title}
                      </h4>
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed">
                      {pc.text}
                    </p>
                  </div>
                ))}
              </div>

              <ClinicalNoteCallout
                title={bundle.mod2.clinicalNote.title}
                text={bundle.mod2.clinicalNote.text}
                tone="rose"
              />
            </div>
          </div>
        )}

        {/* ── CONTENIDO DE LECCIÓN: MÓDULO 3 (CRONONUTRICIÓN) ── */}
        {activeLesson === 'mod3' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-emerald-200 p-5 sm:p-6 shadow-sm space-y-3">
              <p className="text-sm text-gray-700 leading-relaxed">
                {bundle.mod3.lead}
              </p>
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm font-bold text-emerald-950">
                {bundle.mod3.premiseHighlight}
              </div>
            </div>

            <MetabolicSplitDiagram labels={bundle.diagrams.metabolicSplit} />

            {bundle.mod3.cards.map((card, idx) => (
              <SectionCardView key={idx} card={card} />
            ))}
          </div>
        )}

        {/* ── CONTENIDO DE LECCIÓN: MÓDULO 4 (TERMORREGULACIÓN E HIDRATACIÓN) ── */}
        {activeLesson === 'mod4' && (
          <div className="space-y-6">
            <TemperatureCurveDiagram labels={bundle.diagrams.tempCurve} />
            {bundle.mod4.cards.map((card, idx) => (
              <SectionCardView key={idx} card={card} />
            ))}
          </div>
        )}

        {/* ── CONTENIDO DE LECCIÓN: MÓDULO 5 (CHECKLIST DIARIO INTERACTIVO) ── */}
        {activeLesson === 'mod5' && (
          <div className="space-y-6">
            {/* Barra superior de selección de los últimos 7 días + botón PDF */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <p className="text-xs sm:text-sm text-gray-700 leading-relaxed max-w-2xl">
                  {bundle.mod5.lead}
                </p>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={downloadingPdf}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#005B8C] hover:bg-[#004870] text-white font-bold text-xs shadow-sm transition shrink-0 cursor-pointer disabled:opacity-60"
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>
                    {downloadingPdf
                      ? bundle.ui.downloadingPdfBtn
                      : bundle.ui.downloadPdfBtn}
                  </span>
                </button>
              </div>

              {!progress.isCoachPreview && (
                <div>
                  <p className="text-xs font-bold text-gray-500 mb-2.5">
                    {bundle.ui.selectDayLabel}
                  </p>
                  <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
                    {progress.recentDays.map((day) => {
                      const isToday = day.dateKey === progress.todayDateKey;
                      const isSelected = day.dateKey === activeDateKey;
                      const { weekday, dayNum } = formatShortDayLabel(day.dateKey);

                      return (
                        <button
                          key={day.dateKey}
                          type="button"
                          onClick={() => setSelectedDateKey(day.dateKey)}
                          className={`rounded-xl p-2 sm:p-3 border text-center transition cursor-pointer ${
                            isSelected
                              ? 'bg-[#005B8C] text-white border-[#005B8C] shadow-md'
                              : 'bg-slate-50 hover:bg-slate-100 text-gray-800 border-gray-200'
                          }`}
                        >
                          <span
                            className={`block text-[10px] font-bold uppercase ${
                              isSelected ? 'text-sky-200' : 'text-gray-500'
                            }`}
                          >
                            {isToday ? bundle.ui.todayTag : weekday}
                          </span>
                          <span className="block text-sm sm:text-base font-extrabold mt-0.5">
                            {dayNum}
                          </span>
                          <div
                            className={`mt-1.5 h-1.5 w-full rounded-full overflow-hidden ${
                              isSelected ? 'bg-white/20' : 'bg-gray-200'
                            }`}
                          >
                            <div
                              className={`h-full rounded-full transition-all ${
                                day.pct >= 50 ? 'bg-emerald-400' : 'bg-amber-400'
                              }`}
                              style={{ width: `${day.pct}%` }}
                            />
                          </div>
                          <span
                            className={`block text-[10px] font-semibold mt-1 ${
                              isSelected ? 'text-sky-100' : 'text-gray-500'
                            }`}
                          >
                            {day.completedCount}/{day.totalCount}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Las 4 tarjetas de Bloques Horarios */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {bundle.mod5.blocks.map((block) => {
                const st = ACCENT_STYLES[block.accent];
                const completedInBlock = block.items.filter((it) =>
                  checkedItemsSet.has(it.id)
                ).length;
                const allBlockDone = completedInBlock === block.items.length;

                const isBlockHighlighted = highlightedBlock === block.id;

                return (
                  <div
                    key={block.id}
                    id={`circadian-block-${block.id}`}
                    className={`rounded-2xl bg-white border transition-all duration-300 ${
                      isBlockHighlighted
                        ? 'border-[#005B8C] ring-2 ring-sky-300 shadow-md'
                        : allBlockDone
                          ? 'border-emerald-300 ring-1 ring-emerald-200'
                          : st.border
                    } shadow-sm overflow-hidden flex flex-col scroll-mt-6`}
                  >
                    <div
                      className={`p-4 sm:p-5 bg-gradient-to-r ${st.headerBg} border-b border-gray-100 flex flex-wrap items-center justify-between gap-2`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base sm:text-lg font-extrabold text-gray-900">
                            {block.title}
                          </h3>
                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${st.badge}`}
                          >
                            {block.hours}
                          </span>
                        </div>
                        <p className="text-[11px] font-semibold text-gray-500 mt-1">
                          {completedInBlock}/{block.items.length}
                        </p>
                      </div>

                      {!progress.readOnly && (
                        <button
                          type="button"
                          disabled={savingKey === `block_${block.id}`}
                          onClick={() =>
                            handleMutation(
                              {
                                action: 'toggle_block',
                                blockId: block.id,
                                dateKey: activeDateKey,
                                completed: !allBlockDone,
                              },
                              `block_${block.id}`
                            )
                          }
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                            allBlockDone
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          {allBlockDone
                            ? `✓ ${bundle.ui.blockCompletedBadge}`
                            : bundle.ui.completeAllBlockBtn}
                        </button>
                      )}
                    </div>

                    <div className="p-4 sm:p-5 space-y-4 flex-1 flex flex-col justify-between">
                      {/* Hitos Biológicos */}
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">
                          {bundle.ui.milestonesHeading}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {block.milestones.map((ms, i) => (
                            <span
                              key={i}
                              className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700"
                            >
                              • {ms}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Acciones Prácticas Obligatorias */}
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">
                          {bundle.ui.actionsHeading}
                        </p>
                        <div className="space-y-2">
                          {block.items.map((item) => {
                            const isChecked = checkedItemsSet.has(item.id);
                            const isSavingThis = savingKey === `item_${item.id}`;

                            return (
                              <button
                                key={item.id}
                                type="button"
                                disabled={progress.readOnly || isSavingThis}
                                onClick={() =>
                                  handleMutation(
                                    {
                                      action: 'toggle_item',
                                      itemId: item.id,
                                      dateKey: activeDateKey,
                                      completed: !isChecked,
                                    },
                                    `item_${item.id}`
                                  )
                                }
                                className={`w-full text-left rounded-xl p-3 border transition flex items-start gap-3 ${
                                  progress.readOnly
                                    ? 'cursor-default bg-slate-50/70 border-gray-200'
                                    : 'cursor-pointer'
                                } ${
                                  isChecked
                                    ? 'bg-emerald-50/70 border-emerald-300 text-gray-900'
                                    : 'bg-white hover:bg-slate-50 border-gray-200 text-gray-800'
                                }`}
                              >
                                <span
                                  className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center text-xs font-extrabold shrink-0 transition ${
                                    isChecked
                                      ? 'bg-emerald-600 border-emerald-600 text-white'
                                      : 'bg-white border-gray-300 text-transparent'
                                  }`}
                                >
                                  ✓
                                </span>
                                <span
                                  className={`text-xs sm:text-sm leading-relaxed ${
                                    isChecked ? 'line-through text-gray-500' : ''
                                  }`}
                                >
                                  {item.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* PUENTE CON EL ECOSISTEMA NEL HEALTH COACH */}
        <section className="rounded-2xl bg-gradient-to-br from-slate-50 via-sky-50/50 to-white border border-sky-200/80 p-5 sm:p-6 shadow-xs space-y-4">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#005B8C]">
              {bundle.ui.ecosystemEyebrow}
            </span>
            <h3 className="text-base sm:text-lg font-extrabold text-gray-900 mt-0.5">
              {bundle.ui.ecosystemTitle}
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 mt-1 max-w-3xl leading-relaxed">
              {bundle.ui.ecosystemSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Link
              href="/dashboard/recipes"
              className="group rounded-xl bg-white border border-gray-200 hover:border-[#005B8C] p-4 shadow-2xs transition flex flex-col justify-between gap-2"
            >
              <div>
                <p className="text-sm font-extrabold text-gray-900 group-hover:text-[#005B8C] transition">
                  {bundle.ui.ecosystemRecipesTitle}
                </p>
                <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                  {bundle.ui.ecosystemRecipesDesc}
                </p>
              </div>
              <span className="text-xs font-bold text-[#005B8C]">→</span>
            </Link>

            <Link
              href="/dashboard/exercises"
              className="group rounded-xl bg-white border border-gray-200 hover:border-[#005B8C] p-4 shadow-2xs transition flex flex-col justify-between gap-2"
            >
              <div>
                <p className="text-sm font-extrabold text-gray-900 group-hover:text-[#005B8C] transition">
                  {bundle.ui.ecosystemExercisesTitle}
                </p>
                <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                  {bundle.ui.ecosystemExercisesDesc}
                </p>
              </div>
              <span className="text-xs font-bold text-[#005B8C]">→</span>
            </Link>

            <Link
              href="/dashboard/scanner"
              className="group rounded-xl bg-white border border-gray-200 hover:border-[#005B8C] p-4 shadow-2xs transition flex flex-col justify-between gap-2"
            >
              <div>
                <p className="text-sm font-extrabold text-gray-900 group-hover:text-[#005B8C] transition">
                  {bundle.ui.ecosystemScannerTitle}
                </p>
                <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                  {bundle.ui.ecosystemScannerDesc}
                </p>
              </div>
              <span className="text-xs font-bold text-[#005B8C]">→</span>
            </Link>
          </div>
        </section>

        {/* NAVEGACIÓN SECUENCIAL INFERIOR + LEMA DE MARCA */}
        <footer className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
            <button
              type="button"
              disabled={activeLessonIndex <= 0}
              onClick={() => {
                if (activeLessonIndex > 0) {
                  navigateLesson(LESSON_ORDER[activeLessonIndex - 1]);
                }
              }}
              className="px-4 py-2.5 rounded-xl border border-gray-300 text-xs sm:text-sm font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
            >
              ← {bundle.ui.prevLesson}
            </button>

            <button
              type="button"
              disabled={activeLessonIndex >= LESSON_ORDER.length - 1}
              onClick={() => {
                if (activeLessonIndex < LESSON_ORDER.length - 1) {
                  navigateLesson(LESSON_ORDER[activeLessonIndex + 1]);
                }
              }}
              className="px-4 py-2.5 rounded-xl bg-[#005B8C] hover:bg-[#004870] text-xs sm:text-sm font-bold text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
            >
              {bundle.ui.nextLesson} →
            </button>
          </div>

          <div className="text-center sm:text-right">
            <p className="text-sm font-extrabold text-[#005B8C] italic">
              {bundle.ui.motto}
            </p>
            <p className="text-[11px] font-semibold text-gray-500">
              {bundle.ui.brandAuthor}
            </p>
          </div>
        </footer>
      </div>

      <ToastComponent />
    </Layout>
  );
}
