import React from 'react';

export function SkeletonBox({ className = '' }) {
  return <div className={`skeleton-box ${className}`} aria-hidden="true" />;
}

/**
 * Global route / page skeleton for React.Suspense route transitions
 */
export function PageSkeleton() {
  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-6 space-y-5" aria-busy="true" aria-label="Chargement">
      {/* Top Banner Skeleton */}
      <div className="bg-white dark:bg-[#0c1a2e] rounded-3xl p-5 border border-slate-100 dark:border-slate-800 shadow-xs space-y-3">
        <SkeletonBox className="h-4 w-28 rounded-full" />
        <SkeletonBox className="h-7 w-2/3 max-w-sm" />
        <SkeletonBox className="h-4 w-1/2 max-w-xs" />
      </div>

      {/* Cards Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white dark:bg-[#0c1a2e] rounded-3xl p-5 border border-slate-100 dark:border-slate-800 shadow-xs space-y-3"
          >
            <div className="flex items-center gap-3">
              <SkeletonBox className="w-12 h-12 rounded-2xl shrink-0" />
              <div className="flex-1 space-y-2">
                <SkeletonBox className="h-4 w-3/4" />
                <SkeletonBox className="h-3 w-1/2" />
              </div>
            </div>
            <SkeletonBox className="h-3 w-full" />
            <SkeletonBox className="h-9 w-full rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Realistic Doctor Search Card Skeleton list
 */
export function DoctorListSkeleton({ count = 4 }) {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Chargement des médecins">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white dark:bg-[#0c1a2e] rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4"
        >
          <div className="flex items-start gap-4">
            <SkeletonBox className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl shrink-0" />
            <div className="flex-1 min-w-0 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <SkeletonBox className="h-5 w-44 max-w-[65%]" />
                <SkeletonBox className="h-5 w-14 rounded-full" />
              </div>
              <SkeletonBox className="h-3.5 w-36" />
              <div className="flex flex-wrap gap-2 pt-1">
                <SkeletonBox className="h-6 w-20 rounded-full" />
                <SkeletonBox className="h-6 w-24 rounded-full" />
                <SkeletonBox className="h-6 w-16 rounded-full" />
              </div>
            </div>
          </div>

          {/* Slot Pills Row */}
          <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <SkeletonBox className="h-8 rounded-xl" />
            <SkeletonBox className="h-8 rounded-xl" />
            <SkeletonBox className="h-8 rounded-xl" />
            <SkeletonBox className="h-8 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Dashboard / Profile Skeleton (Doctor & Patient spaces)
 */
export function DashboardSkeleton({ compact = false }) {
  return (
    <div className={`w-full max-w-5xl mx-auto ${compact ? 'py-2' : 'px-4 py-6'} space-y-4`} aria-busy="true" aria-label="Chargement du tableau de bord">
      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="bg-white dark:bg-[#0c1a2e] rounded-2xl p-4 border border-slate-100 dark:border-slate-800 shadow-xs space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <SkeletonBox className="h-3 w-24" />
              <SkeletonBox className="h-5 w-16 rounded-full" />
            </div>
            <SkeletonBox className="h-7 w-28" />
            <SkeletonBox className="h-3 w-40" />
          </div>
        ))}
      </div>

      {/* Agenda / List Rows */}
      <div className="bg-white dark:bg-[#0c1a2e] rounded-3xl p-5 border border-slate-100 dark:border-slate-800 shadow-xs space-y-3.5">
        <SkeletonBox className="h-5 w-44" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50/70 dark:bg-slate-900/50">
            <SkeletonBox className="w-11 h-11 rounded-xl shrink-0" />
            <div className="flex-1 space-y-2">
              <SkeletonBox className="h-4 w-40" />
              <SkeletonBox className="h-3 w-28" />
            </div>
            <SkeletonBox className="h-8 w-20 rounded-xl shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default PageSkeleton;
