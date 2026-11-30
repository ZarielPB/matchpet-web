// Máscaras de entrada: el campo descarta los caracteres no permitidos mientras se escribe o se pega.
const FILTERS = {
  name: /[^\p{L}\s.'-]/gu, // nombres de persona: solo letras
  phone: /[^\d+]/g // teléfonos: solo dígitos y un + inicial (sin espacios ni guiones)
}

export const vInputFilter = {
  mounted(el, { value }) {
    // captura: corre antes que el v-model, que así recibe el valor ya limpio
    el.addEventListener('input', () => {
      let clean = el.value.replace(FILTERS[value], '')
      if (value === 'phone') clean = clean.replace(/(?!^)\+/g, '') // el + solo va al inicio
      if (clean !== el.value) el.value = clean
    }, true)
  }
}

// Contraseñas: no se pueden copiar ni cortar (aunque estén visibles); `.paste` bloquea además el pegado
// (campo de confirmación: obliga a escribirla de nuevo).
export const vNoClip = {
  mounted(el, { modifiers }) {
    const block = (e) => e.preventDefault()
    el.addEventListener('copy', block)
    el.addEventListener('cut', block)
    if (modifiers.paste) { el.addEventListener('paste', block); el.addEventListener('drop', block) }
  }
}

// Diálogos modales: foco al abrir (y al cerrar vuelve a donde estaba), Tab atrapado dentro y Escape cierra.
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

export const vModal = {
  mounted(el, { value }) {
    const previous = document.activeElement
    const focusables = () => [...el.querySelectorAll(FOCUSABLE)].filter((n) => n.offsetParent !== null)
    const onKey = (e) => {
      if (e.key === 'Escape' && typeof value === 'function') { e.stopPropagation(); value() }
      if (e.key !== 'Tab') return
      const items = focusables()
      if (!items.length) { e.preventDefault(); return }
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && (document.activeElement === first || !el.contains(document.activeElement))) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && (document.activeElement === last || !el.contains(document.activeElement))) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    el._modalCleanup = () => { document.removeEventListener('keydown', onKey); previous?.focus?.() }
    setTimeout(() => { if (!el.contains(document.activeElement)) (focusables()[0] || el).focus() }, 50)
  },
  unmounted(el) { el._modalCleanup?.() }
}
