import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, CalendarCheck, MapPin, Stethoscope, ChevronRight, ChevronLeft } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { INITIAL_DOCTORS } from '../../data/tunisiaData';
import { resolveDoctorName, resolveDoctorSpecialty, resolveDoctorCity } from '../../utils/i18nHelper';
import { triggerHaptic } from '../../utils/mobilePlatform';

const QUICK_SPECIALTIES = [
  { id: 'cardiology', icon: '🫀', fr: 'Cardiologie', ar: 'أمراض القلب', tint: 'bg-rose-50 dark:bg-rose-950/50 border-rose-200/70 dark:border-rose-800/60' },
  { id: 'pediatrics', icon: '👶', fr: 'Pédiatrie', ar: 'طب الأطفال', tint: 'bg-sky-50 dark:bg-sky-950/50 border-sky-200/70 dark:border-sky-800/60' },
  { id: 'dentistry', icon: '🦷', fr: 'Dentiste', ar: 'طب الأسنان', tint: 'bg-teal-50 dark:bg-teal-950/50 border-teal-200/70 dark:border-teal-800/60' },
  { id: 'gynecology', icon: '🤰', fr: 'Gynécologie', ar: 'أمراض النساء', tint: 'bg-pink-50 dark:bg-pink-950/50 border-pink-200/70 dark:border-pink-800/60' },
  { id: 'dermatology', icon: '🧴', fr: 'Dermatologie', ar: 'الأمراض الجلدية', tint: 'bg-amber-50 dark:bg-amber-950/50 border-amber-200/70 dark:border-amber-800/60' },
  { id: 'ophthalmology', icon: '👁️', fr: 'Ophtalmo', ar: 'طب العيون', tint: 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200/70 dark:border-indigo-800/60' },
  { id: 'general', icon: '🩺', fr: 'Généraliste', ar: 'طب عام', tint: 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200/70 dark:border-emerald-800/60' },
  { id: 'orthopedics', icon: '🦴', fr: 'Orthopédie', ar: 'جراحة العظام', tint: 'bg-cyan-50 dark:bg-cyan-950/50 border-cyan-200/70 dark:border-cyan-800/60' }
];

function resolveAvatar(avatar) {
  if (!avatar || typeof avatar !== 'string') return '/images/doctor_selim.avif';
  if (avatar.startsWith('http://') || avatar.startsWith('https://') || avatar.startsWith('data:')) return avatar;
  const cleaned = avatar.replace(/^(\.\.\/)+/, '').replace(/^\/?images\//, '');
  return `/images/${cleaned}`;
}

export default function MobileAppHome({ onOpenLogin }) {
  const navigate = useNavigate();
  const { lang } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const isAr = lang === 'ar';
  const [quickQuery, setQuickQuery] = useState('');

  const firstName = useMemo(() => {
    const raw = user?.name || user?.fullName || '';
    return raw.trim().split(/\s+/)[0] || '';
  }, [user]);

  const isDoctor = Boolean(
    user && (user.role === 'DOCTOR' || user.role === 'PRATICIEN' || user.doctorId)
  );

  const featuredDoctors = useMemo(() => {
    return (INITIAL_DOCTORS || []).slice(0, 8);
  }, []);

  const handleQuickSearch = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    triggerHaptic('light');
    const q = quickQuery.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  const handleSpecialtyTap = (specId) => {
    triggerHaptic('light');
    navigate(`/search?specialty=${encodeURIComponent(specId)}`);
  };

  const ArrowIcon = isAr ? ChevronLeft : ChevronRight;

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="md:hidden pb-24 bg-[#edf7f9] dark:bg-[#071120] min-h-screen">
      {/* 1. COMPACT TEAL APP HEADER + SEARCH PILL */}
      <div className="bg-gradient-to-br from-[#00b4b6] via-[#0099b8] to-[#0086cd] px-4 pt-5 pb-7 rounded-b-[28px] shadow-md text-white space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-cyan-100/90">
              {isAr ? 'موعدي • صحتك في تونس' : 'Maw3idi • Santé en Tunisie'}
            </p>
            <h1 className="text-xl font-black tracking-tight leading-snug truncate">
              {firstName
                ? (isAr ? `مرحباً، ${firstName} 👋` : `Bonjour, ${firstName} 👋`)
                : (isAr ? 'احجز موعدك الطبي في ثوانٍ' : 'Votre santé, en un clic')}
            </h1>
          </div>
          {!isAuthenticated && onOpenLogin && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onOpenLogin();
              }}
              className="shrink-0 bg-white/20 active:scale-95 text-white border border-white/30 text-xs font-extrabold px-3.5 py-2 rounded-full transition-transform cursor-pointer"
            >
              {isAr ? 'دخول' : 'Connexion'}
            </button>
          )}
        </div>

        {/* Prominent 1-Tap Search Pill */}
        <form onSubmit={handleQuickSearch} className="relative">
          <input
            type="search"
            value={quickQuery}
            onChange={(e) => setQuickQuery(e.target.value)}
            placeholder={isAr ? 'ابحث عن طبيب، اختصاص أو مدينة...' : 'Médecin, spécialité, ville...'}
            className="w-full h-12 rounded-2xl bg-white dark:bg-[#0c1a2e] text-slate-900 dark:text-white placeholder-slate-400 text-sm font-semibold ps-11 pe-12 shadow-lg outline-none focus:ring-2 focus:ring-white/70"
          />
          <Search className="w-5 h-5 text-[#0086cd] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
          <button
            type="submit"
            aria-label={isAr ? 'بحث' : 'Rechercher'}
            className="absolute top-1/2 -translate-y-1/2 end-1.5 h-9 px-3 rounded-xl bg-[#0086cd] text-white text-xs font-extrabold active:scale-95 transition-transform cursor-pointer"
          >
            {isAr ? 'بحث' : 'Go'}
          </button>
        </form>
      </div>

      {/* 2. QUICK ACTION SHORTCUTS */}
      <div className="px-4 -mt-3.5 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => {
            triggerHaptic('light');
            if (isDoctor) navigate('/doctor/dashboard');
            else if (isAuthenticated) navigate('/patient/dashboard');
            else if (onOpenLogin) onOpenLogin();
            else navigate('/patient/dashboard');
          }}
          className="bg-white dark:bg-[#0c1a2e] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-3 shadow-sm flex items-center gap-2.5 active:scale-[0.98] transition-transform text-start cursor-pointer"
        >
          <span className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-[#00A896] flex items-center justify-center shrink-0">
            {isDoctor ? <Stethoscope className="w-5 h-5" /> : <CalendarCheck className="w-5 h-5" />}
          </span>
          <div className="min-w-0">
            <div className="text-xs font-black text-slate-900 dark:text-white truncate">
              {isDoctor
                ? (isAr ? 'عيادتي' : 'Mon Cabinet')
                : (isAr ? 'مواعيدي' : 'Mes RDV')}
            </div>
            <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 truncate">
              {isDoctor
                ? (isAr ? 'الجدول والقائمة' : 'Agenda & File')
                : (isAr ? 'التذاكر والمتابعة' : 'Suivi en direct')}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            triggerHaptic('light');
            navigate('/search?sos=1');
          }}
          className="bg-gradient-to-r from-rose-600 to-red-600 text-white rounded-2xl p-3 shadow-sm flex items-center gap-2.5 active:scale-[0.98] transition-transform text-start cursor-pointer"
        >
          <span className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center text-lg shrink-0">
            🚨
          </span>
          <div className="min-w-0">
            <div className="text-xs font-black truncate">
              {isAr ? 'طوارئ 24/7' : 'SOS 24/7'}
            </div>
            <div className="text-[10px] font-semibold text-rose-100 truncate">
              {isAr ? 'مصحات الاستعجالي' : 'Urgences Tunisie'}
            </div>
          </div>
        </button>
      </div>

      {/* 3. SPECIALTY QUICK-ICON GRID (2 ROWS × 4) */}
      <section className="px-4 pt-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-black text-slate-900 dark:text-white">
            {isAr ? 'الاختصاصات الطبية' : 'Spécialités populaires'}
          </h2>
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              navigate('/search');
            }}
            className="text-xs font-extrabold text-[#0086cd] dark:text-cyan-400 inline-flex items-center gap-0.5 cursor-pointer"
          >
            <span>{isAr ? 'عرض الكل' : 'Tout voir'}</span>
            <ArrowIcon className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {QUICK_SPECIALTIES.map((sp) => (
            <button
              key={sp.id}
              type="button"
              onClick={() => handleSpecialtyTap(sp.id)}
              className={`rounded-2xl border p-2.5 flex flex-col items-center justify-center gap-1.5 active:scale-95 transition-transform cursor-pointer ${sp.tint}`}
            >
              <span className="text-xl leading-none">{sp.icon}</span>
              <span className="text-[10.5px] font-extrabold text-slate-800 dark:text-slate-100 text-center leading-tight line-clamp-1">
                {isAr ? sp.ar : sp.fr}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 4. SWIPEABLE RECOMMENDED DOCTORS CAROUSEL */}
      <section className="pt-6 space-y-3">
        <div className="px-4 flex items-center justify-between">
          <h2 className="text-sm font-black text-slate-900 dark:text-white">
            {isAr ? 'أطباء متاحون للحجز' : 'Praticiens disponibles'}
          </h2>
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              navigate('/search');
            }}
            className="text-xs font-extrabold text-[#0086cd] dark:text-cyan-400 inline-flex items-center gap-0.5 cursor-pointer"
          >
            <span>{isAr ? 'المزيد' : 'Voir tout'}</span>
            <ArrowIcon className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory px-4 pb-1">
          {featuredDoctors.map((doc) => {
            const name = resolveDoctorName(doc, isAr ? 'ar' : 'fr');
            const spec = resolveDoctorSpecialty(doc, isAr ? 'ar' : 'fr');
            const city = resolveDoctorCity(doc.city, isAr ? 'ar' : 'fr');
            const feeNum = String(doc.fee || 70).replace(/\s*TND/gi, '').trim();
            return (
              <div
                key={doc.id}
                onClick={() => {
                  triggerHaptic('light');
                  navigate(`/soignant/${doc.id}`, { state: { doctor: doc } });
                }}
                className="snap-start shrink-0 w-[235px] bg-white dark:bg-[#0c1a2e] rounded-2xl border border-slate-200/80 dark:border-slate-800 p-3 shadow-xs active:scale-[0.98] transition-transform cursor-pointer space-y-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <img
                    src={resolveAvatar(doc.avatar)}
                    onError={(e) => { e.currentTarget.src = '/images/doctor_selim.avif'; }}
                    alt={name}
                    loading="lazy"
                    decoding="async"
                    className="w-12 h-12 rounded-xl object-cover shrink-0 border border-slate-100 dark:border-slate-700"
                  />
                  <div className="min-w-0 flex-1 text-start">
                    <div className="text-xs font-black text-slate-900 dark:text-white truncate">{name}</div>
                    <div className="text-[11px] font-bold text-[#0086cd] dark:text-cyan-400 truncate">{spec}</div>
                    <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1 truncate mt-0.5">
                      <MapPin className="w-3 h-3 text-rose-500 shrink-0" />
                      <span className="truncate">{city}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-black text-slate-900 dark:text-white">
                    {feeNum} {isAr ? 'د.ت' : 'TND'}
                  </span>
                  <span className="text-[11px] font-extrabold text-white bg-[#0086cd] px-2.5 py-1 rounded-xl">
                    {isAr ? 'احجز الآن' : 'Réserver'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. COMPACT DOCTOR PORTAL CARD */}
      {!isDoctor && (
        <section className="px-4 pt-6">
          <div
            onClick={() => {
              triggerHaptic('light');
              navigate('/doctor/auth');
            }}
            className="bg-gradient-to-r from-[#032b43] to-[#005073] text-white rounded-2xl p-4 shadow-sm flex items-center justify-between gap-3 active:scale-[0.99] transition-transform cursor-pointer"
          >
            <div className="space-y-0.5 text-start">
              <div className="text-xs font-black">
                {isAr ? 'هل أنت طبيب أو ممارس صحي؟' : 'Vous êtes médecin ou praticien ?'}
              </div>
              <div className="text-[11px] text-cyan-100/90 font-medium">
                {isAr ? 'أدر عيادتك ومواعيدك الرقمية بسهولة' : 'Gérez votre agenda et votre cabinet en ligne'}
              </div>
            </div>
            <span className="shrink-0 bg-[#00b4b6] text-white text-[11px] font-black px-3 py-2 rounded-xl">
              {isAr ? 'انضم إلينا' : 'Espace Pro'}
            </span>
          </div>
        </section>
      )}
    </div>
  );
}
