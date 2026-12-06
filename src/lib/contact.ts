/**
 * Contact form submission — INTEGRATION POINT.
 *
 * The project has no backend yet. Set `VITE_CONTACT_ENDPOINT` (see .env.example)
 * to any endpoint that accepts a JSON POST (your own API route, Formspree,
 * Getform, a serverless function sending email, etc.). Nothing is sent and no
 * success is shown unless that endpoint answers with a 2xx status.
 *
 * `VITE_CONTACT_DEMO=true` is only meant for presenting the design: it shows
 * the success state with an explicit "demo" notice and sends nothing.
 */
export interface ContactPayload {
  nombre: string;
  email: string;
  telefono?: string;
  servicio: string;
  mensaje: string;
}

export type SubmitResult = { status: 'sent' } | { status: 'demo' };

export class ContactNotConfiguredError extends Error {
  constructor() {
    super('VITE_CONTACT_ENDPOINT is not configured');
    this.name = 'ContactNotConfiguredError';
  }
}

const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined;
const demo = import.meta.env.VITE_CONTACT_DEMO === 'true';

export async function submitContact(payload: ContactPayload, signal?: AbortSignal): Promise<SubmitResult> {
  if (!endpoint) {
    if (demo) {
      await new Promise((resolve) => setTimeout(resolve, 1100));
      return { status: 'demo' };
    }
    console.warn(
      '[contacto] El formulario no tiene destino: define VITE_CONTACT_ENDPOINT en .env para activar el envío.',
    );
    throw new ContactNotConfiguredError();
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ ...payload, origen: 'web', fecha: new Date().toISOString() }),
    signal,
  });

  if (!response.ok) {
    throw new Error(`El servidor respondió ${response.status}`);
  }
  return { status: 'sent' };
}
