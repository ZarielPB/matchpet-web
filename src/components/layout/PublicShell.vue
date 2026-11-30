<template>
  <div class="min-h-screen bg-[#FCD8B8]/20 font-sans antialiased">
    <!-- Mismo navbar que la portada; los enlaces llevan a sus secciones. -->
    <header class="sticky top-0 z-50 border-b border-brand-primary/20 bg-white/95 backdrop-blur-xl">
      <div class="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <RouterLink to="/" class="group flex shrink-0 items-center gap-3" aria-label="MatchPet - Ir al inicio">
          <div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-brand-primary to-brand-secondary text-white shadow-md shadow-brand-primary/30 transition-transform duration-300 group-hover:rotate-3 group-hover:scale-105">
            <svg class="h-6 w-6 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 13.5c-1.6 0-3 1.2-3 2.8 0 1.9 1.6 3.7 3 3.7s3-1.8 3-3.7c0-1.6-1.4-2.8-3-2.8zm-4.7-2.7c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm9.4 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-7.2-4.5c-1.2 0-2.2 1-2.2 2.2 0 1.2 1 2.2 2.2 2.2s2.2-1 2.2-2.2c0-1.2-1-2.2-2.2-2.2zm5 0c-1.2 0-2.2 1-2.2 2.2 0 1.2 1 2.2 2.2 2.2s2.2-1 2.2-2.2c0-1.2-1-2.2-2.2-2.2z"></path>
            </svg>
          </div>
          <div class="flex flex-col">
            <span class="font-display text-2xl font-black leading-tight tracking-tight text-brand-primary">MatchPet</span>
            <span class="-mt-1 text-[10px] font-semibold uppercase tracking-wider text-brand-primary">Adopción Responsable</span>
          </div>
        </RouterLink>

        <nav class="hidden items-center gap-1 text-sm font-semibold text-ink-soft md:flex" aria-label="Navegación principal">
          <RouterLink
            v-for="link in navLinks"
            :key="link.target"
            :to="{ path: '/', hash: `#${link.target}` }"
            class="rounded-lg px-3 py-2 transition-colors duration-200 hover:text-brand-primary"
          >
            {{ link.label }}
          </RouterLink>
          <RouterLink
            to="/catalogo"
            class="rounded-lg px-3 py-2 text-brand-primary"
            aria-current="page"
          >
            Catálogo
          </RouterLink>
        </nav>

        <div class="flex items-center gap-2 sm:gap-3">
          <RouterLink
            to="/login"
            class="hidden items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-brand-dark shadow-md shadow-brand-primary/30 transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-hover sm:inline-flex"
          >
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">login</span>
            Ingresar
          </RouterLink>
          <button
            type="button"
            class="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-primary/20 bg-white text-brand-primary transition-colors duration-200 hover:bg-brand-bg-soft/50 md:hidden"
            :aria-expanded="menuOpen"
            aria-controls="mp-public-menu"
            aria-label="Abrir menú de navegación"
            @click="menuOpen = !menuOpen"
          >
            <span class="material-symbols-outlined text-[22px]" aria-hidden="true">{{ menuOpen ? 'close' : 'menu' }}</span>
          </button>
        </div>
      </div>

      <div v-if="menuOpen" id="mp-public-menu" class="border-t border-brand-primary/20 bg-white md:hidden">
        <nav class="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6" aria-label="Navegación móvil">
          <RouterLink
            v-for="link in navLinks"
            :key="link.target"
            :to="{ path: '/', hash: `#${link.target}` }"
            class="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-ink-soft transition-colors hover:bg-surface-low hover:text-brand-primary"
            @click="menuOpen = false"
          >
            <span class="material-symbols-outlined shrink-0 text-[20px]" aria-hidden="true">{{ link.icon }}</span>
            {{ link.label }}
          </RouterLink>
          <RouterLink to="/login" class="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-brand-dark sm:hidden" @click="menuOpen = false">
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">login</span>
            Ingresar
          </RouterLink>
        </nav>
      </div>
    </header>

    <main class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 v-if="title" class="mb-6 font-display text-2xl font-black tracking-tight text-[#040404] sm:text-3xl">{{ title }}</h1>
      <slot />
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'

defineProps({
  role: { type: String, default: '' },
  title: { type: String, default: '' }
})

const menuOpen = ref(false)

// Mismas secciones que el navbar de la portada (HomeView).
const navLinks = [
  { target: 'hero', label: 'Inicio', icon: 'home' },
  { target: 'empresa', label: 'Nosotros', icon: 'info' },
  { target: 'como-funciona', label: '¿Cómo funciona?', icon: 'route' },
  { target: 'discovery', label: 'Descúbrelos', icon: 'pets' },
  { target: 'contacto', label: 'Contacto', icon: 'mail' }
]
</script>
