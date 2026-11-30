// Las fechas «YYYY-MM-DD» (sin hora) son del día calendario: `new Date('2026-11-15')` las toma como UTC
// y en Bolivia (UTC-4) mostraría el 14. Se interpretan como fecha local.
export function parseDate(raw) {
  if (!raw) return null
  const d = /^\d{4}-\d{2}-\d{2}$/.test(String(raw)) ? new Date(`${raw}T00:00:00`) : new Date(raw)
  return Number.isNaN(d.getTime()) ? null : d
}

export function formatDate(raw, { month = 'short', year = true } = {}) {
  const d = parseDate(raw)
  return d ? d.toLocaleDateString('es-BO', { day: '2-digit', month, ...(year ? { year: 'numeric' } : {}) }) : '—'
}

// Hoy como «YYYY-MM-DD» en la zona horaria del usuario.
export const todayISO = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
