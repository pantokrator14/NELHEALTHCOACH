// apps/dashboard/src/components/dashboard/AdvisorSpotlightTour.tsx
// Guía interactiva con efecto Spotlight (velo oscuro + recorte luminoso sobre el elemento real),
// control completo por teclado (←, →, Esc), responsive en móviles y botón flotante inferior derecho.

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';
import { apiClient } from '@/lib/api';
import {
  resolveTourLocale,
  resolveTourPageKey,
  TOUR_BUNDLES,
  TOUR_STEPS_BY_PAGE,
  type TourPageKey,
  type TourStepConfig,
} from '@/lib/advisorTourContent';

export const ADVISOR_TOUR_EVENT = 'nel-advisor-tour-trigger';
const TOUR_PENDING_START_KEY = 'nel_advisor_tour_start_home';

export function triggerAdvisorTour(mode: 'current' | 'home' = 'current') {
  if (typeof window === 'undefined') return;
  if (mode === 'home') {
    try {
      sessionStorage.setItem(TOUR_PENDING_START_KEY, '1');
    } catch {
      /* ignore */
    }
  }
  window.dispatchEvent(new CustomEvent(ADVISOR_TOUR_EVENT, { detail: { mode } }));
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface AdvisorSpotlightTourProps {
  coachId?: string | null;
  role?: string | null;
  onboardingTourDismissed?: boolean;
  onSetSidebarOpen: (open: boolean) => void;
}

const SPOTLIGHT_PADDING = 8;

function getStorageKey(coachId: string) {
  return `nel_advisor_tour_dismissed_${coachId}`;
}

export default function AdvisorSpotlightTour({
  coachId,
  role,
  onboardingTourDismissed,
  onSetSidebarOpen,
}: AdvisorSpotlightTourProps) {
  const router = useRouter();
  const { i18n } = useTranslation();
  const maskId = useId();

  const locale = resolveTourLocale(i18n.language);
  const bundle = TOUR_BUNDLES[locale];
  const pageKey: TourPageKey | null = resolveTourPageKey(router.pathname);

  const [isOpen, setIsOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<SpotlightRect | null>(null);
  const [viewport, setViewport] = useState<{ w: number; h: number }>({ w: 1280, h: 800 });

  const autoLaunchedRef = useRef(false);
  const persistedDismissRef = useRef(false);

  // Pasos disponibles para la pantalla actual
  const steps: TourStepConfig[] = useMemo(() => {
    if (!pageKey) return [];
    return TOUR_STEPS_BY_PAGE[pageKey] || [];
  }, [pageKey]);

  const currentStep = steps[stepIndex] || null;

  const persistDismissed = useCallback(() => {
    if (persistedDismissRef.current || !coachId) return;
    persistedDismissRef.current = true;
    try {
      localStorage.setItem(getStorageKey(coachId), '1');
    } catch {
      /* ignore */
    }
    void apiClient.updateOnboardingTourState(true).catch(() => {
      /* non-blocking */
    });
  }, [coachId]);

  const closeTour = useCallback(
    (shouldPersist = true) => {
      setIsOpen(false);
      setRect(null);
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        onSetSidebarOpen(false);
      }
      if (shouldPersist) {
        persistDismissed();
      }
    },
    [onSetSidebarOpen, persistDismissed]
  );

  const startTour = useCallback(() => {
    if (steps.length === 0) {
      try {
        sessionStorage.setItem(TOUR_PENDING_START_KEY, '1');
      } catch {
        /* ignore */
      }
      void router.push('/dashboard');
      return;
    }
    setStepIndex(0);
    setIsOpen(true);
  }, [router, steps.length]);

  const goNext = useCallback(() => {
    if (stepIndex >= steps.length - 1) {
      closeTour(true);
    } else {
      setStepIndex((idx) => Math.min(steps.length - 1, idx + 1));
    }
  }, [closeTour, stepIndex, steps.length]);

  const goPrev = useCallback(() => {
    setStepIndex((idx) => Math.max(0, idx - 1));
  }, []);

  // 1. Auto-inicio SOLO la primera vez que un asesor (role === 'coach') ingresa a /dashboard
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!coachId || role !== 'coach') return;
    if (onboardingTourDismissed === undefined) return;
    if (router.pathname !== '/dashboard') return;

    // Si viene de "Iniciar guía desde el Inicio" en Mi Perfil
    try {
      if (sessionStorage.getItem(TOUR_PENDING_START_KEY) === '1') {
        sessionStorage.removeItem(TOUR_PENDING_START_KEY);
        const timer = setTimeout(() => {
          setStepIndex(0);
          setIsOpen(true);
        }, 450);
        return () => clearTimeout(timer);
      }
    } catch {
      /* ignore */
    }

    if (autoLaunchedRef.current) return;
    if (onboardingTourDismissed) {
      persistedDismissRef.current = true;
      autoLaunchedRef.current = true;
      return;
    }

    try {
      if (localStorage.getItem(getStorageKey(coachId)) === '1') {
        persistedDismissRef.current = true;
        autoLaunchedRef.current = true;
        return;
      }
    } catch {
      /* ignore */
    }

    autoLaunchedRef.current = true;
    const timer = setTimeout(() => {
      setStepIndex(0);
      setIsOpen(true);
    }, 600);
    return () => clearTimeout(timer);
  }, [coachId, role, onboardingTourDismissed, router.pathname]);

  // También soportar inicio pendiente para admin cuando presiona "Iniciar desde el Inicio"
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (role !== 'admin' || router.pathname !== '/dashboard') return;
    try {
      if (sessionStorage.getItem(TOUR_PENDING_START_KEY) === '1') {
        sessionStorage.removeItem(TOUR_PENDING_START_KEY);
        const timer = setTimeout(() => {
          setStepIndex(0);
          setIsOpen(true);
        }, 450);
        return () => clearTimeout(timer);
      }
    } catch {
      /* ignore */
    }
  }, [role, router.pathname]);

  // 2. Escuchar evento manual desde Mi Perfil
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ mode?: 'current' | 'home' }>).detail;
      if (detail?.mode === 'home' && router.pathname !== '/dashboard') {
        void router.push('/dashboard');
        return;
      }
      if (steps.length > 0) {
        setStepIndex(0);
        setIsOpen(true);
      }
    };
    window.addEventListener(ADVISOR_TOUR_EVENT, handler);
    return () => window.removeEventListener(ADVISOR_TOUR_EVENT, handler);
  }, [router, steps.length]);

  // 3. Cerrar si el usuario navega de ruta manualmente
  useEffect(() => {
    const handleRoute = () => {
      setIsOpen(false);
      setRect(null);
    };
    router.events.on('routeChangeStart', handleRoute);
    return () => {
      router.events.off('routeChangeStart', handleRoute);
    };
  }, [router.events]);

  // 4. Control por teclado: Escape, ArrowRight, ArrowLeft
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeTour(true);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeTour, goNext, goPrev]);

  // 5. Medir y posicionar el Spotlight sobre el elemento objetivo
  useEffect(() => {
    if (!isOpen || !currentStep || typeof window === 'undefined') return;

    let cancelled = false;
    const isMobile = window.innerWidth < 1024;

    if (isMobile) {
      onSetSidebarOpen(Boolean(currentStep.inSidebar));
    }

    const measure = (scrollIfNeeded: boolean) => {
      if (cancelled) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setViewport({ w: vw, h: vh });

      if (!currentStep.selector) {
        setRect(null);
        return;
      }

      const el = document.querySelector<HTMLElement>(currentStep.selector);
      if (!el) {
        setRect(null);
        return;
      }

      if (scrollIfNeeded) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      }

      const box = el.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) {
        setRect(null);
        return;
      }

      const paddedTop = Math.max(4, box.top - SPOTLIGHT_PADDING);
      const paddedLeft = Math.max(4, box.left - SPOTLIGHT_PADDING);
      const paddedWidth = Math.min(vw - paddedLeft - 4, box.width + SPOTLIGHT_PADDING * 2);
      const paddedHeight = Math.min(vh - paddedTop - 4, box.height + SPOTLIGHT_PADDING * 2);

      setRect({
        top: paddedTop,
        left: paddedLeft,
        width: Math.max(0, paddedWidth),
        height: Math.max(0, paddedHeight),
      });
    };

    // Esperar a que termine la transición del sidebar en móvil (300ms) o scroll suave
    const initialDelay = isMobile && currentStep.inSidebar ? 330 : 80;
    const t1 = setTimeout(() => measure(true), initialDelay);
    const t2 = setTimeout(() => measure(false), initialDelay + 280);

    const handleRelayout = () => measure(false);
    window.addEventListener('resize', handleRelayout);
    window.addEventListener('scroll', handleRelayout, true);

    return () => {
      cancelled = true;
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('resize', handleRelayout);
      window.removeEventListener('scroll', handleRelayout, true);
    };
  }, [isOpen, currentStep, onSetSidebarOpen]);

  // Calcular posición de la tarjeta explicativa sin salirse nunca de la pantalla
  const popoverStyle = useMemo<React.CSSProperties>(() => {
    const { w: vw, h: vh } = viewport;
    const isNarrow = vw < 768;

    // Sin elemento objetivo -> centrada
    if (!rect || !currentStep?.selector) {
      return {
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: isNarrow ? 'calc(100vw - 24px)' : '400px',
        maxWidth: '420px',
      };
    }

    // En teléfonos: anclada arriba o abajo al 100% de ancho (dejando espacio al botón flotante si va abajo)
    if (isNarrow) {
      const targetCenterY = rect.top + rect.height / 2;
      const placeAtTop = targetCenterY > vh * 0.52;
      return placeAtTop
        ? { top: '12px', left: '12px', right: '12px', width: 'auto' }
        : { bottom: '80px', left: '12px', right: '12px', width: 'auto' };
    }

    const cardW = 350;
    const cardH = 225;
    const gap = 16;
    const margin = 16;
    const placement = currentStep.placement || 'bottom';

    const clampLeft = (x: number) => Math.max(margin, Math.min(vw - cardW - margin, x));
    const clampTop = (y: number) => Math.max(margin, Math.min(vh - cardH - margin, y));

    if (placement === 'right' && rect.left + rect.width + gap + cardW <= vw - margin) {
      return {
        top: `${clampTop(rect.top)}px`,
        left: `${rect.left + rect.width + gap}px`,
        width: `${cardW}px`,
      };
    }
    if (placement === 'left' && rect.left - gap - cardW >= margin) {
      return {
        top: `${clampTop(rect.top)}px`,
        left: `${rect.left - gap - cardW}px`,
        width: `${cardW}px`,
      };
    }
    if (placement === 'bottom' && rect.top + rect.height + gap + cardH <= vh - margin) {
      return {
        top: `${rect.top + rect.height + gap}px`,
        left: `${clampLeft(rect.left)}px`,
        width: `${cardW}px`,
      };
    }
    if (rect.top - gap - cardH >= margin) {
      return {
        top: `${rect.top - gap - cardH}px`,
        left: `${clampLeft(rect.left)}px`,
        width: `${cardW}px`,
      };
    }
    // Fallback abajo o derecha dentro de límites
    return {
      top: `${clampTop(rect.top + rect.height + gap)}px`,
      left: `${clampLeft(rect.left)}px`,
      width: `${cardW}px`,
    };
  }, [rect, currentStep, viewport]);

  const stepCopy = currentStep ? bundle.steps[currentStep.id] : null;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex >= steps.length - 1;

  return (
    <>
      {/* ── OVERLAY SPOTLIGHT + TARJETA EXPLICATIVA ── */}
      {isOpen && currentStep && stepCopy && (
        <div
          className="fixed inset-0 z-[85]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="advisor-tour-title"
        >
          {/* Velo oscuro al ~55% con recorte SVG nítido sobre el elemento resaltado */}
          <svg
            className="fixed inset-0 w-full h-full pointer-events-auto"
            onClick={() => closeTour(true)}
            aria-hidden="true"
          >
            <defs>
              <mask id={maskId}>
                <rect x="0" y="0" width="100%" height="100%" fill="white" />
                {rect && (
                  <rect
                    x={rect.left}
                    y={rect.top}
                    width={rect.width}
                    height={rect.height}
                    rx="14"
                    ry="14"
                    fill="black"
                  />
                )}
              </mask>
            </defs>
            <rect
              x="0"
              y="0"
              width="100%"
              height="100%"
              fill="rgba(0, 0, 0, 0.56)"
              mask={`url(#${maskId})`}
            />
          </svg>

          {/* Marco luminoso alrededor del elemento recortado */}
          {rect && (
            <div
              className="fixed pointer-events-none rounded-[14px] ring-2 ring-blue-400 shadow-[0_0_0_4px_rgba(59,130,246,0.28)] transition-all duration-200"
              style={{
                top: `${rect.top}px`,
                left: `${rect.left}px`,
                width: `${rect.width}px`,
                height: `${rect.height}px`,
              }}
            />
          )}

          {/* Tarjeta explicativa */}
          <div
            className="fixed z-[90] bg-white rounded-2xl shadow-2xl border border-blue-100 p-5 transition-all duration-200"
            style={popoverStyle}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Cabecera: contador + botón cerrar */}
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                {bundle.ui.stepCounter(stepIndex + 1, steps.length)}
              </span>

              <button
                type="button"
                onClick={() => closeTour(true)}
                aria-label={bundle.ui.fabDeactivate}
                className="w-7 h-7 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 flex items-center justify-center transition cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Barra de progreso */}
            <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden mb-3.5">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-300"
                style={{ width: `${Math.round(((stepIndex + 1) / Math.max(1, steps.length)) * 100)}%` }}
              />
            </div>

            <h3 id="advisor-tour-title" className="text-base sm:text-lg font-bold text-blue-700 mb-1.5">
              {stepCopy.title}
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-4">
              {stepCopy.description}
            </p>

            {/* Controles */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => closeTour(true)}
                className="text-xs font-medium text-gray-500 hover:text-gray-700 transition cursor-pointer"
              >
                {bundle.ui.skipBtn}
              </button>

              <div className="flex items-center gap-2">
                {!isFirst && (
                  <button
                    type="button"
                    onClick={goPrev}
                    className="px-3 py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-xs sm:text-sm font-medium transition cursor-pointer"
                  >
                    ← {bundle.ui.prevBtn}
                  </button>
                )}
                <button
                  type="button"
                  onClick={goNext}
                  className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition cursor-pointer"
                >
                  {isLast
                    ? bundle.ui.finishBtn
                    : isFirst && !currentStep.selector
                      ? `${bundle.ui.startBtn} →`
                      : `${bundle.ui.nextBtn} →`}
                </button>
              </div>
            </div>

            {/* Aviso sutil de atajos de teclado en escritorio */}
            <p className="hidden md:block text-[11px] text-gray-400 mt-2.5 text-center">
              {bundle.ui.keyboardHint}
            </p>
          </div>
        </div>
      )}

      {/* ── BOTÓN FLOTANTE INFERIOR DERECHO (AZUL = ACTIVAR / ROJO = DESACTIVAR) ── */}
      <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-[95] group flex items-center gap-2">
        <span
          className={`hidden sm:inline-block pointer-events-none px-3 py-1.5 rounded-lg text-xs font-semibold shadow-md border opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 whitespace-nowrap ${
            isOpen
              ? 'bg-red-600 text-white border-red-500'
              : 'bg-white text-blue-700 border-blue-200'
          }`}
        >
          {isOpen ? bundle.ui.fabDeactivate : bundle.ui.fabActivate}
        </span>

        <button
          type="button"
          onClick={() => (isOpen ? closeTour(true) : startTour())}
          aria-label={isOpen ? bundle.ui.fabDeactivate : bundle.ui.fabActivate}
          title={isOpen ? bundle.ui.fabDeactivate : bundle.ui.fabActivate}
          className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg ring-2 ring-white transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-4 ${
            isOpen
              ? 'bg-red-600 hover:bg-red-700 text-white focus-visible:ring-red-300'
              : 'bg-blue-600 hover:bg-blue-700 text-white focus-visible:ring-blue-300'
          }`}
        >
          {isOpen ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          )}
        </button>
      </div>
    </>
  );
}
