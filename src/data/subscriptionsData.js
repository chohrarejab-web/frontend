/**
 * Maw3idi Subscriptions & Pricing Data Service
 * 
 * Centralise les formules d'abonnements, les tarifs mensuels/annuels,
 * les taux de réduction et les listes de fonctionnalités.
 * Permet à l'administration de modifier, masquer ou afficher les offres
 * avec persistance automatique et synchronisation en direct.
 */

import { ENABLE_DOCBOT } from '../config/features';

export const SUBSCRIPTION_STORAGE_KEY = 'maw3idi_custom_subscription_plans_v2';
export const SUBSCRIPTION_BROADCAST_CHANNEL = 'sahatn_subscriptions_sync';

function notifySubscribers() {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new Event('sahatn:subscriptions_updated'));
  } catch (e) { }
  try {
    if ('BroadcastChannel' in window) {
      const channel = new BroadcastChannel(SUBSCRIPTION_BROADCAST_CHANNEL);
      channel.postMessage({ type: 'UPDATED', time: Date.now() });
      channel.close();
    }
  } catch (e) { }
}

/**
 * Abonnement multi-onglets réactif en temps réel
 */
export function subscribeToSubscriptionChanges(callback) {
  if (typeof window === 'undefined') return () => {};
  
  const handleEvent = () => {
    try {
      callback(getSubscriptionPlans());
    } catch (e) { }
  };

  const handleStorage = (e) => {
    if (!e.key || e.key === SUBSCRIPTION_STORAGE_KEY) {
      handleEvent();
    }
  };

  window.addEventListener('sahatn:subscriptions_updated', handleEvent);
  window.addEventListener('storage', handleStorage);

  let bc = null;
  try {
    if ('BroadcastChannel' in window) {
      bc = new BroadcastChannel(SUBSCRIPTION_BROADCAST_CHANNEL);
      bc.onmessage = () => handleEvent();
    }
  } catch (e) { }

  return () => {
    window.removeEventListener('sahatn:subscriptions_updated', handleEvent);
    window.removeEventListener('storage', handleStorage);
    if (bc) {
      try { bc.close(); } catch (e) { }
    }
  };
}

export const DEFAULT_PLANS = [
  {
    id: 'essentiel',
    name: 'Essentiel',
    nameAr: 'الأساسية (Essentiel)',
    description: 'Présence officielle sur Maw3idi & confirmations de RDV par e-mail.',
    descriptionAr: 'حضور رسمي على منصة موعدي وتأكيد المواعيد تلقائياً عبر البريد الإلكتروني.',
    badgeFr: 'Visibilité & RDV',
    badgeAr: 'حضور وحجز',
    ribbonFr: '',
    ribbonAr: '',
    monthlyPrice: 69,
    discountPercentage: 17,
    isRecommended: false,
    isCustomQuote: false,
    active: true,
    order: 1,
    features: [
      { id: 'f1', textFr: 'Fiche praticien vérifiée sur Maw3idi (Web & App Android)', textAr: 'ملف طبيب معتمد على موقع وتطبيق موعدي' },
      { id: 'f2', textFr: 'Référencement sur la carte GPS médicale', textAr: 'الظهور على الخريطة الطبية التفاعلية' },
      { id: 'f3', textFr: 'Réservation en ligne 24h/7j & gestion des horaires', textAr: 'حجز المواعيد أونلاين 24/7 وضبط أوقات العمل' },
      { id: 'f4', textFr: 'Confirmations & annulations automatiques par e-mail', textAr: 'إشعارات وتأكيدات فورية للمواعيد عبر البريد الإلكتروني' }
    ]
  },
  {
    id: 'pro',
    name: 'Pro Cabinet',
    nameAr: 'المحترفة (Pro Cabinet)',
    description: 'Toute la puissance Maw3idi — rentabilisé dès la 1ère consultation.',
    descriptionAr: 'كل إمكانيات موعدي لإدارة عيادتك — يُغطي تكلفته من أول استشارة.',
    badgeFr: 'Tout Inclus',
    badgeAr: 'شامل لكل الميزات',
    ribbonFr: '⭐ Recommandé • +30 DT seulement',
    ribbonAr: '⭐ الأكثر طلباً • +30 د.ت فقط',
    monthlyPrice: 99,
    discountPercentage: 17,
    isRecommended: true,
    isCustomQuote: false,
    active: true,
    order: 2,
    features: [
      { id: 'f5', textFr: 'Tout dans Essentiel', textAr: 'كل ميزات الباقة الأساسية', isBold: true },
      { id: 'f6', textFr: "Agenda intelligent, file d'attente en direct & gestion du retard", textAr: 'الجدول الذكي، قاعة الانتظار المباشرة وإدارة التأخير', isBold: true },
      { id: 'f7', textFr: 'Caisse, suivi des recettes & bordereaux CNAM', textAr: 'إدارة الصندوق، المداخيل وتصاريح الكنام (CNAM)' },
      { id: 'f8', textFr: 'Ordonnancier numérique, dossiers patients (EHR) & lettres de liaison', textAr: 'الوصفات الرقمية، ملفات المرضى ورسائل الإحالة للزملاء' },
      { id: 'f9', textFr: 'Application mobile Android + rappels Push & WhatsApp', textAr: 'تطبيق الهاتف للأطباء مع تذكيرات فورية وواتساب' },
      { id: 'f10', textFr: '1 compte Secrétaire inclus pour votre cabinet', textAr: 'حساب سكرتارية مجاني مدمج لعيادتك' }
    ]
  },
  {
    id: 'clinique',
    name: 'Clinique & Centre',
    nameAr: 'المصحات والمراكز الطبية',
    description: 'Offre sur mesure pour polycliniques, centres médicaux et cabinets de groupe.',
    descriptionAr: 'عرض مخصص للمصحات والمراكز الطبية والعيادات متعددة الأطباء.',
    badgeFr: 'Sur mesure',
    badgeAr: 'عرض مخصص',
    ribbonFr: '',
    ribbonAr: '',
    monthlyPrice: 0,
    discountPercentage: 0,
    isRecommended: false,
    isCustomQuote: true,
    active: true,
    order: 3,
    features: [
      { id: 'f11', textFr: 'Tout dans Pro Cabinet pour chaque praticien', textAr: 'كل ميزات باقة المحترف لكل طبيب' },
      { id: 'f12', textFr: 'Architecture multi-praticiens & secrétariat centralisé', textAr: 'إدارة متعددة الأطباء مع سكرتارية مركزية موحدة' },
      { id: 'f13', textFr: 'Tableau de bord consolidé & statistiques globales', textAr: 'لوحة تحكم شاملة وإحصائيات مداخيل المركز' },
      ...(ENABLE_DOCBOT ? [{ id: 'f14', textFr: 'Module IA Clinique DocBot intégré', textAr: 'نظام الذكاء الاصطناعي الطبي المساعد' }] : []),
      { id: 'f15', textFr: 'Accompagnement, formation & support prioritaire dédié', textAr: 'مرافقة، تدريب ودعم فني مخصص بأولوية قصوى' }
    ]
  }
];

/**
 * Calcule tous les montants annuels, remises et économies pour un plan donné
 */
export function calculatePlanPricing(plan) {
  const monthlyPrice = Number(plan.monthlyPrice) || 0;
  const discountPercentage = Number(plan.discountPercentage) || 0;
  const discountRate = discountPercentage / 100;
  const normalAnnualTotal = Math.round(monthlyPrice * 12 * 10) / 10;
  const annualTotal = Math.round(monthlyPrice * 12 * (1 - discountRate) * 10) / 10;
  const annualMonthlyRate = Math.round((annualTotal / 12) * 100) / 100;
  const annualMonthlyRounded = Math.round(annualMonthlyRate);
  const annualSavings = Math.round((normalAnnualTotal - annualTotal) * 10) / 10;

  return {
    ...plan,
    monthlyPrice,
    discountPercentage,
    discountRate,
    normalAnnualTotal,
    annualTotal,
    annualMonthlyRate,
    annualMonthlyRounded,
    annualSavings
  };
}

/**
 * Récupère la liste des abonnements (depuis localStorage ou valeurs par défaut)
 */
export function getSubscriptionPlans() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = localStorage.getItem(SUBSCRIPTION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map(calculatePlanPricing);
        }
      }
    }
  } catch (e) {
    console.error('Erreur chargement abonnements:', e);
  }
  return DEFAULT_PLANS.map(calculatePlanPricing);
}

/**
 * Sauvegarde la liste modifiée des abonnements
 */
export function saveSubscriptionPlans(plans) {
  try {
    const serialized = plans.map(p => ({
      id: p.id,
      name: p.name,
      nameAr: p.nameAr || p.name,
      description: p.description || '',
      descriptionAr: p.descriptionAr || p.description || '',
      badgeFr: p.badgeFr || '',
      badgeAr: p.badgeAr || p.badgeFr || '',
      ribbonFr: p.ribbonFr || '',
      ribbonAr: p.ribbonAr || p.ribbonFr || '',
      monthlyPrice: Number(p.monthlyPrice) || 0,
      discountPercentage: Number(p.discountPercentage) || 0,
      isRecommended: Boolean(p.isRecommended),
      active: p.active !== false,
      order: p.order || 1,
      features: Array.isArray(p.features) ? p.features : []
    }));

    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(SUBSCRIPTION_STORAGE_KEY, JSON.stringify(serialized));
      notifySubscribers();
    }
    return true;
  } catch (e) {
    console.error('Erreur sauvegarde abonnements:', e);
    return false;
  }
}

/**
 * Réinitialise aux formules et tarifs d'origine
 */
export function resetSubscriptionPlans() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem(SUBSCRIPTION_STORAGE_KEY);
      notifySubscribers();
    }
  } catch (e) {
    console.error('Erreur réinitialisation abonnements:', e);
  }
  return DEFAULT_PLANS.map(calculatePlanPricing);
}

/**
 * Retourne un dictionnaire indexé par id (pour compatibilité avec PLANS_PRICING)
 */
export function getPlansPricingMap(plans = getSubscriptionPlans()) {
  const map = {};
  plans.forEach(p => {
    map[p.id] = calculatePlanPricing(p);
  });
  return map;
}

