import React from 'react';

interface SkeletonLoaderProps {
  type?: 'card' | 'list' | 'form' | 'stats';
  count?: number;
  className?: string;
}

const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  type = 'card',
  count = 1,
  className = '',
}) => {
  const skeletons = Array.from({ length: count }, (_, i) => i);

  const SkeletonCard = () => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 animate-pulse">
      <div className="flex items-start space-x-4">
        <div className="flex-shrink-0">
          <div className="w-24 h-24 bg-gray-200 rounded-lg" />
        </div>
        <div className="flex-1 space-y-3">
          <div className="h-4 bg-gray-200 rounded w-3/4" />
          <div className="space-y-2">
            <div className="h-3 bg-gray-200 rounded" />
            <div className="h-3 bg-gray-200 rounded w-5/6" />
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="h-6 bg-gray-200 rounded-full w-16" />
            <div className="h-6 bg-gray-200 rounded-full w-20" />
          </div>
          <div className="flex justify-between">
            <div className="h-4 bg-gray-200 rounded w-20" />
            <div className="h-4 bg-gray-200 rounded w-16" />
          </div>
        </div>
      </div>
    </div>
  );

  const SkeletonList = () => (
    <div className="space-y-3 animate-pulse">
      {skeletons.map((i) => (
        <div key={i} className="flex items-center space-x-3 p-3 bg-white rounded-lg border border-gray-200">
          <div className="w-8 h-8 bg-gray-200 rounded-full" />
          <div className="flex-1">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
            <div className="h-3 bg-gray-200 rounded w-1/2" />
          </div>
          <div className="w-6 h-6 bg-gray-200 rounded" />
        </div>
      ))}
    </div>
  );

  const SkeletonForm = () => (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <div className="h-4 bg-gray-200 rounded w-32 mb-2" />
          <div className="h-12 bg-gray-200 rounded" />
        </div>
        <div>
          <div className="h-4 bg-gray-200 rounded w-32 mb-2" />
          <div className="h-12 bg-gray-200 rounded" />
        </div>
      </div>
      <div>
        <div className="h-4 bg-gray-200 rounded w-32 mb-2" />
        <div className="h-24 bg-gray-200 rounded" />
      </div>
      <div>
        <div className="h-4 bg-gray-200 rounded w-32 mb-2" />
        <div className="space-y-2">
          <div className="h-10 bg-gray-200 rounded" />
          <div className="h-10 bg-gray-200 rounded" />
        </div>
      </div>
    </div>
  );

  const SkeletonStats = () => (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-pulse">
      {skeletons.map((i) => (
        <div key={i} className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="h-4 bg-gray-200 rounded w-20 mb-2" />
          <div className="h-8 bg-gray-200 rounded w-16" />
        </div>
      ))}
    </div>
  );

  const renderSkeletons = () => {
    switch (type) {
      case 'card':
        return skeletons.map((i) => <SkeletonCard key={i} />);
      case 'list':
        return <SkeletonList />;
      case 'form':
        return <SkeletonForm />;
      case 'stats':
        return <SkeletonStats />;
      default:
        return null;
    }
  };

  return (
    <div className={`${className}`}>
      {renderSkeletons()}
    </div>
  );
};

// Componente específico para RecipeCard
export const RecipeCardSkeleton: React.FC<{ count?: number }> = ({ count = 1 }) => {
  const skeletons = Array.from({ length: count }, (_, i) => i);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
      {skeletons.map((i) => (
        <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 animate-pulse h-full flex flex-col">
          {/* Imagen */}
          <div className="relative mb-4 overflow-hidden rounded-lg">
            <div className="aspect-w-16 aspect-h-9 bg-gray-200 rounded-lg" />
            <div className="absolute top-2 right-2">
              <div className="w-12 h-6 bg-gray-300 rounded-full" />
            </div>
          </div>

          {/* Contenido */}
          <div className="flex-1">
            <div className="h-6 bg-gray-200 rounded w-3/4 mb-2" />
            <div className="h-4 bg-gray-200 rounded w-full mb-4" />
            
            {/* Categorías */}
            <div className="mb-4">
              <div className="flex flex-wrap gap-1">
                <div className="w-16 h-6 bg-gray-200 rounded-full" />
                <div className="w-20 h-6 bg-gray-200 rounded-full" />
              </div>
            </div>

            {/* Info rápida */}
            <div className="flex items-center justify-between text-sm mt-auto">
              <div className="flex items-center">
                <div className="w-4 h-4 bg-gray-200 rounded mr-1" />
                <div className="w-12 h-4 bg-gray-200 rounded" />
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-gray-200 rounded mr-1" />
                <div className="w-16 h-4 bg-gray-200 rounded" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

/** Skeleton para pantallas de autenticación / redirección / validación de enlace */
export const AuthCardSkeleton: React.FC<{
  variant?: 'blue' | 'emerald';
  ariaLabel?: string;
}> = ({ variant = 'blue', ariaLabel = 'Loading' }) => {
  const bg =
    variant === 'emerald'
      ? 'from-emerald-400 via-emerald-500 to-emerald-600'
      : 'from-blue-400 via-blue-500 to-blue-600';

  return (
    <div
      className={`min-h-screen bg-gradient-to-br ${bg} flex items-center justify-center p-4`}
      role="status"
      aria-label={ariaLabel}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 sm:p-8 border border-white/20 animate-pulse space-y-6">
        <div className="flex justify-center">
          <div className="w-44 h-12 bg-gray-200 rounded-lg" />
        </div>
        <div className="space-y-3">
          <div className="h-6 bg-gray-200 rounded w-1/2 mx-auto" />
          <div className="h-3.5 bg-gray-100 rounded w-3/4 mx-auto" />
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="h-3.5 bg-gray-200 rounded w-20" />
            <div className="h-11 bg-gray-200 rounded-lg w-full" />
          </div>
          <div className="space-y-2">
            <div className="h-3.5 bg-gray-200 rounded w-24" />
            <div className="h-11 bg-gray-200 rounded-lg w-full" />
          </div>
          <div className="h-11 bg-gray-300 rounded-lg w-full" />
        </div>
      </div>
    </div>
  );
};

/** Skeleton para la cuadrícula de Asesores */
export const CoachesGridSkeleton: React.FC<{ count?: number }> = ({ count = 8 }) => {
  const items = Array.from({ length: count }, (_, i) => i);
  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 animate-pulse" role="status" aria-label="Loading">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-orange-200 shrink-0" />
          <div className="space-y-2">
            <div className="h-7 bg-gray-200 rounded w-48" />
            <div className="h-4 bg-gray-200 rounded w-56" />
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <div className="h-11 bg-orange-200 rounded-xl w-full sm:w-52" />
          <div className="h-12 bg-orange-100 rounded-xl w-full sm:w-36" />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
        <div className="h-10 bg-gray-200 rounded-lg w-full" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="h-10 bg-gray-200 rounded-lg" />
          <div className="h-10 bg-gray-200 rounded-lg" />
          <div className="h-10 bg-gray-200 rounded-lg" />
          <div className="h-10 bg-gray-200 rounded-lg" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {items.map((i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="p-6 bg-gray-100 flex justify-center">
              <div className="w-20 h-20 rounded-full bg-gray-200" />
            </div>
            <div className="p-4 space-y-2.5">
              <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto" />
              <div className="h-3 bg-gray-100 rounded w-1/2 mx-auto" />
              <div className="h-3 bg-gray-100 rounded w-2/3 mx-auto" />
              <div className="flex justify-center gap-2 pt-1">
                <div className="h-5 bg-gray-200 rounded-full w-16" />
                <div className="h-5 bg-gray-200 rounded-full w-12" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/** Skeleton para la página de Ejercicios */
export const ExercisesGridSkeleton: React.FC<{ count?: number }> = ({ count = 8 }) => {
  const items = Array.from({ length: count }, (_, i) => i);
  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 animate-pulse" role="status" aria-label="Loading">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-2">
          <div className="h-8 bg-gray-200 rounded w-56" />
          <div className="h-4 bg-gray-200 rounded w-72 max-w-full" />
        </div>
        <div className="h-11 bg-teal-200 rounded-lg w-full sm:w-44" />
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="h-10 bg-gray-200 rounded-lg md:col-span-2" />
        <div className="h-10 bg-gray-200 rounded-lg" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {items.map((i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="h-40 bg-gray-200" />
            <div className="p-4 space-y-2.5">
              <div className="h-5 bg-gray-200 rounded w-3/4" />
              <div className="h-3.5 bg-gray-100 rounded w-full" />
              <div className="flex gap-2 pt-1">
                <div className="h-5 bg-gray-200 rounded-full w-16" />
                <div className="h-5 bg-gray-200 rounded-full w-20" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/** Skeleton para propuestas pendientes (tarjetas 3 columnas) */
export const ProposalsGridSkeleton: React.FC<{ count?: number }> = ({ count = 3 }) => {
  const items = Array.from({ length: count }, (_, i) => i);
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse" role="status" aria-label="Loading">
      {items.map((i) => (
        <div key={i} className="bg-white rounded-xl border border-orange-100 overflow-hidden shadow-sm">
          <div className="h-11 bg-orange-50 px-4 flex items-center justify-between">
            <div className="h-4 bg-orange-200 rounded w-24" />
            <div className="h-4 bg-orange-100 rounded w-16" />
          </div>
          <div className="p-4 space-y-3">
            <div className="h-5 bg-gray-200 rounded w-3/4" />
            <div className="h-3.5 bg-gray-100 rounded w-full" />
            <div className="h-3.5 bg-gray-100 rounded w-5/6" />
            <div className="flex gap-2 pt-2">
              <div className="h-9 bg-gray-200 rounded-lg flex-1" />
              <div className="h-9 bg-gray-200 rounded-lg flex-1" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

/** Skeleton para Biblioteca Avanzada de Biología Circadiana */
export const CircadianPageSkeleton: React.FC = () => (
  <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6 animate-pulse" role="status" aria-label="Loading">
    <div className="rounded-3xl bg-gray-200 h-48 sm:h-56 w-full" />
    <div className="rounded-2xl bg-white border border-gray-200 p-5 flex flex-col lg:flex-row justify-between gap-4">
      <div className="space-y-2.5 flex-1">
        <div className="h-5 bg-gray-200 rounded-full w-48" />
        <div className="h-6 bg-gray-200 rounded w-64 max-w-full" />
        <div className="h-4 bg-gray-100 rounded w-full max-w-lg" />
      </div>
      <div className="h-10 bg-gray-200 rounded-xl w-full sm:w-44" />
    </div>
    <div className="rounded-2xl bg-white border border-gray-200 p-2 flex gap-2 overflow-hidden">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} className="h-10 bg-gray-200 rounded-xl w-28 shrink-0" />
      ))}
    </div>
    <div className="rounded-2xl bg-white border border-gray-200 p-6 space-y-4">
      <div className="h-7 bg-gray-200 rounded w-2/3" />
      <div className="h-4 bg-gray-100 rounded w-full" />
      <div className="h-4 bg-gray-100 rounded w-11/12" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
        <div className="h-28 bg-gray-100 rounded-xl" />
        <div className="h-28 bg-gray-100 rounded-xl" />
      </div>
    </div>
  </div>
);

/** Skeleton para Mi Perfil */
export const ProfilePageSkeleton: React.FC = () => (
  <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-6 animate-pulse" role="status" aria-label="Loading">
    <div className="space-y-2">
      <div className="h-8 bg-gray-200 rounded w-40" />
      <div className="h-4 bg-gray-200 rounded w-72 max-w-full" />
    </div>
    <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-6">
      <div className="flex items-center gap-4">
        <div className="w-20 h-20 rounded-full bg-gray-200 shrink-0" />
        <div className="space-y-2 flex-1">
          <div className="h-5 bg-gray-200 rounded w-48" />
          <div className="h-4 bg-gray-100 rounded w-36" />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="h-11 bg-gray-200 rounded-lg" />
        <div className="h-11 bg-gray-200 rounded-lg" />
        <div className="h-11 bg-gray-200 rounded-lg" />
        <div className="h-11 bg-gray-200 rounded-lg" />
      </div>
      <div className="h-24 bg-gray-200 rounded-lg" />
      <div className="h-11 bg-blue-200 rounded-lg w-full sm:w-44" />
    </div>
  </div>
);

/** Skeleton para Finanzas */
export const FinancesPageSkeleton: React.FC = () => (
  <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 animate-pulse" role="status" aria-label="Loading">
    <div className="space-y-2">
      <div className="h-8 bg-gray-200 rounded w-48" />
      <div className="h-4 bg-gray-200 rounded w-72 max-w-full" />
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
          <div className="h-3.5 bg-gray-200 rounded w-24" />
          <div className="h-8 bg-gray-200 rounded w-28" />
          <div className="h-3 bg-gray-100 rounded w-20" />
        </div>
      ))}
    </div>
    <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
      <div className="h-5 bg-gray-200 rounded w-44" />
      <div className="h-48 bg-gray-100 rounded-xl w-full" />
    </div>
  </div>
);

/** Skeleton para Escáner Nutricional */
export const ScannerPageSkeleton: React.FC = () => (
  <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6 animate-pulse" role="status" aria-label="Loading">
    <div className="rounded-2xl bg-gray-200 h-36 sm:h-40 w-full" />
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
        <div className="h-56 bg-gray-100 rounded-xl w-full" />
        <div className="h-11 bg-gray-200 rounded-xl w-full" />
      </div>
      <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
        <div className="h-6 bg-gray-200 rounded w-1/2" />
        <div className="h-4 bg-gray-100 rounded w-full" />
        <div className="h-4 bg-gray-100 rounded w-5/6" />
        <div className="h-24 bg-gray-100 rounded-xl w-full" />
      </div>
    </div>
  </div>
);

/** Skeleton para perfil de cliente / detalle de cliente */
export const ClientDetailSkeleton: React.FC = () => (
  <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6 animate-pulse" role="status" aria-label="Loading">
    <div className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-col sm:flex-row items-center gap-4">
      <div className="w-20 h-20 rounded-full bg-gray-200 shrink-0" />
      <div className="space-y-2.5 flex-1 w-full">
        <div className="h-6 bg-gray-200 rounded w-56 max-w-full" />
        <div className="h-4 bg-gray-100 rounded w-72 max-w-full" />
        <div className="flex gap-2">
          <div className="h-6 bg-gray-200 rounded-full w-20" />
          <div className="h-6 bg-gray-200 rounded-full w-24" />
        </div>
      </div>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
          <div className="h-5 bg-gray-200 rounded w-40" />
          <div className="h-4 bg-gray-100 rounded w-full" />
          <div className="h-4 bg-gray-100 rounded w-4/5" />
          <div className="h-4 bg-gray-100 rounded w-2/3" />
        </div>
      ))}
    </div>
  </div>
);

/** Skeleton para sala de videollamada */
export const VideoRoomSkeleton: React.FC<{ dark?: boolean; label?: string }> = ({
  dark = false,
  label = 'Loading',
}) => (
  <div
    className={`min-h-screen flex items-center justify-center p-4 ${dark ? 'bg-gray-950' : 'bg-gray-50'}`}
    role="status"
    aria-label={label}
  >
    <div className="w-full max-w-3xl space-y-4 animate-pulse">
      <div
        className={`rounded-2xl aspect-video w-full ${dark ? 'bg-gray-800' : 'bg-gray-200'}`}
      />
      <div className="flex justify-center gap-3">
        <div className={`w-12 h-12 rounded-full ${dark ? 'bg-gray-800' : 'bg-gray-200'}`} />
        <div className={`w-12 h-12 rounded-full ${dark ? 'bg-gray-800' : 'bg-gray-200'}`} />
        <div className={`w-12 h-12 rounded-full ${dark ? 'bg-red-900/50' : 'bg-red-200'}`} />
      </div>
    </div>
  </div>
);

export default SkeletonLoader;