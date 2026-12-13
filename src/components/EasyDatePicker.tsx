import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, ChevronLeft, ChevronRight, Clock, X } from 'lucide-react';

export type EasyDateLang = 'en' | 'hi' | 'ur' | 'ro';
export type EasyDateTheme = 'gold' | 'crimson';
export type EasyDatePresetMode = 'future' | 'expiry' | 'past';

interface EasyDatePickerProps {
  id?: string;
  value: string; // YYYY-MM-DD or ''
  onChange: (isoDate: string) => void;
  min?: string; // YYYY-MM-DD
  max?: string; // YYYY-MM-DD
  disabled?: boolean;
  required?: boolean;
  language?: EasyDateLang;
  theme?: EasyDateTheme;
  presetMode?: EasyDatePresetMode;
  showInlinePresets?: boolean;
  size?: 'md' | 'sm';
  hasError?: boolean;
  placeholder?: string;
  className?: string;
}

interface EasyDateTimePickerProps {
  id?: string;
  value: string; // YYYY-MM-DDTHH:mm or ''
  onChange: (isoDateTime: string) => void;
  disabled?: boolean;
  language?: EasyDateLang;
  theme?: EasyDateTheme;
  size?: 'md' | 'sm';
  className?: string;
}

const MONTHS_BY_LANG: Record<EasyDateLang, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
  ur: ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'],
  ro: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

const WEEKDAYS_SHORT: Record<EasyDateLang, string[]> = {
  en: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
  hi: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
  ur: ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'],
  ro: ['Itw', 'Pir', 'Man', 'Bud', 'Jum', 'Jma', 'Haf'],
};

const LABELS: Record<
  EasyDateLang,
  {
    placeholder: string;
    today: string;
    tomorrow: string;
    yesterday: string;
    in3Days: string;
    in7Days: string;
    in15Days: string;
    in30Days: string;
    in90Days: string;
    daysAgo2: string;
    daysAgo7: string;
    clear: string;
    done: string;
    now: string;
    timeLabel: string;
  }
> = {
  en: {
    placeholder: 'Tap to choose date',
    today: 'Today',
    tomorrow: 'Tomorrow',
    yesterday: 'Yesterday',
    in3Days: '+3 Days',
    in7Days: '+7 Days',
    in15Days: '+15 Days',
    in30Days: '+30 Days',
    in90Days: '+90 Days',
    daysAgo2: '2 Days Ago',
    daysAgo7: '7 Days Ago',
    clear: 'Clear',
    done: 'Done',
    now: 'Now',
    timeLabel: 'Time',
  },
  hi: {
    placeholder: 'तारीख चुनने के लिए टैप करें',
    today: 'आज',
    tomorrow: 'कल',
    yesterday: 'बीता कल',
    in3Days: '+3 दिन',
    in7Days: '+7 दिन',
    in15Days: '+15 दिन',
    in30Days: '+30 दिन',
    in90Days: '+90 दिन',
    daysAgo2: '2 दिन पहले',
    daysAgo7: '7 दिन पहले',
    clear: 'हटाएँ',
    done: 'ठीक है',
    now: 'अभी',
    timeLabel: 'समय',
  },
  ur: {
    placeholder: 'تاریخ منتخب کرنے کے لیے کلک کریں',
    today: 'آج',
    tomorrow: 'کل',
    yesterday: 'گزشتہ کل',
    in3Days: '+3 دن',
    in7Days: '+7 دن',
    in15Days: '+15 دن',
    in30Days: '+30 دن',
    in90Days: '+90 دن',
    daysAgo2: '2 دن پہلے',
    daysAgo7: '7 دن پہلے',
    clear: 'صاف کریں',
    done: 'مکمل',
    now: 'ابھی',
    timeLabel: 'وقت',
  },
  ro: {
    placeholder: 'Tareekh chunne ke liye tap karein',
    today: 'Aaj',
    tomorrow: 'Kal',
    yesterday: 'Beeta Kal',
    in3Days: '+3 Din',
    in7Days: '+7 Din',
    in15Days: '+15 Din',
    in30Days: '+30 Din',
    in90Days: '+90 Din',
    daysAgo2: '2 Din Pehle',
    daysAgo7: '7 Din Pehle',
    clear: 'Hatayein',
    done: 'Theek Hai',
    now: 'Abhi',
    timeLabel: 'Waqt',
  },
};

function toLocalIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getTodayIso(): string {
  return toLocalIsoDate(new Date());
}

function addDaysIso(baseIso: string, days: number): string {
  const parsed = parseIsoDate(baseIso) || new Date();
  const next = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate() + days);
  return toLocalIsoDate(next);
}

function parseIsoDate(iso?: string): Date | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
  return dt;
}

function formatReadableDate(iso: string, lang: EasyDateLang): string {
  const dt = parseIsoDate(iso);
  if (!dt) return iso;
  try {
    const locale = lang === 'hi' ? 'hi-IN' : lang === 'ur' ? 'ur-PK' : 'en-IN';
    return dt.toLocaleDateString(locale, {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return `${String(dt.getDate()).padStart(2, '0')} ${MONTHS_BY_LANG.en[dt.getMonth()]} ${dt.getFullYear()}`;
  }
}

function getRelativeBadge(iso: string, lang: EasyDateLang): string {
  const today = getTodayIso();
  const t = LABELS[lang];
  if (iso === today) return t.today;
  if (iso === addDaysIso(today, 1)) return t.tomorrow;
  if (iso === addDaysIso(today, -1)) return t.yesterday;
  return '';
}

function isIsoWithinBounds(iso: string, min?: string, max?: string): boolean {
  if (min && /^\d{4}-\d{2}-\d{2}$/.test(min) && iso < min) return false;
  if (max && /^\d{4}-\d{2}-\d{2}$/.test(max) && iso > max) return false;
  return true;
}

function buildPresets(mode: EasyDatePresetMode, lang: EasyDateLang, min?: string, max?: string) {
  const today = getTodayIso();
  const t = LABELS[lang];
  const raw =
    mode === 'expiry'
      ? [
          { label: t.in7Days, iso: addDaysIso(today, 7) },
          { label: t.in15Days, iso: addDaysIso(today, 15) },
          { label: t.in30Days, iso: addDaysIso(today, 30) },
          { label: t.in90Days, iso: addDaysIso(today, 90) },
        ]
      : mode === 'past'
      ? [
          { label: t.today, iso: today },
          { label: t.yesterday, iso: addDaysIso(today, -1) },
          { label: t.daysAgo2, iso: addDaysIso(today, -2) },
          { label: t.daysAgo7, iso: addDaysIso(today, -7) },
        ]
      : [
          { label: t.today, iso: today },
          { label: t.tomorrow, iso: addDaysIso(today, 1) },
          { label: t.in3Days, iso: addDaysIso(today, 3) },
          { label: t.in7Days, iso: addDaysIso(today, 7) },
        ];
  return raw.filter((item) => isIsoWithinBounds(item.iso, min, max));
}

function getThemeClasses(theme: EasyDateTheme) {
  if (theme === 'crimson') {
    return {
      triggerBorder: 'border-[#551111] hover:border-[#ff3333]/70',
      triggerFocus: 'border-[#ff3333]',
      triggerBg: 'bg-[#090101]',
      iconColor: 'text-[#ff4444]',
      badgeBg: 'bg-[#330808] text-[#ff9999] border-[#661414]',
      presetIdle: 'border-[#4a1010] bg-[#0e0202] text-stone-300 hover:border-[#ff3333] hover:text-white',
      presetActive: 'border-[#ff3333] bg-[#990000] text-white font-semibold',
      popoverBg: 'bg-[#0d0202] border-[#661414] shadow-[0_20px_50px_rgba(0,0,0,0.85)]',
      daySelected: 'bg-[#cc0000] text-white font-bold shadow-sm',
      dayToday: 'border border-[#ff4444]/70 text-[#ff8888]',
      dayHover: 'hover:bg-[#330909] hover:text-white',
      selectBg: 'bg-[#170404] border-[#551111] text-stone-100',
      doneBtn: 'bg-[#b30000] hover:bg-[#cc0000] text-white',
      accentText: 'text-[#ff6666]',
    };
  }
  return {
    triggerBorder: 'border-brand-gold/30 hover:border-brand-gold/70',
    triggerFocus: 'border-brand-gold',
    triggerBg: 'bg-[#070605]',
    iconColor: 'text-brand-gold',
    badgeBg: 'bg-brand-gold/15 text-brand-gold border-brand-gold/35',
    presetIdle: 'border-brand-gold/25 bg-[#0e0c08] text-stone-300 hover:border-brand-gold hover:text-white',
    presetActive: 'border-brand-gold bg-brand-gold text-black font-bold',
    popoverBg: 'bg-[#0e0c08] border-brand-gold/40 shadow-[0_20px_50px_rgba(0,0,0,0.85)]',
    daySelected: 'bg-brand-gold text-black font-bold shadow-sm',
    dayToday: 'border border-brand-gold/70 text-brand-gold',
    dayHover: 'hover:bg-brand-gold/20 hover:text-white',
    selectBg: 'bg-[#17130c] border-brand-gold/30 text-stone-100',
    doneBtn: 'bg-brand-gold hover:bg-[#e5c158] text-black font-bold',
    accentText: 'text-brand-gold',
  };
}

function usePopoverCoords(open: boolean, triggerRef: React.RefObject<HTMLElement | null>, estHeight = 360) {
  const [coords, setCoords] = useState<{ top: number; left: number; width: number }>({
    top: 0,
    left: 0,
    width: 310,
  });

  useEffect(() => {
    if (!open) return;
    const update = () => {
      const el = triggerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const popW = Math.min(324, vw - 20);
      let left = rect.left;
      if (left + popW > vw - 10) {
        left = Math.max(10, vw - popW - 10);
      }
      if (left < 10) left = 10;

      const spaceBelow = vh - rect.bottom - 12;
      const spaceAbove = rect.top - 12;
      let top = rect.bottom + 6;
      if (spaceBelow < estHeight && spaceAbove > spaceBelow) {
        top = Math.max(10, rect.top - Math.min(estHeight, spaceAbove) - 6);
      }
      if (top + estHeight > vh - 8) {
        top = Math.max(10, vh - estHeight - 8);
      }
      setCoords({ top, left, width: popW });
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [open, triggerRef, estHeight]);

  return coords;
}

interface CalendarGridProps {
  viewYear: number;
  viewMonth: number;
  selectedIso: string;
  min?: string;
  max?: string;
  language: EasyDateLang;
  theme: EasyDateTheme;
  onChangeView: (year: number, month: number) => void;
  onSelectDate: (iso: string) => void;
}

const CalendarGrid: React.FC<CalendarGridProps> = ({
  viewYear,
  viewMonth,
  selectedIso,
  min,
  max,
  language,
  theme,
  onChangeView,
  onSelectDate,
}) => {
  const th = getThemeClasses(theme);
  const todayIso = getTodayIso();
  const months = MONTHS_BY_LANG[language];
  const weekdays = WEEKDAYS_SHORT[language];

  const minDate = parseIsoDate(min);
  const maxDate = parseIsoDate(max);
  const currentYear = new Date().getFullYear();
  const startYear = minDate ? Math.min(minDate.getFullYear(), viewYear) : currentYear - 2;
  const endYear = maxDate ? Math.max(maxDate.getFullYear(), viewYear) : currentYear + 5;
  const years: number[] = [];
  for (let y = startYear; y <= endYear; y++) years.push(y);

  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const cells: Array<{ day: number; iso: string } | null> = [];
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    cells.push({ day: d, iso });
  }

  const goPrevMonth = () => {
    if (viewMonth === 0) onChangeView(viewYear - 1, 11);
    else onChangeView(viewYear, viewMonth - 1);
  };

  const goNextMonth = () => {
    if (viewMonth === 11) onChangeView(viewYear + 1, 0);
    else onChangeView(viewYear, viewMonth + 1);
  };

  return (
    <div dir="ltr">
      {/* Month & Year Navigation */}
      <div className="flex items-center justify-between gap-1.5 mb-2.5">
        <button
          type="button"
          onClick={goPrevMonth}
          aria-label="Previous month"
          className={`w-9 h-9 flex items-center justify-center rounded-md border ${th.selectBg} hover:border-white/40 transition-colors cursor-pointer shrink-0`}
        >
          <ChevronLeft size={16} />
        </button>

        <div className="flex items-center gap-1.5 flex-1 justify-center">
          <select
            aria-label="Month"
            value={viewMonth}
            onChange={(e) => onChangeView(viewYear, Number(e.target.value))}
            className={`h-9 px-2 rounded-md border text-xs font-semibold outline-none cursor-pointer ${th.selectBg}`}
          >
            {months.map((mName, idx) => (
              <option key={idx} value={idx} className="bg-[#12100b] text-stone-100">
                {mName}
              </option>
            ))}
          </select>
          <select
            aria-label="Year"
            value={viewYear}
            onChange={(e) => onChangeView(Number(e.target.value), viewMonth)}
            className={`h-9 px-2 rounded-md border text-xs font-semibold font-mono outline-none cursor-pointer ${th.selectBg}`}
          >
            {years.map((yr) => (
              <option key={yr} value={yr} className="bg-[#12100b] text-stone-100">
                {yr}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={goNextMonth}
          aria-label="Next month"
          className={`w-9 h-9 flex items-center justify-center rounded-md border ${th.selectBg} hover:border-white/40 transition-colors cursor-pointer shrink-0`}
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Weekday Labels */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {weekdays.map((wd, idx) => (
          <div
            key={idx}
            className="h-6 flex items-center justify-center text-[10px] font-bold text-stone-400 select-none"
          >
            {wd}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell, idx) => {
          if (!cell) return <div key={`empty-${idx}`} className="h-9" />;
          const allowed = isIsoWithinBounds(cell.iso, min, max);
          const isSelected = cell.iso === selectedIso;
          const isToday = cell.iso === todayIso;
          return (
            <button
              key={cell.iso}
              type="button"
              disabled={!allowed}
              onClick={() => onSelectDate(cell.iso)}
              className={`h-9 w-full rounded-md text-xs font-mono tabular-nums flex items-center justify-center transition-colors ${
                !allowed
                  ? 'text-stone-700 cursor-not-allowed opacity-40'
                  : isSelected
                  ? `${th.daySelected} cursor-pointer`
                  : isToday
                  ? `${th.dayToday} ${th.dayHover} cursor-pointer font-semibold`
                  : `text-stone-200 ${th.dayHover} cursor-pointer`
              }`}
            >
              {cell.day}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const EasyDatePicker: React.FC<EasyDatePickerProps> = ({
  id,
  value,
  onChange,
  min,
  max,
  disabled = false,
  required = false,
  language: rawLanguage = 'en',
  theme: rawTheme = 'gold',
  presetMode: rawPresetMode = 'future',
  showInlinePresets = false,
  size = 'md',
  hasError = false,
  placeholder,
  className = '',
}) => {
  const language: EasyDateLang =
    rawLanguage === 'hi' ? 'hi' : rawLanguage === 'ur' ? 'ur' : rawLanguage === 'ro' ? 'ro' : 'en';
  const theme: EasyDateTheme = rawTheme === 'crimson' ? 'crimson' : 'gold';
  const presetMode: EasyDatePresetMode =
    rawPresetMode === 'expiry' ? 'expiry' : rawPresetMode === 'past' ? 'past' : 'future';
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const initialAnchor = useMemo(() => {
    return parseIsoDate(value) || parseIsoDate(min) || new Date();
  }, [value, min]);

  const [viewYear, setViewYear] = useState(initialAnchor.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialAnchor.getMonth());

  useEffect(() => {
    if (open) {
      const anchor = parseIsoDate(value) || parseIsoDate(min) || new Date();
      setViewYear(anchor.getFullYear());
      setViewMonth(anchor.getMonth());
    }
  }, [open, value, min]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (
        popoverRef.current &&
        !popoverRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const coords = usePopoverCoords(open, triggerRef, 365);
  const presets = useMemo(
    () => buildPresets(presetMode, language, min, max),
    [presetMode, language, min, max]
  );

  const th = getThemeClasses(theme);
  const t = LABELS[language];
  const relBadge = value ? getRelativeBadge(value, language) : '';
  const readable = value ? formatReadableDate(value, language) : '';

  const handleSelect = (iso: string) => {
    onChange(iso);
    setOpen(false);
  };

  return (
    <div className={`w-full ${className}`}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2 text-left transition-colors focus:outline-none ${
          size === 'sm'
            ? 'min-h-[38px] px-2.5 py-1.5 text-xs rounded-lg sm:rounded-none'
            : 'min-h-[46px] px-3.5 py-2.5 text-sm rounded-lg sm:rounded-none'
        } ${th.triggerBg} border ${
          disabled
            ? 'border-stone-800 text-stone-500 opacity-50 cursor-not-allowed'
            : hasError
            ? 'border-red-500 text-stone-100 cursor-pointer'
            : open
            ? `${th.triggerFocus} text-stone-100 cursor-pointer`
            : `${th.triggerBorder} text-stone-100 cursor-pointer`
        }`}
      >
        <span className="flex items-center gap-2 min-w-0 flex-1">
          <Calendar size={size === 'sm' ? 14 : 16} className={`${th.iconColor} shrink-0`} />
          {value ? (
            <span className="flex items-center gap-2 min-w-0 flex-wrap">
              <span className="font-semibold text-stone-100 truncate">{readable}</span>
              {relBadge && (
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded border shrink-0 ${th.badgeBg}`}
                >
                  {relBadge}
                </span>
              )}
            </span>
          ) : (
            <span className="text-stone-400 truncate">{placeholder || t.placeholder}</span>
          )}
        </span>

        <span className="flex items-center gap-1 shrink-0">
          {value && !required && !disabled && (
            <span
              role="button"
              tabIndex={-1}
              aria-label={t.clear}
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
              className="p-1 rounded hover:bg-white/10 text-stone-400 hover:text-white transition-colors"
            >
              <X size={13} />
            </span>
          )}
        </span>
      </button>

      {/* 1-Tap Quick Presets directly below trigger when enabled */}
      {showInlinePresets && !disabled && presets.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {presets.map((p) => {
            const isActive = value === p.iso;
            return (
              <button
                key={p.iso}
                type="button"
                onClick={() => onChange(p.iso)}
                className={`px-2.5 py-1.5 text-[11px] rounded-md sm:rounded-none border transition-colors cursor-pointer ${
                  isActive ? th.presetActive : th.presetIdle
                }`}
              >
                {p.label}
              </button>
            );
          })}
          {!required && value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="px-2 py-1.5 text-[11px] rounded-md sm:rounded-none border border-stone-700 text-stone-400 hover:text-white hover:border-stone-500 transition-colors cursor-pointer"
            >
              {t.clear}
            </button>
          )}
        </div>
      )}

      {/* Floating Portal Calendar Popover */}
      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label="Date picker"
            style={{
              position: 'fixed',
              top: coords.top,
              left: coords.left,
              width: coords.width,
              zIndex: 9999,
            }}
            className={`rounded-xl sm:rounded-md border p-3.5 text-stone-100 ${th.popoverBg}`}
          >
            {/* Quick Preset Row inside Popover */}
            {presets.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pb-2.5 mb-2.5 border-b border-white/10">
                {presets.map((p) => {
                  const isActive = value === p.iso;
                  return (
                    <button
                      key={p.iso}
                      type="button"
                      onClick={() => handleSelect(p.iso)}
                      className={`px-2 py-1 text-[11px] rounded border transition-colors cursor-pointer ${
                        isActive ? th.presetActive : th.presetIdle
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            )}

            <CalendarGrid
              viewYear={viewYear}
              viewMonth={viewMonth}
              selectedIso={value}
              min={min}
              max={max}
              language={language}
              theme={theme}
              onChangeView={(yr, mo) => {
                setViewYear(yr);
                setViewMonth(mo);
              }}
              onSelectDate={handleSelect}
            />

            {/* Footer */}
            <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {isIsoWithinBounds(getTodayIso(), min, max) && (
                  <button
                    type="button"
                    onClick={() => handleSelect(getTodayIso())}
                    className={`text-xs font-semibold hover:underline cursor-pointer ${th.accentText}`}
                  >
                    {t.today}
                  </button>
                )}
                {!required && value && (
                  <button
                    type="button"
                    onClick={() => {
                      onChange('');
                      setOpen(false);
                    }}
                    className="text-xs text-stone-400 hover:text-white cursor-pointer"
                  >
                    {t.clear}
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className={`px-3 py-1 rounded text-xs cursor-pointer transition-colors ${th.doneBtn}`}
              >
                {t.done}
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

function parseDateTimeLocal(val: string): {
  dateIso: string;
  hour12: number;
  minute: number;
  ampm: 'AM' | 'PM';
} {
  const now = new Date();
  const match = String(val || '').match(/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/);
  let dateIso = toLocalIsoDate(now);
  let h24 = now.getHours();
  let minute = now.getMinutes();

  if (match) {
    dateIso = match[1];
    h24 = Math.min(23, Math.max(0, Number(match[2])));
    minute = Math.min(59, Math.max(0, Number(match[3])));
  }
  const ampm: 'AM' | 'PM' = h24 >= 12 ? 'PM' : 'AM';
  const hour12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return { dateIso, hour12, minute, ampm };
}

function buildDateTimeLocal(dateIso: string, hour12: number, minute: number, ampm: 'AM' | 'PM'): string {
  let h24 = hour12 % 12;
  if (ampm === 'PM') h24 += 12;
  return `${dateIso}T${String(h24).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export const EasyDateTimePicker: React.FC<EasyDateTimePickerProps> = ({
  id,
  value,
  onChange,
  disabled = false,
  language: rawLanguage = 'en',
  theme: rawTheme = 'gold',
  size = 'sm',
  className = '',
}) => {
  const language: EasyDateLang =
    rawLanguage === 'hi' ? 'hi' : rawLanguage === 'ur' ? 'ur' : rawLanguage === 'ro' ? 'ro' : 'en';
  const theme: EasyDateTheme = rawTheme === 'crimson' ? 'crimson' : 'gold';
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const parsed = useMemo(() => parseDateTimeLocal(value), [value]);
  const anchorDate = useMemo(() => parseIsoDate(parsed.dateIso) || new Date(), [parsed.dateIso]);

  const [viewYear, setViewYear] = useState(anchorDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(anchorDate.getMonth());

  useEffect(() => {
    if (open) {
      const a = parseIsoDate(parsed.dateIso) || new Date();
      setViewYear(a.getFullYear());
      setViewMonth(a.getMonth());
    }
  }, [open, parsed.dateIso]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (
        popoverRef.current &&
        !popoverRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const coords = usePopoverCoords(open, triggerRef, 415);
  const th = getThemeClasses(theme);
  const t = LABELS[language];

  const displayText = value
    ? `${formatReadableDate(parsed.dateIso, language)} · ${String(parsed.hour12).padStart(2, '0')}:${String(
        parsed.minute
      ).padStart(2, '0')} ${parsed.ampm}`
    : t.placeholder;

  const setToNow = () => {
    const now = new Date();
    const h24 = now.getHours();
    const ampm: 'AM' | 'PM' = h24 >= 12 ? 'PM' : 'AM';
    const hour12 = h24 % 12 === 0 ? 12 : h24 % 12;
    onChange(buildDateTimeLocal(toLocalIsoDate(now), hour12, now.getMinutes(), ampm));
  };

  return (
    <div className={`w-full ${className}`}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2 text-left transition-colors focus:outline-none ${
          size === 'sm'
            ? 'min-h-[38px] px-2.5 py-1.5 text-xs rounded-lg sm:rounded-none'
            : 'min-h-[46px] px-3.5 py-2.5 text-sm rounded-lg sm:rounded-none'
        } ${th.triggerBg} border ${
          disabled
            ? 'border-stone-800 text-stone-500 opacity-50 cursor-not-allowed'
            : open
            ? `${th.triggerFocus} text-stone-100 cursor-pointer`
            : `${th.triggerBorder} text-stone-100 cursor-pointer`
        }`}
      >
        <span className="flex items-center gap-2 min-w-0 flex-1">
          <Clock size={14} className={`${th.iconColor} shrink-0`} />
          <span className="font-semibold text-stone-100 truncate">{displayText}</span>
        </span>
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label="Date and time picker"
            style={{
              position: 'fixed',
              top: coords.top,
              left: coords.left,
              width: coords.width,
              zIndex: 9999,
            }}
            className={`rounded-xl sm:rounded-md border p-3.5 text-stone-100 ${th.popoverBg}`}
          >
            <CalendarGrid
              viewYear={viewYear}
              viewMonth={viewMonth}
              selectedIso={parsed.dateIso}
              language={language}
              theme={theme}
              onChangeView={(yr, mo) => {
                setViewYear(yr);
                setViewMonth(mo);
              }}
              onSelectDate={(newDateIso) => {
                onChange(buildDateTimeLocal(newDateIso, parsed.hour12, parsed.minute, parsed.ampm));
              }}
            />

            {/* Easy Time Selector Bar */}
            <div
              dir="ltr"
              className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between gap-2"
            >
              <span className="text-[11px] font-semibold text-stone-400 flex items-center gap-1">
                <Clock size={12} className={th.iconColor} />
                {t.timeLabel}
              </span>
              <div className="flex items-center gap-1">
                <select
                  aria-label="Hour"
                  value={parsed.hour12}
                  onChange={(e) =>
                    onChange(
                      buildDateTimeLocal(parsed.dateIso, Number(e.target.value), parsed.minute, parsed.ampm)
                    )
                  }
                  className={`h-8 px-1.5 rounded border text-xs font-mono font-semibold outline-none cursor-pointer ${th.selectBg}`}
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
                    <option key={h} value={h} className="bg-[#12100b] text-stone-100">
                      {String(h).padStart(2, '0')}
                    </option>
                  ))}
                </select>
                <span className="text-stone-400 font-bold">:</span>
                <select
                  aria-label="Minute"
                  value={parsed.minute}
                  onChange={(e) =>
                    onChange(
                      buildDateTimeLocal(parsed.dateIso, parsed.hour12, Number(e.target.value), parsed.ampm)
                    )
                  }
                  className={`h-8 px-1.5 rounded border text-xs font-mono font-semibold outline-none cursor-pointer ${th.selectBg}`}
                >
                  {Array.from({ length: 60 }, (_, i) => i).map((m) => (
                    <option key={m} value={m} className="bg-[#12100b] text-stone-100">
                      {String(m).padStart(2, '0')}
                    </option>
                  ))}
                </select>
                <div className="flex rounded overflow-hidden border border-white/15 ml-1">
                  {(['AM', 'PM'] as const).map((period) => (
                    <button
                      key={period}
                      type="button"
                      onClick={() =>
                        onChange(buildDateTimeLocal(parsed.dateIso, parsed.hour12, parsed.minute, period))
                      }
                      className={`px-2 h-8 text-[11px] font-bold cursor-pointer transition-colors ${
                        parsed.ampm === period ? th.daySelected : 'bg-[#17130c] text-stone-300 hover:text-white'
                      }`}
                    >
                      {period}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={setToNow}
                className={`text-xs font-semibold hover:underline cursor-pointer ${th.accentText}`}
              >
                {t.now}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className={`px-3 py-1 rounded text-xs cursor-pointer transition-colors ${th.doneBtn}`}
              >
                {t.done}
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
