// apps/dashboard/src/pages/register/invite/[token].tsx
// Registro privado de un solo uso para coaches de prueba (sin canal de pago Stripe).
// Seguridad:
// - Al abrir la página se reclama atómicamente el enlace (active -> in_use) y se recibe un sessionNonce
//   almacenado exclusivamente en memoria de esta pestaña.
// - Si el enlace ya fue usado, cancelado, cerrado, revocado o caducó -> renderiza la página 404 personalizada.
// - Si el usuario cancela o cierra la pestaña -> envía señal de abandono y el enlace queda inutilizado.

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Image from 'next/image';
import { useTranslation } from 'react-i18next';
import CoachContractStep from '@/components/CoachContractStep';
import Custom404 from '@/pages/404';
import { useToast } from '@/components/ui/Toast';
import { apiClient } from '@/lib/api';
import { setAuthToken } from '@/lib/authSession';
import { translateApiError } from '@/lib/apiErrorText';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
const COACH_CONTRACT_VERSION = '1.0';

const TIMEZONE_OPTIONS = [
  { value: '', label: 'Seleccionar zona horaria' },
  { value: 'America/New_York', label: 'Nueva York (EST)' },
  { value: 'America/Chicago', label: 'Chicago (CST)' },
  { value: 'America/Denver', label: 'Denver (MST)' },
  { value: 'America/Los_Angeles', label: 'Los Ángeles (PST)' },
  { value: 'America/Mexico_City', label: 'Ciudad de México' },
  { value: 'America/Bogota', label: 'Bogotá' },
  { value: 'America/Caracas', label: 'Caracas' },
  { value: 'America/Lima', label: 'Lima' },
  { value: 'America/Santiago', label: 'Santiago' },
  { value: 'America/Argentina/Buenos_Aires', label: 'Buenos Aires' },
  { value: 'America/Sao_Paulo', label: 'São Paulo' },
  { value: 'America/Panama', label: 'Panamá' },
  { value: 'America/Santo_Domingo', label: 'República Dominicana' },
  { value: 'Europe/Madrid', label: 'Madrid' },
  { value: 'Europe/London', label: 'Londres (GMT)' },
  { value: 'Europe/Paris', label: 'París' },
  { value: 'Europe/Rome', label: 'Roma' },
  { value: 'Europe/Berlin', label: 'Berlín' },
  { value: 'Europe/Lisbon', label: 'Lisboa' },
];

type InviteValidateOutcome =
  | { ok: true; sessionNonce: string; label: string }
  | { ok: false };

// Protege contra el doble montaje de React StrictMode en desarrollo
const validationCache = new Map<string, Promise<InviteValidateOutcome>>();

function validateInviteOnce(token: string): Promise<InviteValidateOutcome> {
  const existing = validationCache.get(token);
  if (existing) return existing;

  const promise: Promise<InviteValidateOutcome> = apiClient
    .validateCoachInvite(token)
    .then((res) => {
      if (res?.success && res?.data?.sessionNonce) {
        return {
          ok: true as const,
          sessionNonce: String(res.data.sessionNonce),
          label: String(res.data.label || ''),
        };
      }
      return { ok: false as const };
    })
    .catch(() => ({ ok: false as const }));

  validationCache.set(token, promise);
  return promise;
}

type InviteStep = 'validating' | 'expired' | 'contract' | 'form';

interface FormDataState {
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

const emptyForm: FormDataState = {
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

export default function CoachInviteRegisterPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const { showToast, ToastComponent } = useToast();

  const rawToken =
    typeof router.query.token === 'string' ? router.query.token.trim() : '';

  const [step, setStep] = useState<InviteStep>('validating');
  const [sessionNonce, setSessionNonce] = useState<string>('');
  const [inviteLabel, setInviteLabel] = useState<string>('');
  const [formData, setFormData] = useState<FormDataState>(emptyForm);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [profilePhotoPreview, setProfilePhotoPreview] = useState<string | null>(null);
  const [profilePhotoBase64, setProfilePhotoBase64] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sessionNonceRef = useRef<string>('');
  const tokenRef = useRef<string>('');
  const completedRef = useRef<boolean>(false);
  const abandonedRef = useRef<boolean>(false);

  const sendAbandonBeacon = useCallback(() => {
    if (completedRef.current || abandonedRef.current) return;
    if (!tokenRef.current || !sessionNonceRef.current) return;
    abandonedRef.current = true;

    const payload = JSON.stringify({
      token: tokenRef.current,
      sessionNonce: sessionNonceRef.current,
    });

    try {
      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        const blob = new Blob([payload], { type: 'text/plain;charset=UTF-8' });
        navigator.sendBeacon(`${API_BASE_URL}/api/coaches/invite/abandon`, blob);
        return;
      }
    } catch {
      // Fallback below
    }

    void apiClient.abandonCoachInvite(tokenRef.current, sessionNonceRef.current);
  }, []);

  // 1. Validar y reclamar el token una única vez al cargar
  useEffect(() => {
    if (!router.isReady) return;
    if (!rawToken) {
      void Promise.resolve().then(() => setStep('expired'));
      return;
    }

    let cancelled = false;
    tokenRef.current = rawToken;

    void validateInviteOnce(rawToken).then((outcome) => {
      if (cancelled) return;
      if (outcome.ok) {
        sessionNonceRef.current = outcome.sessionNonce;
        setSessionNonce(outcome.sessionNonce);
        setInviteLabel(outcome.label);
        setStep('contract');
      } else {
        setStep('expired');
      }
    });

    return () => {
      cancelled = true;
    };
  }, [router.isReady, rawToken]);

  // 2. Autodestruir el enlace si se cierra o abandona la pestaña antes de completar el registro
  useEffect(() => {
    if (!sessionNonce) return;

    const handlePageHide = () => {
      sendAbandonBeacon();
    };

    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('beforeunload', handlePageHide);

    return () => {
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('beforeunload', handlePageHide);
    };
  }, [sessionNonce, sendAbandonBeacon]);

  const handleExplicitCancel = async (skipConfirm = false) => {
    if (!skipConfirm && !window.confirm(t('inviteRegister.cancelConfirm'))) {
      return;
    }
    abandonedRef.current = true;
    if (tokenRef.current && sessionNonceRef.current) {
      await apiClient.abandonCoachInvite(tokenRef.current, sessionNonceRef.current);
    }
    validationCache.delete(tokenRef.current);
    setSessionNonce('');
    sessionNonceRef.current = '';
    setStep('expired');
  };

  const handleFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Selecciona un archivo de imagen válido');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('La imagen no debe superar los 5 MB');
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setProfilePhotoPreview(previewUrl);

    const reader = new FileReader();
    reader.onload = () => {
      setProfilePhotoBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
    if (!passwordRegex.test(formData.password)) {
      setError(
        t('register.passwordRequirements', {
          defaultValue:
            'La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula, un número y un carácter especial.',
        })
      );
      return;
    }

    try {
      setSubmitting(true);
      const specialtiesArray = formData.specialties
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await apiClient.registerWithCoachInvite({
        token: rawToken,
        sessionNonce,
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
        professionalTitle: formData.professionalTitle.trim() || undefined,
        specialties: specialtiesArray.length > 0 ? specialtiesArray : undefined,
        yearsOfExperience: formData.yearsOfExperience
          ? Number(formData.yearsOfExperience)
          : undefined,
        bio: formData.bio.trim() || undefined,
        timezone: formData.timezone || undefined,
        profilePhoto: profilePhotoBase64 || undefined,
        contractAccepted: true,
        contractVersion: COACH_CONTRACT_VERSION,
      });

      if (res?.success && res?.token) {
        completedRef.current = true;
        validationCache.delete(rawToken);
        setAuthToken(res.token);
        showToast(t('inviteRegister.successToast'), 'success');
        router.replace('/dashboard');
      } else {
        setError(res?.message || 'No se pudo completar el registro');
      }
    } catch (err: unknown) {
      const apiErr = err as Error & { status?: number; code?: string };
      if (apiErr.status === 410 || apiErr.code === 'INVITE_EXPIRED') {
        abandonedRef.current = true;
        validationCache.delete(rawToken);
        setStep('expired');
        return;
      }
      setError(translateApiError(err, t, 'register.errorGeneric'));
    } finally {
      setSubmitting(false);
    }
  };

  if (step === 'expired') {
    return <Custom404 expiredInvite />;
  }

  if (step === 'validating') {
    return (
      <>
        <Head>
          <title>{t('inviteRegister.pageTitle')}</title>
        </Head>
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-[#003B5C] to-[#005B8C] flex flex-col items-center justify-center p-6 text-white gap-4">
          <div className="w-12 h-12 border-4 border-sky-300/30 border-t-white rounded-full animate-spin" />
          <p className="text-sm font-semibold text-sky-100">
            {t('inviteRegister.validating')}
          </p>
        </div>
      </>
    );
  }

  if (step === 'contract') {
    return (
      <>
        <Head>
          <title>{t('inviteRegister.pageTitle')}</title>
        </Head>
        <CoachContractStep
          isTrial
          onAccept={() => {
            setError('');
            setStep('form');
          }}
          onReject={() => {
            void handleExplicitCancel(false);
          }}
        />
        <ToastComponent />
      </>
    );
  }

  return (
    <>
      <Head>
        <title>{t('inviteRegister.pageTitle')}</title>
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-emerald-500 via-[#005B8C] to-slate-900 py-8 px-4 flex items-center justify-center">
        <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-white/40 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#00426A] to-[#005B8C] p-6 sm:p-8 text-white">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-white p-1 flex items-center justify-center shadow-sm">
                  <Image
                    src="/logo.png"
                    alt="NELHEALTHCOACH"
                    width={36}
                    height={36}
                    className="rounded-full object-contain"
                  />
                </div>
                <span className="font-extrabold tracking-tight text-base">
                  NELHEALTHCOACH
                </span>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-emerald-200 text-xs font-bold">
                {t('inviteRegister.badge')}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold">
              {t('inviteRegister.title')}
            </h1>
            <p className="text-sm text-sky-100 mt-1.5 leading-relaxed">
              {t('inviteRegister.subtitle')}
            </p>
            {inviteLabel && (
              <p className="mt-2 text-xs font-semibold text-amber-200">
                {inviteLabel}
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
            {/* Aviso de un solo uso */}
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs sm:text-sm text-amber-900 flex items-start gap-2.5">
              <span className="font-extrabold text-amber-600 mt-0.5">⚠️</span>
              <span>{t('inviteRegister.oneTimeNotice')}</span>
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 font-medium">
                {error}
              </div>
            )}

            {/* Foto de perfil opcional */}
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-slate-100 border-2 border-slate-200 overflow-hidden flex items-center justify-center shrink-0 relative">
                {profilePhotoPreview ? (
                  <Image
                    src={profilePhotoPreview}
                    alt="Preview"
                    fill
                    sizes="64px"
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <span className="text-2xl text-slate-400">👤</span>
                )}
              </div>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-1.5 rounded-lg border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-50 transition cursor-pointer"
                >
                  {t('register.uploadPhoto', { defaultValue: 'Subir foto de perfil (opcional)' })}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {t('register.firstName', { defaultValue: 'Nombre' })} *
                </label>
                <input
                  type="text"
                  name="firstName"
                  required
                  value={formData.firstName}
                  onChange={handleFormChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-800 focus:ring-2 focus:ring-[#005B8C] focus:border-[#005B8C]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {t('register.lastName', { defaultValue: 'Apellido' })} *
                </label>
                <input
                  type="text"
                  name="lastName"
                  required
                  value={formData.lastName}
                  onChange={handleFormChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-800 focus:ring-2 focus:ring-[#005B8C] focus:border-[#005B8C]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {t('register.email', { defaultValue: 'Correo electrónico' })} *
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleFormChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-800 focus:ring-2 focus:ring-[#005B8C] focus:border-[#005B8C]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {t('register.phone', { defaultValue: 'Teléfono' })} *
                </label>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleFormChange}
                  placeholder="+1 (555) 123-4567"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-800 focus:ring-2 focus:ring-[#005B8C] focus:border-[#005B8C]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                {t('register.password', { defaultValue: 'Contraseña' })} *
              </label>
              <input
                type="password"
                name="password"
                required
                minLength={8}
                value={formData.password}
                onChange={handleFormChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-800 focus:ring-2 focus:ring-[#005B8C] focus:border-[#005B8C]"
              />
              <p className="text-[11px] text-gray-500 mt-1">
                {t('register.passwordHint', {
                  defaultValue: 'Mínimo 8 caracteres, incluyendo mayúscula, minúscula, número y carácter especial.',
                })}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {t('register.professionalTitle', { defaultValue: 'Título profesional' })}
                </label>
                <input
                  type="text"
                  name="professionalTitle"
                  value={formData.professionalTitle}
                  onChange={handleFormChange}
                  placeholder="Asesor de Salud"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-800 focus:ring-2 focus:ring-[#005B8C] focus:border-[#005B8C]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {t('register.timezone', { defaultValue: 'Zona horaria' })}
                </label>
                <select
                  name="timezone"
                  value={formData.timezone}
                  onChange={handleFormChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-800 bg-white focus:ring-2 focus:ring-[#005B8C] focus:border-[#005B8C]"
                >
                  {TIMEZONE_OPTIONS.map((tz) => (
                    <option key={tz.value} value={tz.value}>
                      {tz.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {t('register.specialties', { defaultValue: 'Especialidades (separadas por coma)' })}
                </label>
                <input
                  type="text"
                  name="specialties"
                  value={formData.specialties}
                  onChange={handleFormChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-800 focus:ring-2 focus:ring-[#005B8C] focus:border-[#005B8C]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {t('register.yearsOfExperience', { defaultValue: 'Años de experiencia' })}
                </label>
                <input
                  type="number"
                  name="yearsOfExperience"
                  min={0}
                  max={60}
                  value={formData.yearsOfExperience}
                  onChange={handleFormChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-800 focus:ring-2 focus:ring-[#005B8C] focus:border-[#005B8C]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                {t('register.bio', { defaultValue: 'Biografía breve' })}
              </label>
              <textarea
                name="bio"
                rows={3}
                value={formData.bio}
                onChange={handleFormChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-800 focus:ring-2 focus:ring-[#005B8C] focus:border-[#005B8C]"
              />
            </div>

            <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  void handleExplicitCancel(false);
                }}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-sm font-bold transition cursor-pointer disabled:opacity-50"
              >
                {t('inviteRegister.cancelBtn')}
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-[#005B8C] hover:from-emerald-700 hover:to-[#004870] text-white text-sm font-extrabold shadow-md transition cursor-pointer disabled:opacity-50"
              >
                {submitting
                  ? t('inviteRegister.submittingBtn')
                  : t('inviteRegister.submitBtn')}
              </button>
            </div>
          </form>
        </div>
      </div>

      <ToastComponent />
    </>
  );
}
