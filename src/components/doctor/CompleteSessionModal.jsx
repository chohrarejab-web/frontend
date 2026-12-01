import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  X, CheckCircle, Plus, Trash2, ShieldCheck, Banknote, CreditCard,
  FileText, AlertCircle, Sparkles, Gift
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

// Specialty-aware quick-add medical acts (TND)
function getPresetActsForSpecialty(specialty = '', isAr = false) {
  const s = String(specialty || '').toLowerCase();

  if (s.includes('dent') || s.includes('stomato') || s.includes('orthodont')) {
    return [
      { label: isAr ? 'صورة أشعة بانورامية' : 'Radio panoramique', price: 40 },
      { label: isAr ? 'تنظيف الأسنان (Détartrage)' : 'Détartrage', price: 60 },
      { label: isAr ? 'علاج تسوس' : 'Soin carie', price: 80 },
      { label: isAr ? 'قلع سن' : 'Extraction', price: 70 },
      { label: isAr ? 'سكانير أسنان' : 'Scanner dentaire', price: 150 }
    ];
  }
  if (s.includes('cardio')) {
    return [
      { label: 'ECG', price: 30 },
      { label: isAr ? 'إيكو القلب' : 'Échographie cardiaque', price: 90 },
      { label: isAr ? 'هولتر 24 ساعة' : 'Holter ECG / MAPA', price: 120 },
      { label: isAr ? 'اختبار جهد' : "Épreuve d'effort", price: 140 },
      { label: isAr ? 'سكانير صدري' : 'Scanner', price: 250 }
    ];
  }
  if (s.includes('radio') || s.includes('imagerie')) {
    return [
      { label: isAr ? 'إيكوغرافي' : 'Échographie', price: 80 },
      { label: isAr ? 'أشعة سينية' : 'Radiographie', price: 50 },
      { label: isAr ? 'سكانير' : 'Scanner', price: 250 },
      { label: 'IRM', price: 400 },
      { label: isAr ? 'دوبلر' : 'Écho-Doppler', price: 110 }
    ];
  }
  if (s.includes('gyn') || s.includes('obst')) {
    return [
      { label: isAr ? 'إيكوغرافي حمل' : 'Échographie obstétricale', price: 80 },
      { label: isAr ? 'إيكو الحوض' : 'Échographie pelvienne', price: 70 },
      { label: isAr ? 'مسحة عنق الرحم' : 'Frottis cervico-vaginal', price: 50 },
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

  // General / Default presets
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
  { id: 'Carte Bancaire', labelFr: 'Carte', labelAr: 'بطاقة بنكية', icon: CreditCard },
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

  // Reset form each time modal opens for a new session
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
      return isAr ? 'مراقبة مجانية (Contrôle gratuit)' : 'Contrôle gratuit';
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
        className="w-full max-w-2xl rounded-3xl bg-white dark:bg-[#0B172A] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-auto"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#005f73] to-[#00A896] text-white flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 shrink-0" />
              <h3 className="text-base sm:text-lg font-black truncate">
                {isAr ? 'إنهاء الحصة وتحديد المبلغ' : 'Clôture & Honoraires de la Séance'}
              </h3>
            </div>
            <p className="text-xs text-white/85 font-semibold mt-0.5 truncate">
              {patientName}{appointmentTime ? ` • ${appointmentTime}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Fermer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Row 1: Base Consultation Fee + Contrôle Gratuit Toggle */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-7">
              <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                {isAr ? 'تعريفة الفحص الأساسي' : 'Honoraires consultation de base'} ({currency})
              </label>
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
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-lg font-black text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#00A896] disabled:opacity-50"
                />
                <span className={`absolute top-1/2 -translate-y-1/2 text-xs font-black text-slate-400 ${isAr ? 'left-4' : 'right-4'}`}>
                  {currency}
                </span>
              </div>
            </div>

            <div className="sm:col-span-5">
              <button
                type="button"
                onClick={handleToggleFreeControl}
                className={`w-full py-3 px-4 rounded-2xl border font-extrabold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  isFreeControl
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 text-emerald-700 dark:text-emerald-300 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-300'
                }`}
              >
                <Gift className="w-4 h-4 shrink-0" />
                <span>{isAr ? 'مراقبة مجانية (0 د.ت)' : 'Contrôle gratuit (0 TND)'}</span>
              </button>
            </div>
          </div>

          {/* Row 2: Quick-add Extra Acts (Scanner, Echo, ECG, etc.) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#00A896]" />
                {isAr ? 'أعمال طبية إضافية (سكانير، إيكو، تحاليل...)' : 'Actes complémentaires (Scanner, Écho, ECG...)'}
              </label>
              {extraActs.length > 0 && (
                <span className="text-[11px] font-black text-[#00A896]">
                  +{extraTotal} {currency}
                </span>
              )}
            </div>

            {/* Specialty Preset Chips */}
            <div className="flex flex-wrap gap-2">
              {presets.map((preset) => {
                const selected = extraActs.some(a => a.label.toLowerCase() === preset.label.toLowerCase());
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => handleTogglePreset(preset)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer flex items-center gap-1.5 ${
                      selected
                        ? 'bg-[#00A896] text-white border-[#00A896] shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#00A896]'
                    }`}
                  >
                    <span>{selected ? '✓' : '+'} {preset.label}</span>
                    <span className={`text-[10.5px] font-black ${selected ? 'text-white/90' : 'text-slate-400'}`}>
                      {preset.price} {currency}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Selected Extra Acts List (editable prices) */}
            {extraActs.length > 0 && (
              <div className="space-y-2 pt-1">
                {extraActs.map((act) => (
                  <div
                    key={act.id}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200/70 dark:border-teal-800/60"
                  >
                    <span className="flex-1 text-xs font-extrabold text-slate-800 dark:text-slate-100 truncate">
                      {act.label}
                    </span>
                    <div className="relative w-28 shrink-0">
                      <input
                        type="number"
                        min="0"
                        max="10000"
                        value={act.price}
                        onChange={(e) => handleUpdateActPrice(act.id, e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-black text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#00A896]"
                      />
                      <span className={`absolute top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 ${isAr ? 'left-2' : 'right-2'}`}>
                        {currency}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveAct(act.id)}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                      aria-label="Supprimer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Add Custom Act Row */}
            <div className="flex items-center gap-2 pt-1">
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
                placeholder={isAr ? 'عمل آخر (مثال: سكانير، أشعة، تحليل...)' : 'Autre acte (ex: Scanner thoracique, Suture...)'}
                className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#00A896]"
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
                className="w-24 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-black text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#00A896]"
              />
              <button
                type="button"
                onClick={handleAddCustomAct}
                disabled={!customActName.trim()}
                className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white text-xs font-black flex items-center gap-1 disabled:opacity-40 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isAr ? 'إضافة' : 'Ajouter'}</span>
              </button>
            </div>
          </div>

          {/* Row 3: Payment Mode + CNAM Split */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Payment Mode */}
            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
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
                      className={`px-3 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                        active
                          ? (isUnpaidBtn
                            ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                            : 'bg-[#00A896] text-white border-[#00A896] shadow-xs')
                          : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{isAr ? m.labelAr : m.labelFr}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* CNAM Toggle & Editable Share */}
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-2.5">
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
                  className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer disabled:opacity-40 ${
                    cnamEnabled && total > 0 ? 'bg-[#00A896]' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-xs transition-all ${
                      cnamEnabled && total > 0 ? 'left-5.5' : 'left-0.5'
                    }`}
                  />
                </button>
              </div>

              {cnamEnabled && total > 0 ? (
                <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400">
                      {isAr ? 'حصة الكنام' : 'Part CNAM'}
                    </span>
                    <input
                      type="number"
                      min="0"
                      max={total}
                      value={partCnam}
                      onChange={(e) => setCustomCnamPart(e.target.value === '' ? 0 : Math.min(total, Math.max(0, Number(e.target.value))))}
                      className="w-full mt-0.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-black text-[#00A896] text-xs"
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400">
                      {isAr ? 'حصة المريض' : 'Part Patient'}
                    </span>
                    <div className="mt-0.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800/60 font-black text-slate-800 dark:text-white text-xs">
                      {partPatient} {currency}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {total === 0
                    ? (isAr ? 'حصة مجانية — لا يوجد مبلغ للدفع.' : 'Séance gratuite — aucun montant à encaisser.')
                    : (isAr ? `يدفع المريض المبلغ الكامل (${total} ${currency}).` : `Secteur libre — le patient règle ${total} ${currency}.`)}
                </p>
              )}
            </div>
          </div>

          {/* Row 4: Optional Short Note */}
          <div>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={isAr ? 'ملاحظة اختيارية للخزينة (مثال: مراقبة بعد 15 يوماً...)' : 'Note rapide optionnelle pour la caisse (ex: contrôle dans 15j...)'}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00A896]"
            />
          </div>
        </div>

        {/* Footer Summary + Confirm */}
        <div className="px-5 sm:px-6 py-4 bg-slate-50 dark:bg-slate-900/90 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div>
            <div className="text-[10.5px] font-black uppercase tracking-wider text-slate-400">
              {isAr ? 'المبلغ الإجمالي للحصة' : 'Total de la séance'}
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-slate-900 dark:text-white">
                {total} {currency}
              </span>
              {cnamEnabled && total > 0 && (
                <span className="text-[11px] font-extrabold text-[#00A896]">
                  ({isAr ? 'المريض' : 'Patient'}: {partPatient} {currency} • CNAM: {partCnam} {currency})
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-extrabold hover:bg-slate-100 cursor-pointer"
            >
              {isAr ? 'إلغاء' : 'Annuler'}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-black flex items-center justify-center gap-2 shadow-sm cursor-pointer active:scale-95 transition-all disabled:opacity-60"
            >
              <CheckCircle className="w-4 h-4" />
              <span>
                {submitting
                  ? (isAr ? 'جاري التسجيل...' : 'Enregistrement...')
                  : (isAr ? 'تأكيد وإنهاء الحصة' : 'Valider & Terminer')}
              </span>
            </button>
          </div>
        </div>
      </form>
    </div>,
    document.body
  );
}
