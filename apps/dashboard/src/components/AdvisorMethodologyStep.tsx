// apps/dashboard/src/components/AdvisorMethodologyStep.tsx
// Componente reutilizable "Preferencias metodológicas" (100% opcional, 6 idiomas, responsive).
// - mode="step": paso del registro de asesores (/register y /register/invite/[token]) con estética esmeralda.
// - mode="profile": tarjeta editable dentro de /dashboard/profile con estética azul del sistema.

import React, { useState } from 'react';
import Image from 'next/image';
import { useTranslation } from 'react-i18next';
import type {
  AdvisorMethodologyPreferences,
  ExerciseFocus,
  FastingProtocol,
  NutritionApproach,
  WritingTone,
} from '@/lib/api';
import {
  DEFAULT_METHODOLOGY_PREFS,
  METHODOLOGY_COPY,
  resolveTourLocale,
} from '@/lib/methodologyContent';

const NUTRITION_KEYS: NutritionApproach[] = [
  'ancestral_balanced',
  'keto_strict',
  'low_carb',
  'paleo',
  'carnivore_animal_based',
  'mediterranean_metabolic',
  'anti_inflammatory',
];

const FASTING_KEYS: FastingProtocol[] = [
  'case_by_case',
  'none',
  'flexible_12_12',
  'standard_14_10',
  'early_16_8',
];

const TONE_KEYS: WritingTone[] = [
  'warm_motivational',
  'direct_practical',
  'educational_scientific',
  'structured_disciplined',
];

const EXERCISE_KEYS: ExerciseFocus[] = [
  'functional_balanced',
  'strength_hypertrophy',
  'low_impact_mobility',
  'metabolic_hiit',
  'home_bodyweight',
];

const UNSAFE_CHARS_RE = /[<>`{}[\]\\]/;

interface AdvisorMethodologyStepProps {
  mode: 'step' | 'profile';
  value: AdvisorMethodologyPreferences;
  onChange: (next: AdvisorMethodologyPreferences) => void;
  /** Solo para mode="step" */
  onContinue?: () => void;
  onSkip?: () => void;
  onBack?: () => void;
  onCancel?: () => void;
  inviteBadge?: string;
  /** Solo para mode="profile" */
  onSave?: () => Promise<void> | void;
  saving?: boolean;
  statusMessage?: string;
  isErrorMessage?: boolean;
}

export default function AdvisorMethodologyStep({
  mode,
  value,
  onChange,
  onContinue,
  onSkip,
  onBack,
  onCancel,
  inviteBadge,
  onSave,
  saving = false,
  statusMessage,
  isErrorMessage = false,
}: AdvisorMethodologyStepProps) {
  const { i18n } = useTranslation();
  const copy = METHODOLOGY_COPY[resolveTourLocale(i18n.language)];

  const [prioritizeInput, setPrioritizeInput] = useState('');
  const [avoidInput, setAvoidInput] = useState('');
  const [ruleInput, setRuleInput] = useState('');
  const [localError, setLocalError] = useState('');

  const isStep = mode === 'step';
  const focusRing = isStep
    ? 'focus:ring-emerald-500 focus:border-emerald-500'
    : 'focus:ring-blue-500 focus:border-blue-500';
  const labelColor = isStep ? 'text-emerald-700' : 'text-blue-600';
  const chipBg = isStep
    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
    : 'bg-blue-50 text-blue-800 border-blue-200';
  const addBtnCls = isStep
    ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
    : 'bg-blue-100 text-blue-700 hover:bg-blue-200';

  const handleAddTag = (
    field: 'prioritizeFoods' | 'avoidFoods',
    raw: string,
    clear: () => void
  ) => {
    const clean = raw.replace(/\s+/g, ' ').trim();
    if (!clean) return;
    if (UNSAFE_CHARS_RE.test(clean)) {
      setLocalError(copy.invalidCharsHint);
      return;
    }
    const list = value[field];
    if (list.length >= 10) {
      setLocalError(copy.limitReached);
      return;
    }
    if (!list.some((item) => item.toLowerCase() === clean.toLowerCase())) {
      onChange({ ...value, [field]: [...list, clean.slice(0, 40)] });
    }
    setLocalError('');
    clear();
  };

  const handleAddRule = () => {
    const clean = ruleInput.replace(/\s+/g, ' ').trim();
    if (!clean) return;
    if (UNSAFE_CHARS_RE.test(clean)) {
      setLocalError(copy.invalidCharsHint);
      return;
    }
    if (value.highLevelRules.length >= 5) {
      setLocalError(copy.limitReached);
      return;
    }
    if (!value.highLevelRules.some((r) => r.toLowerCase() === clean.toLowerCase())) {
      onChange({ ...value, highLevelRules: [...value.highLevelRules, clean.slice(0, 140)] });
    }
    setLocalError('');
    setRuleInput('');
  };

  const formFields = (
    <div className="space-y-5">
      {/* Aviso de opcionalidad y seguridad clínica */}
      <div
        className={`rounded-xl border p-3.5 sm:p-4 text-xs sm:text-sm space-y-2 ${
          isStep
            ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
            : 'bg-blue-50/70 border-blue-200 text-blue-900'
        }`}
      >
        <p className="leading-relaxed">{copy.optionalHint}</p>
        <p className="flex items-start gap-2 font-medium text-emerald-800 bg-white/80 border border-emerald-200 rounded-lg p-2.5 text-xs">
          <svg
            className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
            />
          </svg>
          <span>{copy.clinicalSafetyNote}</span>
        </p>
      </div>

      {(localError || statusMessage) && (
        <div
          className={`px-4 py-3 rounded-lg text-xs sm:text-sm border ${
            localError || isErrorMessage
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-green-50 border-green-200 text-green-700'
          }`}
        >
          {localError || statusMessage}
        </div>
      )}

      {/* Selectores cerrados (2x2 en escritorio, 1 columna apilada en móvil) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={`block text-sm font-medium ${labelColor} mb-1.5`}>
            {copy.nutritionLabel}
          </label>
          <select
            value={value.nutritionApproach}
            onChange={(e) =>
              onChange({ ...value, nutritionApproach: e.target.value as NutritionApproach })
            }
            className={`w-full px-3 py-2.5 text-sm text-gray-800 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 transition ${focusRing}`}
          >
            {NUTRITION_KEYS.map((k) => (
              <option key={k} value={k}>
                {copy.nutritionOptions[k]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={`block text-sm font-medium ${labelColor} mb-1.5`}>
            {copy.fastingLabel}
          </label>
          <select
            value={value.fastingProtocol}
            onChange={(e) =>
              onChange({ ...value, fastingProtocol: e.target.value as FastingProtocol })
            }
            className={`w-full px-3 py-2.5 text-sm text-gray-800 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 transition ${focusRing}`}
          >
            {FASTING_KEYS.map((k) => (
              <option key={k} value={k}>
                {copy.fastingOptions[k]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={`block text-sm font-medium ${labelColor} mb-1.5`}>
            {copy.toneLabel}
          </label>
          <select
            value={value.writingTone}
            onChange={(e) =>
              onChange({ ...value, writingTone: e.target.value as WritingTone })
            }
            className={`w-full px-3 py-2.5 text-sm text-gray-800 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 transition ${focusRing}`}
          >
            {TONE_KEYS.map((k) => (
              <option key={k} value={k}>
                {copy.toneOptions[k]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={`block text-sm font-medium ${labelColor} mb-1.5`}>
            {copy.exerciseLabel}
          </label>
          <select
            value={value.exerciseFocus}
            onChange={(e) =>
              onChange({ ...value, exerciseFocus: e.target.value as ExerciseFocus })
            }
            className={`w-full px-3 py-2.5 text-sm text-gray-800 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 transition ${focusRing}`}
          >
            {EXERCISE_KEYS.map((k) => (
              <option key={k} value={k}>
                {copy.exerciseOptions[k]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Alimentos a priorizar */}
      <div>
        <label className={`block text-sm font-medium ${labelColor} mb-1.5`}>
          {copy.prioritizeLabel}
        </label>
        {value.prioritizeFoods.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-2">
            {value.prioritizeFoods.map((item, i) => (
              <span
                key={`${item}-${i}`}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${chipBg}`}
              >
                <span>{item}</span>
                <button
                  type="button"
                  aria-label={copy.removeAria}
                  onClick={() =>
                    onChange({
                      ...value,
                      prioritizeFoods: value.prioritizeFoods.filter((_, idx) => idx !== i),
                    })
                  }
                  className="hover:opacity-75 cursor-pointer"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            maxLength={40}
            value={prioritizeInput}
            onChange={(e) => setPrioritizeInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddTag('prioritizeFoods', prioritizeInput, () => setPrioritizeInput(''));
              }
            }}
            placeholder={copy.prioritizePlaceholder}
            className={`w-full sm:flex-1 px-3 py-2.5 text-sm text-gray-800 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 transition ${focusRing}`}
          />
          <button
            type="button"
            disabled={value.prioritizeFoods.length >= 10}
            onClick={() =>
              handleAddTag('prioritizeFoods', prioritizeInput, () => setPrioritizeInput(''))
            }
            className={`w-full sm:w-auto px-4 py-2.5 rounded-lg font-medium text-sm transition cursor-pointer disabled:opacity-50 ${addBtnCls}`}
          >
            {copy.addBtn}
          </button>
        </div>
      </div>

      {/* Alimentos a evitar */}
      <div>
        <label className={`block text-sm font-medium ${labelColor} mb-1.5`}>
          {copy.avoidLabel}
        </label>
        {value.avoidFoods.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-2">
            {value.avoidFoods.map((item, i) => (
              <span
                key={`${item}-${i}`}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border bg-amber-50 text-amber-800 border-amber-200"
              >
                <span>{item}</span>
                <button
                  type="button"
                  aria-label={copy.removeAria}
                  onClick={() =>
                    onChange({
                      ...value,
                      avoidFoods: value.avoidFoods.filter((_, idx) => idx !== i),
                    })
                  }
                  className="hover:opacity-75 cursor-pointer"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            maxLength={40}
            value={avoidInput}
            onChange={(e) => setAvoidInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddTag('avoidFoods', avoidInput, () => setAvoidInput(''));
              }
            }}
            placeholder={copy.avoidPlaceholder}
            className={`w-full sm:flex-1 px-3 py-2.5 text-sm text-gray-800 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 transition ${focusRing}`}
          />
          <button
            type="button"
            disabled={value.avoidFoods.length >= 10}
            onClick={() => handleAddTag('avoidFoods', avoidInput, () => setAvoidInput(''))}
            className={`w-full sm:w-auto px-4 py-2.5 rounded-lg font-medium text-sm transition cursor-pointer disabled:opacity-50 ${addBtnCls}`}
          >
            {copy.addBtn}
          </button>
        </div>
      </div>

      {/* Reglas de alto nivel propias */}
      <div>
        <label className={`block text-sm font-medium ${labelColor} mb-1`}>
          {copy.rulesLabel}
        </label>
        <p className="text-xs text-gray-500 mb-2">{copy.rulesHint}</p>
        {value.highLevelRules.length > 0 && (
          <ul className="space-y-2 mb-2.5">
            {value.highLevelRules.map((rule, i) => (
              <li
                key={`${rule}-${i}`}
                className="flex items-start justify-between gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-xs sm:text-sm text-gray-800"
              >
                <span className="leading-snug">{rule}</span>
                <button
                  type="button"
                  aria-label={copy.removeAria}
                  onClick={() =>
                    onChange({
                      ...value,
                      highLevelRules: value.highLevelRules.filter((_, idx) => idx !== i),
                    })
                  }
                  className="text-gray-400 hover:text-red-600 font-bold px-1 shrink-0 cursor-pointer"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            maxLength={140}
            value={ruleInput}
            onChange={(e) => setRuleInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddRule();
              }
            }}
            placeholder={copy.rulesPlaceholder}
            className={`w-full sm:flex-1 px-3 py-2.5 text-sm text-gray-800 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 transition ${focusRing}`}
          />
          <button
            type="button"
            disabled={value.highLevelRules.length >= 5}
            onClick={handleAddRule}
            className={`w-full sm:w-auto px-4 py-2.5 rounded-lg font-medium text-sm transition cursor-pointer disabled:opacity-50 ${addBtnCls}`}
          >
            {copy.addBtn}
          </button>
        </div>
      </div>
    </div>
  );

  // Modo Mi Perfil (tarjeta embebida)
  if (mode === 'profile') {
    return (
      <div
        data-tour="profile-methodology"
        className="bg-white rounded-xl shadow p-6 mb-6 border border-blue-100"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
          <h2 className="text-lg font-semibold text-blue-600 flex items-center">
            <svg
              className="w-5 h-5 mr-2 shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
              />
            </svg>
            {copy.title}
          </h2>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            {copy.optionalBadge}
          </span>
        </div>
        <p className="text-sm text-gray-600 mb-4 leading-relaxed">{copy.subtitle}</p>

        {formFields}

        <div className="flex flex-col sm:flex-row gap-3 mt-5 pt-4 border-t border-gray-100">
          <button
            type="button"
            disabled={saving}
            onClick={() => void onSave?.()}
            className="w-full sm:w-auto bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 transition font-medium text-sm disabled:opacity-50 shadow-sm cursor-pointer"
          >
            {saving ? copy.savingBtn : copy.saveBtn}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => onChange({ ...DEFAULT_METHODOLOGY_PREFS })}
            className="w-full sm:w-auto px-5 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition font-medium text-sm disabled:opacity-50 cursor-pointer"
          >
            {copy.resetBtn}
          </button>
        </div>
      </div>
    );
  }

  // Modo Paso de Registro (normal y de prueba)
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-400 via-emerald-500 to-emerald-600 flex items-start justify-center p-4 py-6 sm:py-10">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-5 sm:p-8">
        <div className="relative w-48 h-16 mx-auto mb-5">
          <Image
            src="/logo2.png"
            alt="NELHEALTHCOACH Logo"
            fill
            sizes="192px"
            style={{ objectFit: 'contain' }}
            priority
          />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
          {inviteBadge && (
            <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
              {inviteBadge}
            </span>
          )}
          <span className="inline-block px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold">
            {copy.optionalBadge}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-emerald-700 text-center mb-2">
          {copy.title}
        </h1>
        <p className="text-gray-600 text-sm text-center max-w-xl mx-auto mb-6 leading-relaxed">
          {copy.subtitle}
        </p>

        {formFields}

        <div className="flex flex-col sm:flex-row gap-3 mt-6 pt-5 border-t border-gray-100">
          <button
            type="button"
            onClick={() => {
              onChange({ ...DEFAULT_METHODOLOGY_PREFS });
              onSkip?.();
            }}
            className="w-full sm:flex-1 py-3 px-4 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-sm transition cursor-pointer order-2 sm:order-1"
          >
            {copy.skipBtn}
          </button>
          <button
            type="button"
            onClick={() => onContinue?.()}
            className="w-full sm:flex-1 py-3 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-md transition cursor-pointer order-1 sm:order-2"
          >
            {copy.continueBtn}
          </button>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="mt-3 w-full py-2.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-sm font-medium transition cursor-pointer"
          >
            {copy.cancelBtn}
          </button>
        )}

        {onBack && (
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={onBack}
              className="text-sm text-emerald-600 hover:text-emerald-800 cursor-pointer"
            >
              {copy.backBtn}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
