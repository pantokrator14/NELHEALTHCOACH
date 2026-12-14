// apps/dashboard/src/components/dashboard/CircadianDiagrams.tsx
// Infografías vectoriales ultraligeras (SVG + CSS puro, 0 librerías externas, 0 loops en runtime)
// adaptadas a los 6 idiomas y alineadas con la estética de marca de NELHEALTHCOACH.

import React from 'react';

export interface MasterClockDiagramLabels {
  title: string;
  sunlight: string;
  iprgc: string;
  scnTitle: string;
  scnBadge: string;
  liver: string;
  liverSub: string;
  pancreas: string;
  pancreasSub: string;
  gut: string;
  gutSub: string;
  peripheralBadge: string;
  foodZeitgebers: string;
  genesBadge: string;
}

export const MasterClockDiagram: React.FC<{ labels: MasterClockDiagramLabels }> = React.memo(
  function MasterClockDiagram({ labels }) {
    return (
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white p-5 sm:p-7 shadow-lg border border-blue-800/60 overflow-hidden relative">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
          <span className="text-xs font-bold uppercase tracking-widest text-sky-300">
            {labels.title}
          </span>
          <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-blue-900/70 text-cyan-200 border border-cyan-500/30">
            {labels.genesBadge}
          </span>
        </div>

        <div className="flex flex-col items-center">
          {/* 1. Luz Solar */}
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-bold text-xs sm:text-sm shadow-md shadow-amber-500/20">
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <circle cx="12" cy="12" r="5" />
              <path
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"
              />
            </svg>
            <span>{labels.sunlight}</span>
          </div>

          {/* Flecha descendente */}
          <svg className="w-5 h-7 text-amber-400 my-1" viewBox="0 0 20 28" fill="none" aria-hidden="true">
            <path d="M10 2v20m0 0l-5-5m5 5l5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>

          {/* 2. Fotorreceptores ipRGC */}
          <div className="px-4 py-2 rounded-xl bg-sky-900/60 border border-sky-400/40 text-sky-100 text-xs sm:text-sm font-semibold text-center">
            {labels.iprgc}
          </div>

          <svg className="w-5 h-7 text-sky-400 my-1" viewBox="0 0 20 28" fill="none" aria-hidden="true">
            <path d="M10 2v20m0 0l-5-5m5 5l5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>

          {/* 3. Núcleo Supraquiasmático (NSQ) */}
          <div className="w-full max-w-md rounded-2xl bg-gradient-to-r from-sky-600 to-blue-700 p-4 text-center shadow-lg border border-sky-300/40">
            <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/15 text-sky-100 mb-1">
              {labels.scnBadge}
            </span>
            <p className="text-sm sm:text-base font-extrabold tracking-wide text-white">
              {labels.scnTitle}
            </p>
          </div>

          {/* Ramificación SVG hacia 3 órganos */}
          <svg className="w-full max-w-lg h-10 text-sky-400/80" viewBox="0 0 400 40" fill="none" aria-hidden="true">
            <path d="M200 0v16M68 16h264M68 16v18m132-18v18m132-18v18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M63 30l5 6 5-6M195 30l5 6 5-6M327 30l5 6 5-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>

          {/* 4. Relojes Periféricos */}
          <div className="w-full max-w-2xl">
            <div className="text-center mb-2">
              <span className="text-[10px] uppercase tracking-widest text-teal-300 font-bold">
                {labels.peripheralBadge}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl bg-slate-800/90 border border-teal-500/30 p-3.5 text-center">
                <p className="font-bold text-sm text-teal-300">{labels.liver}</p>
                <p className="text-xs text-slate-300 mt-0.5">{labels.liverSub}</p>
              </div>
              <div className="rounded-xl bg-slate-800/90 border border-teal-500/30 p-3.5 text-center">
                <p className="font-bold text-sm text-teal-300">{labels.pancreas}</p>
                <p className="text-xs text-slate-300 mt-0.5">{labels.pancreasSub}</p>
              </div>
              <div className="rounded-xl bg-slate-800/90 border border-teal-500/30 p-3.5 text-center">
                <p className="font-bold text-sm text-teal-300">{labels.gut}</p>
                <p className="text-xs text-slate-300 mt-0.5">{labels.gutSub}</p>
              </div>
            </div>
          </div>

          {/* Convergencia desde Alimentación / Zeitgebers */}
          <svg className="w-full max-w-lg h-10 text-emerald-400/80" viewBox="0 0 400 40" fill="none" aria-hidden="true">
            <path d="M68 6v18m132-18v18m132-18v18M68 24h264M200 24v16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M63 10l5-6 5 6M195 10l5-6 5 6M327 10l5-6 5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-bold text-xs sm:text-sm">
            <span>{labels.foodZeitgebers}</span>
          </div>
        </div>
      </div>
    );
  }
);

export interface BlueLightCascadeLabels {
  title: string;
  step1: string;
  step1Wave: string;
  step2: string;
  step3: string;
  step4: string;
  step4Tag: string;
  step5: string;
  step5Tag: string;
}

export const BlueLightCascadeDiagram: React.FC<{ labels: BlueLightCascadeLabels }> = React.memo(
  function BlueLightCascadeDiagram({ labels }) {
    const steps = [
      {
        title: labels.step1,
        tag: labels.step1Wave,
        boxClass: 'bg-blue-950/90 border-blue-400/50 text-blue-100',
        tagClass: 'bg-blue-500/30 text-blue-200',
      },
      {
        title: labels.step2,
        tag: 'ipRGC',
        boxClass: 'bg-indigo-950/90 border-indigo-400/40 text-indigo-100',
        tagClass: 'bg-indigo-500/30 text-indigo-200',
      },
      {
        title: labels.step3,
        tag: 'Pineal',
        boxClass: 'bg-slate-900 border-purple-400/40 text-purple-100',
        tagClass: 'bg-purple-500/30 text-purple-200',
      },
      {
        title: labels.step4,
        tag: labels.step4Tag,
        boxClass: 'bg-rose-950/80 border-rose-400/50 text-rose-100',
        tagClass: 'bg-rose-500/30 text-rose-200',
      },
      {
        title: labels.step5,
        tag: labels.step5Tag,
        boxClass: 'bg-red-950/90 border-red-400/60 text-red-100',
        tagClass: 'bg-red-500/30 text-red-200',
      },
    ];

    return (
      <div className="rounded-2xl bg-slate-950 text-white p-5 sm:p-6 border border-indigo-800/60 shadow-lg">
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-300 mb-4 text-center">
          {labels.title}
        </p>
        <div className="max-w-lg mx-auto space-y-1.5">
          {steps.map((s, idx) => (
            <React.Fragment key={idx}>
              <div
                className={`rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-2 ${s.boxClass}`}
              >
                <span className="text-xs sm:text-sm font-bold">{s.title}</span>
                <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${s.tagClass}`}>
                  {s.tag}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div className="flex justify-center">
                  <svg className="w-4 h-5 text-rose-400" viewBox="0 0 16 20" fill="none" aria-hidden="true">
                    <path
                      d="M8 2v14m0 0l-4-4m4 4l4-4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  }
);

export interface MetabolicSplitLabels {
  title: string;
  solarTitle: string;
  solarWindow: string;
  solarBullets: string[];
  nightTitle: string;
  nightWindow: string;
  nightBullets: string[];
}

export const MetabolicSplitDiagram: React.FC<{ labels: MetabolicSplitLabels }> = React.memo(
  function MetabolicSplitDiagram({ labels }) {
    return (
      <div className="rounded-2xl bg-white border border-gray-200 p-5 sm:p-6 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-widest text-blue-700 mb-4 text-center">
          {labels.title}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Fase Solar */}
          <div className="rounded-2xl bg-gradient-to-br from-amber-50 via-orange-50/50 to-emerald-50 border border-amber-200 p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center shadow-sm">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <circle cx="12" cy="12" r="5" />
                    <path
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"
                    />
                  </svg>
                </span>
                <h4 className="font-extrabold text-sm text-gray-900">{labels.solarTitle}</h4>
              </div>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                {labels.solarWindow}
              </span>
            </div>
            <ul className="space-y-2">
              {labels.solarBullets.map((b, i) => (
                <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-gray-800">
                  <span className="mt-0.5 w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                    ✓
                  </span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Fase Nocturna */}
          <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border border-indigo-800 p-5 text-white">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-sm">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M21 12.79A9 9 0 1111.21 3a7 7 0 109.79 9.79z" />
                  </svg>
                </span>
                <h4 className="font-extrabold text-sm text-white">{labels.nightTitle}</h4>
              </div>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-500/25 text-rose-200 border border-rose-400/30">
                {labels.nightWindow}
              </span>
            </div>
            <ul className="space-y-2">
              {labels.nightBullets.map((b, i) => (
                <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-slate-200">
                  <span className="mt-0.5 w-4 h-4 rounded-full bg-rose-500/80 text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                    !
                  </span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    );
  }
);

export interface TemperatureCurveLabels {
  title: string;
  dayPlateau: string;
  warmShowerTrigger: string;
  nadirLabel: string;
  nadirHours: string;
  morningPeak: string;
  dropBadge: string;
}

export const TemperatureCurveDiagram: React.FC<{ labels: TemperatureCurveLabels }> = React.memo(
  function TemperatureCurveDiagram({ labels }) {
    return (
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white p-5 sm:p-6 border border-blue-800/60 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span className="text-xs font-bold uppercase tracking-widest text-sky-300">
            {labels.title}
          </span>
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200 border border-cyan-400/30">
            {labels.dropBadge}
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox="0 0 640 210"
            className="w-full h-auto min-w-[300px]"
            role="img"
            aria-label={labels.title}
          >
            <defs>
              <linearGradient id="nelTempStroke" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#F59E0B" />
                <stop offset="42%" stopColor="#38BDF8" />
                <stop offset="68%" stopColor="#6366F1" />
                <stop offset="100%" stopColor="#F59E0B" />
              </linearGradient>
              <linearGradient id="nelTempFill" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#0F172A" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Líneas guía 37.0°C y 36.0°C */}
            <line x1="66" y1="48" x2="610" y2="48" stroke="#334155" strokeDasharray="4 4" strokeWidth="1" />
            <line x1="66" y1="152" x2="610" y2="152" stroke="#334155" strokeDasharray="4 4" strokeWidth="1" />

            <text x="12" y="52" fill="#FCD34D" fontSize="12" fontWeight="bold">
              37.0 °C
            </text>
            <text x="12" y="156" fill="#7DD3FC" fontSize="12" fontWeight="bold">
              36.0 °C
            </text>

            {/* Área bajo la curva */}
            <path
              d="M 70 50 C 150 46, 210 48, 265 56 C 325 66, 365 152, 425 152 C 485 152, 530 62, 600 48 L 600 185 L 70 185 Z"
              fill="url(#nelTempFill)"
            />

            {/* Curva principal */}
            <path
              d="M 70 50 C 150 46, 210 48, 265 56 C 325 66, 365 152, 425 152 C 485 152, 530 62, 600 48"
              fill="none"
              stroke="url(#nelTempStroke)"
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Marcador 1: Meseta diurna */}
            <circle cx="145" cy="48" r="5" fill="#F59E0B" />
            <text x="145" y="31" textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="bold">
              {labels.dayPlateau}
            </text>

            {/* Marcador 2: Ducha tibia -90 min */}
            <circle cx="275" cy="58" r="5.5" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.5" />
            <text x="275" y="40" textAnchor="middle" fill="#BAE6FD" fontSize="10.5" fontWeight="bold">
              {labels.warmShowerTrigger}
            </text>

            {/* Marcador 3: NADIR 04:00-05:00 AM */}
            <circle cx="425" cy="152" r="6" fill="#818CF8" stroke="#FFFFFF" strokeWidth="2" />
            <text x="425" y="174" textAnchor="middle" fill="#C7D2FE" fontSize="11.5" fontWeight="bold">
              {labels.nadirLabel}
            </text>
            <text x="425" y="190" textAnchor="middle" fill="#94A3B8" fontSize="10">
              {labels.nadirHours}
            </text>

            {/* Marcador 4: Pico matutino CAR */}
            <circle cx="596" cy="48" r="5" fill="#F59E0B" />
            <text x="580" y="31" textAnchor="end" fill="#FDE68A" fontSize="11" fontWeight="bold">
              {labels.morningPeak}
            </text>
          </svg>
        </div>
      </div>
    );
  }
);
