import { isDecision } from '../logic/validation';
import type { Decision, FormValues } from '../types';

export const OFFLINE = "Can't reach the server. It may be waking up, so try again in a minute.";

/** Sends the decision to the Python backend, which asks Claude. */
export async function analyzeDecision(form: FormValues, id: number): Promise<Decision> {
  const request = {
    decision: form.decision.trim(),
    options: form.options.map((o) => o.trim()).filter(Boolean),
    context: form.context.trim(),
  };

  let response: Response;
  try {
    response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
  } catch {
    throw new Error(OFFLINE);
  }

  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(typeof body?.detail === 'string' ? body.detail : OFFLINE);

  const decision: unknown = { ...body, id, decision: request.decision, context: request.context };
  if (!isDecision(decision)) throw new Error("The AI reply couldn't be read. Try again.");
  return decision;
}
