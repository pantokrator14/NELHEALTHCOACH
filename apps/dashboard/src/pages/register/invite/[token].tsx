// apps/dashboard/src/pages/register/invite/[token].tsx
// Registro privado de un solo uso para asesores de prueba (sin canal de pago Stripe).
// Reutiliza exactamente el mismo acuerdo (CoachContractStep) y formulario (CoachRegisterForm)
// del registro normal de asesores, saltando la pasarela de pago.

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Image from 'next/image';
import { useTranslation } from 'react-i18next';
import CoachContractStep from '@/components/CoachContractStep';
import CoachRegisterForm, {
  EMPTY_COACH_REGISTER_FORM,
  type CoachRegisterFormData,
} from '@/components/CoachRegisterForm';
import Custom404 from '@/pages/404';
import { useToast } from '@/components/ui/Toast';
import { apiClient } from '@/lib/api';
import { setAuthToken } from '@/lib/authSession';
import { translateApiError } from '@/lib/apiErrorText';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
const COACH_CONTRACT_VERSION = '1.0';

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

export default function CoachInviteRegisterPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const { showToast, ToastComponent } = useToast();

  const rawToken =
    typeof router.query.token === 'string' ? router.query.token.trim() : '';

  const [step, setStep] = useState<InviteStep>('validating');
  const [sessionNonce, setSessionNonce] = useState<string>('');
  const [inviteLabel, setInviteLabel] = useState<string>('');
  const [formData, setFormData] = useState<CoachRegisterFormData>(EMPTY_COACH_REGISTER_FORM);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [passwordDirty, setPasswordDirty] = useState(false);
  const [profilePhotoPreview, setProfilePhotoPreview] = useState<string | null>(null);
  const [profilePhotoBase64, setProfilePhotoBase64] = useState<string | null>(null);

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
    if (name === 'password' && !passwordDirty && value.length > 0) {
      setPasswordDirty(true);
    }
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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    try {
      setSubmitting(true);
      const specialties = formData.specialties
        ? formData.specialties
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

      const res = await apiClient.registerWithCoachInvite({
        token: rawToken,
        sessionNonce,
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
        professionalTitle: formData.professionalTitle.trim() || undefined,
        specialties: specialties.length > 0 ? specialties : undefined,
        yearsOfExperience: Number(formData.yearsOfExperience) || 0,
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
        setError(res?.message || t('register.errors.generic'));
      }
    } catch (err: unknown) {
      const apiErr = err as Error & { status?: number; code?: string };
      if (apiErr.status === 410 || apiErr.code === 'INVITE_EXPIRED') {
        abandonedRef.current = true;
        validationCache.delete(rawToken);
        setStep('expired');
        return;
      }
      setError(translateApiError(err, t, 'register.errors.generic'));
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
        <div className="min-h-screen bg-gradient-to-br from-emerald-400 via-emerald-500 to-emerald-600 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8 flex flex-col items-center gap-4 text-center">
            <div className="relative w-44 h-14">
              <Image
                src="/logo2.png"
                alt="NELHEALTHCOACH Logo"
                fill
                sizes="176px"
                style={{ objectFit: 'contain' }}
                priority
              />
            </div>
            <div className="w-10 h-10 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
            <p className="text-sm font-medium text-gray-600">
              {t('inviteRegister.validating')}
            </p>
          </div>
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
          isTrial={true}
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
      <CoachRegisterForm
        formData={formData}
        onChange={handleFormChange}
        onSubmit={handleSubmit}
        onPhotoSelect={handlePhotoSelect}
        profilePhotoPreview={profilePhotoPreview}
        passwordDirty={passwordDirty}
        loading={submitting}
        error={error}
        onBack={() => setStep('contract')}
        inviteBadge={t('inviteRegister.badge')}
        inviteLabel={inviteLabel}
        inviteNotice={t('inviteRegister.oneTimeNotice')}
        titleOverride={t('inviteRegister.title')}
        subtitleOverride={t('inviteRegister.subtitle')}
        submitLabelOverride={t('inviteRegister.submitBtn')}
        submittingLabelOverride={t('inviteRegister.submittingBtn')}
        cancelLabel={t('inviteRegister.cancelBtn')}
        onCancel={() => {
          void handleExplicitCancel(false);
        }}
      />
      <ToastComponent />
    </>
  );
}
