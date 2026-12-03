/** Serializa una fecha en UTC ISO 8601 sin milisegundos: `2026-01-15T14:30:00Z`. */
export function toIsoSeconds(date: Date): string {
  return date.toISOString().replace(/\.\d{3}Z$/, 'Z');
}
