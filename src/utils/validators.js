// HU-10 CA#2: formato de correo (regex estándar, sin espacios).
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// Dice qué le falta al correo mientras se escribe (retroalimentación inmediata).
export const validateEmail = (v) => {
  const s = String(v || '').trim()
  if (!s) return 'Escribe tu correo electrónico (ej. usuario@dominio.com).'
  if (s.length > 100) return 'El correo no puede superar los 100 caracteres.'
  if (/[^A-Za-z0-9._%+@-]/.test(s) && !/\s/.test(s)) return 'El correo solo puede tener letras, números y . _ % + -'
  if (/\s/.test(s)) return 'El correo no puede tener espacios.'
  if (!s.includes('@')) return 'Falta el símbolo @ (ej. usuario@dominio.com).'
  const [local, domain = ''] = s.split('@')
  if (!local) return 'Falta lo que va antes del @ (ej. usuario).'
  if (s.split('@').length > 2) return 'El correo solo puede tener un @.'
  if (!domain) return 'Falta el dominio después del @ (ej. gmail.com).'
  if (!domain.includes('.')) return 'Falta el punto del dominio (ej. gmail.com).'
  return EMAIL_RE.test(s) ? '' : 'El dominio está incompleto (ej. .com, .bo).'
}
export const validatePassword = (v) => {
  const s = String(v || '')
  const missing = []
  if (s.length < 8) missing.push(`${8 - s.length} ${8 - s.length === 1 ? 'carácter' : 'caracteres'} más`)
  if (!/\p{L}/u.test(s)) missing.push('una letra')
  if (!/\d/.test(s)) missing.push('un número')
  if (missing.length) return `Te falta: ${missing.join(', ')}.`
  return s.length > 72 ? 'La contraseña no puede superar los 72 caracteres.' : ''
}
export const validateConfirm = (pw, c) => (!c ? 'Repite la contraseña para confirmarla.' : pw === c ? '' : 'Las contraseñas no coinciden.')

// Nombre de persona: solo letras (con tildes), espacios, punto, apóstrofe y guion.
export const validateName = (v, label = 'El nombre') => {
  const s = String(v || '').trim().replace(/\s+/g, ' ')
  if (s.length < 3) return `${label} debe tener al menos 3 caracteres.`
  if (s.length > 80) return `${label} no puede superar los 80 caracteres.`
  return /^\p{L}[\p{L}\s.'-]*$/u.test(s) ? '' : `${label} solo puede contener letras, espacios, punto, apóstrofe y guion.`
}

// Teléfono de Bolivia, solo dígitos y sin código de país: celular (8 dígitos, 6 o 7) o fijo (7 dígitos, 2/3/4).
export const validatePhone = (v) =>
  /^([67]\d{7}|[234]\d{6})$/.test(String(v || ''))
    ? ''
    : 'Ingresa tu número sin código de país: celular de 8 dígitos (empieza con 6 o 7) o fijo de 7 dígitos.'

// Texto libre obligatorio (nombre de refugio, dirección, ciudad...) con límites.
// Caracteres permitidos en nombres de refugio, razas y direcciones (sin signos como ! ? < > @ $ %).
export const TEXT_RE = /^[\p{L}\p{N}\s.,'’&()#°ªº/-]+$/u
// Texto largo (descripciones, mensajes): admite puntuación normal pero no símbolos de código.
export const BLOCKED_FREE_RE = /[<>{}[\]\\|^~`$%*=+]/

export const validateText = (v, label, min = 3, max = 100) => {
  const s = String(v || '').trim()
  if (s.length < min) return `${label} debe tener al menos ${min} caracteres.`
  if (s.length > max) return `${label} no puede superar los ${max} caracteres.`
  return TEXT_RE.test(s) ? '' : `${label} tiene caracteres no permitidos (solo letras, números y . , - ' & ( ) # /).`
}

export const validateFree = (v, label, min = 0, max = 500) => {
  const s = String(v || '').trim()
  if (s.length < min) return `${label} debe tener al menos ${min} caracteres.`
  if (s.length > max) return `${label} no puede superar los ${max} caracteres.`
  return BLOCKED_FREE_RE.test(s) ? `${label} tiene símbolos no permitidos (< > { } [ ] \\ | ^ ~ \` $ % * = +).` : ''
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

// Ciudades donde opera el sistema (registro y perfiles); una lista cerrada evita lugares inventados o variantes como «la paz».
export const CITIES = ['La Paz', 'El Alto', 'Cochabamba', 'Santa Cruz']
