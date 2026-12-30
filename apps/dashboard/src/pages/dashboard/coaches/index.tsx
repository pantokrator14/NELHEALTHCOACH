import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useRouter } from 'next/router';
import { useUserRole } from '@/lib/client-hooks';
import { useTranslation } from 'react-i18next';
import Layout from '../../../components/dashboard/Layout';
import Head from 'next/head';
import { apiClient } from '@/lib/api';
import { translateApiError } from '@/lib/apiErrorText';

import Image from 'next/image';
import { useToast } from '@/components/ui/Toast';

interface Coach {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  professionalTitle: string;
  profilePhoto?: { url: string } | null;
  role: string;
  emailVerified: boolean;
  isActive: boolean;
  isSuspended: boolean;
  trialStatus: string;
  subscriptionStatus: string;
  accessType?: 'standard' | 'invited_trial' | 'complimentary';
  isInvitedCoach?: boolean;
  complimentaryMembershipGrantedAt?: string | null;
  complimentaryMembershipExpiresAt?: string | null;
  createdAt: string;
  clientCount: number;
  stripeConnect?: {
    hasAccount: boolean;
    onboardingComplete: boolean;
    payoutsEnabled: boolean;
  };
}

interface CoachInviteItem {
  id: string;
  label: string;
  status: 'active' | 'in_use' | 'used' | 'abandoned' | 'revoked' | 'expired';
  openedAt: string | null;
  usedAt: string | null;
  revokedAt: string | null;
  expiresAt: string;
  createdAt: string;
}

type SortField = 'createdAt' | 'firstName' | 'clientCount';
type StatusFilter = 'all' | 'active' | 'inactive' | 'suspended';
type StripeFilter = 'all' | 'connected' | 'not_connected';

export default function CoachesPage() {
  const router = useRouter();
  const userRole = useUserRole();
  const { t } = useTranslation();
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCoach, setSelectedCoach] = useState<Coach | null>(null);
  const [deletingCoach, setDeletingCoach] = useState<string | null>(null);
  const [grantingCoachId, setGrantingCoachId] = useState<string | null>(null);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteLabel, setInviteLabel] = useState('');
  const [generatingInvite, setGeneratingInvite] = useState(false);
  const [generatedInviteLink, setGeneratedInviteLink] = useState<string | null>(null);
  const [invitesList, setInvitesList] = useState<CoachInviteItem[]>([]);
  const [loadingInvites, setLoadingInvites] = useState(false);
  const [revokingInviteId, setRevokingInviteId] = useState<string | null>(null);
  const { showToast, ToastComponent } = useToast();

  // Buscador y filtros
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [stripeFilter, setStripeFilter] = useState<StripeFilter>('all');
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Debounce del buscador (300ms como en recetas)
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => setDebouncedSearch(value), 300);
  }, []);

  // Datos filtrados y ordenados
  const filteredCoaches = useMemo(() => {
    let result = [...coaches];

    // Búsqueda por nombre, email, título
    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      result = result.filter((c) =>
        c.firstName.toLowerCase().includes(q) ||
        c.lastName.toLowerCase().includes(q) ||
        `${c.firstName} ${c.lastName}`.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.professionalTitle || '').toLowerCase().includes(q)
      );
    }

    // Filtro por estado
    if (statusFilter === 'active') result = result.filter((c) => c.isActive && !c.isSuspended);
    else if (statusFilter === 'inactive') result = result.filter((c) => !c.isActive || c.isSuspended);
    else if (statusFilter === 'suspended') result = result.filter((c) => c.isSuspended);

    // Filtro por Stripe
    if (stripeFilter === 'connected') result = result.filter((c) => c.stripeConnect?.hasAccount);
    else if (stripeFilter === 'not_connected') result = result.filter((c) => !c.stripeConnect?.hasAccount);

    // Ordenar
    result.sort((a, b) => {
      let cmp = 0;
      if (sortField === 'createdAt') cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      else if (sortField === 'firstName') cmp = a.firstName.localeCompare(b.firstName);
      else if (sortField === 'clientCount') cmp = a.clientCount - b.clientCount;
      return sortOrder === 'desc' ? -cmp : cmp;
    });

    return result;
  }, [coaches, debouncedSearch, statusFilter, stripeFilter, sortField, sortOrder]);

  const activeFilterCount =
    (statusFilter !== 'all' ? 1 : 0) + (stripeFilter !== 'all' ? 1 : 0);

  const loadCoaches = async () => {
    try {
      setLoading(true);
      const res = await apiClient.getCoaches();
      if (res.success) {
        setCoaches(res.data || []);
      }
    } catch (err) {
      console.error('Error loading coaches:', err);
    } finally {
      setLoading(false);
    }
  };

  // Carga inicial (frontera async: la regla react-hooks/set-state-in-effect
  // prohíbe el setState síncrono del prefijo de loadCoaches en el effect)
  useEffect(() => {
    if (userRole === 'client') {
      router.replace('/dashboard');
      return;
    }
    if (!userRole) return;
    void (async () => {
      await Promise.resolve();
      loadCoaches();
    })();
  }, [router, userRole]);

  const formatShortDate = (iso?: string | null) => {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleDateString(undefined, {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch {
      return '';
    }
  };

  const hasActiveComplimentary = (coach: Coach) =>
    coach.accessType === 'complimentary' &&
    Boolean(coach.complimentaryMembershipExpiresAt) &&
    new Date(coach.complimentaryMembershipExpiresAt as string) > new Date();

  const isEligibleForFreeYear = (coach: Coach) =>
    Boolean(coach.isInvitedCoach || coach.accessType === 'invited_trial');

  const loadInvites = async () => {
    try {
      setLoadingInvites(true);
      const res = await apiClient.getCoachInvites();
      if (res.success) {
        setInvitesList(res.data || []);
      }
    } catch (err) {
      console.error('Error loading coach invites:', err);
    } finally {
      setLoadingInvites(false);
    }
  };

  const handleOpenInviteModal = () => {
    setInviteModalOpen(true);
    setGeneratedInviteLink(null);
    setInviteLabel('');
    void loadInvites();
  };

  const handleGenerateInvite = async () => {
    if (generatingInvite) return;
    try {
      setGeneratingInvite(true);
      const res = await apiClient.createCoachInvite(inviteLabel.trim() || undefined);
      if (res.success && res.data?.link) {
        setGeneratedInviteLink(res.data.link);
        setInviteLabel('');
        void loadInvites();
        try {
          await navigator.clipboard.writeText(res.data.link);
          showToast(t('coaches.inviteCopied'), 'success');
        } catch {
          // Clipboard optional
        }
      }
    } catch (err) {
      showToast(translateApiError(err, t, 'coaches.grantYearError'), 'error');
    } finally {
      setGeneratingInvite(false);
    }
  };

  const handleCopyInviteLink = async (link: string) => {
    try {
      await navigator.clipboard.writeText(link);
      showToast(t('coaches.inviteCopied'), 'success');
    } catch {
      showToast(t('coaches.inviteCopied'), 'info');
    }
  };

  const handleRevokeInvite = async (inviteId: string) => {
    if (revokingInviteId) return;
    try {
      setRevokingInviteId(inviteId);
      await apiClient.revokeCoachInvite(inviteId);
      setInvitesList((prev) =>
        prev.map((item) =>
          item.id === inviteId ? { ...item, status: 'revoked' } : item
        )
      );
      showToast(t('coaches.inviteRevoked'), 'success');
    } catch (err) {
      showToast(translateApiError(err, t, 'coaches.deleteError'), 'error');
    } finally {
      setRevokingInviteId(null);
    }
  };

  const handleGrantFreeYear = async (coach: Coach, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (grantingCoachId) return;

    if (
      !window.confirm(
        t('coaches.grantYearConfirm', {
          firstName: coach.firstName,
          lastName: coach.lastName,
          email: coach.email,
        })
      )
    ) {
      return;
    }

    try {
      setGrantingCoachId(coach.id);
      const res = await apiClient.grantCoachFreeMembership(coach.id);
      if (res.success && res.data) {
        const updatedPatch: Partial<Coach> = {
          accessType: res.data.accessType,
          subscriptionStatus: res.data.subscriptionStatus,
          trialStatus: res.data.trialStatus,
          isActive: res.data.isActive,
          isSuspended: res.data.isSuspended,
          complimentaryMembershipGrantedAt: res.data.complimentaryMembershipGrantedAt,
          complimentaryMembershipExpiresAt: res.data.complimentaryMembershipExpiresAt,
        };
        setCoaches((prev) =>
          prev.map((c) => (c.id === coach.id ? { ...c, ...updatedPatch } : c))
        );
        if (selectedCoach?.id === coach.id) {
          setSelectedCoach((prev) => (prev ? { ...prev, ...updatedPatch } : null));
        }
        showToast(
          t('coaches.grantYearSuccess', {
            firstName: coach.firstName,
            lastName: coach.lastName,
            date: formatShortDate(res.data.complimentaryMembershipExpiresAt),
          }),
          'success'
        );
      }
    } catch (err) {
      showToast(translateApiError(err, t, 'coaches.grantYearError'), 'error');
    } finally {
      setGrantingCoachId(null);
    }
  };

  const handleDeleteCoach = async (coach: Coach, e: React.MouseEvent) => {
    e.stopPropagation();
    if (deletingCoach) return;

    if (!window.confirm(t('coaches.deleteConfirm', { firstName: coach.firstName, lastName: coach.lastName, email: coach.email }))) {
      return;
    }

    try {
      setDeletingCoach(coach.id);
      await apiClient.deleteCoach(coach.id);
      setCoaches(prev => prev.filter(c => c.id !== coach.id));
      if (selectedCoach?.id === coach.id) {
        setSelectedCoach(null);
      }
      showToast(t('coaches.deleteSuccess', { firstName: coach.firstName, lastName: coach.lastName }), 'success');
    } catch (err) {
      showToast(translateApiError(err, t, 'coaches.deleteError'), 'error');
    } finally {
      setDeletingCoach(null);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-full" aria-label={t('coaches.loadingSpinnerLabel')}>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
      </Layout>
    );
  }

  return (
    <>
      <Head>
        <title>{t('coaches.pageTitle')}</title>
      </Head>
      <Layout>
        <div className="p-4 sm:p-6 lg:p-8">
          {/* Encabezado */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mb-6">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <div className="w-11 h-11 sm:w-12 sm:h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center shrink-0 shadow-md">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
              </div>
              <div className="min-w-0">
                <h1 className="text-2xl sm:text-3xl font-bold text-orange-700 leading-tight">{t('coaches.headerTitle')}</h1>
                <p className="text-sm sm:text-base text-orange-600 mt-0.5">{t('coaches.headerSubtitle')}</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
              {userRole === 'admin' && (
                <button
                  type="button"
                  onClick={handleOpenInviteModal}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white text-sm font-semibold shadow-md transition cursor-pointer"
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                  <span>{t('coaches.inviteBtn')}</span>
                </button>
              )}

              <div className="w-full sm:w-auto bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl px-4 py-3 border border-orange-200 shadow-sm sm:min-w-[160px] text-center sm:text-left">
                <div className="text-base sm:text-lg text-gray-700">
                  {t('coaches.totalLabel')} <span className="font-bold text-orange-600 text-xl">{coaches.length}</span>
                </div>
                {activeFilterCount > 0 && (
                  <div className="text-xs text-gray-500 mt-0.5">
                    {t('coaches.showing', { count: filteredCoaches.length })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Buscador + Filtros */}
          <div className="bg-white rounded-xl shadow-md border border-orange-100 p-4 mb-6">
            <div className="flex flex-col lg:flex-row gap-3">
              {/* Barra de búsqueda */}
              <div className="relative w-full lg:flex-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder={t('coaches.searchPlaceholder')}
                  className="w-full pl-10 pr-10 py-2.5 text-sm sm:text-base text-gray-700 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 shadow-sm"
                />
                {search && (
                  <button onClick={() => handleSearchChange('')} className="absolute inset-y-0 right-0 pr-3 flex items-center hover:text-gray-600" aria-label={t('coaches.clearSearch')}>
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>

              {/* Controles de filtro apilados y al 100% en móvil */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-nowrap gap-2.5 w-full lg:w-auto">
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                  className="w-full lg:w-auto px-3 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-700 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white">
                  <option value="all">{t('coaches.filterAllStatuses')}</option>
                  <option value="active">{t('coaches.filterActive')}</option>
                  <option value="inactive">{t('coaches.filterInactive')}</option>
                  <option value="suspended">{t('coaches.filterSuspended')}</option>
                </select>

                {/* Filtro Stripe */}
                <select value={stripeFilter} onChange={(e) => setStripeFilter(e.target.value as StripeFilter)}
                  className="w-full lg:w-auto px-3 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-700 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white">
                  <option value="all">{t('coaches.stripeAll')}</option>
                  <option value="connected">{t('coaches.stripeConnected')}</option>
                  <option value="not_connected">{t('coaches.stripeNotConnected')}</option>
                </select>

                {/* Ordenar */}
                <select value={sortField} onChange={(e) => setSortField(e.target.value as SortField)}
                  className="w-full lg:w-auto px-3 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-700 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white">
                  <option value="createdAt">{t('coaches.sortCreatedAt')}</option>
                  <option value="firstName">{t('coaches.sortFirstName')}</option>
                  <option value="clientCount">{t('coaches.sortClientCount')}</option>
                </select>

                <button onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                  className="w-full lg:w-auto px-3 py-2.5 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 bg-white flex items-center justify-center gap-1.5 text-gray-800 whitespace-nowrap">
                  <svg className={`w-4 h-4 transition-transform shrink-0 ${sortOrder === 'asc' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                  <span className="font-medium">{sortField === 'createdAt' ? t('coaches.sortOrderRecent') : sortField === 'firstName' ? t('coaches.sortOrderAZ') : t('coaches.sortOrderMost')}</span>
                </button>
              </div>
            </div>

            {/* Chips de filtros activos */}
            {activeFilterCount > 0 && (
              <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-gray-100">
                {statusFilter !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm">
                    {statusFilter === 'active' ? t('coaches.chipActive') : statusFilter === 'inactive' ? t('coaches.chipInactive') : t('coaches.chipSuspended')}
                    <button onClick={() => setStatusFilter('all')} className="hover:text-orange-900">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </span>
                )}
                {stripeFilter !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm">
                    {stripeFilter === 'connected' ? t('coaches.chipStripeConnected') : t('coaches.chipStripeNotConnected')}
                    <button onClick={() => setStripeFilter('all')} className="hover:text-orange-900">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </span>
                )}
                <button onClick={() => { setStatusFilter('all'); setStripeFilter('all'); }}
                  className="text-xs text-gray-500 hover:text-gray-700 underline">
                  {t('coaches.clearFilters')}
                </button>
              </div>
            )}
          </div>

          {/* Grid de coaches */}
          {filteredCoaches.length === 0 ? (
            <div className="text-center py-16 bg-gradient-to-br from-orange-50 to-yellow-50 rounded-2xl border border-orange-200">
              <div className="text-6xl mb-4">
                {coaches.length === 0 ? '👥' : '🔍'}
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                {coaches.length === 0 ? t('coaches.emptyNoCoaches') : t('coaches.emptyNoResults')}
              </h3>
              <p className="text-gray-500">
                {coaches.length === 0
                  ? t('coaches.emptyNoCoachesDesc')
                  : t('coaches.emptyNoResultsDesc')}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {filteredCoaches.map((coach) => (
                <div
                  key={coach.id}
                  onClick={() => setSelectedCoach(coach)}
                  className={`bg-white rounded-xl shadow-md border hover:shadow-lg transition-all cursor-pointer overflow-hidden relative group ${
                    coach.role === 'admin' ? 'border-orange-100 hover:border-orange-300' : 'border-blue-100 hover:border-blue-300'
                  }`}
                >
                  {/* Botón de eliminar — aparece al hover en la esquina superior derecha (solo para asesores, no admin) */}
                  {coach.role !== 'admin' && (
                    <button
                      onClick={(e) => handleDeleteCoach(coach, e)}
                      disabled={deletingCoach === coach.id}
                      className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                      aria-label={t('coaches.deleteAriaLabel', { name: coach.firstName + ' ' + coach.lastName })}
                    >
                    {deletingCoach === coach.id ? (
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    )}
                  </button>
                  )}
                  <div className={`p-6 flex justify-center ${
                    coach.role === 'admin' ? 'bg-gradient-to-br from-orange-400 to-orange-600' : 'bg-gradient-to-br from-blue-400 to-blue-600'
                  }`}>
                    <div className={`w-20 h-20 rounded-full border-4 border-white shadow-lg overflow-hidden flex items-center justify-center relative ${
                      coach.role === 'admin' ? 'bg-orange-300' : 'bg-blue-300'
                    }`}>
                      {coach.profilePhoto?.url ? (
                        <Image src={coach.profilePhoto.url} alt={coach.firstName} fill sizes="80px" className="object-cover" unoptimized />
                      ) : (
                        <span className="text-white text-3xl font-bold">{coach.firstName.charAt(0).toUpperCase()}</span>
                      )}
                    </div>
                  </div>
                  <div className="p-4 text-center">
                    <h3 className="font-semibold text-gray-800">{coach.firstName} {coach.lastName}</h3>
                    {coach.professionalTitle && (
                      <p className="text-xs text-gray-400 truncate mt-0.5">{coach.professionalTitle}</p>
                    )}
                    <p className="text-sm text-gray-500 truncate mt-1">{coach.email}</p>
                    <div className="flex items-center justify-center gap-1.5 mt-2 flex-wrap">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                        coach.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {coach.role === 'admin' ? t('coaches.roleAdmin') : t('coaches.roleCoach')}
                      </span>
                      {coach.role !== 'admin' && (
                        <>
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                            coach.stripeConnect?.onboardingComplete
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${coach.stripeConnect?.onboardingComplete ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                            {coach.stripeConnect?.onboardingComplete ? t('coaches.stripeStatusConnected') : t('coaches.stripeStatusNotConnected')}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            {coach.clientCount}
                          </span>
                        </>
                      )}
                    </div>
                    {/* Indicadores de tipo de acceso (Coach de prueba / Membresía gratuita 1 año) */}
                    {coach.role !== 'admin' && (
                      <div className="mt-2 flex flex-col items-center gap-1.5">
                        {hasActiveComplimentary(coach) && (
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            {t('coaches.badgeComplimentary', {
                              date: formatShortDate(coach.complimentaryMembershipExpiresAt),
                            })}
                          </span>
                        )}
                        {coach.accessType === 'invited_trial' && !hasActiveComplimentary(coach) && (
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
                            {t('coaches.badgeInvitedTrial')}
                          </span>
                        )}
                        {(!coach.isActive || coach.isSuspended) && (
                          <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                            coach.isSuspended ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {coach.isSuspended ? t('coaches.statusSuspended') : t('coaches.statusInactive')}
                          </span>
                        )}

                        {userRole === 'admin' && isEligibleForFreeYear(coach) && (
                          <button
                            type="button"
                            disabled={grantingCoachId === coach.id}
                            onClick={(e) => void handleGrantFreeYear(coach, e)}
                            className="mt-1.5 w-full py-1.5 px-2.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition disabled:opacity-50 cursor-pointer"
                          >
                            {grantingCoachId === coach.id
                              ? '...'
                              : hasActiveComplimentary(coach)
                                ? t('coaches.grantYearRenewBtn')
                                : t('coaches.grantYearBtn')}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal de detalle */}
        {selectedCoach && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={() => setSelectedCoach(null)}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden" onClick={(e) => e.stopPropagation()}>
              <div className={`p-8 text-center ${
                selectedCoach.role === 'admin' ? 'bg-gradient-to-br from-orange-500 to-orange-700' : 'bg-gradient-to-br from-blue-500 to-blue-700'
              }`}>
                <div className={`w-24 h-24 rounded-full border-4 border-white shadow-lg mx-auto mb-4 overflow-hidden flex items-center justify-center relative ${
                  selectedCoach.role === 'admin' ? 'bg-orange-300' : 'bg-blue-300'
                }`}>
                  {selectedCoach.profilePhoto?.url ? (
                    <Image src={selectedCoach.profilePhoto.url} alt="" fill sizes="96px" className="object-cover" unoptimized />
                  ) : (
                    <span className="text-white text-4xl font-bold">{selectedCoach.firstName.charAt(0).toUpperCase()}</span>
                  )}
                </div>
                <h2 className="text-2xl font-bold text-white">{selectedCoach.firstName} {selectedCoach.lastName}</h2>
                {selectedCoach.professionalTitle && (
                  <p className={`text-sm mt-1 ${
                    selectedCoach.role === 'admin' ? 'text-orange-100' : 'text-blue-100'
                  }`}>{selectedCoach.professionalTitle}</p>
                )}
                <span className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-medium ${
                  selectedCoach.role === 'admin' ? 'bg-purple-200 text-purple-800' : 'bg-white text-blue-700'
                }`}>
                  {selectedCoach.role === 'admin' ? t('coaches.roleAdminModal') : t('coaches.roleCoachModal')}
                </span>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-center">
                  <span className="text-lg mr-3">📧</span>
                  <div>
                    <p className="text-xs text-gray-400">{t('coaches.modalEmail')}</p>
                    <p className="text-gray-800">{selectedCoach.email}</p>
                  </div>
                </div>
                {selectedCoach.phone && (
                  <div className="flex items-center">
                    <span className="text-lg mr-3">📞</span>
                    <div>
                      <p className="text-xs text-gray-400">{t('coaches.modalPhone')}</p>
                      <p className="text-gray-800">{selectedCoach.phone}</p>
                    </div>
                  </div>
                )}
                <div className="flex items-center">
                  <span className="text-lg mr-3">{selectedCoach.emailVerified ? '✅' : '⚠️'}</span>
                  <div>
                    <p className="text-xs text-gray-400">{t('coaches.modalVerification')}</p>
                    <p className="text-gray-800">{selectedCoach.emailVerified ? t('coaches.modalEmailVerified') : t('coaches.modalPending')}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <span className="text-lg mr-3">
                    {selectedCoach.isSuspended ? '⏸️' : selectedCoach.isActive ? '🟢' : '🔴'}
                  </span>
                  <div>
                    <p className="text-xs text-gray-400">{t('coaches.modalStatus')}</p>
                    <p className="text-gray-800">
                      {selectedCoach.isSuspended ? t('coaches.statusSuspended') : selectedCoach.isActive ? t('coaches.statusActive') : t('coaches.statusInactive')}
                    </p>
                  </div>
                </div>
                {selectedCoach.role !== 'admin' && (
                  <>
                    <div className="flex items-center">
                      <span className="text-lg mr-3">📅</span>
                      <div>
                        <p className="text-xs text-gray-400">{t('coaches.modalRegistered')}</p>
                        <p className="text-gray-800">{new Date(selectedCoach.createdAt).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <span className="text-lg mr-3">👥</span>
                      <div>
                        <p className="text-xs text-gray-400">{t('coaches.modalClients')}</p>
                        <p className="text-gray-800 font-semibold">{t('coaches.modalClientCount', { count: selectedCoach.clientCount })}</p>
                      </div>
                    </div>
                    {/* Stripe Connect status */}
                    <div className="flex items-center">
                      {selectedCoach.stripeConnect?.onboardingComplete ? (
                        <>
                          <span className="text-lg mr-3">💳</span>
                          <div>
                            <p className="text-xs text-gray-400">{t('coaches.modalPaymentData')}</p>
                            <p className="text-gray-800">{t('coaches.modalStripeVerified')}</p>
                            {selectedCoach.stripeConnect.payoutsEnabled && (
                              <p className="text-xs text-emerald-600 font-medium">{t('coaches.modalPayoutsEnabled')}</p>
                            )}
                          </div>
                        </>
                      ) : selectedCoach.stripeConnect?.hasAccount ? (
                        <>
                          <span className="text-lg mr-3">💳</span>
                          <div>
                            <p className="text-xs text-gray-400">{t('coaches.modalPaymentData')}</p>
                            <p className="text-amber-600 font-medium">{t('coaches.modalStripeIncomplete')}</p>
                          </div>
                        </>
                      ) : (
                        <>
                          <span className="text-lg mr-3">💳</span>
                          <div>
                            <p className="text-xs text-gray-400">{t('coaches.modalPaymentData')}</p>
                            <p className="text-amber-600 font-medium">{t('coaches.modalStripeNotConnected')}</p>
                          </div>
                        </>
                      )}
                    </div>
                    {/* Suscripción / Trial / Membresía gratuita */}
                    <div className="flex items-center">
                      <span className="text-lg mr-3">
                        {hasActiveComplimentary(selectedCoach)
                          ? '🎁'
                          : selectedCoach.accessType === 'invited_trial'
                            ? '🧪'
                            : selectedCoach.subscriptionStatus === 'active'
                              ? '✅'
                              : selectedCoach.trialStatus === 'active'
                                ? '🆓'
                                : selectedCoach.trialStatus === 'expired'
                                  ? '⏰'
                                  : '—'}
                      </span>
                      <div>
                        <p className="text-xs text-gray-400">{t('coaches.modalSubscription')}</p>
                        <p className="text-gray-800">
                          {hasActiveComplimentary(selectedCoach)
                            ? `${t('coaches.grantYearModalLabel')} · ${t('coaches.grantYearUntil', {
                                date: formatShortDate(selectedCoach.complimentaryMembershipExpiresAt),
                              })}`
                            : selectedCoach.accessType === 'invited_trial'
                              ? t('coaches.badgeInvitedTrial')
                              : selectedCoach.subscriptionStatus === 'active'
                                ? t('coaches.subscriptionActive')
                                : selectedCoach.trialStatus === 'active'
                                  ? t('coaches.subscriptionTrial')
                                  : selectedCoach.trialStatus === 'expired'
                                    ? t('coaches.subscriptionExpired')
                                    : selectedCoach.trialStatus === 'converted'
                                      ? t('coaches.subscriptionConverted')
                                      : t('coaches.subscriptionNone')}
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </div>
              <div className="px-6 pb-6 space-y-2.5">
                {userRole === 'admin' &&
                  selectedCoach.role !== 'admin' &&
                  isEligibleForFreeYear(selectedCoach) && (
                  <button
                    type="button"
                    disabled={grantingCoachId === selectedCoach.id}
                    onClick={() => void handleGrantFreeYear(selectedCoach)}
                    className="w-full py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition font-bold text-sm disabled:opacity-50 cursor-pointer"
                  >
                    {grantingCoachId === selectedCoach.id
                      ? '...'
                      : hasActiveComplimentary(selectedCoach)
                        ? t('coaches.grantYearRenewBtn')
                        : t('coaches.grantYearBtn')}
                  </button>
                )}
                <button
                  onClick={() => setSelectedCoach(null)}
                  className="w-full py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition font-medium"
                >
                  {t('coaches.closeButton')}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Enlace de 1 Solo Uso para Asesor de Prueba */}
        {inviteModalOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-3 sm:p-4"
            onClick={() => setInviteModalOpen(false)}
          >
            <div
              className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-5 sm:p-6 text-white relative">
                <button
                  type="button"
                  onClick={() => setInviteModalOpen(false)}
                  aria-label={t('coaches.closeButton')}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <h2 className="text-lg sm:text-xl font-bold pr-8">{t('coaches.inviteModalTitle')}</h2>
                <p className="text-xs sm:text-sm text-orange-100 mt-1.5 leading-relaxed">
                  {t('coaches.inviteModalSubtitle')}
                </p>
              </div>

              <div className="p-4 sm:p-6 space-y-5">
                <div className="space-y-3">
                  <input
                    type="text"
                    maxLength={80}
                    value={inviteLabel}
                    onChange={(e) => setInviteLabel(e.target.value)}
                    placeholder={t('coaches.inviteLabelPlaceholder')}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />

                  <button
                    type="button"
                    disabled={generatingInvite}
                    onClick={() => void handleGenerateInvite()}
                    className="w-full py-2.5 px-4 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm transition cursor-pointer disabled:opacity-50"
                  >
                    {generatingInvite
                      ? t('coaches.inviteGenerating')
                      : t('coaches.inviteGenerateBtn')}
                  </button>
                </div>

                {generatedInviteLink && (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-3 overflow-hidden">
                    <p className="text-xs font-medium text-emerald-800 leading-relaxed">
                      {t('coaches.inviteWarning')}
                    </p>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full">
                      <input
                        type="text"
                        readOnly
                        value={generatedInviteLink}
                        className="w-full min-w-0 sm:flex-1 px-3 py-2 rounded-lg bg-white border border-emerald-300 text-xs text-gray-800 font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => void handleCopyInviteLink(generatedInviteLink)}
                        className="w-full sm:w-auto px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold shrink-0 cursor-pointer transition"
                      >
                        {t('coaches.inviteCopyBtn')}
                      </button>
                    </div>
                  </div>
                )}

                <div className="border-t border-gray-100 pt-4 space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    {t('coaches.inviteRecentTitle')}
                  </h3>

                  {loadingInvites ? (
                    <p className="text-xs text-gray-400">{t('coaches.loadingSpinnerLabel')}</p>
                  ) : invitesList.length === 0 ? (
                    <p className="text-xs text-gray-500">{t('coaches.inviteNoRecent')}</p>
                  ) : (
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-0.5">
                      {invitesList.map((inv) => {
                        const statusMap: Record<
                          CoachInviteItem['status'],
                          { label: string; cls: string }
                        > = {
                          active: {
                            label: t('coaches.inviteStatusActive'),
                            cls: 'bg-emerald-100 text-emerald-700',
                          },
                          in_use: {
                            label: t('coaches.inviteStatusInUse'),
                            cls: 'bg-amber-100 text-amber-700',
                          },
                          used: {
                            label: t('coaches.inviteStatusUsed'),
                            cls: 'bg-blue-100 text-blue-700',
                          },
                          abandoned: {
                            label: t('coaches.inviteStatusAbandoned'),
                            cls: 'bg-red-100 text-red-700',
                          },
                          revoked: {
                            label: t('coaches.inviteStatusRevoked'),
                            cls: 'bg-gray-200 text-gray-700',
                          },
                          expired: {
                            label: t('coaches.inviteStatusExpired'),
                            cls: 'bg-gray-100 text-gray-600',
                          },
                        };
                        const st = statusMap[inv.status] || statusMap.expired;

                        return (
                          <div
                            key={inv.id}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-gray-200 p-3 text-xs"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-gray-800 truncate">
                                {inv.label || formatShortDate(inv.createdAt)}
                              </p>
                              <p className="text-[11px] text-gray-400">
                                {formatShortDate(inv.createdAt)}
                              </p>
                            </div>
                            <div className="flex items-center justify-between sm:justify-end gap-2 flex-wrap shrink-0">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${st.cls}`}
                              >
                                {st.label}
                              </span>
                              {(inv.status === 'active' || inv.status === 'in_use') && (
                                <button
                                  type="button"
                                  disabled={revokingInviteId === inv.id}
                                  onClick={() => void handleRevokeInvite(inv.id)}
                                  className="px-2.5 py-1 rounded-md bg-red-50 hover:bg-red-100 text-red-700 font-semibold text-[11px] cursor-pointer disabled:opacity-50"
                                >
                                  {t('coaches.inviteRevokeBtn')}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setInviteModalOpen(false)}
                  className="w-full py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition font-medium text-sm cursor-pointer"
                >
                  {t('coaches.closeButton')}
                </button>
              </div>
            </div>
          </div>
        )}
        <ToastComponent />
      </Layout>
    </>
  );
}
