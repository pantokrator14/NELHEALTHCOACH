import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import CoachContractStep from '@/components/CoachContractStep';
import AdvisorMethodologyStep from '@/components/AdvisorMethodologyStep';
import CoachRegisterForm, {
  EMPTY_COACH_REGISTER_FORM,
  type CoachRegisterFormData,
} from '@/components/CoachRegisterForm';
import type { AdvisorMethodologyPreferences } from '@/lib/api';
import { DEFAULT_METHODOLOGY_PREFS } from '@/lib/methodologyContent';
import { useToast } from '@/components/ui/Toast';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

/**
 * Versión vigente del acuerdo de asesor (register.contract).
 * Se envía al API al registrarse y queda registrada junto a la fecha de aceptación.
 */
const COACH_CONTRACT_VERSION = '1.0';

type RegisterStep = 'landing' | 'contract' | 'methodology' | 'form' | 'verify-email';

export default function Register() {
  const router = useRouter();
  const { t } = useTranslation();
  const { showToast, ToastComponent } = useToast();
  const [step, setStep] = useState<RegisterStep>('landing');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CoachRegisterFormData>(EMPTY_COACH_REGISTER_FORM);
  const [methodologyPrefs, setMethodologyPrefs] = useState<AdvisorMethodologyPreferences>({
    ...DEFAULT_METHODOLOGY_PREFS,
  });
  const [canceled, setCanceled] = useState(false);
  const [profilePhotoPreview, setProfilePhotoPreview] = useState<string | null>(null);
  const [profilePhotoBase64, setProfilePhotoBase64] = useState<string | null>(null);
  const [passwordDirty, setPasswordDirty] = useState(false);

  // Subir siempre al inicio de la ventana al cambiar de paso (landing -> contrato -> formulario)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [step]);

  // ── Detectar cancelación desde Stripe ──

  useEffect(() => {
    void (async () => {
      if (!router.isReady || router.query.canceled !== 'true') return;
      await Promise.resolve(); // frontera async (set-state-in-effect)
      setCanceled(true);
      const saved = sessionStorage.getItem('registerFormData');
      const savedMeth = sessionStorage.getItem('registerMethodologyPrefs');
      if (savedMeth) {
        try {
          setMethodologyPrefs({ ...DEFAULT_METHODOLOGY_PREFS, ...JSON.parse(savedMeth) });
        } catch {
          /* ignore */
        }
      }
      if (saved) {
        try {
          setFormData(JSON.parse(saved));
          setStep('form');
        } catch {
          setStep('landing');
        }
      } else {
        setStep('landing');
      }
    })();
  }, [router.isReady, router.query.canceled]);

  // ── Landing → Contract ──

  const handleStartTrial = () => {
    setCanceled(false);
    setError('');
    setStep('contract');
  };

  // ── Contrato: aceptar → preferencias metodológicas (opcional) ──

  const handleContractAccept = () => {
    setCanceled(false);
    setError('');
    setStep('methodology');
  };

  const handleContractReject = () => {
    setCanceled(false);
    setError('');
    setStep('landing');
  };

  // ── Manejo de cambios en el formulario ──

  const handleFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === 'password' && !passwordDirty && value.length > 0) {
      setPasswordDirty(true);
    }
  };

  // ── Manejo de foto de perfil ──

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError(t('register.errors.invalidImage'));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError(t('register.errors.imageTooLarge'));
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

  // ── Enviar formulario ──

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const specialties = formData.specialties
      ? formData.specialties.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    const payload = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      professionalTitle: formData.professionalTitle,
      specialties,
      yearsOfExperience: Number(formData.yearsOfExperience) || 0,
      bio: formData.bio,
      timezone: formData.timezone,
      profilePhoto: profilePhotoBase64 || undefined,
      contractAccepted: true,
      contractVersion: COACH_CONTRACT_VERSION,
      methodologyPreferences: methodologyPrefs,
    };

    sessionStorage.setItem('registerFormData', JSON.stringify(formData));
    sessionStorage.setItem('registerMethodologyPrefs', JSON.stringify(methodologyPrefs));

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/trial-register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!result.success) {
        if (result.code === 'TRIAL_ALREADY_USED') {
          setError(t('register.errors.trialAlreadyUsed'));
          return;
        }
        throw new Error(result.message || t('register.errors.generic'));
      }

      sessionStorage.removeItem('registerFormData');
      sessionStorage.removeItem('registerMethodologyPrefs');

      if (result.data?.checkoutUrl) {
        window.location.href = result.data.checkoutUrl;
      } else {
        setStep('verify-email');
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : t('register.errors.generic');

      if (message.includes('temporalmente no disponible')) {
        setError(t('register.errors.serviceUnavailable'));
        showToast(t('register.errors.serviceUnavailable'), 'warning');
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  // ── Renderizar según el paso ──

  const renderStep = () => {
    switch (step) {
      case 'landing':
        return (
          <div className="min-h-screen bg-gradient-to-br from-emerald-400 via-emerald-500 to-emerald-600 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 sm:p-8 text-center">
              <div className="relative w-48 h-16 mx-auto mb-6">
                <Image
                  src="/logo2.png"
                  alt="NELHEALTHCOACH Logo"
                  fill
                  sizes="192px"
                  style={{ objectFit: 'contain' }}
                  priority
                />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-emerald-700 mb-3">
                {t('register.landing.title')}
              </h1>
              <p className="text-gray-600 mb-2">
                {t('register.landing.subtitlePrefix')}<strong>{t('register.landing.subtitleHighlight')}</strong>{t('register.landing.subtitleSuffix')}
              </p>
              <p className="text-gray-500 text-sm mb-6">
                {t('register.landing.cardNote')}
              </p>

              <div className="bg-emerald-50 rounded-xl p-4 mb-6 text-left">
                <ul className="space-y-2 text-sm text-emerald-800">
                  <li className="flex items-start gap-2">
                    <svg className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>{t('register.landing.bullet1')}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <svg className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>{t('register.landing.bullet2')}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <svg className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>{t('register.landing.bullet3')}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <svg className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>{t('register.landing.bullet4')}</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={handleStartTrial}
                className="w-full bg-emerald-600 text-white py-3.5 rounded-xl hover:bg-emerald-700 transition font-semibold text-lg shadow-lg hover:shadow-xl cursor-pointer"
              >
                {t('register.landing.startBtn')}
              </button>

              <p className="text-xs text-gray-400 mt-3">
                {t('register.landing.noChargeToday')}
              </p>

              <div className="mt-6 pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-500">
                  {t('register.landing.alreadyHaveAccount')}{' '}
                  <Link href="/login" className="text-emerald-600 hover:text-emerald-800 font-medium">
                    {t('register.landing.loginLink')}
                  </Link>
                </p>
              </div>
            </div>
          </div>
        );

      case 'contract':
        return (
          <CoachContractStep
            onAccept={handleContractAccept}
            onReject={handleContractReject}
            isTrial={true}
          />
        );

      case 'methodology':
        return (
          <AdvisorMethodologyStep
            mode="step"
            value={methodologyPrefs}
            onChange={setMethodologyPrefs}
            onContinue={() => {
              setError('');
              setStep('form');
            }}
            onSkip={() => {
              setError('');
              setStep('form');
            }}
            onBack={() => setStep('contract')}
          />
        );

      case 'form':
        return (
          <CoachRegisterForm
            formData={formData}
            onChange={handleFormChange}
            onSubmit={handleRegister}
            onPhotoSelect={handlePhotoSelect}
            profilePhotoPreview={profilePhotoPreview}
            passwordDirty={passwordDirty}
            loading={loading}
            canceled={canceled}
            onBack={() => setStep('methodology')}
          />
        );

      case 'verify-email':
        return (
          <div className="min-h-screen bg-gradient-to-br from-emerald-400 via-emerald-500 to-emerald-600 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 sm:p-8 text-center">
              <div className="relative w-48 h-16 mx-auto mb-6">
                <Image
                  src="/logo2.png"
                  alt="NELHEALTHCOACH Logo"
                  fill
                  sizes="192px"
                  style={{ objectFit: 'contain' }}
                  priority
                />
              </div>

              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>

              <h1 className="text-xl font-bold text-emerald-700 mb-2">
                {t('register.verifyEmail.title')}
              </h1>
              <p className="text-gray-600 text-sm mb-4">
                {t('register.verifyEmail.sentTo')}{' '}
                <strong className="text-emerald-700">{formData.email}</strong>.
              </p>
              <p className="text-gray-500 text-xs mb-6">
                {t('register.verifyEmail.instructions')}
              </p>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-6">
                <p className="text-xs text-amber-700">
                  <strong>💡 {t('register.verifyEmail.importantLabel')}</strong> {t('register.verifyEmail.importantNote')}
                </p>
              </div>

              <Link
                href="/login"
                className="inline-block bg-emerald-600 text-white px-6 py-3 rounded-lg hover:bg-emerald-700 transition font-medium text-sm w-full"
              >
                {t('register.verifyEmail.goToLogin')}
              </Link>

              <p className="text-xs text-gray-400 mt-4">
                {t('register.verifyEmail.didNotReceive')}{' '}
                <button
                  onClick={() => window.location.reload()}
                  className="text-emerald-600 hover:text-emerald-800 underline"
                >
                  {t('register.verifyEmail.tryAgain')}
                </button>
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <Head>
        <title>{t('navigation.register')} - NELHEALTHCOACH</title>
      </Head>

      {error && (
        <div className="fixed top-4 left-4 right-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 z-50">
          <div className="bg-red-50 border border-red-200 text-red-700 px-5 py-3 rounded-lg shadow-lg max-w-md mx-auto text-sm">
            {error}
          </div>
        </div>
      )}

      {renderStep()}

      <ToastComponent />
    </>
  );
}
