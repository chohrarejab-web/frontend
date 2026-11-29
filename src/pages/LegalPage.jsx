import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, FileText, Cookie, Scale, ArrowLeft, AlertTriangle, Mail } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const LEGAL_VERSION = '2026-11-v1';

export default function LegalPage() {
  const { section = 'terms' } = useParams();
  const navigate = useNavigate();
  const { lang, isRtl } = useLanguage();
  const isAr = lang === 'ar';

  const activeSection = ['terms', 'privacy', 'cookies', 'mentions'].includes(section) ? section : 'terms';

  const tabs = [
    { id: 'terms', icon: FileText, labelFr: 'Conditions (CGU)', labelAr: 'شروط الاستخدام' },
    { id: 'privacy', icon: ShieldCheck, labelFr: 'Confidentialité', labelAr: 'الخصوصية (INPDP)' },
    { id: 'cookies', icon: Cookie, labelFr: 'Cookies & Push', labelAr: 'ملفات الارتباط والإشعارات' },
    { id: 'mentions', icon: Scale, labelFr: 'Mentions Légales', labelAr: 'البيانات القانونية' }
  ];

  return (
    <div className="min-h-screen bg-[#edf7f9] dark:bg-[#071120] text-slate-800 dark:text-slate-100 py-5 sm:py-10 pb-24" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="max-w-4xl mx-auto px-3 sm:px-6 space-y-5">

        {/* Top Back Row */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-[#0c1a2e] border border-slate-200 dark:border-slate-800 text-xs font-extrabold text-[#032b43] dark:text-slate-100 shadow-xs active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            <span>{isAr ? 'رجوع' : 'Retour'}</span>
          </button>
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            {isAr ? `الإصدار ${LEGAL_VERSION}` : `Version ${LEGAL_VERSION}`}
          </span>
        </div>

        {/* Header Card */}
        <div className="bg-gradient-to-br from-[#00897B] to-[#00A896] text-white rounded-3xl p-5 sm:p-7 shadow-md space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-[11px] font-black">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{isAr ? 'الإطار القانوني • القانون التونسي عدد 63 لسنة 2004' : 'Cadre Légal • Loi Tunisienne INPDP N° 2004-63'}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight">
            {isAr ? 'الشروط وسياسة الخصوصية — موعدي (Maw3idi)' : 'Conditions & Politiques — Maw3idi (موعدي)'}
          </h1>
          <p className="text-xs sm:text-sm text-teal-50/90 leading-relaxed max-w-2xl">
            {isAr
              ? 'شفافية كاملة حول كيفية استخدام منصة موعدي وحماية معطياتكم الشخصية والطبية على الموقع والتطبيق.'
              : 'Transparence totale sur les règles d’utilisation de Maw3idi et la protection de vos données personnelles et médicales sur le site web et l’application mobile.'}
          </p>
        </div>

        {/* Emergency Disclaimer Banner */}
        <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-2xl p-3.5 flex items-start gap-3 text-xs text-rose-800 dark:text-rose-200">
          <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed font-semibold">
            {isAr
              ? 'تنبيه هام: منصة موعدي هي وسيط رقمي لحجز المواعيد الطبية ولا تعوّض الاستشارة أو الإسعاف الطبي. في حالات الطوارئ، اتصل فوراً بـ 190 (الإسعاف) أو 198 (الحماية المدنية).'
              : 'Important : Maw3idi est une plateforme d’intermédiation pour la prise de rendez-vous et ne remplace pas un avis médical. En cas d’urgence vitale, appelez immédiatement le 190 (SAMU) ou le 198.'}
          </p>
        </div>

        {/* Section Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-white dark:bg-[#0c1a2e] p-1.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSection === tab.id;
            return (
              <Link
                key={tab.id}
                to={`/legal/${tab.id}`}
                replace
                className={`px-3 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors text-center ${
                  isActive
                    ? 'bg-[#00897B] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{isAr ? tab.labelAr : tab.labelFr}</span>
              </Link>
            );
          })}
        </div>

        {/* Content Card */}
        <div className="bg-white dark:bg-[#0c1a2e] rounded-3xl p-5 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-6 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">

          {activeSection === 'terms' && (
            <>
              <h2 className="text-lg sm:text-xl font-black text-[#032b43] dark:text-white">
                {isAr ? 'شروط الاستخدام العامة (CGU)' : 'Conditions Générales d’Utilisation (CGU)'}
              </h2>

              <section className="space-y-1.5">
                <h3 className="font-black text-[#00897B] text-sm">
                  {isAr ? '1. طبيعة الخدمة' : '1. Objet du service'}
                </h3>
                <p>
                  {isAr
                    ? 'توفر منصة موعدي (maw3edi.com وتطبيق الهاتف) خدمة البحث عن الأطباء في تونس وحجز المواعيد في العيادة ومتابعة قاعة الانتظار والتنبيهات الفورية. موعدي ليست مؤسسة صحية ولا تقدم تشخيصاً طبياً.'
                    : 'Maw3idi (maw3edi.com et l’application mobile Android) permet aux patients en Tunisie de rechercher un praticien, réserver un rendez-vous au cabinet et suivre la file d’attente en temps réel. Maw3idi agit exclusivement comme intermédiaire technique et ne fournit aucun acte médical.'}
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-black text-[#00897B] text-sm">
                  {isAr ? '2. التزامات المرضى' : '2. Engagements des patients'}
                </h3>
                <ul className="list-disc ps-5 space-y-1">
                  <li>{isAr ? 'تقديم اسم ورقم هاتف صحيحين لتأكيد الموعد.' : 'Fournir des informations exactes (nom et numéro de téléphone tunisien valide) lors de la réservation.'}</li>
                  <li>{isAr ? 'احترام المواعيد المحجوزة أو إلغاؤها مسبقاً عند التعذّر لإتاحة الفرصة لمرضى آخرين.' : 'Honorer les rendez-vous confirmés ou annuler à l’avance en cas d’empêchement afin de libérer le créneau.'}</li>
                  <li>{isAr ? 'عدم إساءة استخدام نظام الحجز أو إنشاء حجوزات وهمية.' : 'Ne pas abuser du système de réservation ni créer de fausses demandes.'}</li>
                </ul>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-black text-[#00897B] text-sm">
                  {isAr ? '3. التزامات الأطباء والممارسين' : '3. Engagements des praticiens'}
                </h3>
                <ul className="list-disc ps-5 space-y-1">
                  <li>{isAr ? 'الترسيم القانوني بعمادة الأطباء التونسية وتحديث أوقات العمل والتأخير بانتظام.' : 'Être légalement inscrit à l’Ordre des Médecins de Tunisie et maintenir ses disponibilités et tarifs à jour.'}</li>
                  <li>{isAr ? 'الالتزام بالسر الطبي وحماية معطيات المرضى طبقاً للقانون التونسي.' : 'Respecter le secret médical et la confidentialité des dossiers patients conformément à la législation tunisienne.'}</li>
                </ul>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-black text-[#00897B] text-sm">
                  {isAr ? '4. المسؤولية والتعديل' : '4. Responsabilité et évolution'}
                </h3>
                <p>
                  {isAr
                    ? 'تقع مسؤولية الفحص الطبي والتعريفة والكنام على عاتق الطبيب المعالج وحده. تحتفظ منصة موعدي بحق تحديث هذه الشروط مع إعلام المستخدمين.'
                    : 'Les consultations, honoraires et remboursements CNAM relèvent exclusivement de la relation entre le patient et le praticien. Maw3idi peut faire évoluer ces CGU et en informer ses utilisateurs.'}
                </p>
              </section>
            </>
          )}

          {activeSection === 'privacy' && (
            <>
              <h2 className="text-lg sm:text-xl font-black text-[#032b43] dark:text-white">
                {isAr ? 'سياسة الخصوصية وحماية المعطيات الشخصية (INPDP)' : 'Politique de Confidentialité (Loi INPDP N° 2004-63)'}
              </h2>

              <section className="space-y-1.5">
                <h3 className="font-black text-[#00897B] text-sm">
                  {isAr ? '1. المعطيات التي نجمعها' : '1. Données collectées'}
                </h3>
                <ul className="list-disc ps-5 space-y-1">
                  <li>{isAr ? 'معطيات الحساب: الاسم، البريد الإلكتروني، رقم الهاتف، الولاية وصورة الملف الشخصي الاختيارية.' : 'Données de compte : nom, e-mail, téléphone, gouvernorat et photo de profil optionnelle.'}</li>
                  <li>{isAr ? 'معطيات المواعيد: الطبيب المختار، التاريخ، الساعة وحالة الموعد، إضافة إلى رقم الكنام الاختياري.' : 'Données de rendez-vous : praticien choisi, date, créneau, statut et numéro CNAM optionnel.'}</li>
                  <li>{isAr ? 'الموقع الجغرافي (اختياري): يُستخدم فقط عند تفعيل ميزة البحث عن الأطباء القريبين منك.' : 'Géolocalisation (optionnelle) : utilisée uniquement lorsque vous activez la recherche de médecins à proximité.'}</li>
                  <li>{isAr ? 'معرّف الإشعارات (Firebase FCM): يُستخدم حصراً لإرسال تنبيهات مواعيدك وتأخير العيادة على هاتفك.' : 'Jeton de notification (Firebase FCM) : utilisé uniquement pour vous envoyer les alertes de rendez-vous et de retard.'}</li>
                </ul>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-black text-[#00897B] text-sm">
                  {isAr ? '2. أمان البيانات وعدم مشاركتها تجارياً' : '2. Sécurité & confidentialité'}
                </h3>
                <p>
                  {isAr
                    ? 'جميع الاتصالات محمية بتشفير HTTPS/TLS، والمعطيات الطبية الحساسة مشفرة بمعيار AES-256-GCM مع سجل تدقيق آمن. نحن لا نبيع ولا نشارك معطياتكم الشخصية أو الطبية مع أي طرف إعلاني.'
                    : 'Toutes les communications sont chiffrées en HTTPS/TLS et les champs médicaux sensibles sont chiffrés au repos en AES-256-GCM avec journal d’audit. Nous ne vendons ni ne partageons jamais vos données personnelles ou médicales à des fins publicitaires.'}
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-black text-[#00897B] text-sm">
                  {isAr ? '3. حقوقكم وحذف الحساب' : '3. Vos droits & suppression de compte'}
                </h3>
                <p>
                  {isAr
                    ? 'طبقاً للقانون الأساسي عدد 63 لسنة 2004، يحق لكم الاطلاع على معطياتكم وتصحيحها أو طلب حذف حسابكم نهائياً في أي وقت عبر التواصل معنا على البريد الإلكتروني أدناه. يتم حذف معرّف الإشعارات تلقائياً فور تسجيل الخروج.'
                    : 'Conformément à la Loi Organique N° 2004-63 (INPDP), vous disposez d’un droit d’accès, de rectification et de suppression définitive de votre compte et de vos données personnelles en nous contactant à l’adresse ci-dessous. Votre jeton push est supprimé automatiquement dès la déconnexion.'}
                </p>
              </section>
            </>
          )}

          {activeSection === 'cookies' && (
            <>
              <h2 className="text-lg sm:text-xl font-black text-[#032b43] dark:text-white">
                {isAr ? 'سياسة ملفات الارتباط والإشعارات الفورية' : 'Politique de Cookies & Notifications Push'}
              </h2>
              <section className="space-y-1.5">
                <h3 className="font-black text-[#00897B] text-sm">
                  {isAr ? '1. التخزين الأساسي' : '1. Stockage strictement nécessaire'}
                </h3>
                <p>
                  {isAr
                    ? 'تستخدم منصة موعدي التخزين المحلي وملفات الارتباط الأساسية فقط للحفاظ على جلستكم الآمنة، اختيار اللغة (العربية / الفرنسية) والوضع المفضل. لا نستخدم ملفات تتبع إعلانية.'
                    : 'Maw3idi utilise uniquement le stockage local et les cookies techniques nécessaires à votre session sécurisée, votre choix de langue (FR/AR) et vos préférences d’affichage. Aucun cookie publicitaire tiers n’est utilisé.'}
                </p>
              </section>
              <section className="space-y-1.5">
                <h3 className="font-black text-[#00897B] text-sm">
                  {isAr ? '2. إشعارات الهاتف (Firebase)' : '2. Notifications push mobiles (Firebase)'}
                </h3>
                <p>
                  {isAr
                    ? 'عند تسجيل الدخول في تطبيق أندرويد والموافقة على الإشعارات، يتم تسجيل معرّف الجهاز لتنبيهك بمواعيدك وتحديثات العيادة حتى عند إغلاق التطبيق، ويمكنك تعطيلها في أي وقت من إعدادات هاتفك أو بتسجيل الخروج.'
                    : 'Lorsque vous vous connectez sur l’application Android et autorisez les notifications, votre appareil reçoit les alertes de rendez-vous et de retard même lorsque l’application est fermée. Vous pouvez les désactiver à tout moment dans les paramètres Android ou en vous déconnectant.'}
                </p>
              </section>
            </>
          )}

          {activeSection === 'mentions' && (
            <>
              <h2 className="text-lg sm:text-xl font-black text-[#032b43] dark:text-white">
                {isAr ? 'البيانات القانونية' : 'Mentions Légales'}
              </h2>
              <div className="space-y-2">
                <p><strong>{isAr ? 'المنصة:' : 'Plateforme :'}</strong> Maw3idi (موعدي) — https://maw3edi.com</p>
                <p><strong>{isAr ? 'النطاق الجغرافي والقانون المنطبق:' : 'Juridiction :'}</strong> {isAr ? 'الجمهورية التونسية — القانون التونسي لحماية المعطيات الشخصية عدد 63 لسنة 2004.' : 'République Tunisienne — Loi Organique N° 2004-63 relative à la protection des données personnelles (INPDP).'}</p>
                <p><strong>{isAr ? 'التواصل وحماية المعطيات:' : 'Contact & DPO :'}</strong> <a href="mailto:contact@maw3edi.com" className="text-[#00897B] font-bold hover:underline">contact@maw3edi.com</a></p>
              </div>
            </>
          )}

          {/* Contact Footer inside Legal Card */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Mail className="w-3.5 h-3.5 text-[#00897B]" />
              {isAr ? 'لأي استفسار قانوني أو طلب حذف حساب:' : 'Question légale ou demande de suppression :'}
              <a href="mailto:contact@maw3edi.com" className="text-[#00897B] font-bold hover:underline">contact@maw3edi.com</a>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
