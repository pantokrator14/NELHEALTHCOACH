// apps/form/src/pages/index.tsx
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import ContractStep from '@/components/ContractStep';
import PaymentStep from '@/components/PaymentStep';
import PersonalDataStep from '@/components/PersonalDataStep';
import BasicMedicalStep from '@/components/BasicMedicalStep';
import HealthEvaluationsStep from '@/components/HealthEvaluationsStep';
import ObjectivesStep from '@/components/ObjectivesStep';
import LifestyleContextStep from '@/components/LifestyleContextStep';
import MentalHealthStep from '@/components/MentalHealthStep';
import DocumentsStep from '@/components/DocumentsStep';
import SuccessStep from '@/components/SuccessStep';
import { apiClient, FormPayload, API_BASE_URL, CONTRACT_VERSION } from '@/lib/api';
import { PersonalDataFormValues, MedicalDataFormValues } from '@/lib/validation';

interface CompleteHealthFormData {
  contractAccepted: boolean;
  contractVersion: string;
  personalData: PersonalDataFormValues;
  medicalData: MedicalDataFormValues;
}

interface HealthFormData {
  contractAccepted?: boolean;
  contractVersion?: string;
  paymentCompleted?: boolean;
  personalData?: Partial<PersonalDataFormValues>;
  medicalData?: Partial<MedicalDataFormValues>;
  stripeSessionId?: string;
  healthDataConsent?: boolean;
  termsAndPrivacyConsent?: boolean;
  immediateServiceConsent?: boolean;
  marketingConsent?: boolean;
  consentTimestamp?: string;
  consentPolicyVersion?: string;
}

interface HealthEvaluationsStepData {
  mainComplaint: string;
  carbohydrateAddiction?: (string | undefined)[];
  leptinResistance?: (string | undefined)[];
  circadianRhythms?: (string | undefined)[];
  sleepHygiene?: (string | undefined)[];
  electrosmogExposure?: (string | undefined)[];
  generalToxicity?: (string | undefined)[];
  microbiotaHealth?: (string | undefined)[];
  [key: string]: unknown;
}

// Mapa de campos del formulario a su paso correspondiente.
// Cuando la validación final falle, navegaremos al paso donde está el campo faltante.
const FIELD_TO_STEP: Record<string, number> = {
  // Datos personales (step 3)
  name: 3, email: 3, phone: 3, address: 3, birthDate: 3,
  gender: 3, age: 3, weight: 3, height: 3, maritalStatus: 3,
  education: 3, occupation: 3,
  // Información médica básica (step 4)
  mainComplaint: 4, medications: 4, supplements: 4,
  currentPastConditions: 4, additionalMedicalHistory: 4,
  employmentHistory: 4, hobbies: 4, allergies: 4, surgeries: 4,
  housingHistory: 4,
  // Evaluaciones de salud (step 5)
  carbohydrateAddiction: 5, leptinResistance: 5, circadianRhythms: 5,
  sleepHygiene: 5, electrosmogExposure: 5, generalToxicity: 5,
  microbiotaHealth: 5,
  // Bienestar emocional / Salud mental (step 6)
  mentalHealthEmotionIdentification: 6, mentalHealthEmotionIntensity: 6,
  mentalHealthUncomfortableEmotion: 6, mentalHealthInternalDialogue: 6,
  mentalHealthStressStrategies: 6, mentalHealthSayingNo: 6,
  mentalHealthRelationships: 6, mentalHealthExpressThoughts: 6,
  mentalHealthEmotionalDependence: 6, mentalHealthPurpose: 6,
  mentalHealthFailureReaction: 6, mentalHealthSelfConnection: 6,
  mentalHealthSelfRelationship: 6, mentalHealthLimitingBeliefs: 6,
  mentalHealthIdealBalance: 6,
  // Contexto y Estilo de Vida (step 7)
  typicalWeekday: 7, typicalWeekend: 7, whoCooks: 7,
  currentActivityLevel: 7, physicalLimitations: 7,
};

const convertPersonalDataForApi = (data: PersonalDataFormValues): FormPayload['personalData'] => {
  const result: FormPayload['personalData'] = {};
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      result[key] = value;
    }
  });
  if (!result.timezone && typeof Intl !== 'undefined') {
    const detectedTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (detectedTz) result.timezone = detectedTz;
  }
  return result;
};

const convertMedicalDataForApi = (data: MedicalDataFormValues): FormPayload['medicalData'] => {
  const result: FormPayload['medicalData'] = {};

  (Object.keys(data) as Array<keyof MedicalDataFormValues>).forEach((key) => {
    const value = data[key];
    if (value !== undefined && value !== null && value !== '') {
      if (key === 'documents' && Array.isArray(value)) {
        console.log('📋 Procesando documentos en convertMedicalDataForApi:', {
          arrayLength: value.length,
          firstItemType: value[0] ? typeof value[0] : 'empty',
          firstItemConstructor: value[0] ? value[0].constructor.name : 'empty',
          isFile: value[0] instanceof File
        });
        // Filtramos solo los archivos y aseguramos el tipo con as File[]
        const files = value.filter((item): item is File => item instanceof File) as File[];
        console.log('📋 Archivos filtrados:', files.length);
        if (files.length > 0) {
          // Asignación directa a la propiedad conocida (segura)
          result.documents = files;
          console.log('✅ Documentos asignados al resultado:', files.length);
        }
      } else {
        // Para el resto de campos, usamos un cast a Record<string, unknown>
        // Esto le dice a TypeScript que confíe en que la clave es una string y el valor es cualquier cosa,
        // pero no estamos usando 'any', sino un tipo índice más permisivo.
        (result as Record<string, unknown>)[key] = value;
      }
    }
  });

  return result;
};

const FormPage: React.FC = () => {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState<HealthFormData>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [coachId, setCoachId] = useState<string | null>(null);
  const [blocked, setBlocked] = useState(false);

  // Leer coachId de query params al montar
  const [isFree, setIsFree] = useState(false);

  useEffect(() => {
    void (async () => {
      if (!router.isReady) return;
      await Promise.resolve(); // frontera async (react-hooks/set-state-in-effect)
      const coachParam = router.query.coach as string;
      if (coachParam) {
        setCoachId(coachParam);
        console.log('🔗 Coach ID recibido via query param:', coachParam);
      } else {
        // Sin coachId: bloquear acceso y loguear el intento en la API
        setBlocked(true);
        console.warn('🚫 Acceso denegado: no se proporcionó coach ID');
        fetch(`${API_BASE_URL}/api/log-unauthorized`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ip: window.location.hostname,
            path: window.location.pathname,
            query: window.location.search,
            userAgent: navigator.userAgent,
            timestamp: new Date().toISOString(),
          }),
        }).catch(() => console.warn('No se pudo loguear intento no autorizado'));
      }

      // Detectar si es link gratuito (sin pago)
      const freeParam = router.query.free === '1';
      if (freeParam) {
        setIsFree(true);
        console.log('🆓 Acceso gratuito — se saltará el paso de pago');
      }

      // Verificar si volvemos de Stripe con pago exitoso
      const paymentSuccess = router.query.payment === 'success';
      if (paymentSuccess) {
        const paymentPending = sessionStorage.getItem('nel_payment_pending');
        if (paymentPending) {
          console.log('✅ Pago verificado, saltando PaymentStep');
          sessionStorage.removeItem('nel_payment_pending');
          // Leer el paso guardado antes de ir a Stripe
          const savedStep = Number(sessionStorage.getItem('nel_current_step')) || 1;
          sessionStorage.removeItem('nel_current_step');

          // Capturar el session_id de Stripe para verificación backend
          const sessionId = router.query.session_id as string;
          console.log('🔑 Stripe Session ID recibido:', sessionId);

          updateFormData({
            paymentCompleted: true,
            stripeSessionId: sessionId || undefined,
          });
          setStep(savedStep + 1);
        }
      }

      // Si venimos con payment=canceled, volver al PaymentStep
      if (router.query.payment === 'canceled') {
        console.log('⚠️ Pago cancelado, el usuario puede reintentar');
        const savedStep = Number(sessionStorage.getItem('nel_current_step')) || 1;
        sessionStorage.removeItem('nel_current_step');
        sessionStorage.removeItem('nel_payment_pending');
        setStep(savedStep);
      }
    })();
  }, [router.isReady, router.query.coach, router.query.payment, router.query.free, router.query.session_id]);

  const nextStep = () => { setStep(step + 1); window.scrollTo(0, 0); };

  // Garantiza subir al inicio de la ventana en cualquier transición de paso
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [step]);
  const prevStep = () => {
    const newStep = step - 1;
    // En modo gratuito: saltar PaymentStep (índice 1) al ir hacia atrás
    if (isFree && newStep === 1) {
      setStep(0);
    } else {
      setStep(newStep);
    }
    window.scrollTo(0, 0);
  };

  // Declaración hoisted: se usa dentro del efecto de query params más abajo
  function updateFormData(newData: Partial<HealthFormData>) {
    setFormData(prev => ({ ...prev, ...newData }));
  }

  const handleContractAccept = (consentData?: import('@/components/ContractStep').ContractConsentData) => {
    updateFormData({
      contractAccepted: true,
      contractVersion: CONTRACT_VERSION,
      paymentCompleted: isFree,
      healthDataConsent: consentData?.healthDataConsent ?? true,
      termsAndPrivacyConsent: consentData?.termsAndPrivacyConsent ?? true,
      immediateServiceConsent: consentData?.immediateServiceConsent ?? true,
      marketingConsent: consentData?.marketingConsent ?? false,
      consentTimestamp: consentData?.consentTimestamp ?? new Date().toISOString(),
      consentPolicyVersion: consentData?.consentPolicyVersion ?? CONTRACT_VERSION,
    });
    if (isFree) {
      // Link gratuito: saltar PaymentStep (índice 1), ir directo a ObjectivesStep (índice 2)
      console.log('🆓 Modo gratuito — saltando paso de pago');
      setStep(2);
    } else {
      nextStep(); // Va al PaymentStep
    }
  };

  const handlePaymentComplete = () => {
    // El pago ya fue verificado por Stripe, avanzamos al siguiente paso
    sessionStorage.removeItem('nel_payment_pending');
    nextStep();
  };

  const handleContractReject = () => {
    window.location.href = '/thank-you?status=rejected';
  };

  const handlePersonalDataSubmit = (data: PersonalDataFormValues) => {
    updateFormData({ personalData: data });
    nextStep();
  };

  const handleBasicMedicalSubmit = (data: Record<string, unknown>) => {
    updateFormData({
      medicalData: {
        ...formData.medicalData,
        mainComplaint: data.mainComplaint as string,
        mainComplaintIntensity: data.mainComplaintIntensity as number | undefined,
        mainComplaintImpact: data.mainComplaintImpact as string | undefined,
        medications: data.medications as string,
        supplements: data.supplements as string,
        currentPastConditions: data.currentPastConditions as string,
        additionalMedicalHistory: data.additionalMedicalHistory as string,
        employmentHistory: data.employmentHistory as string,
        hobbies: data.hobbies as string,
        allergies: data.allergies as string,
        surgeries: data.surgeries as string,
        housingHistory: data.housingHistory as string,
        // Usar el tipo específico del campo
        appetiteChanges: data.appetiteChanges as MedicalDataFormValues['appetiteChanges'],
      }
    });
    nextStep();
  };

  const handleHealthEvaluationsSubmit = (data: HealthEvaluationsStepData) => {
    updateFormData({
      medicalData: {
        ...formData.medicalData,
        carbohydrateAddiction: data.carbohydrateAddiction,
        leptinResistance: data.leptinResistance,
        circadianRhythms: data.circadianRhythms,
        sleepHygiene: data.sleepHygiene,
        electrosmogExposure: data.electrosmogExposure,
        generalToxicity: data.generalToxicity,
        microbiotaHealth: data.microbiotaHealth,
        mainComplaint: data.mainComplaint || formData.medicalData?.mainComplaint,
      }
    });
    nextStep();
  };

  const handleMentalHealthSubmit = (data: Record<string, unknown>) => {
    updateFormData({
      medicalData: {
        ...formData.medicalData,
        mentalHealthEmotionIdentification: data.mentalHealthEmotionIdentification as string,
        mentalHealthEmotionIntensity: data.mentalHealthEmotionIntensity as string,
        mentalHealthUncomfortableEmotion: data.mentalHealthUncomfortableEmotion as string,
        mentalHealthInternalDialogue: data.mentalHealthInternalDialogue as string,
        mentalHealthStressStrategies: data.mentalHealthStressStrategies as string,
        mentalHealthSayingNo: data.mentalHealthSayingNo as string,
        mentalHealthRelationships: data.mentalHealthRelationships as string,
        mentalHealthExpressThoughts: data.mentalHealthExpressThoughts as string,
        mentalHealthEmotionalDependence: data.mentalHealthEmotionalDependence as string,
        mentalHealthPurpose: data.mentalHealthPurpose as string,
        mentalHealthFailureReaction: data.mentalHealthFailureReaction as string,
        mentalHealthSelfConnection: data.mentalHealthSelfConnection as string,
        mentalHealthSelfRelationship: data.mentalHealthSelfRelationship as string,
        mentalHealthLimitingBeliefs: data.mentalHealthLimitingBeliefs as string,
        mentalHealthIdealBalance: data.mentalHealthIdealBalance as string,
        // Tipos literales
        mentalHealthSupportNetwork: data.mentalHealthSupportNetwork as MedicalDataFormValues['mentalHealthSupportNetwork'],
        mentalHealthDailyStress: data.mentalHealthDailyStress as MedicalDataFormValues['mentalHealthDailyStress'],
      }
    });
    nextStep();
  };

  const handleObjectivesSubmit = (data: Partial<MedicalDataFormValues>) => {
    updateFormData({ medicalData: { ...formData.medicalData, ...data } });
    console.log('handleObjectivesSubmit llamado con:', data);
    nextStep();
  };

  const handleLifestyleSubmit = (data: Partial<MedicalDataFormValues>) => {
    updateFormData({ medicalData: { ...formData.medicalData, ...data } });
    console.log('handleLifestyleSubmit llamado con:', data);
    nextStep();
  };

  /** Helper: muestra error y navega al paso donde está el campo faltante */
  const handleValidationError = (field: string, message: string): null => {
    setError(message);
    const targetStep = FIELD_TO_STEP[field];
    if (targetStep !== undefined && targetStep !== step) {
      // Pequeño delay para que el error se muestre antes de cambiar de paso
      setTimeout(() => {
        setStep(targetStep);
        window.scrollTo(0, 0);
      }, 100);
    }
    return null;
  };

  const validateCompleteFormData = (): CompleteHealthFormData | null => {
    if (!formData.contractAccepted) {
      setError('Debes aceptar el contrato para continuar');
      if (step !== 0) {
        setTimeout(() => { setStep(0); window.scrollTo(0, 0); }, 100);
      }
      return null;
    }

    if (!formData.personalData) {
      setError('Faltan datos personales');
      if (step !== 3) {
        setTimeout(() => { setStep(3); window.scrollTo(0, 0); }, 100);
      }
      return null;
    }

    const { personalData } = formData;
    const requiredPersonalFields = [
      'name', 'email', 'phone', 'address', 'birthDate',
      'gender', 'age', 'weight', 'height', 'maritalStatus',
      'education', 'occupation', 'weightVariation'
    ] as const;

    for (const field of requiredPersonalFields) {
      if (!personalData[field]) {
        return handleValidationError(field, `El campo ${field} es requerido (paso: Datos Personales)`);
      }
    }

    if (!formData.medicalData) {
      setError('Faltan datos médicos');
      if (step !== 4) {
        setTimeout(() => { setStep(4); window.scrollTo(0, 0); }, 100);
      }
      return null;
    }

    const { medicalData } = formData;
    const requiredMedicalFields = [
      'mainComplaint', 'medications', 'supplements', 'currentPastConditions',
      'additionalMedicalHistory', 'employmentHistory', 'hobbies', 'allergies',
      'surgeries', 'housingHistory', 'appetiteChanges', 'mainComplaintIntensity', 'gymAccess',
      // Contexto y Estilo de Vida — obligatorias (schema del paso 7 + validación final)
      'typicalWeekday', 'typicalWeekend', 'whoCooks',
      'currentActivityLevel', 'physicalLimitations',
    ] as const;

    for (const field of requiredMedicalFields) {
      const value = medicalData[field];
      if (value === undefined || value === '') {
        return handleValidationError(field, `El campo "${field}" es requerido (paso: Información Médica Básica)`);
      }
    }

    const requiredHealthEvaluationFields = [
      'carbohydrateAddiction', 'leptinResistance', 'circadianRhythms',
      'sleepHygiene', 'electrosmogExposure', 'generalToxicity', 'microbiotaHealth'
    ] as const;

    for (const field of requiredHealthEvaluationFields) {
      if (medicalData[field] === undefined) {
        return handleValidationError(field, `La evaluación de salud "${field}" es requerida (paso: Evaluaciones de Salud)`);
      }
    }

    const requiredMentalHealthFields = [
      'mentalHealthEmotionIdentification', 'mentalHealthEmotionIntensity',
      'mentalHealthUncomfortableEmotion', 'mentalHealthInternalDialogue',
      'mentalHealthStressStrategies', 'mentalHealthSayingNo',
      'mentalHealthRelationships', 'mentalHealthExpressThoughts',
      'mentalHealthEmotionalDependence', 'mentalHealthPurpose',
      'mentalHealthFailureReaction', 'mentalHealthSelfConnection',
      'mentalHealthSelfRelationship', 'mentalHealthLimitingBeliefs',
      'mentalHealthIdealBalance', 'mentalHealthSupportNetwork',
      'mentalHealthDailyStress'
    ] as const;

    for (const field of requiredMentalHealthFields) {
      if (!medicalData[field]) {
        return handleValidationError(field, `El campo de bienestar emocional "${field}" es requerido (paso: Bienestar Emocional)`);
      }
    }

    return {
      contractAccepted: formData.contractAccepted,
      contractVersion: formData.contractVersion || CONTRACT_VERSION,
      personalData: personalData as PersonalDataFormValues,
      medicalData: medicalData as MedicalDataFormValues,
    };
  };

  const handleDocumentsSubmit = async (data: unknown) => {
    setLoading(true);
    setError(null);

    try {
      const documentsData = data as { documents?: (File | string)[] };
      const documents = documentsData.documents || [];
      
      // Update form data for consistency (even though we use documents directly below)
      updateFormData({
        medicalData: {
          ...formData.medicalData,
          documents,
        }
      });

      const completeData = validateCompleteFormData();
      if (!completeData) {
        setLoading(false);
        return;
      }

      // Create medical data with documents included
      const medicalDataWithDocs = {
        ...completeData.medicalData,
        documents
      };

      const formPayload: FormPayload = {
        contractAccepted: completeData.contractAccepted,
        contractVersion: completeData.contractVersion,
        healthDataConsent: formData.healthDataConsent ?? true,
        termsAndPrivacyConsent: formData.termsAndPrivacyConsent ?? true,
        immediateServiceConsent: formData.immediateServiceConsent ?? true,
        marketingConsent: formData.marketingConsent ?? false,
        consentTimestamp: formData.consentTimestamp ?? new Date().toISOString(),
        consentPolicyVersion: formData.consentPolicyVersion ?? CONTRACT_VERSION,
        personalData: convertPersonalDataForApi(completeData.personalData),
        medicalData: convertMedicalDataForApi(medicalDataWithDocs),
        // Stripe Session ID para verificar el pago en backend
        ...(formData.stripeSessionId && { stripeSessionId: formData.stripeSessionId }),
        // Indicar si el cliente accedió por link gratuito (validación backend)
        ...(isFree && { free: true }),
      };

      console.log('📤 Enviando formulario con documentos:', {
        hasDocuments: Array.isArray(documents) && documents.length > 0,
        documentCount: Array.isArray(documents) ? documents.length : 0,
        documentTypes: Array.isArray(documents) ? documents.map(d => typeof d) : []
      });

      const result = await apiClient.submitForm(formPayload, coachId || undefined);

      if (result.success) {
        nextStep();
      } else {
        // Mostrar TODOS los errores de validación, no solo el primero
        const errorMessages: string[] = [];
        if (result.message) errorMessages.push(result.message);
        if (result.errors && Array.isArray(result.errors)) {
          result.errors.forEach((e: { field?: string; message?: string }) => {
            if (e.message && e.field) {
              errorMessages.push(`- ${e.field}: ${e.message}`);
            }
          });
        }
        setError(errorMessages.join('\n'));
      }
    } catch (error: unknown) {
      console.error('❌ Error:', error);
      // Mostrar el mensaje real del error (viene del API o del fetch)
      const errorMessage = error instanceof Error ? error.message : 'Error de conexión. Por favor, verifica tu conexión a internet e intenta nuevamente.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getBasicMedicalStepData = (): Record<string, unknown> => {
    const baseData = formData.medicalData || {};
    return {
      mainComplaint: baseData.mainComplaint || '',
      mainComplaintIntensity: baseData.mainComplaintIntensity,
      mainComplaintImpact: baseData.mainComplaintImpact || '',
      medications: baseData.medications || '',
      supplements: baseData.supplements || '',
      currentPastConditions: baseData.currentPastConditions || '',
      additionalMedicalHistory: baseData.additionalMedicalHistory || '',
      employmentHistory: baseData.employmentHistory || '',
      hobbies: baseData.hobbies || '',
      allergies: baseData.allergies || '',
      surgeries: baseData.surgeries || '',
      housingHistory: baseData.housingHistory || '',
      appetiteChanges: baseData.appetiteChanges,
    };
  };

  const getHealthEvaluationsStepData = (): HealthEvaluationsStepData => {
    const baseData = formData.medicalData || {};
    return {
      mainComplaint: baseData.mainComplaint || '',
      carbohydrateAddiction: baseData.carbohydrateAddiction,
      leptinResistance: baseData.leptinResistance,
      circadianRhythms: baseData.circadianRhythms,
      sleepHygiene: baseData.sleepHygiene,
      electrosmogExposure: baseData.electrosmogExposure,
      generalToxicity: baseData.generalToxicity,
      microbiotaHealth: baseData.microbiotaHealth,
    };
  };

  const getMentalHealthStepData = (): Record<string, unknown> => {
    const baseData = formData.medicalData || {};
    return {
      mentalHealthEmotionIdentification: baseData.mentalHealthEmotionIdentification || '',
      mentalHealthEmotionIntensity: baseData.mentalHealthEmotionIntensity || '',
      mentalHealthUncomfortableEmotion: baseData.mentalHealthUncomfortableEmotion || '',
      mentalHealthInternalDialogue: baseData.mentalHealthInternalDialogue || '',
      mentalHealthStressStrategies: baseData.mentalHealthStressStrategies || '',
      mentalHealthSayingNo: baseData.mentalHealthSayingNo || '',
      mentalHealthRelationships: baseData.mentalHealthRelationships || '',
      mentalHealthExpressThoughts: baseData.mentalHealthExpressThoughts || '',
      mentalHealthEmotionalDependence: baseData.mentalHealthEmotionalDependence || '',
      mentalHealthPurpose: baseData.mentalHealthPurpose || '',
      mentalHealthFailureReaction: baseData.mentalHealthFailureReaction || '',
      mentalHealthSelfConnection: baseData.mentalHealthSelfConnection || '',
      mentalHealthSelfRelationship: baseData.mentalHealthSelfRelationship || '',
      mentalHealthLimitingBeliefs: baseData.mentalHealthLimitingBeliefs || '',
      mentalHealthIdealBalance: baseData.mentalHealthIdealBalance || '',
      mentalHealthSupportNetwork: baseData.mentalHealthSupportNetwork,
      mentalHealthDailyStress: baseData.mentalHealthDailyStress,
    };
  };

  const steps = [
    <ContractStep key="contract" onAccept={handleContractAccept} onReject={handleContractReject} />,
    <PaymentStep
      key="payment"
      onPaymentComplete={handlePaymentComplete}
      coachId={coachId || undefined}
    />,
    <ObjectivesStep
      key="objectives"
      data={formData.medicalData || {}}
      onSubmit={handleObjectivesSubmit}
      onBack={prevStep}
    />,
    <PersonalDataStep 
      key="personal"
      data={formData.personalData || {}} 
      onSubmit={handlePersonalDataSubmit} 
      onBack={prevStep} 
    />,
    <BasicMedicalStep 
      key="basic-medical"
      data={getBasicMedicalStepData()} 
      onSubmit={handleBasicMedicalSubmit} 
      onBack={prevStep} 
    />,
    <HealthEvaluationsStep 
      key="health-evaluations"
      data={getHealthEvaluationsStepData()} 
      onSubmit={handleHealthEvaluationsSubmit} 
      onBack={prevStep} 
    />,
    <MentalHealthStep 
      key="mental-health"
      data={getMentalHealthStepData()} 
      onSubmit={handleMentalHealthSubmit} 
      onBack={prevStep} 
    />,
    <LifestyleContextStep
      key="lifestyle"
      data={formData.medicalData || {}}
      onSubmit={handleLifestyleSubmit}
      onBack={prevStep}
    />,
    <DocumentsStep 
      key="documents"
      data={formData.medicalData?.documents || []} 
      onSubmit={handleDocumentsSubmit} 
      onBack={prevStep} 
      loading={loading}
    />,
    <SuccessStep key="success" />,
  ];

  return (
    <div>
      {error && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50">
          <div className="bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg max-w-md">
            <div className="flex items-center">
              <span className="text-lg mr-2">⚠️</span>
              <span>{error}</span>
              <button
                onClick={() => setError(null)}
                className="ml-4 text-white hover:text-gray-200"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}
      {blocked ? (
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          backgroundColor: '#fef2f2',
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        }}>
          <div style={{
            maxWidth: '500px',
            width: '100%',
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: '40px',
            boxShadow: '0 4px 24px rgba(0,0,0,0.1)',
            textAlign: 'center',
          }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: '#fee2e2',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px',
            }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>
            <h1 style={{
              fontSize: '20px',
              fontWeight: '700',
              color: '#1e293b',
              marginBottom: '12px',
            }}>
              Acceso no autorizado
            </h1>
            <p style={{
              fontSize: '14px',
              color: '#64748b',
              lineHeight: '1.6',
            }}>
              No se puede acceder al formulario porque no estás asociado a ningún asesor de NELHEALTHCOACH.
              Si crees que esto es un error, contacta directamente a tu coach para que te proporcione un enlace válido.
            </p>
          </div>
        </div>
      ) : (
        steps[step]
      )}
    </div>
  );
};

export default FormPage;