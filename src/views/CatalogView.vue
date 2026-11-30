<template>
  <component :is="shell" :role="shellRole" title="Explorar Mascotas">
    <div class="mx-auto w-full max-w-7xl">
      <button
        type="button"
        class="mb-4 inline-flex items-center gap-1 rounded-lg text-sm font-semibold text-ink-soft transition-colors hover:text-[#040404]"
        @click="goBack"
      >
        <span class="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_back</span>
        Volver
      </button>

      <!-- Barra de búsqueda (HU-25) -->
      <div class="relative mb-4">
        <span
          class="material-symbols-outlined pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[22px] text-ink-soft"
          aria-hidden="true"
        >
          search
        </span>
        <input v-input-filter="'free'" maxlength="60"
          v-model="searchTerm"
          type="search"
          class="w-full rounded-2xl border border-[#A3AEB9]/40 bg-white py-3.5 pl-12 pr-12 text-sm text-[#040404] placeholder-[#A3AEB9] shadow-sm transition focus:border-[#BA8C71] focus:outline-none focus:ring-2 focus:ring-[#BA8C71]/20"
          placeholder="Buscar por nombre, raza..."
        />
        <button
          v-if="searchTerm"
          type="button"
          class="absolute right-4 top-1/2 -translate-y-1/2 text-ink-soft transition hover:text-[#040404]"
          aria-label="Limpiar búsqueda"
          @click="searchTerm = ''"
        >
          <span class="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
        </button>
      </div>

      <!-- Filtros (HU-24) -->
      <div class="mb-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <select
          v-model="filters.species"
          class="filter-input w-full sm:w-auto sm:min-w-[10rem]"
          aria-label="Filtrar por especie"
          @change="applyFilters"
        >
          <option value="">Todas las especies</option>
          <option value="perro">Perro</option>
          <option value="gato">Gato</option>
          <option value="otro">Otro</option>
        </select>

        <select
          v-model="filters.size"
          class="filter-input w-full sm:w-auto sm:min-w-[10rem]"
          aria-label="Filtrar por tamaño"
          @change="applyFilters"
        >
          <option value="">Cualquier tamaño</option>
          <option value="pequeño">Pequeño</option>
          <option value="mediano">Mediano</option>
          <option value="grande">Grande</option>
        </select>

        <select
          v-model="filters.city"
          class="filter-input w-full sm:w-auto sm:min-w-[10rem]"
          aria-label="Filtrar por ciudad"
          @change="applyFilters"
        >
          <option value="">Todas las ciudades</option>
          <option v-for="city in petStore.shelterCities" :key="city" :value="city">{{ city }}</option>
        </select>

        <select
          v-model="filters.ageRange"
          class="filter-input w-full sm:w-auto sm:min-w-[10rem]"
          aria-label="Filtrar por edad"
          @change="applyFilters"
        >
          <option value="">Cualquier edad</option>
          <option value="menor_1">Menos de 1 año</option>
          <option value="1_a_3">Entre 1 y 3 años</option>
          <option value="mayor_3">Más de 3 años</option>
        </select>

        <button
          type="button"
          class="w-full rounded-xl border border-[#A3AEB9]/40 bg-white px-4 py-2.5 text-sm font-semibold text-[#040404] shadow-sm transition hover:bg-[#FCD8B8]/40 sm:w-auto"
          @click="clearFilters"
        >
          Limpiar
        </button>
      </div>

      <!-- Contador de resultados -->
      <p v-if="!petStore.loading" class="mb-4 text-sm text-ink-soft">
        <template v-if="petStore.catalogPets.length === 0">No se encontraron mascotas.</template>
        <template v-else>
          Mostrando {{ petStore.catalogPets.length }} de {{ petStore.total }}
          {{ petStore.total === 1 ? 'mascota' : 'mascotas' }}.
        </template>
      </p>

      <!-- Error general -->
      <div v-if="petStore.error" class="mb-6 rounded-xl border border-[#B3261E]/30 bg-[#B3261E]/10 px-4 py-3 text-sm text-alert">
        {{ petStore.error }}
      </div>

      <div
        v-if="favError"
        class="mb-4 rounded-xl border border-[#B3261E]/30 bg-[#B3261E]/10 px-4 py-3 text-sm text-alert"
        role="alert"
      >
        {{ favError }}
      </div>

      <!-- Skeleton de carga -->
      <div
        v-if="petStore.loading && petStore.catalogPets.length === 0"
        class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        <div
          v-for="i in 8"
          :key="i"
          class="animate-pulse overflow-hidden rounded-2xl border border-[#A3AEB9]/20 bg-white shadow-sm"
        >
          <div class="aspect-[4/3] bg-[#A3AEB9]/20"></div>
          <div class="space-y-2 p-4">
            <div class="h-4 w-2/3 rounded bg-[#A3AEB9]/20"></div>
            <div class="h-3 w-1/2 rounded bg-[#A3AEB9]/20"></div>
            <div class="h-3 w-full rounded bg-[#A3AEB9]/20"></div>
          </div>
        </div>
      </div>

      <!-- Estado vacío -->
      <div
        v-else-if="petStore.catalogPets.length === 0"
        class="rounded-2xl border border-[#A3AEB9]/20 bg-white py-20 text-center shadow-sm"
      >
        <span
          class="material-symbols-outlined text-[64px] text-ink-soft"
          style="font-variation-settings: 'FILL' 1"
          aria-hidden="true"
        >
          pets
        </span>
        <p class="mt-4 font-medium text-[#040404]">No encontramos mascotas con esos filtros</p>
        <p class="mt-1 text-sm text-ink-soft">Prueba con otros filtros o vuelve más tarde.</p>
      </div>

      <!-- Grilla -->
      <div v-else class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <PetCard
          v-for="pet in petStore.catalogPets"
          :key="pet.id"
          :pet="pet"
          :is-favorite="petStore.isFavorite(pet.id)"
          :favorite-enabled="authStore.userRole !== 'refugio'"
          @open="goToDetail"
          @toggle-favorite="handleToggleFavorite"
        />
      </div>

      <!-- HU-23 CA#3: paginación del catálogo -->
      <nav
        v-if="totalPages > 1"
        class="mt-8 flex items-center justify-center gap-3"
        aria-label="Paginación del catálogo"
      >
        <button
          type="button"
          class="min-h-[44px] rounded-xl border border-[#A3AEB9]/40 bg-white px-3.5 py-2 text-sm font-semibold text-[#040404] transition hover:bg-[#FCD8B8]/40 disabled:cursor-not-allowed disabled:opacity-40"
          :disabled="page === 1 || petStore.loading"
          @click="goToPage(page - 1)"
        >
          Anterior
        </button>
        <span class="text-sm text-ink-soft">Página {{ page }} de {{ totalPages }}</span>
        <button
          type="button"
          class="min-h-[44px] rounded-xl border border-[#A3AEB9]/40 bg-white px-3.5 py-2 text-sm font-semibold text-[#040404] transition hover:bg-[#FCD8B8]/40 disabled:cursor-not-allowed disabled:opacity-40"
          :disabled="page === totalPages || petStore.loading"
          @click="goToPage(page + 1)"
        >
          Siguiente
        </button>
      </nav>
    </div>
  </component>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import { usePetStore } from '../stores/petStore'
import PetCard from '../components/pets/PetCard.vue'
import DashboardLayout from '../components/layout/DashboardLayout.vue'
import PublicShell from '../components/layout/PublicShell.vue'

const router = useRouter()
const authStore = useAuthStore()
const petStore = usePetStore()

const searchTerm = ref('')
let searchTimer = null

// Layout: sidebar de dashboard si hay sesión, navbar de la portada si es invitado.
const shell = computed(() => (authStore.isAuthenticated ? DashboardLayout : PublicShell))
const shellRole = computed(() => (authStore.isAuthenticated ? authStore.userRole : 'adoptante'))

const filters = reactive({
  species: '',
  city: '',
  size: '',
  ageRange: ''
})

const AGE_RANGES = {
  menor_1: { ageMin: 0, ageMax: 0 },
  '1_a_3': { ageMin: 1, ageMax: 3 },
  mayor_3: { ageMin: 4, ageMax: null }
}

// HU-23 CA#3: paginación (9 por página) reutilizando el `count` de Supabase.
const PAGE_SIZE = 9
const page = ref(1)
const favError = ref('')
const totalPages = computed(() =>
  Math.max(1, Math.ceil((petStore.total || 0) / PAGE_SIZE))
)

function buildQuery() {
  const range = AGE_RANGES[filters.ageRange] || null
  return {
    species: filters.species || undefined,
    city: filters.city || undefined,
    size: filters.size || undefined,
    status: 'disponible',
    search: searchTerm.value.trim() || undefined,
    ageMin: range?.ageMin,
    ageMax: range?.ageMax,
    limit: PAGE_SIZE,
    offset: (page.value - 1) * PAGE_SIZE
  }
}

async function refreshList() {
  await petStore.fetchPets(buildQuery())
}

async function applyFilters() {
  page.value = 1
  await refreshList()
}

function goToPage(next) {
  page.value = Math.min(Math.max(1, next), totalPages.value)
  refreshList()
}

function watchSearch() {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    page.value = 1
    refreshList()
  }, 300)
}

watch(searchTerm, watchSearch)

function clearFilters() {
  filters.species = ''
  filters.city = ''
  filters.size = ''
  filters.ageRange = ''
  applyFilters()
}

// Sin historial (enlace directo) no hay a dónde «volver»: se va al inicio de su zona.
function goBack() {
  if (window.history.state?.back) return router.back()
  const home = { adoptante: '/adoptante/dashboard', refugio: '/refugio/dashboard' }
  router.push(home[authStore.userRole] || '/')
}

function goToDetail(pet) {
  router.push(`/mascota/${pet.id}`)
}

async function handleToggleFavorite(pet) {
  if (!authStore.isAuthenticated) {
    router.push({ path: '/login', query: { redirect: '/catalogo' } })
    return
  }
  const result = await petStore.toggleFavorite(pet.id)
  if (!result.success) {
    favError.value = result.error
    setTimeout(() => (favError.value = ''), 4000)
  }
}

onMounted(async () => {
  petStore.fetchShelterCities() // en paralelo: sin conexión no debe retrasar el listado
  await refreshList()
  if (authStore.isAuthenticated) {
    await petStore.loadFavorites()
  }
})

onBeforeUnmount(() => {
  clearTimeout(searchTimer)
})
</script>

<style scoped>
.filter-input {
  @apply block appearance-none rounded-xl border border-[#A3AEB9]/40 bg-white px-3.5 py-2.5 text-sm text-[#040404] shadow-sm transition focus:border-[#BA8C71] focus:outline-none focus:ring-2 focus:ring-[#BA8C71]/20;
}
</style>
