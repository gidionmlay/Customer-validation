import { TextInput } from '@/components/ui';

export interface ShortTextQuestionProps {
  label: string;
  description?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  maxLength?: number;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  inputMode?: 'text' | 'email' | 'tel' | 'numeric';
  inputType?: 'text' | 'email' | 'tel';
  className?: string;
}

export function ShortTextQuestion({
  label,
  description,
  placeholder,
  value,
  onChange,
  maxLength,
  required = false,
  disabled = false,
  error,
  inputMode = 'text',
  inputType = 'text',
  className,
}: ShortTextQuestionProps) {
  return (
    <TextInput
      label={label}
      hideLabel
      description={description}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      maxLength={maxLength}
      required={required}
      disabled={disabled}
      error={error}
      inputMode={inputMode}
      type={inputType}
      className={className}
    />
  );
}
