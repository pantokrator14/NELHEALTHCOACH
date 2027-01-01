// apps/dashboard/src/components/dashboard/ClientSpotlightTour.tsx
// Guía interactiva con efecto Spotlight para Clientes (adaptada a las funciones del plan activo),
// control por teclado (←, →, Esc), responsive en móviles y botón flotante inferior derecho.

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';
import { apiClient } from '@/lib/api';
import {
  CLIENT_TOUR_BUNDLES,
  getClientTourStepsForPage,
  resolveClientTourPageKey,
  resolveTourLocale,
  type ClientTourFeatureFlags,
  type ClientTourPageKey,
} from '@/lib/clientTourContent';

export const CLIENT_TOUR_EVENT = 'nel-client-tour-trigger';
const CLIENT_TOUR_PENDING_START_KEY = 'nel_client_tour_start_home';

export function triggerClientTour(mode: 'current' | 'home' = 'current') {
  if (typeof window === 'undefined') return;
  if (mode === 'home') {
    try {
      sessionStorage.setItem(CLIENT_TOUR_PENDING_START_KEY, '1');
    } catch {
      /* ignore */
    }
  }
  window.dispatchEvent(new CustomEvent(CLIENT_TOUR_EVENT, { detail: { mode } }));
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface ClientSpotlightTourProps {
  clientAccountId?: string | null;
  onboardingTourDismissed?: boolean;
  features: ClientTourFeatureFlags;
  onSetSidebarOpen: (open: boolean) => void;
}

const SPOTLIGHT_PADDING = 8;

function getStorageKey(clientAccountId: string) {
  return `nel_client_tour_dismissed_${clientAccountId}`;
}

export default function ClientSpotlightTour({
  clientAccountId,
  onboardingTourDismissed,
  features,
  onSetSidebarOpen,
}: ClientSpotlightTourProps) {
  const router = useRouter();
  const { i18n } = useTranslation();
  const maskId = useId();

  const locale = resolveTourLocale(i18n.language);
  const bundle = CLIENT_TOUR_BUNDLES[locale];
  const pageKey: ClientTourPageKey | null = resolveClientTourPageKey(router.pathname);

  const [isOpen, setIsOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<SpotlightRect | null>(null);
  const [viewport, setViewport] = useState<{ w: number; h: number }>({ w: 1280, h: 800 });

  const autoLaunchedRef = useRef(false);
  const persistedDismissRef = useRef(false);

  const steps = useMemo(
    () => getClientTourStepsForPage(pageKey, features),
    [pageKey, features]
  );

  const currentStep = steps[stepIndex] || null;

  const persistDismissed = useCallback(() => {
    if (persistedDismissRef.current || !clientAccountId) return;
    persistedDismissRef.current = true;
    try {
      localStorage.setItem(getStorageKey(clientAccountId), '1');
    } catch {
      /* ignore */
    }
    void apiClient.updateClientOnboardingTourState(true).catch(() => {
      /* non-blocking */
    });
  }, [clientAccountId]);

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
        sessionStorage.setItem(CLIENT_TOUR_PENDING_START_KEY, '1');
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

  // 1. Auto-inicio SOLO la primera vez que el cliente ingresa a /dashboard
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!clientAccountId) return;
    if (onboardingTourDismissed === undefined) return;
    if (router.pathname !== '/dashboard') return;

    try {
      if (sessionStorage.getItem(CLIENT_TOUR_PENDING_START_KEY) === '1') {
        sessionStorage.removeItem(CLIENT_TOUR_PENDING_START_KEY);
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
      if (localStorage.getItem(getStorageKey(clientAccountId)) === '1') {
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
    }, 650);
    return () => clearTimeout(timer);
  }, [clientAccountId, onboardingTourDismissed, router.pathname]);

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
    window.addEventListener(CLIENT_TOUR_EVENT, handler);
    return () => window.removeEventListener(CLIENT_TOUR_EVENT, handler);
  }, [router, steps.length]);

  // 3. Cerrar al cambiar de ruta manualmente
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

  const popoverStyle = useMemo<React.CSSProperties>(() => {
    const { w: vw, h: vh } = viewport;
    const isNarrow = vw < 768;

    if (!rect || !currentStep?.selector) {
      return {
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: isNarrow ? 'calc(100vw - 24px)' : '400px',
        maxWidth: '420px',
      };
    }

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
    if (placement === 'top' && rect.top - gap - cardH >= margin) {
      return {
        top: `${rect.top - gap - cardH}px`,
        left: `${clampLeft(rect.left + rect.width / 2 - cardW / 2)}px`,
        width: `${cardW}px`,
      };
    }
    if (rect.top + rect.height + gap + cardH <= vh - margin) {
      return {
        top: `${rect.top + rect.height + gap}px`,
        left: `${clampLeft(rect.left + rect.width / 2 - cardW / 2)}px`,
        width: `${cardW}px`,
      };
    }
    return {
      top: `${clampTop(rect.top - gap - cardH)}px`,
      left: `${clampLeft(rect.left + rect.width / 2 - cardW / 2)}px`,
      width: `${cardW}px`,
    };
  }, [rect, currentStep, viewport]);

  if (!clientAccountId) return null;

  const copy = currentStep ? bundle.steps[currentStep.id] : null;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex >= steps.length - 1;

  return (
    <>
      {isOpen && currentStep && copy && (
        <div
          className="fixed inset-0 z-[85]"
          role="dialog"
          aria-modal="true"
          aria-label={copy.title}
        >
          {/* Velo oscuro con recorte SVG real */}
          <svg
            className="fixed inset-0 w-full h-full pointer-events-auto"
            width={viewport.w}
            height={viewport.h}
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
                    rx="12"
                    ry="12"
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

          {/* Aro luminoso del recorte */}
          {rect && (
            <div
              className="fixed pointer-events-none rounded-xl border-2 border-blue-400 shadow-[0_0_0_4px_rgba(59,130,246,0.28)] transition-all duration-200"
              style={{
                top: `${rect.top}px`,
                left: `${rect.left}px`,
                width: `${rect.width}px`,
                height: `${rect.height}px`,
              }}
              aria-hidden="true"
            />
          )}

          {/* Tarjeta explicativa */}
          <div
            className="fixed z-[90] bg-white rounded-2xl shadow-2xl border border-blue-100 overflow-hidden transition-all duration-200"
            style={popoverStyle}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-1.5 w-full bg-blue-100">
              <div
                className="h-full bg-blue-600 transition-all duration-300"
                style={{ width: `${((stepIndex + 1) / Math.max(1, steps.length)) * 100}%` }}
              />
            </div>

            <div className="p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                  {bundle.ui.stepCounter(stepIndex + 1, steps.length)}
                </span>
                <button
                  type="button"
                  onClick={() => closeTour(true)}
                  aria-label={bundle.ui.fabDeactivate}
                  className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <h3 className="text-base sm:text-lg font-bold text-gray-900 leading-snug mb-1.5">
                {copy.title}
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-4">
                {copy.description}
              </p>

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
                      className="px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium bg-gray-100 hover:bg-gray-200 text-gray-700 transition cursor-pointer"
                    >
                      {bundle.ui.prevBtn}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={goNext}
                    className="px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition cursor-pointer"
                  >
                    {isLast
                      ? bundle.ui.finishBtn
                      : isFirst && !currentStep.selector
                        ? bundle.ui.startBtn
                        : bundle.ui.nextBtn}
                  </button>
                </div>
              </div>

              <p className="hidden sm:block text-[11px] text-gray-400 mt-2.5 text-center">
                {bundle.ui.keyboardHint}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Botón flotante inferior derecho (azul al estar inactiva, rojo al estar activa) */}
      <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-[95] flex items-center group">
        <span
          className={`pointer-events-none mr-2.5 hidden sm:inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold text-white shadow-lg opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 whitespace-nowrap ${
            isOpen ? 'bg-red-700' : 'bg-blue-800'
          }`}
        >
          {isOpen ? bundle.ui.fabDeactivate : bundle.ui.fabActivate}
        </span>

        <button
          type="button"
          onClick={() => (isOpen ? closeTour(true) : startTour())}
          aria-label={isOpen ? bundle.ui.fabDeactivate : bundle.ui.fabActivate}
          title={isOpen ? bundle.ui.fabDeactivate : bundle.ui.fabActivate}
          className={`w-12 h-12 rounded-full text-white shadow-lg flex items-center justify-center transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
            isOpen
              ? 'bg-red-600 hover:bg-red-700 focus-visible:ring-red-500 scale-105'
              : 'bg-blue-600 hover:bg-blue-700 focus-visible:ring-blue-500 hover:scale-105'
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
