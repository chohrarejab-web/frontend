import React, { useState, useEffect, memo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Search, CalendarCheck, User, Stethoscope } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { triggerHaptic } from '../../utils/mobilePlatform';

function isEditableElement(el) {
  if (!el || el.nodeType !== 1) return false;
  const tag = el.tagName;
  if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (tag === 'INPUT') {
    const type = (el.getAttribute('type') || 'text').toLowerCase();
    return !['checkbox', 'radio', 'button', 'submit', 'reset', 'file', 'range', 'color', 'hidden'].includes(type);
  }
  return el.isContentEditable === true;
}

function MobileBottomNav({ onOpenLogin }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { lang } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const isAr = lang === 'ar';
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  // Auto-hide bottom nav bar whenever the user focuses a text field or the soft keyboard opens,
  // and smoothly scroll the focused input into view directly above the keyboard.
  useEffect(() => {
    let blurTimer = null;
    let scrollTimer = null;
    const baseHeight = window.innerHeight || 0;

    const handleFocusIn = (e) => {
      if (!isEditableElement(e.target)) return;
      if (blurTimer) clearTimeout(blurTimer);
      setKeyboardOpen(true);

      const target = e.target;
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        try {
          target.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
        } catch {
          // ignore
        }
      }, 180);
    };

    const handleFocusOut = () => {
      if (blurTimer) clearTimeout(blurTimer);
      blurTimer = setTimeout(() => {
        if (!isEditableElement(document.activeElement)) {
          setKeyboardOpen(false);
        }
      }, 120);
    };

    const handleViewportResize = () => {
      const vv = window.visualViewport;
      if (!vv) return;
      const heightDiff = baseHeight - vv.height;
      if (heightDiff > 140) {
        setKeyboardOpen(true);
        const active = document.activeElement;
        if (isEditableElement(active)) {
          try {
            active.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
          } catch {}
        }
      } else if (!isEditableElement(document.activeElement)) {
        setKeyboardOpen(false);
      }
    };

    document.addEventListener('focusin', handleFocusIn, true);
    document.addEventListener('focusout', handleFocusOut, true);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleViewportResize);
    }

    return () => {
      if (blurTimer) clearTimeout(blurTimer);
      if (scrollTimer) clearTimeout(scrollTimer);
      document.removeEventListener('focusin', handleFocusIn, true);
      document.removeEventListener('focusout', handleFocusOut, true);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleViewportResize);
      }
    };
  }, []);

  const isDoctor = Boolean(
    user && (user.role === 'DOCTOR' || user.role === 'PRATICIEN' || user.doctorId)
  );

  const items = [
    {
      id: 'home',
      path: '/',
      label: isAr ? 'الرئيسية' : 'Accueil',
      icon: Home,
      active: location.pathname === '/'
    },
    {
      id: 'search',
      path: '/search',
      label: isAr ? 'الأطباء' : 'Médecins',
      icon: Search,
      active:
        location.pathname.startsWith('/search') ||
        (location.pathname.startsWith('/doctor/') && !location.pathname.startsWith('/doctor/dashboard'))
    },
    isDoctor
      ? {
          id: 'doctor',
          path: '/doctor/dashboard',
          label: isAr ? 'عيادتي' : 'Cabinet',
          icon: Stethoscope,
          active: location.pathname.startsWith('/doctor/dashboard')
        }
      : {
          id: 'appointments',
          path: '/patient/dashboard',
          label: isAr ? 'مواعيدي' : 'Mes RDV',
          icon: CalendarCheck,
          active: location.pathname.startsWith('/patient/dashboard')
        },
    {
      id: 'settings',
      path: '/parametres',
      label: isAr ? 'حسابي' : 'Profil',
      icon: User,
      active: location.pathname.startsWith('/parametres') || location.pathname.startsWith('/settings')
    }
  ];

  const handleNav = (item) => {
    triggerHaptic('light');
    if ((item.id === 'appointments' || item.id === 'settings') && !isAuthenticated && onOpenLogin) {
      onOpenLogin();
      return;
    }
    if (item.id === 'settings' && isDoctor) {
      if (location.pathname.startsWith('/doctor/dashboard')) {
        window.dispatchEvent(new CustomEvent('sahatn:open-doctor-profile'));
      } else {
        navigate('/doctor/dashboard?openProfile=1');
      }
      return;
    }
    if (item.id === 'doctor' && location.pathname.startsWith('/doctor/dashboard')) {
      window.dispatchEvent(new CustomEvent('sahatn:doctor-hub-home'));
      return;
    }
    navigate(item.path);
  };

  return (
    <nav
      aria-label={isAr ? 'التنقل السفلي' : 'Navigation mobile'}
      aria-hidden={keyboardOpen}
      className={`fixed bottom-0 inset-x-0 z-50 gpu-layer bg-white dark:bg-[#0c1a2e] border-t border-slate-200/80 dark:border-slate-800 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] pb-[env(safe-area-inset-bottom)] transition-[transform,opacity] duration-150 ease-out ${
        keyboardOpen ? 'translate-y-full opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
      }`}
    >
      <div className="max-w-lg mx-auto grid grid-cols-4 h-16 px-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item)}
              className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl transition-transform duration-150 cursor-pointer active:scale-95 ${
                item.active
                  ? 'text-[#0086cd] dark:text-cyan-400 font-extrabold'
                  : 'text-slate-500 dark:text-slate-400 font-semibold hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              {item.active && (
                <span className="absolute top-0 w-8 h-1 rounded-b-full bg-gradient-to-r from-[#00b4b6] to-[#0086cd]" />
              )}
              <span
                className={`flex items-center justify-center w-10 h-7 rounded-full transition-colors duration-150 ${
                  item.active ? 'bg-cyan-50 dark:bg-cyan-950/60' : 'bg-transparent'
                }`}
              >
                <Icon className={`w-5 h-5 ${item.active ? 'stroke-[2.5]' : 'stroke-[2]'}`} />
              </span>
              <span className="text-[10.5px] leading-none">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export default memo(MobileBottomNav);
