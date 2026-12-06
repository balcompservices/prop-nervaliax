import { useId, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { useReveal } from '../hooks/useReveal';
import { DESKTOP_MEDIA, designVw } from '../lib/images';
import { ContactNotConfiguredError, submitContact, type ContactPayload } from '../lib/contact';
import { ArrowIcon } from './Icons';
import { Picture } from './Picture';
import './Contact.css';

/** Portrait photo, width-constrained: 1025 px area on desktop, full width below. */
const CONTACT_SIZES = `${DESKTOP_MEDIA} ${designVw(1025)}, 100vw`;

/** "Servicio de interés" options (Figma FORM.TYPE pills + the two remaining services). */
const SERVICE_OPTIONS = ['Reformas integrales', 'Baños', 'Cocinas', 'Electricidad', 'Fontanería'] as const;

type Field = 'nombre' | 'email' | 'telefono' | 'servicio' | 'mensaje' | 'privacidad';
type Errors = Partial<Record<Field, string>>;
type Status = 'idle' | 'sending' | 'sent' | 'demo' | 'error';

interface FormValues {
  nombre: string;
  email: string;
  telefono: string;
  servicio: string;
  mensaje: string;
  privacidad: boolean;
}

const EMPTY: FormValues = { nombre: '', email: '', telefono: '', servicio: '', mensaje: '', privacidad: false };
const ALL_TOUCHED: Record<Field, boolean> = { nombre: true, email: true, telefono: true, servicio: true, mensaje: true, privacidad: true };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[\d\s().-]{9,20}$/;

function validate(values: FormValues): Errors {
  const errors: Errors = {};
  if (values.nombre.trim().length < 2) errors.nombre = 'Indícanos tu nombre y apellidos.';
  if (!values.email.trim()) errors.email = 'Necesitamos un correo para responderte.';
  else if (!EMAIL_RE.test(values.email.trim())) errors.email = 'Revisa el formato del correo electrónico.';
  if (values.telefono.trim() && !PHONE_RE.test(values.telefono.trim())) errors.telefono = 'Revisa el número de teléfono.';
  if (!values.servicio) errors.servicio = 'Elige el servicio que te interesa.';
  if (values.mensaje.trim().length < 10) errors.mensaje = 'Cuéntanos un poco más sobre tu proyecto.';
  if (!values.privacidad) errors.privacidad = 'Necesitamos tu consentimiento para responderte.';
  return errors;
}

export function Contact() {
  // Text entrance replays each time the reader arrives at the section.
  const [ref, revealed] = useReveal<HTMLElement>(0.2);

  return (
    <section id="contacto" ref={ref} className={`contact${revealed ? ' is-revealed' : ''}`} aria-labelledby="contact-title">
      <div className="contact__glow" aria-hidden="true" />
      <div className="contact__picture" aria-hidden="true">
        <div className="contact__picture-crop">
          <Picture image="contacto" sizes={CONTACT_SIZES} loading="lazy" decoding="async" />
        </div>
      </div>

      <div className="contact__intro">
        <p className="label label--section reveal" style={{ '--i': 0, '--rule-w': 45 } as CSSProperties}>
          Contacto
        </p>
        <h2 id="contact-title" className="contact__title">
          <span className="reveal-line" style={{ '--i': 1 } as CSSProperties}>
            <span>Cada proyecto</span>
          </span>
          <span className="reveal-line" style={{ '--i': 2 } as CSSProperties}>
            <span className="accent">empieza con un</span>
          </span>
          <span className="reveal-line" style={{ '--i': 3 } as CSSProperties}>
            <span className="accent">plan</span>
          </span>
        </h2>
        <p className="contact__lead reveal" style={{ '--i': 4 } as CSSProperties}>
          Cuéntanos qué espacio quieres transformar. Revisaremos tu idea y te propondremos un plan claro, con trato directo
          de principio a fin.
        </p>
      </div>

      <div className="contact__form-wrap reveal" style={{ '--i': 3 } as CSSProperties}>
        <ContactForm />
      </div>
    </section>
  );
}

function ContactForm() {
  const uid = useId();
  const id = (field: string) => `${uid}-${field}`;
  const [values, setValues] = useState<FormValues>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState<Status>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  const set = <K extends keyof FormValues>(field: K, value: FormValues[K], touch = false) => {
    const nextValues = { ...values, [field]: value };
    const nextTouched = touch ? { ...touched, [field]: true } : touched;
    setValues(nextValues);
    if (touch) setTouched(nextTouched);
    if (nextTouched[field]) setErrors(validate(nextValues));
  };

  const blur = (field: Field) => {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors(validate(values));
  };

  const visibleError = (field: Field) => (touched[field] ? errors[field] : undefined);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'sending') return;
    const found = validate(values);
    setErrors(found);
    setTouched(ALL_TOUCHED);
    const firstInvalid = (Object.keys(found) as Field[])[0];
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    setStatus('sending');
    setErrorMessage('');
    const payload: ContactPayload = {
      nombre: values.nombre.trim(),
      email: values.email.trim(),
      telefono: values.telefono.trim() || undefined,
      servicio: values.servicio,
      mensaje: values.mensaje.trim(),
    };
    try {
      const result = await submitContact(payload);
      setStatus(result.status);
      requestAnimationFrame(() => statusRef.current?.focus());
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof ContactNotConfiguredError
          ? 'El envío del formulario todavía no está activado en esta web. Inténtalo más adelante.'
          : 'No hemos podido enviar tu consulta. Revisa tu conexión e inténtalo de nuevo.',
      );
    }
  };

  const reset = () => {
    setValues(EMPTY);
    setErrors({});
    setTouched({});
    setStatus('idle');
  };

  if (status === 'sent' || status === 'demo') {
    return (
      <div className="contact-card glass-card is-done" ref={statusRef} tabIndex={-1} role="status">
        <div className="contact-done">
          <svg className="contact-done__icon" viewBox="0 0 52 52" aria-hidden="true">
            <circle cx="26" cy="26" r="24.5" />
            <path d="M16 27.5l7 7 14-15" />
          </svg>
          <h3 className="contact-done__title">Gracias, {values.nombre.trim().split(/\s+/)[0]}.</h3>
          <p className="contact-done__text">
            Hemos recibido tu consulta sobre <strong>{values.servicio.toLowerCase()}</strong>. Te responderemos en{' '}
            <strong>{values.email.trim()}</strong> para hablar de tu proyecto.
          </p>
          {status === 'demo' && <p className="contact-done__demo">Modo demostración: este formulario no ha enviado ningún mensaje.</p>}
          <button type="button" className="btn-glass glass contact-done__again" onClick={reset}>
            <span>Enviar otra consulta</span>
            <ArrowIcon />
          </button>
        </div>
      </div>
    );
  }

  const fieldProps = (field: 'nombre' | 'email' | 'telefono' | 'mensaje') => ({
    id: id(field),
    name: field,
    value: values[field],
    onChange: (event: { target: { value: string } }) => set(field, event.target.value),
    onBlur: () => blur(field),
    'aria-invalid': visibleError(field) ? true : undefined,
    'aria-describedby': visibleError(field) ? id(`${field}-error`) : undefined,
  });

  return (
    <form ref={formRef} className="contact-card glass-card" onSubmit={onSubmit} noValidate aria-busy={status === 'sending'}>
      <div className="contact-form__grid">
        <FieldShell label="Nombre y apellidos" required htmlFor={id('nombre')} error={visibleError('nombre')} errorId={id('nombre-error')}>
          <input type="text" autoComplete="name" required {...fieldProps('nombre')} />
        </FieldShell>

        <FieldShell label="Correo electrónico" required htmlFor={id('email')} error={visibleError('email')} errorId={id('email-error')}>
          <input type="email" autoComplete="email" inputMode="email" required {...fieldProps('email')} />
        </FieldShell>

        <fieldset
          className={`contact-field contact-field--full${visibleError('servicio') ? ' has-error' : ''}`}
          aria-describedby={visibleError('servicio') ? id('servicio-error') : undefined}
        >
          <legend className="contact-field__label">
            Servicio de interés <Required />
          </legend>
          <div className="contact-pills">
            {SERVICE_OPTIONS.map((option) => (
              <label key={option} className="contact-pill">
                <input
                  type="radio"
                  name="servicio"
                  value={option}
                  checked={values.servicio === option}
                  onChange={() => set('servicio', option, true)}
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
          {visibleError('servicio') && (
            <p className="contact-field__error" id={id('servicio-error')}>
              {visibleError('servicio')}
            </p>
          )}
        </fieldset>

        <FieldShell
          label="Cuéntanos tu proyecto"
          required
          htmlFor={id('mensaje')}
          error={visibleError('mensaje')}
          errorId={id('mensaje-error')}
          className="contact-field--full"
        >
          <textarea rows={3} placeholder="Qué quieres reformar, metros aproximados, localidad…" required {...fieldProps('mensaje')} />
        </FieldShell>

        <FieldShell
          label={
            <>
              Teléfono <span className="contact-field__optional">(opcional)</span>
            </>
          }
          htmlFor={id('telefono')}
          error={visibleError('telefono')}
          errorId={id('telefono-error')}
        >
          <input type="tel" autoComplete="tel" inputMode="tel" {...fieldProps('telefono')} />
        </FieldShell>

        <div className="contact-form__submit">
          <button type="submit" className="btn-primary contact-form__button" disabled={status === 'sending'}>
            <span>{status === 'sending' ? 'Enviando…' : 'Enviar consulta'}</span>
            {status === 'sending' ? <span className="contact-form__spinner" aria-hidden="true" /> : <ArrowIcon />}
          </button>
        </div>

        <div className={`contact-consent contact-field--full${visibleError('privacidad') ? ' has-error' : ''}`}>
          <label className="contact-consent__label">
            <input
              type="checkbox"
              name="privacidad"
              checked={values.privacidad}
              onChange={(event) => set('privacidad', event.target.checked, true)}
              aria-invalid={visibleError('privacidad') ? true : undefined}
              aria-describedby={visibleError('privacidad') ? id('privacidad-error') : undefined}
            />
            <span className="contact-consent__box" aria-hidden="true" />
            <span>Acepto que Nervaliax use mis datos solo para responder a esta consulta.</span>
          </label>
          {visibleError('privacidad') && (
            <p className="contact-field__error" id={id('privacidad-error')}>
              {visibleError('privacidad')}
            </p>
          )}
        </div>
      </div>

      <div className="contact-form__status" aria-live="assertive">
        {status === 'error' && (
          <p className="contact-form__alert" role="alert">
            {errorMessage}
          </p>
        )}
      </div>
    </form>
  );
}

function Required() {
  return (
    <span className="contact-field__required" aria-hidden="true">
      *
    </span>
  );
}

function FieldShell({
  label,
  htmlFor,
  error,
  errorId,
  required = false,
  className = '',
  children,
}: {
  label: ReactNode;
  htmlFor: string;
  error?: string;
  errorId: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`contact-field ${className}${error ? ' has-error' : ''}`}>
      <label className="contact-field__label" htmlFor={htmlFor}>
        {label}
        {required && (
          <>
            {' '}
            <Required />
          </>
        )}
      </label>
      <div className="contact-field__control">{children}</div>
      {error && (
        <p className="contact-field__error" id={errorId}>
          {error}
        </p>
      )}
    </div>
  );
}
