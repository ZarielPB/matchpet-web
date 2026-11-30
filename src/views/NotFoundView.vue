<template>
  <main class="min-h-screen bg-surface flex items-center justify-center px-4">
    <div class="max-w-md text-center">
      <span class="material-symbols-outlined text-[64px] text-primary" aria-hidden="true">pets</span>
      <h1 class="mt-2 font-display text-3xl font-black text-ink">Página no encontrada</h1>
      <p class="mt-2 text-sm text-ink-soft">La dirección que buscas no existe o fue movida. Vuelve al inicio o explora las mascotas disponibles.</p>
      <div class="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <router-link to="/" class="mp-btn-primary !w-auto px-6">Ir al inicio</router-link>
        <router-link to="/catalogo" class="mp-btn-ghost !w-auto px-6">Ver catálogo</router-link>
      </div>
    </div>
  </main>
</template>
