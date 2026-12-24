import { Check, ChevronDown } from 'lucide-react'

export function StepBadge({ step, total }: { step: number; total: number }) {
  return (
    <span className="inline-flex items-center bg-czysty-green/10 text-czysty-green text-[10px] font-body font-semibold uppercase tracking-widest px-2.5 py-1 rounded-full mb-3">
      Step {step} / {total}
    </span>
  );
}

export function StepHeader({
  step,
  total,
  title,
  subtitle,
}: {
  step?: number;
  total?: number;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-7">
      {step && total && <StepBadge step={step} total={total} />}
      <h1 className="step-heading">{title}</h1>
      {subtitle && (
        <p className="font-body text-czysty-black/80 text-base mt-2 leading-relaxed">{subtitle}</p>
      )}
    </div>
  );
}

export function RadioCard({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className="w-full text-left rounded-2xl border-2 px-5 py-4 flex items-center justify-between gap-4 transition-all duration-200 active:scale-[0.99]"
      style={{
        borderColor: active ? '#085d33' : '#e9ecef',
        background:  active ? '#085d33' : 'white',
        boxShadow: active ? '0 2px 12px rgba(8, 93, 51,0.15)' : '0 1px 3px rgba(0,0,0,0.04)',
      }}
    >
      {children}
      <div
        className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0"
        style={{
          borderColor: active ? '#f4fbf5' : '#d1d5db',
          background:  active ? '#f4fbf5' : 'transparent',
        }}
      >
        {active && <Check size={10} stroke="#085d33" strokeWidth={2.2} />}
      </div>
    </button>
  );
}

export function CheckCard({
  checked,
  onClick,
  children,
}: {
  checked: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left rounded-2xl border-2 px-5 py-4 flex items-center justify-between gap-4 transition-all duration-200 active:scale-[0.99]"
      style={{
        borderColor: checked ? '#085d33' : '#e9ecef',
        background:  checked ? '#f0faf3' : 'white',
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
      }}
    >
      {children}
      <div
        className="w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors"
        style={{
          borderColor: checked ? '#085d33' : '#d1d5db',
          background:  checked ? '#085d33' : 'transparent',
        }}
      >
        {checked && <Check size={10} stroke="#f4fbf5" strokeWidth={2.5} />}
      </div>
    </button>
  );
}

/** Shared look for text fields. 16px text, so iPhones don't zoom in on focus. */
export const FIELD_CLASS =
  'w-full rounded-xl border-2 border-[#cfe0d4] focus:border-czysty-green aria-invalid:border-red-700 outline-none px-4 py-3 font-body text-base text-czysty-black placeholder:text-czysty-muted/70 bg-white transition-colors';

export function FieldLabel({
  children,
  required,
  htmlFor,
}: {
  children: React.ReactNode;
  required?: boolean;
  htmlFor?: string;
}) {
  return (
    <label htmlFor={htmlFor} className="font-body text-czysty-black text-[15px] font-medium block mb-1.5">
      {children}{required && <span className="text-red-600 ml-0.5">*</span>}
    </label>
  );
}

export function StyledSelect({
  value,
  onChange,
  children,
  error,
}: {
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
  error?: string;
}) {
  return (
    <div>
      <div className="relative">
        <select
          value={value}
          onChange={e => onChange(e.target.value)}
          className="w-full appearance-none rounded-xl border-2 outline-none px-4 py-3 font-body text-sm text-czysty-black bg-white transition-colors pr-10"
          style={{ borderColor: error ? '#1f7a45' : '#e9ecef' }}
          onFocus={e => { e.currentTarget.style.borderColor = '#085d33'; }}
          onBlur={e => { e.currentTarget.style.borderColor = error ? '#1f7a45' : '#e9ecef'; }}
        >
          {children}
        </select>
        <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" size={15} stroke="#4f6b58" strokeWidth={2.5} />
      </div>
      {error && <p className="font-body text-red-600 text-[12px] mt-1.5">{error}</p>}
    </div>
  );
}

export function TextInput({
  value,
  onChange,
  onBlur,
  placeholder,
  type = 'text',
  error,
}: {
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  type?: string;
  error?: string;
}) {
  return (
    <div>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder={placeholder}
        className="w-full rounded-xl border-2 outline-none px-4 py-3 font-body text-sm text-czysty-black placeholder:text-czysty-muted/40 transition-colors bg-white"
        style={{ borderColor: error ? '#1f7a45' : '#e9ecef' }}
        onFocus={e => { e.currentTarget.style.borderColor = '#085d33'; }}
        onBlurCapture={e => { e.currentTarget.style.borderColor = error ? '#1f7a45' : '#e9ecef'; }}
      />
      {error && <p className="font-body text-red-600 text-[12px] mt-1.5">{error}</p>}
    </div>
  );
}
