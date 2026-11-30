<template>
  <DashboardLayout role="adoptante" title="Panel del Adoptante">
    <WelcomeModal
      :show="showWelcome"
      :user-name="userName"
      role="adoptante"
      @close="showWelcome = false"
    />

    <!-- HU-08 CA#7: aviso de acceso denegado -->
    <div
      v-if="authStore.accessDeniedMsg"
      class="mb-6 flex items-start justify-between gap-4 rounded-xl border border-[#B3261E]/30 bg-[#B3261E]/10 px-4 py-3 text-sm text-alert"
      role="alert"
    >
      <span>{{ authStore.accessDeniedMsg }}</span>
      <button type="button" class="text-alert hover:underline" @click="authStore.clearAccessDenied()">
        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">close</span>
      </button>
    </div>

    <!-- Hero de bienvenida -->
    <section class="hero-fade mb-6 rounded-2xl border border-[#E1A16C]/30 bg-[#FCD8B8]/40 p-6 sm:p-8">
      <div class="flex items-start gap-4">
        <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#BA8C71] text-[#040404]">
          <span
            class="material-symbols-outlined text-[26px]"
            style="font-variation-settings: 'FILL' 1"
            aria-hidden="true"
          >
            favorite
          </span>
        </span>
        <div>
          <h2 class="font-display text-3xl font-black text-[#040404] sm:text-4xl">
            ¡Bienvenido/a, {{ userName }}!
          </h2>
          <p class="mt-2 text-sm text-[#040404]/80">
            Hoy podrías encontrar a tu nuevo mejor amigo. Explora el catálogo y guarda tus favoritos.
          </p>
        </div>
      </div>
    </section>

    <!-- Accesos rápidos -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <router-link
        to="/catalogo"
        class="group rounded-2xl border border-[#A3AEB9]/20 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#BA8C71] hover:shadow-lg"
      >
        <span class="flex h-14 w-14 items-center justify-center rounded-xl bg-[#FCD8B8] text-[#8F6349]">
          <span class="material-symbols-outlined text-[28px]" style="font-variation-settings: 'FILL' 1" aria-hidden="true">travel_explore</span>
        </span>
        <h2 class="mt-4 font-bold text-[#040404]">Explorar catálogo</h2>
        <p class="mt-1 text-sm text-ink-soft">Encuentra a tu próxima mascota y guarda favoritos.</p>
      </router-link>

      <router-link
        to="/adoptante/perfil"
        class="group rounded-2xl border border-[#A3AEB9]/20 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#BA8C71] hover:shadow-lg"
      >
        <span class="flex h-14 w-14 items-center justify-center rounded-xl bg-[#FCD8B8] text-[#8F6349]">
          <span class="material-symbols-outlined text-[28px]" style="font-variation-settings: 'FILL' 1" aria-hidden="true">account_circle</span>
        </span>
        <h2 class="mt-4 font-bold text-[#040404]">Mi perfil de adoptante</h2>
        <p class="mt-1 text-sm text-ink-soft">Cuenta tus preferencias de vivienda y experiencia.</p>
      </router-link>

      <router-link
        to="/adoptante/recomendaciones"
        class="group rounded-2xl border border-[#A3AEB9]/20 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#BA8C71] hover:shadow-lg"
      >
        <span class="flex h-14 w-14 items-center justify-center rounded-xl bg-[#FCD8B8] text-[#8F6349]">
          <span class="material-symbols-outlined text-[28px]" style="font-variation-settings: 'FILL' 1" aria-hidden="true">auto_awesome</span>
        </span>
        <h2 class="mt-4 font-bold text-[#040404]">Mis recomendaciones</h2>
        <p class="mt-1 text-sm text-ink-soft">Mascotas ordenadas por compatibilidad contigo.</p>
      </router-link>

      <router-link
        to="/adoptante/cuestionario"
        class="group rounded-2xl border border-[#A3AEB9]/20 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#BA8C71] hover:shadow-lg"
      >
        <span class="flex h-14 w-14 items-center justify-center rounded-xl bg-[#FCD8B8] text-[#8F6349]">
          <span class="material-symbols-outlined text-[28px]" style="font-variation-settings: 'FILL' 1" aria-hidden="true">checklist</span>
        </span>
        <h2 class="mt-4 font-bold text-[#040404]">Mi cuestionario</h2>
        <p class="mt-1 text-sm text-ink-soft">Cuéntanos tu estilo de vida (edítalo cuando cambie).</p>
      </router-link>

      <router-link
        to="/adoptante/solicitudes"
        class="group rounded-2xl border border-[#A3AEB9]/20 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#BA8C71] hover:shadow-lg"
      >
        <span class="flex h-14 w-14 items-center justify-center rounded-xl bg-[#FCD8B8] text-[#8F6349]">
          <span class="material-symbols-outlined text-[28px]" style="font-variation-settings: 'FILL' 1" aria-hidden="true">mail</span>
        </span>
        <h2 class="mt-4 font-bold text-[#040404]">Mis solicitudes</h2>
        <p class="mt-1 text-sm text-ink-soft">Sigue el estado de tus solicitudes de adopción.</p>
      </router-link>

      <router-link
        to="/adoptante/mis-adopciones"
        class="group rounded-2xl border border-[#A3AEB9]/20 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#BA8C71] hover:shadow-lg"
      >
        <span class="flex h-14 w-14 items-center justify-center rounded-xl bg-[#FCD8B8] text-[#8F6349]">
          <span class="material-symbols-outlined text-[28px]" style="font-variation-settings: 'FILL' 1" aria-hidden="true">volunteer_activism</span>
        </span>
        <h2 class="mt-4 font-bold text-[#040404]">Mis adopciones</h2>
        <p class="mt-1 text-sm text-ink-soft">Seguimiento del refugio y canal para reportar dudas.</p>
      </router-link>

      <router-link
        to="/adoptante/calendario-salud"
        class="group rounded-2xl border border-[#A3AEB9]/20 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#BA8C71] hover:shadow-lg"
      >
        <span class="flex h-14 w-14 items-center justify-center rounded-xl bg-[#FCD8B8] text-[#8F6349]">
          <span class="material-symbols-outlined text-[28px]" style="font-variation-settings: 'FILL' 1" aria-hidden="true">vaccines</span>
        </span>
        <h2 class="mt-4 font-bold text-[#040404]">Calendario de salud</h2>
        <p class="mt-1 text-sm text-ink-soft">Vacunas y desparasitaciones de tu mascota, con recordatorios.</p>
      </router-link>

      <router-link
        to="/favoritos"
        class="group rounded-2xl border border-[#A3AEB9]/20 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#BA8C71] hover:shadow-lg"
      >
        <span class="flex h-14 w-14 items-center justify-center rounded-xl bg-[#FCD8B8] text-[#8F6349]">
          <span class="material-symbols-outlined text-[28px]" style="font-variation-settings: 'FILL' 1" aria-hidden="true">favorite</span>
        </span>
        <h2 class="mt-4 font-bold text-[#040404]">Mis favoritos</h2>
        <p class="mt-1 text-sm text-ink-soft">Revisa las mascotas que guardaste para adoptar.</p>
      </router-link>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '../stores/authStore'
import DashboardLayout from '../components/layout/DashboardLayout.vue'
import WelcomeModal from '../components/ui/WelcomeModal.vue'

const authStore = useAuthStore()
const showWelcome = ref(false)

const userName = computed(() => authStore.profile?.full_name?.trim() || 'amigo')

onMounted(async () => {
  await authStore.getSession()
  const showWelcomeFlag = sessionStorage.getItem('showWelcomeModal')
  if (showWelcomeFlag === 'true') {
    showWelcome.value = true
    sessionStorage.removeItem('showWelcomeModal')
  }
})
</script>

<style scoped>
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.hero-fade {
  animation: fadeInUp 0.6s ease-out;
}
@media (prefers-reduced-motion: reduce) {
  .hero-fade {
    animation: none;
  }
}
</style>
