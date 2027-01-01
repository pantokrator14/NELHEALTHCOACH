// apps/dashboard/src/components/CoachRegisterForm.tsx
// Formulario compartido de registro de asesores.
// Reutilizado tanto en /register (prueba 30 días + Stripe) como en
// /register/invite/[token] (invitación privada de 1 solo uso sin Stripe).

import React, { useRef } from 'react';
import Image from 'next/image';
import { useTranslation } from 'react-i18next';

export const COACH_TIMEZONE_OPTIONS = [
  { value: '', label: '' },
  // Norteamérica
  { value: 'America/New_York', label: 'Nueva York (EST)' },
  { value: 'America/Chicago', label: 'Chicago (CST)' },
  { value: 'America/Denver', label: 'Denver (MST)' },
  { value: 'America/Los_Angeles', label: 'Los Ángeles (PST)' },
  { value: 'America/Phoenix', label: 'Phoenix (MST — sin DST)' },
  { value: 'America/Anchorage', label: 'Anchorage (AKST)' },
  { value: 'Pacific/Honolulu', label: 'Honolulu (HST)' },
  { value: 'America/Toronto', label: 'Toronto (EST)' },
  { value: 'America/Vancouver', label: 'Vancouver (PST)' },
  // Latinoamérica
  { value: 'America/Mexico_City', label: 'Ciudad de México' },
  { value: 'America/Argentina/Buenos_Aires', label: 'Buenos Aires' },
  { value: 'America/Santiago', label: 'Santiago' },
  { value: 'America/Sao_Paulo', label: 'São Paulo' },
  { value: 'America/Bogota', label: 'Bogotá' },
  { value: 'America/Lima', label: 'Lima' },
  { value: 'America/Caracas', label: 'Caracas' },
  { value: 'America/Panama', label: 'Panamá' },
  { value: 'America/Guatemala', label: 'Guatemala' },
  { value: 'America/Santo_Domingo', label: 'República Dominicana' },
  { value: 'America/Puerto_Rico', label: 'Puerto Rico (AST)' },
  { value: 'America/Montevideo', label: 'Montevideo' },
  { value: 'America/Asuncion', label: 'Asunción' },
  { value: 'America/La_Paz', label: 'La Paz' },
  { value: 'America/Managua', label: 'Managua' },
  { value: 'America/El_Salvador', label: 'El Salvador' },
  { value: 'America/Tegucigalpa', label: 'Honduras' },
  // Europa
  { value: 'Europe/Madrid', label: 'Madrid' },
  { value: 'Europe/London', label: 'Londres (GMT)' },
  { value: 'Europe/Paris', label: 'París' },
  { value: 'Europe/Berlin', label: 'Berlín' },
  { value: 'Europe/Rome', label: 'Roma' },
  { value: 'Europe/Lisbon', label: 'Lisboa' },
  { value: 'Europe/Amsterdam', label: 'Ámsterdam' },
  { value: 'Europe/Brussels', label: 'Bruselas' },
  { value: 'Europe/Vienna', label: 'Viena' },
  { value: 'Europe/Zurich', label: 'Zúrich' },
  { value: 'Europe/Stockholm', label: 'Estocolmo' },
  { value: 'Europe/Oslo', label: 'Oslo' },
  { value: 'Europe/Copenhagen', label: 'Copenhague' },
  { value: 'Europe/Helsinki', label: 'Helsinki' },
  { value: 'Europe/Dublin', label: 'Dublín' },
  { value: 'Europe/Warsaw', label: 'Varsovia' },
  { value: 'Europe/Prague', label: 'Praga' },
  { value: 'Europe/Athens', label: 'Atenas' },
  { value: 'Europe/Istanbul', label: 'Estambul' },
  { value: 'Europe/Moscow', label: 'Moscú' },
  { value: 'Europe/Kyiv', label: 'Kiev' },
  { value: 'Europe/Bucharest', label: 'Bucarest' },
  { value: 'Europe/Budapest', label: 'Budapest' },
  // Asia-Pacífico
  { value: 'Asia/Tokyo', label: 'Tokio (JST)' },
  { value: 'Asia/Seoul', label: 'Seúl (KST)' },
  { value: 'Asia/Shanghai', label: 'Shanghái (CST)' },
  { value: 'Asia/Hong_Kong', label: 'Hong Kong (HKT)' },
  { value: 'Asia/Singapore', label: 'Singapur (SGT)' },
  { value: 'Asia/Dubai', label: 'Dubái (GST)' },
  { value: 'Asia/Kolkata', label: 'India (IST)' },
  { value: 'Asia/Bangkok', label: 'Bangkok (ICT)' },
  { value: 'Asia/Taipei', label: 'Taipéi' },
  { value: 'Asia/Manila', label: 'Manila' },
  { value: 'Asia/Jakarta', label: 'Yakarta' },
  { value: 'Asia/Ho_Chi_Minh', label: 'Ho Chi Minh' },
  { value: 'Australia/Sydney', label: 'Sydney (AEST)' },
  { value: 'Australia/Melbourne', label: 'Melbourne (AEST)' },
  { value: 'Australia/Perth', label: 'Perth (AWST)' },
  { value: 'Pacific/Auckland', label: 'Auckland (NZST)' },
  { value: 'Pacific/Fiji', label: 'Fiyi' },
  // Medio Oriente y África
  { value: 'Asia/Jerusalem', label: 'Jerusalén (IST)' },
  { value: 'Asia/Riyadh', label: 'Riad (AST)' },
  { value: 'Asia/Qatar', label: 'Qatar' },
  { value: 'Asia/Tehran', label: 'Teherán' },
  { value: 'Africa/Cairo', label: 'El Cairo' },
  { value: 'Africa/Casablanca', label: 'Casablanca' },
  { value: 'Africa/Johannesburg', label: 'Johannesburgo (SAST)' },
  { value: 'Africa/Lagos', label: 'Lagos' },
  { value: 'Africa/Nairobi', label: 'Nairobi' },
];

export interface CoachRegisterFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  professionalTitle: string;
  specialties: string;
  yearsOfExperience: string;
  bio: string;
  timezone: string;
}

export const EMPTY_COACH_REGISTER_FORM: CoachRegisterFormData = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  password: '',
  professionalTitle: '',
  specialties: '',
  yearsOfExperience: '',
  bio: '',
  timezone: '',
};

interface CoachRegisterFormProps {
  formData: CoachRegisterFormData;
  onChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  onPhotoSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  profilePhotoPreview: string | null;
  passwordDirty: boolean;
  loading: boolean;
  canceled?: boolean;
  error?: string;
  onBack: () => void;
  /** Modo invitación de 1 solo uso (sin pasarela de pago Stripe) */
  inviteBadge?: string;
  inviteLabel?: string;
  inviteNotice?: string;
  titleOverride?: string;
  subtitleOverride?: string;
  securityNoteOverride?: string;
  submitLabelOverride?: string;
  submittingLabelOverride?: string;
  cancelLabel?: string;
  onCancel?: () => void;
}

export default function CoachRegisterForm({
  formData,
  onChange,
  onSubmit,
  onPhotoSelect,
  profilePhotoPreview,
  passwordDirty,
  loading,
  canceled = false,
  error,
  onBack,
  inviteBadge,
  inviteLabel,
  inviteNotice,
  titleOverride,
  subtitleOverride,
  securityNoteOverride,
  submitLabelOverride,
  submittingLabelOverride,
  cancelLabel,
  onCancel,
}: CoachRegisterFormProps) {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const inputClasses = (additional?: string) =>
    `focus:ring-emerald-500 w-full px-3 py-2.5 text-gray-800 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:border-transparent ${additional || ''}`;

  const labelClasses = 'block text-sm font-medium text-emerald-700 mb-1';
  const requiredStar = <span className="text-red-500"> *</span>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-400 via-emerald-500 to-emerald-600 flex items-start justify-center p-4 py-6 sm:py-8">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-5 sm:p-8">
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

        {inviteBadge && (
          <div className="flex justify-center mb-3">
            <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold text-center">
              {inviteBadge}
            </span>
          </div>
        )}

        <h1 className="text-2xl font-bold text-emerald-700 mb-2 text-center">
          {titleOverride || t('register.form.trialTitle')}
        </h1>
        <p className="text-gray-600 text-sm text-center mb-4">
          {subtitleOverride || t('register.form.trialSubtitle')}
        </p>

        {inviteLabel && (
          <p className="text-center text-xs font-semibold text-emerald-700 mb-4">
            {inviteLabel}
          </p>
        )}

        {inviteNotice && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg text-xs sm:text-sm mb-4">
            <strong>⚠️</strong> {inviteNotice}
          </div>
        )}

        {canceled && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg text-sm mb-4">
            {t('register.form.paymentCanceled')}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-4">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          {/* Foto de perfil */}
          <div className="flex flex-col items-center mb-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={loading}
              className="relative group cursor-pointer rounded-full focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
            >
              <div className="relative w-24 h-24 rounded-full bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden transition group-hover:border-emerald-400 group-hover:bg-emerald-50">
                {profilePhotoPreview ? (
                  <Image
                    src={profilePhotoPreview}
                    alt={t('register.form.photoAlt')}
                    fill
                    unoptimized
                    sizes="96px"
                    className="object-cover"
                  />
                ) : (
                  <svg
                    className="w-8 h-8 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                )}
              </div>
              <span className="block mt-1.5 text-xs text-gray-500 text-center">
                {profilePhotoPreview ? t('register.form.changePhoto') : t('register.form.addPhoto')}
              </span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={onPhotoSelect}
              className="hidden"
              disabled={loading}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="firstName" className={labelClasses}>
                {t('register.form.firstName')}
                {requiredStar}
              </label>
              <input
                id="firstName"
                name="firstName"
                type="text"
                required
                value={formData.firstName}
                onChange={onChange}
                className={inputClasses()}
                placeholder={t('register.form.firstNamePlaceholder')}
              />
            </div>
            <div>
              <label htmlFor="lastName" className={labelClasses}>
                {t('register.form.lastName')}
                {requiredStar}
              </label>
              <input
                id="lastName"
                name="lastName"
                type="text"
                required
                value={formData.lastName}
                onChange={onChange}
                className={inputClasses()}
                placeholder={t('register.form.lastNamePlaceholder')}
              />
            </div>
          </div>

          <div>
            <label htmlFor="email" className={labelClasses}>
              {t('register.form.email')}
              {requiredStar}
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={onChange}
              className={inputClasses()}
              placeholder={t('register.form.emailPlaceholder')}
            />
          </div>

          <div>
            <label htmlFor="phone" className={labelClasses}>
              {t('register.form.phone')}
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={onChange}
              className={inputClasses()}
              placeholder={t('register.form.phonePlaceholder')}
            />
          </div>

          <div>
            <label htmlFor="password" className={labelClasses}>
              {t('register.form.password')}
              {requiredStar}
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={12}
              value={formData.password}
              onChange={onChange}
              className={inputClasses(
                formData.password && passwordDirty && formData.password.length < 12
                  ? 'border-red-300 focus:ring-red-500'
                  : ''
              )}
              placeholder={t('register.form.passwordPlaceholder')}
            />
            {passwordDirty && (
              <div className="mt-2 space-y-1">
                <p className="text-xs text-gray-500 font-medium">{t('register.form.passwordRulesTitle')}</p>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-xs ${
                      formData.password.length >= 12 ? 'text-green-600' : 'text-gray-400'
                    }`}
                  >
                    {formData.password.length >= 12 ? '✓' : '○'}
                  </span>
                  <span
                    className={`text-xs ${
                      formData.password.length >= 12 ? 'text-green-600' : 'text-gray-500'
                    }`}
                  >
                    {t('register.form.passwordRuleLength')}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-xs ${
                      /[A-Z]/.test(formData.password) ? 'text-green-600' : 'text-gray-400'
                    }`}
                  >
                    {/[A-Z]/.test(formData.password) ? '✓' : '○'}
                  </span>
                  <span
                    className={`text-xs ${
                      /[A-Z]/.test(formData.password) ? 'text-green-600' : 'text-gray-500'
                    }`}
                  >
                    {t('register.form.passwordRuleUpper')}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-xs ${
                      /[a-z]/.test(formData.password) ? 'text-green-600' : 'text-gray-400'
                    }`}
                  >
                    {/[a-z]/.test(formData.password) ? '✓' : '○'}
                  </span>
                  <span
                    className={`text-xs ${
                      /[a-z]/.test(formData.password) ? 'text-green-600' : 'text-gray-500'
                    }`}
                  >
                    {t('register.form.passwordRuleLower')}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-xs ${
                      /\d/.test(formData.password) ? 'text-green-600' : 'text-gray-400'
                    }`}
                  >
                    {/\d/.test(formData.password) ? '✓' : '○'}
                  </span>
                  <span
                    className={`text-xs ${
                      /\d/.test(formData.password) ? 'text-green-600' : 'text-gray-500'
                    }`}
                  >
                    {t('register.form.passwordRuleNumber')}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-xs ${
                      /[!@#$%^&*()_\-+=[\]{}|;':",.<>/?`~]/.test(formData.password)
                        ? 'text-green-600'
                        : 'text-gray-400'
                    }`}
                  >
                    {/[!@#$%^&*()_\-+=[\]{}|;':",.<>/?`~]/.test(formData.password) ? '✓' : '○'}
                  </span>
                  <span
                    className={`text-xs ${
                      /[!@#$%^&*()_\-+=[\]{}|;':",.<>/?`~]/.test(formData.password)
                        ? 'text-green-600'
                        : 'text-gray-500'
                    }`}
                  >
                    {t('register.form.passwordRuleSpecial')}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-gray-200 pt-4 mt-2">
            <p className="text-sm font-semibold text-emerald-700 mb-3">
              {t('register.form.professionalInfo')}
            </p>

            <div className="mb-3">
              <label htmlFor="professionalTitle" className={labelClasses}>
                {t('register.form.professionalTitle')}
              </label>
              <input
                id="professionalTitle"
                name="professionalTitle"
                type="text"
                value={formData.professionalTitle}
                onChange={onChange}
                className={inputClasses()}
                placeholder={t('register.form.professionalTitlePlaceholder')}
              />
            </div>

            <div className="mb-3">
              <label htmlFor="specialties" className={labelClasses}>
                {t('register.form.specialties')}
              </label>
              <input
                id="specialties"
                name="specialties"
                type="text"
                value={formData.specialties}
                onChange={onChange}
                className={inputClasses()}
                placeholder={t('register.form.specialtiesPlaceholder')}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-3">
              <div>
                <label htmlFor="yearsOfExperience" className={labelClasses}>
                  {t('register.form.yearsOfExperience')}
                </label>
                <input
                  id="yearsOfExperience"
                  name="yearsOfExperience"
                  type="number"
                  min="0"
                  max="100"
                  value={formData.yearsOfExperience}
                  onChange={onChange}
                  className={inputClasses()}
                />
              </div>
              <div>
                <label htmlFor="timezone" className={labelClasses}>
                  {t('register.form.timezone')}
                </label>
                <select
                  id="timezone"
                  name="timezone"
                  value={formData.timezone}
                  onChange={onChange}
                  className={inputClasses('text-sm')}
                >
                  {COACH_TIMEZONE_OPTIONS.map((tz) => (
                    <option key={tz.value} value={tz.value}>
                      {tz.value === '' ? t('register.form.selectTimezone') : tz.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mb-3">
              <label htmlFor="bio" className={labelClasses}>
                {t('register.form.bio')}
              </label>
              <textarea
                id="bio"
                name="bio"
                rows={3}
                maxLength={500}
                value={formData.bio}
                onChange={onChange}
                className={inputClasses('resize-none text-sm')}
                placeholder={t('register.form.bioPlaceholder')}
              />
            </div>
          </div>

          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
            <p className="text-xs text-emerald-700">
              <strong>🔒 {securityNoteOverride || t('register.form.securityNote')}</strong>
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 text-white py-3 rounded-lg hover:bg-emerald-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white" />
                {submittingLabelOverride || t('register.form.loading')}
              </span>
            ) : (
              submitLabelOverride || t('register.form.submitTrial')
            )}
          </button>

          {onCancel && cancelLabel && (
            <button
              type="button"
              disabled={loading}
              onClick={onCancel}
              className="w-full py-2.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-sm font-medium transition disabled:opacity-50 cursor-pointer"
            >
              {cancelLabel}
            </button>
          )}
        </form>

        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={onBack}
            className="text-sm text-emerald-600 hover:text-emerald-800 cursor-pointer"
          >
            {t('register.form.backLink')}
          </button>
        </div>
      </div>
    </div>
  );
}
