import { useId, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { Icon } from './Icon';
import { control } from './styles';

interface Common {
  label: string;
  error?: string;
  hint?: string;
  /** Shows the design's asterisk. */
  mark?: boolean;
}

type A11y = { id: string; className: string; 'aria-invalid': boolean; 'aria-describedby'?: string };

function Field({ label, error, hint, mark, children }: Common & { children: (props: A11y) => ReactNode }) {
  const id = useId();
  return (
    <div className="flex w-full flex-col gap-xs">
      <label htmlFor={id} className="font-label text-label-lg text-on-surface">
        {label}
        {mark && <span className="text-error" aria-hidden="true"> *</span>}
      </label>
      {children({
        id,
        className: `${control} ${error ? 'border-error' : 'border-border'}`,
        'aria-invalid': Boolean(error),
        'aria-describedby': error || hint ? `${id}-note` : undefined,
      })}
      {(error || hint) && (
        <span id={`${id}-note`} className={`text-body-sm ${error ? 'text-error' : 'text-text-secondary'}`} role={error ? 'alert' : undefined}>
          {error ?? hint}
        </span>
      )}
    </div>
  );
}

export function TextField({ label, error, hint, mark, ...input }: Common & InputHTMLAttributes<HTMLInputElement>) {
  return <Field {...{ label, error, hint, mark }}>{(a11y) => <input {...input} {...a11y} />}</Field>;
}

export function PasswordField({ label, error, hint, ...input }: Common & InputHTMLAttributes<HTMLInputElement>) {
  const [visible, setVisible] = useState(false);
  return (
    <Field {...{ label, error, hint }}>
      {({ className, ...a11y }) => (
        <div className="relative flex items-center">
          <input {...input} {...a11y} type={visible ? 'text' : 'password'} className={`${className} pr-[44px]`} />
          <button
            type="button"
            aria-label={visible ? 'Hide password' : 'Show password'}
            onClick={() => setVisible(!visible)}
            className="absolute right-sm flex h-[32px] w-[32px] items-center justify-center rounded-sm text-text-secondary hover:text-on-surface"
          >
            <Icon name={visible ? 'visibility_off' : 'visibility'} className="text-[18px]" />
          </button>
        </div>
      )}
    </Field>
  );
}

export function SelectField({ label, error, hint, mark, children, ...select }: Common & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <Field {...{ label, error, hint, mark }}>
      {(a11y) => (
        <select {...select} {...a11y}>
          {children}
        </select>
      )}
    </Field>
  );
}

export function TextArea({ label, error, hint, mark, ...area }: Common & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <Field {...{ label, error, hint, mark }}>{(a11y) => <textarea {...area} {...a11y} />}</Field>;
}
