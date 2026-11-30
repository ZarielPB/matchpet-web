import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

// Unitarias de utilidades y stores (sin red): la base se simula.
const calls = []
const channelHandlers = {}
vi.mock('../src/services/supabaseClient', () => {
  const chain = new Proxy({}, { get: (_t, prop) => (prop === 'then' ? (res) => res({ data: [], error: null }) : (...a) => { calls.push([prop, ...a]); return chain }) })
  return {
    supabase: {
      from: (t) => { calls.push(['from', t]); return chain },
      rpc: () => Promise.resolve({ data: null, error: null }),
      channel: () => ({ on: (_e, _f, cb) => { channelHandlers.insert = cb; return { subscribe: () => ({}) } } }),
      removeChannel: () => {},
      auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) }
    }
  }
})

import { formatAge, validateConfirm, validateEmail, validateFree, validateName, validatePassword, validatePhone, validateText } from '../src/utils/validators'
import { translateAuthError, translateDbError } from '../src/utils/errorMessages'
import { PET_SELECT, usePetStore } from '../src/stores/petStore'
import { useNotificationStore } from '../src/stores/notificationStore'
import { useApplicationStore, MESSAGE_MIN, MESSAGE_MAX } from '../src/stores/applicationStore'
import { useAuthStore } from '../src/stores/authStore'

beforeEach(() => { setActivePinia(createPinia()); calls.length = 0 })

describe('validadores', () => {
  it('correo', () => {
    for (const ok of ['a@b.co', 'valentina.mamani@matchpet.test']) expect(validateEmail(ok)).toBe('')
    for (const bad of ['', 'sin-arroba', 'a@b', 'a b@c.com', null, undefined]) expect(validateEmail(bad)).not.toBe('')
  })
  it('correo: el mensaje dice qué le falta', () => {
    expect(validateEmail('')).toMatch(/Escribe/)
    expect(validateEmail('ana')).toMatch(/@/)
    expect(validateEmail('@gmail.com')).toMatch(/antes del @/)
    expect(validateEmail('ana@')).toMatch(/dominio/)
    expect(validateEmail('ana@gmail')).toMatch(/punto/)
    expect(validateEmail('a na@gmail.com')).toMatch(/espacios/)
    expect(validateEmail('ana@gmail.com')).toBe('')
  })
  it('contraseña: el mensaje dice qué le falta', () => {
    expect(validatePassword('abc')).toMatch(/5 caracteres más.*un número/)
    expect(validatePassword('abcdefgh')).toMatch(/un número/)
    expect(validatePassword('12345678')).toMatch(/una letra/)
  })
  it('contraseña: mínimo 8 caracteres', () => {
    expect(validatePassword('1234567')).not.toBe('')
    expect(validatePassword('abc12345')).toBe('')
  })
  it('contraseña: debe combinar letras y números', () => {
    expect(validatePassword('12345678')).not.toBe('')
    expect(validatePassword('sololetras')).not.toBe('')
    expect(validatePassword('Clave-E2E-2026!')).toBe('')
  })
  it('contraseña: máximo 72 caracteres', () => {
    expect(validatePassword('a'.repeat(73))).not.toBe('')
  })
  it('nombre: solo letras, 3 a 80 caracteres', () => {
    for (const ok of ['Ana', 'María Elena Pérez', "O'Brien-Díaz"]) expect(validateName(ok)).toBe('')
    for (const bad of ['', '  ', 'ab', 'Juan123', '<script>', 'x'.repeat(81)]) expect(validateName(bad)).not.toBe('')
  })
  it('teléfono: solo el número de Bolivia, sin +591 ni espacios', () => {
    for (const ok of ['70000000', '60000000', '2123456', '4234567']) expect(validatePhone(ok)).toBe('')
    for (const bad of ['', 'abc', '123456', '12345678', '800000000', '7000000000000', '7000a000', '+59170000000', '591 70000000', '7000 0000']) expect(validatePhone(bad)).not.toBe('')
  })
  it('correo: máximo 100 caracteres y solo caracteres válidos', () => {
    expect(validateEmail(`${'a'.repeat(95)}@b.com`)).toMatch(/100/)
    expect(validateEmail('ana!@gmail.com')).toMatch(/solo puede tener/)
  })
  it('texto de una línea: rechaza símbolos como ! ? < > y respeta el límite', () => {
    expect(validateText('Av. 6 de Agosto #123, Zona Sur', 'La dirección', 5, 150)).toBe('')
    for (const bad of ['Refugio <b>', 'Hola!', '¿Dónde?', 'a@b']) expect(validateText(bad, 'El nombre')).toMatch(/no permitidos/)
    expect(validateText('x'.repeat(151), 'La dirección', 5, 150)).toMatch(/150/)
  })
  it('texto libre: permite puntuación normal pero no símbolos de código', () => {
    expect(validateFree('¡Hola! ¿Cómo estás? Quiero adoptar (por favor).', 'El mensaje', 10, 500)).toBe('')
    for (const bad of ['<script>alert(1)</script>', 'a {b} c', 'precio $5']) expect(validateFree(bad, 'El mensaje')).toMatch(/no permitidos/)
    expect(validateFree('x'.repeat(501), 'El mensaje', 0, 500)).toMatch(/500/)
  })
  it('texto libre: respeta mínimo y máximo', () => {
    expect(validateText('Huellitas', 'El nombre')).toBe('')
    expect(validateText('  a ', 'El nombre')).not.toBe('')
    expect(validateText('x'.repeat(101), 'El nombre')).not.toBe('')
  })
  it('edad legible: años y meses', () => {
    expect(formatAge(0, 5)).toBe('5 meses')
    expect(formatAge(1, 0)).toBe('1 año')
    expect(formatAge(2, 1)).toBe('2 años y 1 mes')
    expect(formatAge(null, null)).toBe('Edad no especificada')
    expect(formatAge(0, 0)).toBe('Menos de 1 mes')
  })
  it('confirmación: coincide y no está vacía', () => {
    expect(validateConfirm('abc12345', 'abc12345')).toBe('')
    expect(validateConfirm('abc12345', 'otra')).not.toBe('')
    expect(validateConfirm('', '')).not.toBe('')
  })
})

describe('traducción de errores', () => {
  it('auth: credenciales inválidas en español', () => {
    expect(translateAuthError('Invalid login credentials')).toMatch(/correo|contraseña|credenciales/i)
    expect(translateAuthError({ message: 'Email not confirmed' })).toMatch(/confirm/i)
  })
  it('BD: uuid inválido, duplicados y permisos tienen mensaje propio (nunca el texto crudo)', () => {
    expect(translateDbError({ code: '22P02', message: 'invalid input syntax for type uuid: "undefined"' })).toMatch(/identificador/i)
    expect(translateDbError({ code: '23505', message: 'duplicate key value violates unique constraint "uq_applications_open"' })).toMatch(/solicitud abierta/i)
    expect(translateDbError({ message: 'new row violates row-level security policy for table "pets"' })).toMatch(/permisos/i)
  })
  it('un error desconocido no deja el mensaje vacío', () => {
    expect(translateDbError({ message: 'algo raro' }).length).toBeGreaterThan(10)
    expect(translateDbError(undefined).length).toBeGreaterThan(10)
  })
})

describe('petStore: galería de imágenes (regresión del error "uuid undefined")', () => {
  it('la consulta de mascotas trae el id de cada imagen (sin él, editar la portada enviaba "undefined")', () => {
    expect(PET_SELECT).toMatch(/pet_images\(id,/)
  })
  it('cambiar portada o borrar una imagen sin id se rechaza con un mensaje claro y sin tocar la BD', async () => {
    const store = usePetStore()
    for (const r of [await store.setPrimaryImage('pet-1', undefined), await store.deletePetImage('pet-1', undefined), await store.setPrimaryImage(undefined, 'img-1')]) {
      expect(r.success).toBe(false)
      expect(r.error).toMatch(/identificar la imagen/i)
    }
    expect(calls.filter((c) => c[0] === 'from')).toHaveLength(0)
  })
  it('con ids válidos sí consulta la base', async () => {
    await usePetStore().setPrimaryImage('pet-1', 'img-1')
    expect(calls.some((c) => c[0] === 'from' && c[1] === 'pet_images')).toBe(true)
  })
})

describe('notificationStore: contador de no leídas y tiempo real', () => {
  it('un aviso nuevo por Realtime sube el contador y queda primero en la lista', () => {
    useAuthStore().user = { id: 'u1' }
    const store = useNotificationStore()
    store.subscribeToRealtime()
    channelHandlers.insert({ new: { id: 'n1', title: 'Nueva solicitud de adopción', is_read: false } })
    channelHandlers.insert({ new: { id: 'n2', title: 'Otra', is_read: false } })
    expect(store.unreadCount).toBe(2)
    expect(store.hasUnread).toBe(true)
    expect(store.notifications[0].id).toBe('n2')
  })
  it('sin sesión no se suscribe y devuelve un error controlado', () => {
    useAuthStore().user = null
    expect(useNotificationStore().subscribeToRealtime().success).toBe(false)
  })
})

describe('applicationStore: validación del mensaje (HU-35 CA#3)', () => {
  it('rechaza mensajes fuera de rango sin llamar a la BD', async () => {
    useAuthStore().user = { id: 'u1' }
    const store = useApplicationStore()
    for (const msg of ['', 'x'.repeat(MESSAGE_MIN - 1), 'x'.repeat(MESSAGE_MAX + 1), '   ']) {
      const r = await store.createApplication('pet-1', msg)
      expect(r.success).toBe(false)
    }
    expect(calls.filter((c) => c[0] === 'from')).toHaveLength(0)
  })
})
