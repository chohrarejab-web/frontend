import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  X, CheckCircle, Plus, Trash2, ShieldCheck, Banknote, CreditCard,
  FileText, AlertCircle, Sparkles, Gift, Stethoscope, Receipt
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

// Specialty-aware quick-add medical acts (TND)
function getPresetActsForSpecialty(specialty = '', isAr = false) {
  const s = String(specialty || '').toLowerCase();

  if (s.includes('dent') || s.includes('stomato') || s.includes('orthodont')) {
    return [
      { label: isAr ? 'أشعة بانورامية' : 'Radio panoramique', price: 40 },
      { label: isAr ? 'تنظيف الأسنان' : 'Détartrage', price: 60 },
      { label: isAr ? 'علاج تسوس' : 'Soin carie', price: 80 },
      { label: isAr ? 'قلع سن' : 'Extraction', price: 70 },
      { label: isAr ? 'سكانير أسنان' : 'Scanner dentaire', price: 150 },
      { label: isAr ? 'تبييض الأسنان' : 'Blanchiment', price: 200 }
    ];
  }
  if (s.includes('cardio')) {
    return [
      { label: 'ECG', price: 30 },
      { label: isAr ? 'إيكو القلب' : 'Écho cardiaque', price: 90 },
      { label: isAr ? 'هولتر 24 ساعة' : 'Holter ECG / MAPA', price: 120 },
      { label: isAr ? 'اختبار جهد' : "Épreuve d'effort", price: 140 },
      { label: isAr ? 'سكانير صدري' : 'Scanner', price: 250 },
      { label: isAr ? 'شهادة طبية' : 'Certificat', price: 20 }
    ];
  }
  if (s.includes('radio') || s.includes('imagerie')) {
    return [
      { label: isAr ? 'إيكوغرافي' : 'Échographie', price: 80 },
      { label: isAr ? 'أشعة سينية' : 'Radiographie', price: 50 },
      { label: isAr ? 'سكانير' : 'Scanner', price: 250 },
      { label: 'IRM', price: 400 },
      { label: isAr ? 'دوبلر' : 'Écho-Doppler', price: 110 },
      { label: isAr ? 'ماموغرافي' : 'Mammographie', price: 120 }
    ];
  }
  if (s.includes('gyn') || s.includes('obst')) {
    return [
      { label: isAr ? 'إيكوغرافي حمل' : 'Écho obstétricale', price: 80 },
      { label: isAr ? 'إيكو الحوض' : 'Écho pelvienne', price: 70 },
      { label: isAr ? 'مسحة عنق الرحم' : 'Frottis', price: 50 },
      { label: isAr ? 'متابعة حمل' : 'Monitoring fœtal', price: 40 }
    ];
  }
  if (s.includes('ophtal')) {
    return [
      { label: isAr ? 'فحص قاع العين' : "Fond d'œil", price: 30 },
      { label: 'OCT', price: 120 },
      { label: isAr ? 'قياس ضغط العين' : 'Tonométrie', price: 25 },
      { label: isAr ? 'حقل بصري' : 'Champ visuel', price: 70 }
    ];
  }

  return [
    { label: isAr ? 'إيكوغرافي' : 'Échographie', price: 80 },
    { label: isAr ? 'سكانير' : 'Scanner', price: 250 },
    { label: 'ECG', price: 30 },
    { label: isAr ? 'أشعة' : 'Radiographie', price: 50 },
    { label: isAr ? 'تضميد / حقنة' : 'Soin / Pansement', price: 25 },
    { label: isAr ? 'شهادة طبية' : 'Certificat médical', price: 20 }
  ];
}

const PAYMENT_MODES = [
  { id: 'Espèces', labelFr: 'Espèces', labelAr: 'نقداً', icon: Banknote },
  { id: 'Carte Bancaire', labelFr: 'Carte', labelAr: 'بطاقة', icon: CreditCard },
  { id: 'Chèque', labelFr: 'Chèque', labelAr: 'شيك', icon: FileText },
  { id: 'Impayé', labelFr: 'Impayé', labelAr: 'غير مدفوع', icon: AlertCircle }
];

export default function CompleteSessionModal({
  isOpen,
  onClose,
  onConfirm,
  patientName = 'Patient',
  appointmentTime = '',
  baseAct = 'Consultation',
  defaultFee = 70,
  defaultCnam = true,
  doctorSpecialty = ''
}) {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';

  const parsedDefaultFee = useMemo(() => {
    const n = Number(String(defaultFee ?? 70).replace(/[^\d.]/g, ''));
    return Number.isFinite(n) && n >= 0 ? n : 70;
  }, [defaultFee]);

  const [baseFee, setBaseFee] = useState(parsedDefaultFee);
  const [isFreeControl, setIsFreeControl] = useState(false);
  const [extraActs, setExtraActs] = useState([]);
  const [customActName, setCustomActName] = useState('');
  const [customActPrice, setCustomActPrice] = useState('');
  const [cnamEnabled, setCnamEnabled] = useState(Boolean(defaultCnam));
  const [customCnamPart, setCustomCnamPart] = useState(null);
  const [paymentMode, setPaymentMode] = useState('Espèces');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const feeInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setBaseFee(parsedDefaultFee);
      setIsFreeControl(false);
      setExtraActs([]);
      setCustomActName('');
      setCustomActPrice('');
      setCnamEnabled(Boolean(defaultCnam));
      setCustomCnamPart(null);
      setPaymentMode('Espèces');
      setNotes('');
      setSubmitting(false);
      setTimeout(() => {
        if (feeInputRef.current) {
          feeInputRef.current.focus();
          feeInputRef.current.select();
        }
      }, 60);
    }
  }, [isOpen, parsedDefaultFee, defaultCnam, patientName]);

  const presets = useMemo(
    () => getPresetActsForSpecialty(doctorSpecialty, isAr),
    [doctorSpecialty, isAr]
  );

  const extraTotal = useMemo(
    () => extraActs.reduce((sum, item) => sum + (Math.max(0, Number(item.price) || 0)), 0),
    [extraActs]
  );

  const effectiveBaseFee = isFreeControl ? 0 : Math.max(0, Number(baseFee) || 0);
  const total = Math.round((effectiveBaseFee + extraTotal) * 100) / 100;

  const autoCnamPart = cnamEnabled && total > 0 ? Math.round(total * 0.7) : 0;
  const partCnam = cnamEnabled && total > 0
    ? Math.min(total, Math.max(0, customCnamPart !== null ? Number(customCnamPart) || 0 : autoCnamPart))
    : 0;
  const partPatient = Math.max(0, Math.round((total - partCnam) * 100) / 100);

  const handleToggleFreeControl = () => {
    const next = !isFreeControl;
    setIsFreeControl(next);
    setCustomCnamPart(null);
    if (next) {
      setExtraActs([]);
      setCnamEnabled(false);
    } else {
      setBaseFee(parsedDefaultFee);
      setCnamEnabled(Boolean(defaultCnam));
    }
  };

  const handleTogglePreset = (preset) => {
    if (isFreeControl) setIsFreeControl(false);
    setCustomCnamPart(null);
    const existsIdx = extraActs.findIndex(a => a.label.toLowerCase() === preset.label.toLowerCase());
    if (existsIdx >= 0) {
      setExtraActs(prev => prev.filter((_, i) => i !== existsIdx));
    } else {
      setExtraActs(prev => [...prev, { id: `act-${Date.now()}-${Math.random()}`, label: preset.label, price: preset.price }]);
    }
  };

  const handleAddCustomAct = () => {
    const label = customActName.trim();
    const price = Math.max(0, Number(customActPrice) || 0);
    if (!label) return;
    if (isFreeControl) setIsFreeControl(false);
    setCustomCnamPart(null);
    setExtraActs(prev => [...prev, { id: `act-${Date.now()}-${Math.random()}`, label, price }]);
    setCustomActName('');
    setCustomActPrice('');
  };

  const handleUpdateActPrice = (id, val) => {
    setCustomCnamPart(null);
    const num = val === '' ? '' : Math.max(0, Number(val) || 0);
    setExtraActs(prev => prev.map(a => a.id === id ? { ...a, price: num } : a));
  };

  const handleRemoveAct = (id) => {
    setCustomCnamPart(null);
    setExtraActs(prev => prev.filter(a => a.id !== id));
  };

  const buildCombinedActLabel = () => {
    if (isFreeControl && extraActs.length === 0) {
      return isAr ? 'مراقبة مجانية' : 'Contrôle gratuit';
    }
    const baseLabel = effectiveBaseFee > 0 ? (baseAct || 'Consultation') : '';
    const extraLabels = extraActs.map(a => a.label).filter(Boolean);
    const parts = [baseLabel, ...extraLabels].filter(Boolean);
    return parts.length > 0 ? parts.join(' + ') : (baseAct || 'Consultation');
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const isUnpaid = paymentMode === 'Impayé';
      await onConfirm({
        baseFee: effectiveBaseFee,
        extraActs: extraActs.map(a => ({ label: a.label, price: Math.max(0, Number(a.price) || 0) })),
        total,
        cnam: cnamEnabled && total > 0,
        partCnam,
        partPatient,
        mode: paymentMode,
        paymentStatus: isUnpaid ? 'UNPAID' : 'PAID',
        paid: !isUnpaid,
        statut: isUnpaid
          ? (isAr ? 'منتهية (غير مدفوعة)' : 'Terminée (Impayé)')
          : (isAr ? 'منتهية ومدفوعة' : 'Terminée & Réglée'),
        acte: buildCombinedActLabel(),
        isFreeControl,
        notes: notes.trim()
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const currency = isAr ? 'د.ت' : 'TND';

  return createPortal(
    <div
      className="fixed inset-0 z-[9990] flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4 overflow-y-auto"
      dir={isAr ? 'rtl' : 'ltr'}
      onClick={(e) => { if (e.target === e.currentTarget && !submitting) onClose(); }}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-4xl rounded-3xl bg-white dark:bg-[#0B172A] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-auto"
      >
        {/* Slim Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#005f73] to-[#00A896] text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <CheckCircle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-black tracking-tight truncate">
                {isAr ? 'إنهاء الحصة وتحديد الأتعاب' : 'Clôture & Honoraires de la Séance'}
              </h3>
              <div className="flex items-center gap-2 text-xs text-white/85 font-semibold mt-0.5">
                <span className="truncate">{patientName}</span>
                {appointmentTime && (
                  <span className="px-2 py-0.5 rounded-full bg-white/15 text-[10.5px] font-bold shrink-0">
                    {appointmentTime}
                  </span>
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Fermer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 2-Column Desktop Body */}
        <div className="grid grid-cols-1 md:grid-cols-12 max-h-[80vh] overflow-y-auto md:overflow-visible">
          {/* LEFT COLUMN: Consultation & Medical Acts */}
          <div className="md:col-span-7 p-6 space-y-5 md:max-h-[76vh] md:overflow-y-auto">
            {/* Section 1: Base Consultation */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Stethoscope className="w-3.5 h-3.5 text-[#00A896]" />
                  {isAr ? '1. الفحص الأساسي' : '1. Consultation de base'}
                </label>
                <button
                  type="button"
                  onClick={handleToggleFreeControl}
                  className={`px-3 py-1 rounded-full border text-[11px] font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                    isFreeControl
                      ? 'bg-emerald-500 text-white border-emerald-500 shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-400 hover:text-emerald-600'
                  }`}
                >
                  <Gift className="w-3.5 h-3.5" />
                  <span>{isAr ? 'مراقبة مجانية (0 د.ت)' : 'Contrôle gratuit (0 TND)'}</span>
                </button>
              </div>

              <div className="relative">
                <input
                  ref={feeInputRef}
                  type="number"
                  min="0"
                  max="5000"
                  step="1"
                  disabled={isFreeControl}
                  value={isFreeControl ? 0 : baseFee}
                  onChange={(e) => {
                    setCustomCnamPart(null);
                    setBaseFee(e.target.value === '' ? '' : Math.max(0, Number(e.target.value)));
                  }}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xl font-black text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#00A896] disabled:opacity-45"
                />
                <span className={`absolute top-1/2 -translate-y-1/2 text-xs font-black text-slate-400 ${isAr ? 'left-4' : 'right-4'}`}>
                  {currency}
                </span>
              </div>
            </div>

            {/* Section 2: Extra Acts */}
            <div className="space-y-3 pt-1 border-t border-slate-100 dark:border-slate-800/80">
              <div className="flex items-center justify-between pt-1">
                <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#00A896]" />
                  {isAr ? '2. أعمال طبية إضافية' : '2. Actes complémentaires'}
                </label>
                {extraActs.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/60 text-[11px] font-black text-[#00A896]">
                    +{extraTotal} {currency}
                  </span>
                )}
              </div>

              {/* Clean 2-Column Preset Grid */}
              <div className="grid grid-cols-2 gap-2">
                {presets.map((preset) => {
                  const selected = extraActs.some(a => a.label.toLowerCase() === preset.label.toLowerCase());
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => handleTogglePreset(preset)}
                      className={`px-3 py-2.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer flex items-center justify-between gap-2 text-start ${
                        selected
                          ? 'bg-[#00A896] text-white border-[#00A896] shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#00A896]'
                      }`}
                    >
                      <span className="truncate">{selected ? '✓ ' : '+ '}{preset.label}</span>
                      <span className={`text-[10.5px] font-black shrink-0 ${selected ? 'text-white/90' : 'text-slate-400'}`}>
                        {preset.price} {currency}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Selected Extra Acts (editable prices) */}
              {extraActs.length > 0 && (
                <div className="space-y-1.5">
                  {extraActs.map((act) => (
                    <div
                      key={act.id}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200/70 dark:border-teal-800/60"
                    >
                      <span className="flex-1 text-xs font-extrabold text-slate-800 dark:text-slate-100 truncate">
                        {act.label}
                      </span>
                      <div className="relative w-24 shrink-0">
                        <input
                          type="number"
                          min="0"
                          max="10000"
                          value={act.price}
                          onChange={(e) => handleUpdateActPrice(act.id, e.target.value)}
                          className="w-full px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-black text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#00A896]"
                        />
                        <span className={`absolute top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 ${isAr ? 'left-2' : 'right-2'}`}>
                          {currency}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveAct(act.id)}
                        className="p-1 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                        aria-label="Supprimer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Custom Act Inline */}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={customActName}
                  onChange={(e) => setCustomActName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && customActName.trim()) {
                      e.preventDefault();
                      handleAddCustomAct();
                    }
                  }}
                  placeholder={isAr ? 'عمل آخر (سكانير، أشعة...)' : 'Autre acte (Scanner, Suture...)'}
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#00A896]"
                />
                <input
                  type="number"
                  min="0"
                  max="10000"
                  value={customActPrice}
                  onChange={(e) => setCustomActPrice(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && customActName.trim()) {
                      e.preventDefault();
                      handleAddCustomAct();
                    }
                  }}
                  placeholder={currency}
                  className="w-20 px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-black text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#00A896]"
                />
                <button
                  type="button"
                  onClick={handleAddCustomAct}
                  disabled={!customActName.trim()}
                  className="px-3 py-2 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white text-xs font-black flex items-center gap-1 disabled:opacity-40 cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isAr ? 'إضافة' : 'Ajouter'}</span>
                </button>
              </div>
            </div>

            {/* Section 3: Optional Note */}
            <div className="pt-1 border-t border-slate-100 dark:border-slate-800/80">
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={isAr ? 'ملاحظة اختيارية للخزينة (مثال: مراقبة بعد 15 يوماً...)' : 'Note rapide optionnelle pour la caisse (ex: contrôle dans 15j...)'}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00A896]"
              />
            </div>
          </div>

          {/* RIGHT COLUMN: Billing Summary, CNAM & Payment */}
          <div className={`md:col-span-5 p-6 bg-slate-50/90 dark:bg-slate-900/75 border-t md:border-t-0 ${isAr ? 'md:border-r' : 'md:border-l'} border-slate-200/80 dark:border-slate-800 flex flex-col justify-between gap-5`}>
            <div className="space-y-4">
              {/* Live Receipt Breakdown Card */}
              <div className="p-4 rounded-2xl bg-white dark:bg-[#0B172A] border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-2.5">
                <div className="text-[10.5px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Receipt className="w-3.5 h-3.5 text-[#00A896]" />
                  {isAr ? 'ملخص الفاتورة' : 'Récapitulatif'}
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 font-semibold">
                    <span className="truncate">{isFreeControl ? (isAr ? 'مراقبة مجانية' : 'Contrôle gratuit') : (isAr ? 'الفحص الأساسي' : 'Consultation')}</span>
                    <span className="font-black text-slate-900 dark:text-white shrink-0">{effectiveBaseFee} {currency}</span>
                  </div>
                  {extraActs.map((act) => (
                    <div key={act.id} className="flex items-center justify-between text-slate-600 dark:text-slate-300 font-semibold">
                      <span className="truncate">+ {act.label}</span>
                      <span className="font-black text-slate-900 dark:text-white shrink-0">{Number(act.price) || 0} {currency}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-baseline justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-500">
                    {isAr ? 'الإجمالي' : 'Total'}
                  </span>
                  <span className="text-2xl font-black text-slate-900 dark:text-white">
                    {total} <span className="text-sm font-extrabold text-slate-400">{currency}</span>
                  </span>
                </div>
              </div>

              {/* CNAM Coverage */}
              <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0B172A] border border-slate-200/80 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#00A896]" />
                    {isAr ? 'تغطية الكنام (CNAM)' : 'Prise en charge CNAM'}
                  </span>
                  <button
                    type="button"
                    disabled={total === 0}
                    onClick={() => {
                      setCnamEnabled(v => !v);
                      setCustomCnamPart(null);
                    }}
                    className={`w-10 h-5.5 rounded-full transition-colors relative cursor-pointer disabled:opacity-40 ${
                      cnamEnabled && total > 0 ? 'bg-[#00A896]' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 w-4.5 h-4.5 rounded-full bg-white shadow-xs transition-all ${
                        cnamEnabled && total > 0 ? 'left-5' : 'left-0.5'
                      }`}
                    />
                  </button>
                </div>

                {cnamEnabled && total > 0 ? (
                  <div className="grid grid-cols-2 gap-2 pt-0.5">
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 mb-0.5">
                        {isAr ? 'حصة الكنام' : 'Part CNAM'}
                      </span>
                      <div className="relative">
                        <input
                          type="number"
                          min="0"
                          max={total}
                          value={partCnam}
                          onChange={(e) => setCustomCnamPart(e.target.value === '' ? 0 : Math.min(total, Math.max(0, Number(e.target.value))))}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-black text-[#00A896] text-xs"
                        />
                      </div>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 mb-0.5">
                        {isAr ? 'حصة المريض' : 'Part Patient'}
                      </span>
                      <div className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/70 font-black text-slate-900 dark:text-white text-xs">
                        {partPatient} {currency}
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {total === 0
                      ? (isAr ? 'حصة مجانية — 0 د.ت' : 'Séance gratuite — 0 TND')
                      : (isAr ? `يدفع المريض ${total} ${currency}` : `Secteur libre — ${total} ${currency} à charge patient`)}
                  </p>
                )}
              </div>

              {/* Payment Mode 2x2 */}
              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  {isAr ? 'طريقة الدفع' : 'Mode de règlement'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {PAYMENT_MODES.map((m) => {
                    const Icon = m.icon;
                    const active = paymentMode === m.id;
                    const isUnpaidBtn = m.id === 'Impayé';
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMode(m.id)}
                        className={`px-3 py-2.5 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          active
                            ? (isUnpaidBtn
                              ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                              : 'bg-[#00A896] text-white border-[#00A896] shadow-xs')
                            : 'bg-white dark:bg-[#0B172A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{isAr ? m.labelAr : m.labelFr}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-4 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-black flex items-center justify-center gap-2 shadow-sm cursor-pointer active:scale-[0.99] transition-all disabled:opacity-60"
              >
                <CheckCircle className="w-4 h-4" />
                <span>
                  {submitting
                    ? (isAr ? 'جاري التسجيل...' : 'Enregistrement...')
                    : (isAr ? `تأكيد وإنهاء (${total} ${currency})` : `Valider & Terminer (${total} ${currency})`)}
                </span>
              </button>
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="w-full py-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white text-xs font-bold transition-colors cursor-pointer"
              >
                {isAr ? 'إلغاء' : 'Annuler'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>,
    document.body
  );
}
