import { useId } from 'react';
import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'accent';
type ButtonSize = 'sm' | 'md';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({ variant = 'secondary', size = 'md', className, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={cn('btn', `btn--${variant}`, `btn--${size}`, className)} {...props} />;
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: 'ghost' | 'soft' | 'danger';
}

export function IconButton({ label, variant = 'ghost', className, type = 'button', ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      className={cn('icon-btn', `icon-btn--${variant}`, className)}
      aria-label={label}
      title={label}
      {...props}
    />
  );
}

interface FieldShellProps {
  label: string;
  hint?: string;
  htmlFor?: string;
  className?: string;
  children: ReactNode;
}

function FieldShell({ label, hint, htmlFor, className, children }: FieldShellProps) {
  return (
    <div className={cn('field', className)}>
      <label className="field__label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {hint ? <p className="field__hint">{hint}</p> : null}
    </div>
  );
}

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  hint?: string;
  fieldClassName?: string;
}

export function TextField({
  label,
  value,
  onValueChange,
  hint,
  fieldClassName,
  className,
  id,
  ...props
}: TextFieldProps) {
  const generated = useId();
  const inputId = id ?? generated;
  return (
    <FieldShell label={label} hint={hint} htmlFor={inputId} className={fieldClassName}>
      <input
        id={inputId}
        className={cn('input', className)}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        {...props}
      />
    </FieldShell>
  );
}

interface TextAreaFieldProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange' | 'value'> {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  hint?: string;
  fieldClassName?: string;
}

export function TextAreaField({
  label,
  value,
  onValueChange,
  hint,
  fieldClassName,
  className,
  id,
  rows = 3,
  ...props
}: TextAreaFieldProps) {
  const generated = useId();
  const inputId = id ?? generated;
  return (
    <FieldShell label={label} hint={hint} htmlFor={inputId} className={fieldClassName}>
      <textarea
        id={inputId}
        className={cn('input', 'textarea', className)}
        rows={rows}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        {...props}
      />
    </FieldShell>
  );
}

interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'onChange' | 'value'> {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
  hint?: string;
  fieldClassName?: string;
}

export function SelectField({
  label,
  value,
  onValueChange,
  options,
  hint,
  fieldClassName,
  className,
  id,
  ...props
}: SelectFieldProps) {
  const generated = useId();
  const selectId = id ?? generated;
  return (
    <FieldShell label={label} hint={hint} htmlFor={selectId} className={fieldClassName}>
      <select
        id={selectId}
        className={cn('input', 'select', className)}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'success' | 'warning' | 'danger' }) {
  return <span className={cn('badge', `badge--${tone}`)}>{children}</span>;
}

export function Toast({ message, tone = 'neutral' }: { message: string | null; tone?: 'neutral' | 'success' | 'danger' }) {
  if (!message) return null;
  return (
    <div className={cn('toast', `toast--${tone}`)} role="status" aria-live="polite">
      {tone === 'success' ? <Check size={16} aria-hidden /> : null}
      <span>{message}</span>
    </div>
  );
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon" aria-hidden>
        <X size={16} />
      </div>
      <div>
        <p className="empty-state__title">{title}</p>
        {description ? <p className="empty-state__description">{description}</p> : null}
      </div>
      {action ? <div className="empty-state__action">{action}</div> : null}
    </div>
  );
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (value: T) => void;
  options: Array<{ value: T; label: string }>;
  label: string;
}) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={cn('segmented__item', value === option.value && 'is-active')}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
