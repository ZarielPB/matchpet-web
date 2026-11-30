// HU-10 CA#2: formato de correo (regex estándar, sin espacios).
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const validateEmail = (v) => (EMAIL_RE.test(String(v || '').trim()) ? '' : 'Ingresa un correo válido (usuario@dominio.com).')
export const validatePassword = (v) => {
  const len = String(v || '').length
  if (len < 8) return 'La contraseña debe tener al menos 8 caracteres.'
  if (len > 72) return 'La contraseña no puede superar los 72 caracteres.'
  return /\p{L}/u.test(v) && /\d/.test(v) ? '' : 'La contraseña debe combinar letras y números.'
}
export const validateConfirm = (pw, c) => (pw === c && c ? '' : 'Las contraseñas no coinciden.')

// Nombre de persona: solo letras (con tildes), espacios, punto, apóstrofe y guion.
export const validateName = (v, label = 'El nombre') => {
  const s = String(v || '').trim().replace(/\s+/g, ' ')
  if (s.length < 3) return `${label} debe tener al menos 3 caracteres.`
  if (s.length > 80) return `${label} no puede superar los 80 caracteres.`
  return /^\p{L}[\p{L}\s.'-]*$/u.test(s) ? '' : `${label} solo puede contener letras y espacios.`
}

// Teléfono: 7 a 15 dígitos, con "+" inicial opcional; admite espacios y guiones.
export const validatePhone = (v) =>
  /^\+?\d{7,15}$/.test(String(v || '').replace(/[\s-]/g, '')) ? '' : 'Ingresa un teléfono válido (solo números, de 7 a 15 dígitos).'

// Texto libre obligatorio (nombre de refugio, dirección, ciudad...) con límites.
export const validateText = (v, label, min = 3, max = 100) => {
  const len = String(v || '').trim().length
  if (len < min) return `${label} debe tener al menos ${min} caracteres.`
  return len > max ? `${label} no puede superar los ${max} caracteres.` : ''
}

// Edad legible de una mascota (años y/o meses); la misma en tarjeta y detalle.
export function formatAge(years, months) {
  const y = Number(years) > 0 ? Math.floor(Number(years)) : 0
  const m = Number(months) > 0 ? Math.floor(Number(months)) : 0
  const parts = []
  if (y) parts.push(`${y} ${y === 1 ? 'año' : 'años'}`)
  if (m) parts.push(`${m} ${m === 1 ? 'mes' : 'meses'}`)
  if (parts.length) return parts.join(' y ')
  return years == null && months == null ? 'Edad no especificada' : 'Menos de 1 mes'
}

// Ciudades de Bolivia que ofrece el registro y el perfil del refugio (evita variantes como «la paz»).
export const CITIES = ['La Paz', 'El Alto', 'Santa Cruz', 'Cochabamba', 'Sucre', 'Oruro', 'Potosí', 'Tarija', 'Trinidad', 'Cobija', 'Otra']
