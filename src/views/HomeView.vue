<template>
  <!--
    NOTA: se usa overflow-x-CLIP (no overflow-x-HIDDEN) a propósito.
    `overflow-x: hidden` hace que `overflow-y` compute a `auto`, convirtiendo este
    div en scroll container. Eso rompe `position: sticky` del <header>, porque
    sticky se resuelve contra el ancestro scrolleable más cercano (este div, que
    nunca scrollea) en lugar de contra el viewport.
    `overflow: clip` recorta igual en X pero NO crea scroll container -> sticky funciona.
  -->
  <div class="min-h-screen bg-surface text-brand-dark font-sans antialiased overflow-x-clip">
    <!-- HU-04 CA#5: confirmación tras cerrar sesión -->
    <Transition name="mp-toast">
      <div
        v-if="loggedOutMsg"
        class="fixed left-1/2 top-24 z-[60] -translate-x-1/2 rounded-xl border border-[#E1A16C]/40 bg-white px-5 py-3 text-sm font-semibold text-[#040404] shadow-lg"
        role="status"
      >
        ✅ Sesión cerrada exitosamente
      </div>
    </Transition>
    <!-- ══════════ HEADER (STICKY) ══════════ -->
    <header
      :class="[
        'sticky top-0 z-50 border-b transition-all duration-300',
        isScrolled
          ? 'bg-white/95 backdrop-blur-xl border-brand-primary/20 shadow-[0_12px_30px_-20px_rgba(186,140,113,0.5)]'
          : 'bg-white/85 backdrop-blur-md border-brand-primary/15',
      ]"
    >
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <router-link to="/" class="flex items-center gap-3 group shrink-0" aria-label="MatchPet - Ir al inicio">
          <div
            class="w-11 h-11 rounded-2xl bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center text-white shadow-md shadow-brand-primary/30 group-hover:scale-105 group-hover:rotate-3 transition-transform duration-300"
          >
            <svg class="w-6 h-6 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 13.5c-1.6 0-3 1.2-3 2.8 0 1.9 1.6 3.7 3 3.7s3-1.8 3-3.7c0-1.6-1.4-2.8-3-2.8zm-4.7-2.7c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm9.4 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-7.2-4.5c-1.2 0-2.2 1-2.2 2.2 0 1.2 1 2.2 2.2 2.2s2.2-1 2.2-2.2c0-1.2-1-2.2-2.2-2.2zm5 0c-1.2 0-2.2 1-2.2 2.2 0 1.2 1 2.2 2.2 2.2s2.2-1 2.2-2.2c0-1.2-1-2.2-2.2-2.2z"></path>
            </svg>
          </div>
          <div class="flex flex-col">
            <span
              class="text-2xl font-black tracking-tight text-brand-primary font-display leading-tight flex items-center"
            >
              Match<span class="text-brand-primary">Pet</span>
            </span>
            <span class="text-[10px] font-semibold text-brand-primary tracking-wider uppercase -mt-1">Adopción Responsable</span>
          </div>
        </router-link>

        <nav class="hidden md:flex items-center gap-1 text-sm font-semibold text-ink-soft" aria-label="Navegación principal">
          <a
            v-for="link in navLinks"
            :key="link.target"
            :href="`#${link.target}`"
            :class="[
              'relative px-3 py-2 rounded-lg transition-colors duration-200 hover:text-brand-primary',
              activeSection === link.target ? 'text-brand-primary' : '',
            ]"
            :aria-current="activeSection === link.target ? 'true' : undefined"
          >
            {{ link.label }}
            <span
              :class="[
                'absolute left-3 right-3 -bottom-0.5 h-0.5 rounded-full bg-brand-primary transition-all duration-300',
                activeSection === link.target ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0',
              ]"
              aria-hidden="true"
            ></span>
          </a>
        </nav>

        <div class="flex items-center gap-2 sm:gap-3">
          <router-link
            to="/login"
            class="hidden sm:inline-flex px-5 py-2.5 rounded-xl bg-brand-primary text-brand-dark text-sm font-semibold shadow-md shadow-brand-primary/30 hover:bg-primary-hover hover:-translate-y-0.5 transition-all duration-200 items-center gap-2"
          >
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">login</span>
            Ingresar
          </router-link>
          <button
            type="button"
            class="md:hidden w-10 h-10 rounded-xl border border-brand-primary/20 bg-white text-brand-primary flex items-center justify-center hover:bg-brand-bg-soft/50 transition-colors duration-200"
            :aria-expanded="isMobileMenuOpen"
            aria-controls="mp-mobile-menu"
            aria-label="Abrir menú de navegación"
            @click="isMobileMenuOpen = !isMobileMenuOpen"
          >
            <span class="material-symbols-outlined text-[22px]" aria-hidden="true">{{
              isMobileMenuOpen ? 'close' : 'menu'
            }}</span>
          </button>
        </div>
      </div>
      <Teleport to="body">
        <Transition name="mp-overlay">
          <div
            v-if="isMobileMenuOpen"
            class="md:hidden fixed inset-x-0 top-20 bottom-0 z-40 bg-brand-dark/50"
            aria-hidden="true"
            @click="closeMobileMenu"
          ></div>
        </Transition>
      </Teleport>
      <Transition name="mp-menu">
        <div
          v-if="isMobileMenuOpen"
          id="mp-mobile-menu"
          class="md:hidden absolute inset-x-0 top-20 z-50 bg-white border-b border-brand-primary/20 shadow-[0_24px_48px_-16px_rgba(4,4,4,0.45)]"
        >
          <nav class="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col gap-1" aria-label="Navegación móvil">
            <a
              v-for="link in navLinks"
              :key="link.target"
              :href="`#${link.target}`"
              :class="[
                'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors duration-200',
                activeSection === link.target
                  ? 'bg-brand-bg-soft/50 text-brand-primary'
                  : 'text-ink-soft hover:bg-surface-low hover:text-brand-primary',
              ]"
              @click="closeMobileMenu"
            >
              <span
                class="material-symbols-outlined text-[20px] shrink-0"
                :class="activeSection === link.target ? 'text-brand-primary' : 'text-ink-soft'"
                aria-hidden="true"
                >{{ link.icon }}</span
              >
              {{ link.label }}
            </a>
            <router-link
              to="/login"
              class="mt-2 sm:hidden inline-flex justify-center items-center gap-2 px-5 py-3 rounded-xl bg-brand-primary text-brand-dark text-sm font-semibold shadow-md shadow-brand-primary/30"
              @click="closeMobileMenu"
            >
              <span class="material-symbols-outlined text-[18px]" aria-hidden="true">login</span>
              Ingresar
            </router-link>
          </nav>
        </div>
      </Transition>
    </header>

    <main>
    <!-- ══════════ HERO ══════════ -->
    <section id="hero" class="mp-section-top relative overflow-hidden pt-28 pb-20 hero-glow">
      <div class="absolute inset-0 paw-pattern pointer-events-none" aria-hidden="true"></div>
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div class="flex items-center justify-center mb-6" v-reveal>
          <span
            class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-brand-primary/20 text-xs font-bold text-brand-primary shadow-sm"
          >
            <span class="w-2 h-2 rounded-full bg-brand-secondary animate-pulse" aria-hidden="true"></span>
            ¡Conecta con tu compañero ideal en Bolivia!
            <span class="material-symbols-outlined text-[15px] text-brand-primary" aria-hidden="true">location_on</span>
          </span>
        </div>

        <div class="text-center max-w-3xl mx-auto">
          <h1
            v-reveal="80"
            class="text-4xl sm:text-5xl lg:text-6xl font-black text-brand-dark tracking-tight leading-[1.15] font-display flex flex-col sm:flex-row sm:items-center sm:justify-center gap-2 sm:gap-3"
          >
            <span class="inline-flex items-center justify-center gap-2">
              <span class="material-symbols-outlined text-brand-primary" style="font-variation-settings: 'FILL' 1" aria-hidden="true">pets</span>
              MatchPet
            </span>
            <span class="block mp-gradient-text">Encuentra a tu compañero ideal</span>
          </h1>
          <p v-reveal="160" class="mt-5 text-base sm:text-lg text-ink-soft leading-relaxed max-w-2xl mx-auto">
            Conectamos refugios de Bolivia con adoptantes responsables mediante un algoritmo de compatibilidad. Menos
            devoluciones, más hogares felices.
          </p>
        </div>

        <div v-reveal="220" class="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <router-link
            to="/registro"
            class="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-brand-primary text-brand-dark font-bold text-base shadow-xl shadow-brand-primary/25 hover:bg-primary-hover hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2"
          >
            Quiero adoptar
            <span class="material-symbols-outlined text-[22px]" style="font-variation-settings: 'FILL' 1" aria-hidden="true">pets</span>
          </router-link>
          <router-link
            to="/registro-refugio"
            class="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-white text-brand-primary border-2 border-brand-primary/60 font-bold text-base hover:bg-brand-bg-soft/60 hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2"
          >
            Soy un refugio
            <span class="material-symbols-outlined text-[21px]" aria-hidden="true">home_work</span>
          </router-link>
        </div>

        <!-- Hero Visual Composition -->
        <div v-reveal data-reveal="zoom" class="mt-14 relative max-w-4xl mx-auto">
          <div
            class="relative bg-white rounded-3xl p-6 sm:p-10 border border-brand-primary/15 shadow-soft overflow-hidden mp-ring-brand"
          >
            <div class="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-brand-bg-soft/60 pointer-events-none blur-2xl" aria-hidden="true"></div>
            <div class="absolute -left-16 -bottom-16 w-64 h-64 rounded-full bg-brand-bg-soft/70 pointer-events-none blur-xl" aria-hidden="true"></div>

            <div class="grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative">
              <div class="md:col-span-5 space-y-4">
                <span class="inline-block text-xs font-bold uppercase tracking-wider text-brand-primary bg-brand-bg-soft/60 px-3 py-1 rounded-full">
                  Match Destacado del Día
                </span>
                <h3 class="text-2xl font-black text-brand-dark font-display">Pequeños listos para dar y recibir amor</h3>
                <p class="text-ink-soft text-sm leading-relaxed">
                  Cada peludo proviene de refugios certificados en Bolivia. Evaluamos su personalidad, energía y
                  necesidades para asegurar que su próximo hogar sea definitivo y lleno de amor.
                </p>
                <div class="bg-brand-bg-soft/50 backdrop-blur-sm border border-brand-primary/20 p-3 rounded-2xl flex items-center gap-3 w-max">
                  <div
                    class="w-12 h-12 rounded-xl bg-brand-secondary flex items-center justify-center text-brand-dark"
                    aria-hidden="true"
                  >
                    <span class="material-symbols-outlined text-[26px]" style="font-variation-settings: 'FILL' 1">pets</span>
                  </div>
                  <div>
                    <h4 class="text-sm font-bold text-brand-dark leading-tight">Mark • 1 año</h4>
                    <div class="flex items-center gap-2 mt-0.5">
                      <span class="h-2 w-20 bg-brand-secondary/20 rounded-full overflow-hidden block">
                        <span class="h-full bg-brand-secondary w-[94%] block"></span>
                      </span>
                      <span class="text-[11px] font-bold text-brand-primary">98% compatible</span>
                    </div>
                  </div>
                </div>
              </div>

              <div class="md:col-span-7 relative flex justify-center">
                <div class="relative w-72 sm:w-80 md:w-96 aspect-square rounded-full bg-gradient-to-tr from-brand-primary to-brand-secondary p-2 shadow-2xl">
                  <img
                    src="/cat_dog.png"
                    alt="Perro y gato adoptables"
                    class="w-full h-full object-cover rounded-full"
                    loading="lazy"
                  />
                </div>

                <div
                  class="absolute -top-4 right-2 sm:right-6 bg-white border border-brand-primary/15 p-3 rounded-2xl shadow-xl flex items-center gap-3"
                >
                  <div
                    class="w-11 h-11 rounded-xl bg-brand-secondary flex items-center justify-center text-brand-dark"
                    aria-hidden="true"
                  >
                    <span class="material-symbols-outlined text-[24px]" style="font-variation-settings: 'FILL' 1">pets</span>
                  </div>
                  <div>
                    <div class="flex items-center justify-between gap-4">
                      <span class="text-xs font-bold text-brand-dark">Tiny (Mestizo)</span>
                      <span class="w-2 h-2 rounded-full bg-brand-secondary" aria-hidden="true"></span>
                    </div>
                    <div class="w-24 bg-brand-bg-soft/60 h-1.5 rounded-full mt-1.5">
                      <div class="bg-brand-primary h-1.5 rounded-full w-[95%]"></div>
                    </div>
                    <span class="text-[10px] text-brand-primary font-semibold mt-1 block">Compatible con departamento</span>
                  </div>
                </div>

                <div
                  class="absolute bottom-4 left-2 sm:left-4 bg-white/95 backdrop-blur border border-brand-secondary/60 px-3.5 py-2 rounded-xl shadow-lg flex items-center gap-2"
                >
                  <div
                    class="w-6 h-6 rounded-full bg-brand-bg-soft text-brand-primary flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <span class="material-symbols-outlined text-[16px]">verified</span>
                  </div>
                  <span class="text-xs font-bold text-brand-dark">Vacunación &amp; Esterilización Obligatoria</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 3 Value Pillars -->
        <div class="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          <div
            v-for="(pillar, i) in pillars"
            :key="pillar.title"
            v-reveal="i * 110"
            class="group bg-white rounded-2xl p-7 border border-brand-primary/15 shadow-soft text-center shadow-hover"
          >
            <div
              :class="['w-14 h-14 mx-auto mb-4 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110', pillar.bg, pillar.textColor]"
              aria-hidden="true"
            >
              <span class="material-symbols-outlined text-[30px]">{{ pillar.icon }}</span>
            </div>
            <h2 class="text-lg font-bold text-brand-dark mb-2">{{ pillar.title }}</h2>
            <p class="text-sm text-ink-soft leading-relaxed">{{ pillar.text }}</p>
          </div>
        </div>

        <p v-reveal class="text-center text-sm text-ink-soft mt-8">
          ¿Ya tienes cuenta activa?
          <router-link to="/login" class="text-brand-primary font-bold underline decoration-brand-secondary hover:text-brand-primary">
            Inicia sesión aquí
          </router-link>
        </p>
      </div>
    </section>

    <!-- ══════════ NOSOTROS ══════════ -->
    <section id="empresa" class="mp-section py-20 bg-white relative border-t border-brand-primary/15">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div class="lg:col-span-6 space-y-6">
            <div class="flex items-center gap-2" v-reveal data-reveal="left">
              <span class="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-brand-primary bg-brand-bg-soft/60 px-3 py-1.5 rounded-full border border-brand-primary/30">
                Sobre MatchPet
                <span class="material-symbols-outlined text-[15px]" style="font-variation-settings: 'FILL' 1" aria-hidden="true">pets</span>
              </span>
            </div>
            <h2
              v-reveal="80"
              data-reveal="left"
              class="text-3xl sm:text-4xl font-black text-brand-dark font-display tracking-tight leading-tight"
            >
              Un puente tecnológico y humano contra el abandono animal
            </h2>
            <div class="space-y-4 text-ink-soft text-sm sm:text-base leading-relaxed">
              <p v-reveal="140" data-reveal="left">
                MatchPet nace para transformar las adopciones informales y desorganizadas de redes sociales en procesos
                seguros, transparentes y duraderos en La Paz, El Alto, Santa Cruz y Cochabamba. Combatimos las altas
                tasas de devolución y el abandono secundario centralizando a los refugios bolivianos y dando
                visibilidad a los animales 'invisibles': adultos, mestizos y con requerimientos especiales.
              </p>
              <p v-reveal="200" data-reveal="left">
                A través de nuestra evaluación digital integral de hogares, garantizamos que cada adopción sea un
                compromiso de vida consciente, digno y sustentable.
              </p>
            </div>

            <div class="pt-4">
              <h4 v-reveal data-reveal="left" class="text-xs font-bold uppercase tracking-wider text-brand-neutral mb-4">
                Nuestra propuesta de valor
              </h4>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  v-for="(value, i) in valueProps"
                  :key="value.title"
                  v-reveal="i * 110"
                  data-reveal="left"
                  :class="['rounded-2xl p-4 shadow-hover mp-ring-brand', value.card, value.border]"
                >
                  <div :class="['w-9 h-9 rounded-xl mb-3 flex items-center justify-center', value.iconBg, value.iconText]" aria-hidden="true">
                    <span class="material-symbols-outlined text-[20px]">{{ value.icon }}</span>
                  </div>
                  <h5 class="font-bold text-brand-dark text-sm">{{ value.title }}</h5>
                  <p class="text-xs text-ink-soft mt-1">{{ value.text }}</p>

                  <!-- Botón que abre el modal de la Ley 700 -->
                  <button
                    v-if="value.action === 'ley700'"
                    type="button"
                    class="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-primary text-brand-dark text-xs font-semibold rounded-lg hover:bg-primary-hover hover:-translate-y-0.5 transition-all duration-200"
                    @click="openLey700"
                  >
                    Conoce más
                    <span class="material-symbols-outlined text-[15px]" aria-hidden="true">open_in_new</span>
                  </button>
                  <a
                    v-else
                    :href="value.href"
                    class="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-primary text-brand-dark text-xs font-semibold rounded-lg hover:bg-primary-hover hover:-translate-y-0.5 transition-all duration-200"
                  >
                    Ver detalles
                    <span class="material-symbols-outlined text-[15px]" aria-hidden="true">arrow_forward</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div class="lg:col-span-6 relative flex justify-center" v-reveal data-reveal="right">
            <div
              class="relative w-full max-w-md aspect-square rounded-[3rem] bg-gradient-to-tr from-brand-primary/20 to-brand-secondary/20 p-4 border border-brand-primary/15 flex items-center justify-center"
            >
              <img
                src="/dogBlack.png"
                alt="Perro feliz saludando"
                class="w-full h-full object-cover rounded-[2.5rem] shadow-xl"
                loading="lazy"
              />
              <div class="absolute -bottom-6 -left-4 sm:-left-6 bg-white border border-brand-primary/15 p-4 rounded-2xl shadow-xl max-w-xs flex items-center gap-3">
                <div
                  class="w-12 h-12 rounded-xl bg-brand-bg-soft text-brand-primary flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <span class="material-symbols-outlined text-[26px]" style="font-variation-settings: 'FILL' 1">star</span>
                </div>
                <div>
                  <p class="text-xs font-bold text-brand-dark">100% Satisfacción</p>
                  <p class="text-[11px] text-ink-soft">Seguimiento Veterinario.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ══════════ ¿CÓMO FUNCIONA? ══════════ -->
    <section id="como-funciona" class="mp-section py-24 bg-brand-bg-soft/50 relative overflow-hidden">
      <div class="absolute inset-0 paw-pattern pointer-events-none" aria-hidden="true"></div>
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div class="text-center max-w-2xl mx-auto mb-16">
          <div class="flex items-center justify-center gap-2 mb-2" v-reveal>
            <span class="text-sm font-bold uppercase tracking-widest text-brand-primary">¿CÓMO FUNCIONA?</span>
            <span class="material-symbols-outlined text-brand-primary text-[20px]" style="font-variation-settings: 'FILL' 1" aria-hidden="true">pets</span>
          </div>
          <h2 v-reveal="80" class="text-3xl sm:text-4xl font-black text-brand-dark font-display">
            Tu camino hacia una adopción segura
          </h2>
          <p v-reveal="140" class="mt-3 text-sm sm:text-base text-ink-soft">
            Pasos metodológicos basados en compatibilidad real para asegurar bienestar animal permanente.
          </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div
            v-for="(step, i) in steps"
            :key="step.title"
            v-reveal="i * 110"
            class="group bg-white p-7 rounded-2xl border border-brand-primary/15 shadow-soft text-center shadow-hover relative overflow-hidden"
          >
            <div
              :class="[
                'w-14 h-14 mx-auto mb-5 rounded-2xl text-brand-dark flex items-center justify-center shadow-md transition-transform duration-300 group-hover:scale-110',
                step.bg,
              ]"
              aria-hidden="true"
            >
              <span class="material-symbols-outlined text-[30px]">{{ step.icon }}</span>
            </div>
            <span
              class="absolute top-4 right-5 text-[64px] leading-none font-black text-brand-dark/[0.04] select-none"
              aria-hidden="true"
            >
              {{ step.number }}
            </span>
            <h3 class="text-base font-bold text-brand-dark relative">{{ step.title }}</h3>
            <p class="text-xs text-ink-soft mt-2 leading-relaxed relative">{{ step.text }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ══════════ BENEFICIOS ══════════ -->
    <section id="beneficios" class="mp-section py-10 bg-white relative border-t border-brand-primary/15">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-2xl mx-auto mb-14">
          <div class="flex items-center justify-center gap-2 mb-2" v-reveal>
            <span class="text-sm font-bold uppercase tracking-widest text-brand-primary">BENEFICIOS</span>
            <span class="material-symbols-outlined text-brand-primary text-[24px]" style="font-variation-settings: 'FILL' 1" aria-hidden="true">emoji_events</span>
          </div>
          <h2 v-reveal="80" class="text-3xl sm:text-4xl font-black text-brand-dark font-display tracking-tight">
            ¿Por qué adoptar con MatchPet?
          </h2>
          <p v-reveal="140" class="mt-3 text-sm sm:text-base text-ink-soft">
            Una plataforma pensada para que cada adopción sea definitiva.
          </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="(benefit, i) in benefits"
            :key="benefit.title"
            v-reveal="i * 80"
            class="group bg-brand-bg-soft/50 rounded-2xl p-6 border border-brand-primary/15 shadow-soft shadow-hover flex gap-4"
          >
            <div
              :class="[
                'w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110',
                benefit.bg,
                benefit.textColor,
              ]"
              aria-hidden="true"
            >
              <span class="material-symbols-outlined text-[22px]">{{ benefit.icon }}</span>
            </div>
            <div>
              <h3 class="font-bold text-brand-dark text-sm">{{ benefit.title }}</h3>
              <p class="text-xs text-ink-soft mt-1 leading-relaxed">{{ benefit.text }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ══════════ DESCÚBRELOS ══════════ -->
    <section id="discovery" class="mp-section relative overflow-hidden py-24 bg-gradient-to-b from-white via-brand-bg-soft/40 to-white border-t border-brand-primary/15">
      <div class="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-brand-secondary/15 blur-3xl pointer-events-none" aria-hidden="true"></div>
      <div class="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-brand-primary/15 blur-3xl pointer-events-none" aria-hidden="true"></div>
      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-2xl mx-auto mb-12">
          <div v-reveal class="flex items-center justify-center gap-2 mb-2">
            <span class="h-px w-8 bg-brand-primary/60" aria-hidden="true"></span>
            <span class="text-sm font-bold uppercase tracking-widest text-primary-deep">Encuentra tu compañero</span>
            <span class="h-px w-8 bg-brand-primary/60" aria-hidden="true"></span>
          </div>
          <h2 v-reveal="60" class="text-3xl sm:text-4xl font-black text-brand-dark font-display tracking-tight">Descúbrelos</h2>
          <p v-reveal="120" class="text-sm sm:text-base text-ink-soft mt-3">
            Conoce el carácter de las mascotas que más esperan un hogar en Bolivia y elige la que mejor encaja con tu familia.
          </p>
        </div>

        <!-- Filtro por especie -->
        <div v-reveal="120" class="flex flex-wrap items-center justify-center gap-3 mb-12" role="tablist" aria-label="Filtrar por especie">
          <button
            v-for="cat in categories"
            :key="cat.id"
            type="button"
            role="tab"
            :aria-selected="activeCategory === cat.id"
            :class="[
              'inline-flex min-h-[44px] items-center gap-2 px-6 py-2.5 rounded-full font-semibold text-sm transition-all duration-200',
              activeCategory === cat.id
                ? 'bg-brand-primary text-brand-dark shadow-md shadow-brand-primary/30 scale-[1.03]'
                : 'bg-white hover:bg-brand-bg-soft/60 text-ink-soft border border-brand-neutral hover:border-brand-primary/30 hover:-translate-y-0.5',
            ]"
            @click="activeCategory = cat.id"
          >
            <span class="material-symbols-outlined text-[20px]" aria-hidden="true">{{ cat.icon }}</span>
            {{ cat.label }}
          </button>
        </div>

        <!-- Tarjetas filtradas -->
        <TransitionGroup name="pet" tag="div" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <article
            v-for="pet in visiblePets"
            :key="pet.id"
            class="group bg-white rounded-3xl border border-brand-primary/15 overflow-hidden shadow-soft flex flex-col transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-brand-primary/20"
          >
            <div class="relative h-52 overflow-hidden bg-brand-bg-soft">
              <img
                :src="pet.img"
                :alt="pet.alt"
                loading="lazy"
                width="800"
                height="600"
                class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div class="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-brand-dark/55 to-transparent" aria-hidden="true"></div>
              <span class="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-primary-deep backdrop-blur">
                <span class="material-symbols-outlined text-[14px]" aria-hidden="true">straighten</span>
                {{ pet.size }}
              </span>
              <h3 class="absolute bottom-3 left-4 right-4 text-lg font-black text-white font-display tracking-tight drop-shadow">{{ pet.name }}</h3>
            </div>

            <div class="flex flex-1 flex-col p-5">
              <p class="text-sm text-ink-soft leading-relaxed">{{ pet.text }}</p>

              <ul class="mt-4 flex flex-wrap gap-1.5" aria-label="Cualidades">
                <li v-for="tag in pet.tags" :key="tag" class="rounded-full bg-brand-bg-soft/70 px-2.5 py-1 text-[11px] font-semibold text-primary-deep">{{ tag }}</li>
              </ul>

              <div class="mt-5 mb-5 flex-1 space-y-3 text-[11px] font-medium text-ink-soft">
                <div v-for="trait in pet.traits" :key="trait.label">
                  <div class="mb-1 flex justify-between">
                    <span>{{ trait.label }}</span>
                    <span class="font-bold text-brand-dark">{{ trait.value }}</span>
                  </div>
                  <div class="h-2 w-full overflow-hidden rounded-full bg-brand-neutral/25">
                    <div class="h-full rounded-full bg-gradient-to-r from-brand-primary to-brand-secondary transition-[width] duration-700" :style="{ width: trait.pct + '%' }"></div>
                  </div>
                </div>
              </div>

              <router-link
                to="/catalogo"
                class="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-brand-primary/40 text-xs font-bold text-primary-deep transition-colors hover:bg-brand-primary hover:text-brand-dark"
              >
                Ver mascotas disponibles
                <span class="material-symbols-outlined text-[16px] transition-transform group-hover:translate-x-0.5" aria-hidden="true">arrow_forward</span>
              </router-link>
            </div>
          </article>
        </TransitionGroup>

        <p v-if="visiblePets.length > 0" class="flex items-center justify-center gap-2 mt-10 text-xs font-semibold text-ink-soft">
          <span class="material-symbols-outlined text-[16px] text-brand-primary" aria-hidden="true">info</span>
          Mostrando {{ visiblePets.length }} {{ visiblePets.length === 1 ? 'perfil' : 'perfiles' }} de
          {{ activeCategory === 'perros' ? 'perros' : activeCategory === 'gatos' ? 'gatos' : 'otras especies' }}
        </p>
      </div>
    </section>

    <!-- ══════════ ADOPCIÓN RESPONSABLE (compromiso) ══════════ -->
    <section class="relative overflow-hidden bg-gradient-to-br from-primary-deep via-brand-primary to-brand-secondary py-20">
      <div class="absolute inset-0 paw-pattern !opacity-10 pointer-events-none" aria-hidden="true"></div>
      <div class="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-5 lg:px-8">
        <div class="lg:col-span-2" v-reveal>
          <span class="inline-flex items-center gap-2 rounded-full bg-white/25 px-3 py-1 text-xs font-bold uppercase tracking-widest text-brand-dark">
            <span class="material-symbols-outlined text-[16px]" style="font-variation-settings: 'FILL' 1" aria-hidden="true">volunteer_activism</span>
            Adopción responsable
          </span>
          <h2 class="mt-4 font-display text-3xl font-black leading-tight text-brand-dark sm:text-4xl">Adoptar es un compromiso para toda la vida</h2>
          <p class="mt-3 text-sm text-brand-dark/80 sm:text-base">
            Antes de dar el paso, piensa en todo lo que viene después. En MatchPet te acompañamos para que sea una decisión informada y feliz.
          </p>
          <router-link to="/catalogo" class="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-brand-dark px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-primary-deep">
            Ver mascotas disponibles
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
          </router-link>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-3">
          <div
            v-for="(c, i) in commitments"
            :key="c.title"
            v-reveal="i * 90"
            class="rounded-3xl border border-white/40 bg-white/85 p-6 shadow-lg backdrop-blur transition-transform duration-300 hover:-translate-y-1"
          >
            <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-primary text-brand-dark" aria-hidden="true">
              <span class="material-symbols-outlined text-[26px]" style="font-variation-settings: 'FILL' 1">{{ c.icon }}</span>
            </div>
            <p class="mt-4 font-display text-2xl font-black text-brand-dark">{{ c.title }}</p>
            <p class="mt-1 text-sm text-ink-soft">{{ c.text }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ══════════ TESTIMONIOS ══════════ -->
    <section id="testimonios" class="mp-section py-20 bg-brand-bg-soft/50 relative overflow-hidden">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-2xl mx-auto mb-14">
          <div class="flex items-center justify-center gap-2 mb-2" v-reveal>
            <span class="text-sm font-bold uppercase tracking-widest text-brand-primary">CASOS DE ÉXITO</span>
            <span class="material-symbols-outlined text-brand-primary text-[20px]" style="font-variation-settings: 'FILL' 1" aria-hidden="true">favorite</span>
          </div>
          <h2 v-reveal="80" class="text-3xl sm:text-4xl font-black text-brand-dark font-display">Historias que cambian vidas</h2>
          <p v-reveal="140" class="mt-3 text-sm sm:text-base text-ink-soft">
            Adoptantes, refugios y voluntarios que ya confían en MatchPet.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <figure
            v-for="(t, i) in testimonials"
            :key="t.name"
            v-reveal="i * 110"
            class="bg-white rounded-2xl border border-brand-primary/15 shadow-soft p-7 shadow-hover flex flex-col"
          >
            <div class="flex items-center gap-0.5 text-brand-primary" role="img" aria-label="Calificación: 5 de 5 estrellas">
              <span v-for="n in 5" :key="n" class="material-symbols-outlined text-[20px]" style="font-variation-settings: 'FILL' 1" aria-hidden="true">star</span>
            </div>
            <blockquote class="text-sm text-ink-soft leading-relaxed mt-4 flex-1">{{ t.text }}</blockquote>
            <figcaption class="flex items-center gap-3 mt-6 pt-5 border-t border-brand-neutral/40">
              <div :class="['w-11 h-11 rounded-full text-brand-dark flex items-center justify-center font-black shrink-0', t.grad]" aria-hidden="true">
                {{ t.initials }}
              </div>
              <div>
                <p class="text-sm font-bold text-brand-dark">{{ t.name }}</p>
                <p class="text-xs text-ink-soft">{{ t.role }}</p>
              </div>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>

    <!-- ══════════ CONTACTO ══════════ -->
    <section id="contacto" class="mp-section py-20 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div v-reveal data-reveal="left" class="lg:col-span-6 bg-brand-bg-soft/40 p-8 sm:p-10 rounded-3xl border border-brand-primary/15 shadow-soft">
            <div class="flex items-center gap-2 mb-2">
              <span class="text-brand-dark font-black text-2xl font-display">CONTÁCTANOS</span>
              <span class="material-symbols-outlined text-brand-primary text-[22px]" style="font-variation-settings: 'FILL' 1" aria-hidden="true">pets</span>
            </div>
            <p class="text-ink-soft text-sm mb-8">
              Déjanos tu mensaje para iniciar tu proceso de adopción, registrar tu refugio o sumarte como voluntario en
              Bolivia.
            </p>
            <form class="space-y-5" @submit.prevent="sendContact" @reset="contactMsg = ''; contactError = ''">
              <div>
                <label class="block text-xs font-bold text-ink-soft uppercase tracking-wider mb-1" for="full-name">Nombre Completo</label>
                <div class="relative">
                  <span class="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px] pointer-events-none" aria-hidden="true">person</span>
                  <input
                    class="w-full rounded-xl border-brand-neutral text-sm focus:border-brand-primary focus:ring-brand-primary bg-white pl-11 pr-4 py-3"
                    id="full-name"
                    name="full-name"
                    v-model="contact.name"
                    required
                    maxlength="80"
                    placeholder="Ej: Patricia Mendoza"
                    type="text"
                  >
                </div>
              </div>
              <div>
                <label class="block text-xs font-bold text-ink-soft uppercase tracking-wider mb-1" for="phone">Número de Teléfono / WhatsApp</label>
                <div class="relative">
                  <span class="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px] pointer-events-none" aria-hidden="true">call</span>
                  <input
                    class="w-full rounded-xl border-brand-neutral text-sm focus:border-brand-primary focus:ring-brand-primary bg-white pl-11 pr-4 py-3"
                    id="phone"
                    name="phone"
                    v-model="contact.phone"
                    maxlength="20"
                    placeholder="Ej: +591 70000000"
                    type="tel"
                  >
                </div>
              </div>
              <div>
                <label class="block text-xs font-bold text-ink-soft uppercase tracking-wider mb-1" for="email">Correo Electrónico</label>
                <div class="relative">
                  <span class="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px] pointer-events-none" aria-hidden="true">mail</span>
                  <input
                    class="w-full rounded-xl border-brand-neutral text-sm focus:border-brand-primary focus:ring-brand-primary bg-white pl-11 pr-4 py-3"
                    id="email"
                    name="email"
                    v-model="contact.email"
                    required
                    placeholder="ejemplo@correo.com"
                    type="email"
                  >
                </div>
              </div>
              <div>
                <label class="block text-xs font-bold text-ink-soft uppercase tracking-wider mb-1" for="interest">Interés principal</label>
                <div class="relative">
                  <span class="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px] pointer-events-none" aria-hidden="true">tune</span>
                  <select
                    class="w-full appearance-none rounded-xl border-brand-neutral text-sm focus:border-brand-primary focus:ring-brand-primary bg-white pl-11 pr-10 py-3"
                    id="interest"
                    name="interest"
                    v-model="contact.interest"
                  >
                    <option>Quiero adoptar responsablemente</option>
                    <option>Soy un albergue / refugio y quiero registrarme</option>
                    <option>Quiero ser voluntario o casa de acogida</option>
                    <option>Apoyo y donaciones a refugios certificados</option>
                  </select>
                  <span class="material-symbols-outlined absolute right-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px] pointer-events-none" aria-hidden="true">expand_more</span>
                </div>
              </div>
              <div>
                <label class="block text-xs font-bold text-ink-soft uppercase tracking-wider mb-1" for="contact-message">Mensaje</label>
                <textarea
                  class="w-full rounded-xl border-brand-neutral text-sm focus:border-brand-primary focus:ring-brand-primary bg-white px-4 py-3"
                  id="contact-message"
                  name="message"
                  v-model="contact.message"
                  required
                  rows="4"
                  maxlength="500"
                  placeholder="Cuéntanos en qué podemos ayudarte (mínimo 10 caracteres)"
                ></textarea>
              </div>
              <p v-if="contactError" class="text-sm text-alert" role="alert">{{ contactError }}</p>
              <p v-if="contactMsg" class="text-sm font-semibold text-primary-deep" role="status">{{ contactMsg }}</p>
              <div class="pt-2 flex items-center gap-4">
                <button
                  class="px-7 py-3 rounded-xl bg-brand-primary text-brand-dark font-bold text-sm shadow-md hover:bg-primary-hover hover:-translate-y-0.5 transition-all duration-200 flex-1 sm:flex-none inline-flex items-center justify-center gap-2"
                  type="submit"
                >
                  <span class="material-symbols-outlined text-[18px]" aria-hidden="true">send</span>
                  Enviar Consulta
                </button>
                <button
                  class="px-6 py-3 rounded-xl bg-white border border-brand-neutral text-ink-soft font-semibold text-sm hover:bg-brand-neutral/25 transition-colors"
                  type="reset"
                >
                  Limpiar
                </button>
              </div>
            </form>
          </div>

          <div class="lg:col-span-6 flex flex-col items-center justify-center text-center" v-reveal data-reveal="right">
            <div class="relative max-w-md w-full">
              <div class="relative w-72 h-72 sm:w-80 sm:h-80 mx-auto rounded-full p-2 bg-gradient-to-tr from-brand-primary via-brand-secondary to-brand-secondary shadow-2xl">
                <img
                  src="/dogBlack.png"
                  alt="Mascota rescatada en brazos de un voluntario"
                  class="w-full h-full object-cover rounded-full"
                  loading="lazy"
                />
              </div>
              <div class="mt-8 bg-brand-bg-soft/50 rounded-2xl p-5 border border-brand-primary/15 max-w-sm mx-auto shadow-sm">
                <div class="flex items-center gap-2.5">
                  <span
                    class="w-9 h-9 rounded-xl bg-white text-brand-primary border border-brand-primary/20 flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <span class="material-symbols-outlined text-[20px]">verified_user</span>
                  </span>
                  <h4 class="font-bold text-brand-primary text-sm">Adopciones Seguras y Conscientes</h4>
                </div>
                <p class="text-xs text-ink-soft mt-3 leading-relaxed">
                  Validamos cada solicitud para proteger la vida, integridad y salud de cada mascota en Bolivia.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    </main>

    <!-- ══════════ FOOTER ══════════ -->
    <footer class="bg-brand-bg-soft/60 border-t border-brand-primary/15 pt-16 pb-12 text-ink-soft">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-brand-primary/20">
          <div class="lg:col-span-5 space-y-4">
            <router-link to="/" class="flex items-center gap-3" aria-label="MatchPet">
              <div class="w-10 h-10 rounded-xl bg-brand-primary flex items-center justify-center text-[#040404]">
                <svg class="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 13.5c-1.6 0-3 1.2-3 2.8 0 1.9 1.6 3.7 3 3.7s3-1.8 3-3.7c0-1.6-1.4-2.8-3-2.8zm-4.7-2.7c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm9.4 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-7.2-4.5c-1.2 0-2.2 1-2.2 2.2 0 1.2 1 2.2 2.2 2.2s2.2-1 2.2-2.2c0-1.2-1-2.2-2.2-2.2zm5 0c-1.2 0-2.2 1-2.2 2.2 0 1.2 1 2.2 2.2 2.2s2.2-1 2.2-2.2c0-1.2-1-2.2-2.2-2.2z"></path>
                </svg>
              </div>
              <span class="text-2xl font-black text-brand-primary font-display tracking-tight">MatchPet</span>
            </router-link>
            <p class="text-xs sm:text-sm text-ink-soft leading-relaxed max-w-sm">
              La plataforma tecnológica que une hogares amorosos con refugios certificados en Bolivia. Algoritmo de
              compatibilidad, cero devoluciones y seguimiento con amor.
            </p>

            <!-- Contacto con iconos (antes eran emojis) -->
            <ul class="space-y-2.5 text-xs sm:text-sm text-ink-soft font-medium pt-2">
              <li>
                <a href="mailto:contacto@matchpet.bo" class="group flex items-center gap-3 hover:text-brand-primary transition-colors">
                  <span class="w-8 h-8 rounded-lg bg-white border border-brand-primary/20 text-brand-primary flex items-center justify-center group-hover:bg-brand-primary group-hover:text-white transition-colors duration-200 shrink-0" aria-hidden="true">
                    <span class="material-symbols-outlined text-[17px]">mail</span>
                  </span>
                  contacto@matchpet.bo
                </a>
              </li>
              <li>
                <a href="tel:+59170890434" class="group flex items-center gap-3 hover:text-brand-primary transition-colors">
                  <span class="w-8 h-8 rounded-lg bg-white border border-brand-primary/20 text-brand-primary flex items-center justify-center group-hover:bg-brand-primary group-hover:text-white transition-colors duration-200 shrink-0" aria-hidden="true">
                    <span class="material-symbols-outlined text-[17px]">call</span>
                  </span>
                  +591 708-90434 / +591 650-38772
                </a>
              </li>
              <li class="flex items-center gap-3">
                <span class="w-8 h-8 rounded-lg bg-white border border-brand-primary/20 text-brand-primary flex items-center justify-center shrink-0" aria-hidden="true">
                  <span class="material-symbols-outlined text-[17px]">location_on</span>
                </span>
                La Paz • El Alto • Cochabamba • Santa Cruz
              </li>
            </ul>

            <!-- Redes sociales con SVG (antes eran "Ig/Fb/In") -->
            <div class="flex items-center gap-3 pt-3">
              <a
                v-for="social in socials"
                :key="social.name"
                :href="SOCIAL_URLS[social.name] || 'https://www.instagram.com/'"
                target="_blank"
                rel="noopener noreferrer"
                :aria-label="social.name"
                class="w-9 h-9 rounded-xl bg-white border border-brand-primary/20 text-brand-primary flex items-center justify-center hover:bg-brand-primary hover:text-white hover:-translate-y-0.5 transition-all duration-200"
              >
                <!-- INSERTAR ICONO MODERNO AQUÍ si prefieres otro set: svg oficial de la marca -->
                <svg class="w-[18px] h-[18px] fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path :d="social.path"></path>
                </svg>
              </a>
            </div>
          </div>

          <div class="lg:col-span-3 space-y-3">
            <h4 class="text-xs font-bold uppercase tracking-wider text-brand-primary">Plataforma</h4>
            <ul class="space-y-2 text-xs sm:text-sm text-ink-soft">
              <li><router-link to="/registro" class="hover:text-brand-primary transition">Quiero adoptar</router-link></li>
              <li><router-link to="/registro-refugio" class="hover:text-brand-primary transition">Registrar mi refugio</router-link></li>
              <li><router-link to="/login" class="hover:text-brand-primary transition">Iniciar sesión</router-link></li>
              <li><a href="#como-funciona" class="hover:text-brand-primary transition">Cómo funciona</a></li>
              <li><a href="#beneficios" class="hover:text-brand-primary transition">Beneficios</a></li>
            </ul>
          </div>

          <div class="lg:col-span-2 space-y-3">
            <h4 class="text-xs font-bold uppercase tracking-wider text-brand-primary">Navegación</h4>
            <ul class="space-y-2 text-xs sm:text-sm text-ink-soft">
              <li><a href="#hero" class="hover:text-brand-primary transition">Inicio</a></li>
              <li><a href="#empresa" class="hover:text-brand-primary transition">Sobre Nosotros</a></li>
              <li><a href="#discovery" class="hover:text-brand-primary transition">Descúbrelos</a></li>
              <li><a href="#testimonios" class="hover:text-brand-primary transition">Casos de Éxito</a></li>
              <li><a href="#contacto" class="hover:text-brand-primary transition">Contacto</a></li>
            </ul>
          </div>

         
        </div>

        <div class="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-ink-soft gap-4">
          <p class="flex items-center gap-1.5">
            © 2026 MatchPet. Todos los derechos reservados. Hecho con
            <span class="material-symbols-outlined text-[15px] text-brand-primary align-middle" style="font-variation-settings: 'FILL' 1" aria-label="amor">favorite</span>
            para las mascotas.
          </p>
          <div class="flex flex-wrap justify-center gap-6">
            <a href="mailto:contacto@matchpet.bo?subject=Pol%C3%ADticas%20de%20privacidad" class="hover:underline">Políticas de Privacidad</a>
            <a href="mailto:contacto@matchpet.bo?subject=T%C3%A9rminos%20de%20adopci%C3%B3n" class="hover:underline">Términos de Adopción</a>
            <a href="mailto:contacto@matchpet.bo?subject=Seguridad" class="hover:underline">Seguridad</a>
          </div>
        </div>
      </div>
    </footer>

    <!-- ══════════ MODAL: SOBRE LA LEY 700 ══════════ -->
    <Teleport to="body">
      <Transition name="modal">
        <div
          v-if="showLey700"
          class="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ley700-title"
        >
          <!-- Backdrop -->
          <div
            class="absolute inset-0 bg-brand-dark/60 backdrop-blur-sm"
            aria-hidden="true"
            @click="closeLey700"
          ></div>

          <!-- Panel -->
          <div
            ref="modalPanel"
            class="mp-modal-panel relative w-full sm:max-w-2xl max-h-[92vh] sm:max-h-[86vh] flex flex-col bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl ring-1 ring-brand-primary/20 overflow-hidden focus:outline-none"
            tabindex="-1"
          >
            <!-- Cabecera -->
            <div class="relative px-6 sm:px-8 pt-6 pb-5 bg-gradient-to-br from-brand-primary to-brand-secondary text-white shrink-0">
              <div class="absolute inset-0 paw-pattern opacity-[0.08]" aria-hidden="true"></div>
              <button
                type="button"
                class="absolute top-4 right-4 w-9 h-9 rounded-xl bg-white/15 hover:bg-white/30 flex items-center justify-center transition-colors duration-200"
                aria-label="Cerrar"
                @click="closeLey700"
              >
                <span class="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
              </button>

              <div class="relative flex items-start gap-4 pr-10">
                <span
                  class="w-12 h-12 rounded-2xl bg-white/15 ring-1 ring-white/25 flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <span class="material-symbols-outlined text-[26px]">gavel</span>
                </span>
                <div>
                  <span class="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-brand-secondary mb-1.5">
                    <span class="material-symbols-outlined text-[14px]" aria-hidden="true">verified</span>
                    Legislación de Bolivia
                  </span>
                  <h3 id="ley700-title" class="text-lg sm:text-2xl font-black font-display leading-tight">
                    Ley 700 de Protección y Defensa a la Vida de los Animales
                  </h3>
                </div>
              </div>
            </div>

            <!-- Contenido -->
            <div class="px-6 sm:px-8 py-6 overflow-y-auto overscroll-contain">
              <p class="text-sm text-ink-soft leading-relaxed">
                La <strong class="text-brand-dark">Ley Nº 700</strong> es el marco normativo boliviano que establece las
                reglas de protección y defensa de la vida de los animales domésticos y de compañía. MatchPet existe
                para operarla en el día a día: cada adopción pasa por un proceso ordenado, evaluado y documentado que
                reduce el abandono y las devoluciones.
              </p>

              <h4 class="mt-6 mb-3 text-xs font-bold uppercase tracking-wider text-brand-primary">¿Qué establece?</h4>
              <ul class="space-y-3">
                <li
                  v-for="item in ley700Points"
                  :key="item.title"
                  class="flex gap-3 rounded-2xl border border-brand-primary/15 bg-brand-bg-soft/50 p-4"
                >
                  <span
                    class="w-9 h-9 rounded-xl bg-white ring-1 ring-brand-primary/30 text-brand-primary flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <span class="material-symbols-outlined text-[20px]">{{ item.icon }}</span>
                  </span>
                  <div>
                    <h5 class="text-sm font-bold text-brand-dark">{{ item.title }}</h5>
                    <p class="text-xs text-ink-soft mt-0.5 leading-relaxed">{{ item.text }}</p>
                  </div>
                </li>
              </ul>

              <div class="mt-6 rounded-2xl border border-brand-primary/30 bg-brand-bg-soft/60 p-4 flex gap-3">
                <span class="material-symbols-outlined text-brand-primary text-[20px] shrink-0" aria-hidden="true">pets</span>
                <p class="text-xs text-ink-soft leading-relaxed">
                  En MatchPet cada adopción incluye un <strong>compromiso firmado</strong> por parte del adoptante, un
                  seguimiento post-adopción y el apoyo de refugios verificados. Si una mascota no puede seguir con
                  su familia, el proceso de devolución es guiado — nunca improvisado.
                </p>
              </div>
            </div>

            <!-- Pie -->
            <div class="px-6 sm:px-8 py-4 border-t border-brand-primary/15 bg-brand-bg-soft/50 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 shrink-0">
              <button
                type="button"
                class="w-full sm:w-auto inline-flex justify-center items-center gap-2 px-5 py-2.5 rounded-xl border border-brand-primary/20 bg-white text-brand-primary text-sm font-semibold hover:bg-brand-bg-soft/50 transition-colors duration-200"
                @click="closeLey700"
              >
                Cerrar
              </button>
              <a
                :href="LEY700_URL"
                target="_blank"
                rel="noopener noreferrer"
                class="w-full sm:w-auto inline-flex justify-center items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-primary text-brand-dark text-sm font-semibold shadow-md shadow-brand-primary/25 hover:bg-primary-hover hover:-translate-y-0.5 transition-all duration-200"
              >
                <span class="material-symbols-outlined text-[18px]" aria-hidden="true">gavel</span>
                Consultar texto oficial
                <span class="material-symbols-outlined text-[16px]" aria-hidden="true">open_in_new</span>
              </a>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { validateEmail, validateName, validatePhone } from '../utils/validators'

/* ═══════════════════════════════════════════════════════════
   CONFIGURACIÓN
   ═══════════════════════════════════════════════════════════ */
const LEY700_URL = 'https://www.fiscalia.gob.bo/marco-legal/leyes/ley-n-700'

/* ═══════════════════════════════════════════════════════════
   ESTADO DE UI
   ═══════════════════════════════════════════════════════════ */
const isScrolled = ref(false)
const isMobileMenuOpen = ref(false)
const activeSection = ref('hero')
const showLey700 = ref(false)
const activeCategory = ref('perros')
const modalPanel = ref(null)

/* ═══════════════════════════════════════════════════════════
   CONTENIDO
   ═══════════════════════════════════════════════════════════ */
const navLinks = [
  { target: 'hero', label: 'Inicio', icon: 'home' },
  { target: 'empresa', label: 'Nosotros', icon: 'info' },
  { target: 'como-funciona', label: '¿Cómo funciona?', icon: 'route' },
  { target: 'discovery', label: 'Descúbrelos', icon: 'pets' },
  { target: 'contacto', label: 'Contacto', icon: 'mail' },
]

const pillars = [
  {
    icon: 'psychology',
    title: 'Match Inteligente',
    text: 'Algoritmo ponderado: Espacio (40%), Tiempo (40%) y Experiencia (20%) para adopciones conscientes.',
    bg: 'bg-brand-bg-soft/60',
    textColor: 'text-brand-primary',
  },
  {
    icon: 'install_mobile',
    title: '100% PWA Móvil',
    text: 'App Web Progresiva ultraligera. Funciona sin ocupar almacenamiento, incluso con conexión lenta.',
    bg: 'bg-brand-bg-soft/70',
    textColor: 'text-brand-primary',
  },
  {
    icon: 'volunteer_activism',
    title: 'Adopción Responsable',
    text: 'En sintonía con la Ley 700 de Bolivia. Cero devoluciones y seguimiento continuo.',
    bg: 'bg-brand-bg-soft/50',
    textColor: 'text-brand-primary',
  },
]

const valueProps = [
  {
    icon: 'tune',
    title: 'Algoritmo Ponderado',
    text: 'Cruce inteligente de vivienda, tiempo y experiencia previa.',
    card: 'bg-brand-bg-soft/70',
    border: 'border-brand-secondary/60',
    iconBg: 'bg-white',
    iconText: 'text-brand-primary',
    action: 'anchor',
    href: '#como-funciona',
  },
  {
    icon: 'gavel',
    title: 'Impacto Social & Ley 700',
    text: 'Desahogo operativo a voluntarios y tenencia responsable.',
    card: 'bg-brand-bg-soft/50',
    border: 'border-brand-primary/20',
    iconBg: 'bg-white',
    iconText: 'text-brand-primary',
    action: 'ley700',
  },
]

const steps = [
  {
    number: '1',
    icon: 'person_edit',
    title: 'Registra tu perfil',
    text: 'Crea tu cuenta y responde el cuestionario de vida: espacio, presupuesto, vivienda y rutina.',
    bg: 'bg-brand-primary shadow-brand-primary/30',
  },
  {
    number: '2',
    icon: 'manage_search',
    title: 'Encuentra tus matches',
    text: 'El algoritmo ponderado 40/40/20 cruza tu estilo de vida con cada mascota disponible.',
    bg: 'bg-brand-secondary shadow-brand-secondary/30',
  },
  {
    number: '3',
    icon: 'handshake',
    title: 'Conecta con refugios',
    text: 'Coordina visitas, conoce en persona y comparte tu compromiso bajo la Ley 700.',
    bg: 'bg-brand-primary shadow-brand-primary/30',
  },
  {
    number: '4',
    icon: 'health_and_safety',
    title: 'Adopta y sigue acompañado',
    text: 'Monitoreo médico, etológico y de adaptación para garantizar cero devoluciones.',
    bg: 'bg-brand-primary shadow-brand-primary/30',
  },
]

const benefits = [
  {
    icon: 'tune',
    title: 'Algoritmo ponderado 40/40/20',
    text: 'Compatibilidad medida por espacio, tiempo y experiencia previa real.',
    bg: 'bg-brand-bg-soft',
    textColor: 'text-brand-primary',
  },
  {
    icon: 'home_work',
    title: 'Evaluación digital de hogares',
    text: 'Validamos cada solicitud para proteger la vida y salud de cada mascota.',
    bg: 'bg-brand-bg-soft',
    textColor: 'text-brand-primary',
  },
  {
    icon: 'visibility',
    title: "Visibilidad a animales 'invisibles'",
    text: 'Prioridad para adultos, mestizos y mascotas con requerimientos especiales.',
    bg: 'bg-brand-bg-soft',
    textColor: 'text-brand-primary',
  },
  {
    icon: 'assignment_turned_in',
    title: 'Compromiso Ley 700',
    text: 'Firma digital de compromiso bajo la legislación boliviana contra el maltrato.',
    bg: 'bg-brand-bg-soft',
    textColor: 'text-brand-primary',
  },
  {
    icon: 'verified_user',
    title: 'Refugios verificados',
    text: 'Gestión centralizada con albergues certificados en las 4 ciudades principales.',
    bg: 'bg-brand-bg-soft',
    textColor: 'text-brand-primary',
  },
  {
    icon: 'offline_bolt',
    title: 'PWA ultraligera y offline',
    text: 'Usa la app sin instalar nada, incluso con conexión débil o nula.',
    bg: 'bg-brand-bg-soft',
    textColor: 'text-brand-primary',
  },
]

const categories = [
  { id: 'perros', label: 'Perros', icon: 'pets' },
  { id: 'gatos', label: 'Gatos', icon: 'pets' },
  { id: 'otros', label: 'Otros', icon: 'cruelty_free' },
]

/* ── Fichas de "Descúbrelos" ──────────────────────────────
   NOTA: la sub-métrica "Dificultad de crianza" fue eliminada.
   Cada perfil muestra 2 rasgos: Necesidad de ejercicio y
   Convivencia con niños. */
const pets = [
  // ── PERROS ──
  {
    id: 'labrador',
    especie: 'perros',
    name: 'Labrador',
    img: '/descubrelos/labrador.jpg',
    alt: 'Perro labrador de pelaje claro descansando en un sofá',
    size: 'Grande',
    tags: ['Cariñoso', 'Sociable', 'Fácil de entrenar'],
    traits: [
      { label: 'Necesidad de ejercicio', value: 'Alto', pct: 85 },
      { label: 'Convivencia con niños', value: 'Muy alto', pct: 95 },
    ],
    text: 'Noble y amistoso, se lleva bien con todos. Ideal para familias activas con patio o espacio para jugar.',
  },
  {
    id: 'golden',
    especie: 'perros',
    name: 'Golden Retriever',
    img: '/descubrelos/golden.jpg',
    alt: 'Cachorro golden retriever caminando sobre un camino de piedra',
    size: 'Grande',
    tags: ['Dócil', 'Paciente', 'Leal'],
    traits: [
      { label: 'Necesidad de ejercicio', value: 'Alto', pct: 80 },
      { label: 'Convivencia con niños', value: 'Muy alto', pct: 95 },
    ],
    text: 'Paciente, inteligente y muy apegado a su familia. Un compañero perfecto para niños y adultos mayores.',
  },
  {
    id: 'beagle',
    especie: 'perros',
    name: 'Beagle',
    img: '/descubrelos/beagle.jpg',
    alt: 'Cachorro beagle de ojos expresivos con collar',
    size: 'Mediano',
    tags: ['Curioso', 'Alegre', 'Olfato fino'],
    traits: [
      { label: 'Necesidad de ejercicio', value: 'Moderado', pct: 65 },
      { label: 'Convivencia con niños', value: 'Alto', pct: 85 },
    ],
    text: 'Alegre y juguetón, le encanta explorar. Se adapta bien a casas y departamentos si sale a pasear a diario.',
  },
  {
    id: 'criollo',
    especie: 'perros',
    name: 'Mestizo criollo',
    img: '/descubrelos/mestizo.jpg',
    alt: 'Perro mestizo de pelaje dorado sentado junto a una ventana',
    size: 'Mediano',
    tags: ['Resistente', 'Agradecido', 'Adaptable'],
    traits: [
      { label: 'Necesidad de ejercicio', value: 'Moderado', pct: 60 },
      { label: 'Convivencia con niños', value: 'Alto', pct: 85 },
    ],
    text: 'Los mestizos son los más abandonados y los más agradecidos. Fuertes, sanos y con un carácter único.',
  },

  // ── GATOS ──
  {
    id: 'siames',
    especie: 'gatos',
    name: 'Siamés',
    img: '/descubrelos/siames.jpg',
    alt: 'Gato siamés de ojos azules mirando a la cámara',
    size: 'Mediano',
    tags: ['Comunicativo', 'Inteligente', 'Apegado'],
    traits: [
      { label: 'Necesidad de ejercicio', value: 'Alto', pct: 80 },
      { label: 'Convivencia con niños', value: 'Alto', pct: 80 },
    ],
    text: 'Curioso y muy conversador. Necesita compañía y juegos para sentirse feliz en casa.',
  },
  {
    id: 'naranja',
    especie: 'gatos',
    name: 'Atigrado naranja',
    img: '/descubrelos/naranja.jpg',
    alt: 'Gato atigrado de color naranja claro recostado',
    size: 'Mediano',
    tags: ['Mimoso', 'Tranquilo', 'Sociable'],
    traits: [
      { label: 'Necesidad de ejercicio', value: 'Moderado', pct: 55 },
      { label: 'Convivencia con niños', value: 'Muy alto', pct: 90 },
    ],
    text: 'Cariñoso y relajado, disfruta de las caricias y de dormir al sol. Excelente con los niños.',
  },
  {
    id: 'gris',
    especie: 'gatos',
    name: 'Gato gris',
    img: '/descubrelos/gris.jpg',
    alt: 'Gato gris de ojos verdes sentado sobre el pasto',
    size: 'Mediano',
    tags: ['Sereno', 'Independiente', 'Limpio'],
    traits: [
      { label: 'Necesidad de ejercicio', value: 'Moderado', pct: 50 },
      { label: 'Convivencia con niños', value: 'Alto', pct: 75 },
    ],
    text: 'Tranquilo y elegante, se acostumbra rápido a la rutina del hogar. Ideal para departamentos.',
  },
  {
    id: 'persa',
    especie: 'gatos',
    name: 'Persa',
    img: '/descubrelos/persa.jpg',
    alt: 'Gatito persa de pelaje blanco y ojos azules',
    size: 'Mediano',
    tags: ['Sereno', 'Dulce', 'Hogareño'],
    traits: [
      { label: 'Necesidad de ejercicio', value: 'Bajo', pct: 30 },
      { label: 'Convivencia con niños', value: 'Medio', pct: 55 },
    ],
    text: 'Dulce y tranquilo, de pelaje largo que pide cepillado frecuente. Prefiere ambientes calmados.',
  },

  // ── OTROS ──
  {
    id: 'conejo',
    especie: 'otros',
    name: 'Conejo enano',
    img: '/descubrelos/conejo.jpg',
    alt: 'Conejo enano de pelaje claro sobre el pasto',
    size: 'Pequeño',
    tags: ['Tierno', 'Activo', 'Sociable'],
    traits: [
      { label: 'Necesidad de ejercicio', value: 'Moderado', pct: 60 },
      { label: 'Convivencia con niños', value: 'Alto', pct: 80 },
    ],
    text: 'Dulce y curioso, necesita espacio para saltar y mucha verdura fresca. Ideal con niños que lo traten con suavidad.',
  },
  {
    id: 'cuy',
    especie: 'otros',
    name: 'Cuy de compañía',
    img: '/descubrelos/cuy.jpg',
    alt: 'Cuy de pelaje anaranjado entre paja',
    size: 'Pequeño',
    tags: ['Amigable', 'Simpático', 'Tranquilo'],
    traits: [
      { label: 'Necesidad de ejercicio', value: 'Bajo', pct: 35 },
      { label: 'Convivencia con niños', value: 'Alto', pct: 85 },
    ],
    text: 'Pequeño, tranquilo y muy sociable. Se comunica con chillidos suaves y disfruta de la compañía diaria.',
  },
]

const SOCIAL_URLS = { Instagram: 'https://www.instagram.com/', Facebook: 'https://www.facebook.com/', LinkedIn: 'https://www.linkedin.com/' }
const socials = [
  {
    name: 'Instagram',
    path: 'M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.8 3.8 0 01-1.38-.9 3.8 3.8 0 01-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16zm0 1.98c-3.14 0-3.51.01-4.75.07-1.15.05-1.77.24-2.19.4-.55.21-.94.47-1.35.88-.41.41-.67.8-.88 1.35-.16.42-.35 1.04-.4 2.19-.06 1.24-.07 1.61-.07 4.75s.01 3.51.07 4.75c.05 1.15.24 1.77.4 2.19.21.55.47.94.88 1.35.41.41.8.67 1.35.88.42.16 1.04.35 2.19.4 1.24.06 1.61.07 4.75.07s3.51-.01 4.75-.07c1.15-.05 1.77-.24 2.19-.4.55-.21.94-.47 1.35-.88.41-.41.67-.8.88-1.35.16-.42.35-1.04.4-2.19.06-1.24.07-1.61.07-4.75s-.01-3.51-.07-4.75c-.05-1.15-.24-1.77-.4-2.19a3.6 3.6 0 00-.88-1.35 3.6 3.6 0 00-1.35-.88c-.42-.16-1.04-.35-2.19-.4-1.24-.06-1.61-.07-4.75-.07zm0 3.37a4.49 4.49 0 110 8.98 4.49 4.49 0 010-8.98zm0 7.4a2.91 2.91 0 100-5.82 2.91 2.91 0 000 5.82zm5.72-7.6a1.05 1.05 0 11-2.1 0 1.05 1.05 0 012.1 0z',
  },
  {
    name: 'Facebook',
    path: 'M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.77-3.91 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.45 2.91h-2.33V22c4.78-.76 8.44-4.92 8.44-9.94z',
  },
  {
    name: 'LinkedIn',
    path: 'M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05a3.74 3.74 0 013.37-1.85c3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.07 2.07 0 110-4.13 2.07 2.07 0 010 4.13zM7.12 20.45H3.55V9h3.57v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0z',
  },
]

const commitments = [
  { icon: 'cake', title: '10 a 15 años', text: 'de compañía puede darte un perro. Adoptar es pensar a largo plazo.' },
  { icon: 'pets', title: '15 a 20 años', text: 'puede vivir un gato doméstico: será parte de tu familia por mucho tiempo.' },
  { icon: 'home', title: 'Un hogar para siempre', text: 'Adoptar significa nunca abandonar. Si algo cambia, buscamos una solución juntos.' },
  { icon: 'vaccines', title: 'Salud al día', text: 'Vacunas, desparasitación y control veterinario cada año para que viva sano.' },
]

const testimonials = [
  {
    initials: 'VR',
    name: 'Valeria Rojas',
    role: 'Adoptante · La Paz',
    grad: 'bg-gradient-to-tr from-brand-primary to-brand-secondary',
    text: '"Gracias al match del 94% encontré a Bruno, un mestizo adulto que nadie quería. Hoy es mi compañero de viajes y de vida. El seguimiento post-adopción hizo toda la diferencia."',
  },
  {
    initials: 'PA',
    name: 'Refugio Pata de Ayuda',
    role: 'Albergue aliado · El Alto',
    grad: 'bg-brand-primary',
    text: '"Pasamos de adoptar por redes sociales a un proceso ordenado y humano. Las devoluciones cayeron a cero y encontramos hogar para los perritos que llevaban años con nosotros."',
  },
  {
    initials: 'MS',
    name: 'Marco Salazar',
    role: 'Voluntario · Santa Cruz',
    grad: 'bg-brand-primary',
    text: '"Como voluntario, la plataforma me permitió dar visibilidad a los casos especiales. Hoy \'Luna\' vive con una familia maravillosa que fue evaluada y preparada para recibirla."',
  },
]

const ley700Points = [
  {
    icon: 'gavel',
    title: 'Marco legal de protección animal',
    text: 'La Ley Nº 700 fija las reglas de protección y defensa de la vida de los animales domésticos y de compañía en Bolivia.',
  },
  {
    icon: 'block',
    title: 'Fin del maltrato y la crueldad',
    text: 'Sanciona el trato cruel, el abandono y las prácticas que ponen en riesgo la integridad física o emocional del animal.',
  },
  {
    icon: 'home',
    title: 'Tenencia responsable',
    text: 'La persona adoptante asume al animal como ser vivo que requiere cuidado, alimentación, atención veterinaria y compañía.',
  },
  {
    icon: 'volunteer_activism',
    title: 'Compromiso de largo plazo',
    text: 'Cada adopción debe entenderse como un compromiso de por vida, con canales de retorno responsable si el vínculo no puede sostenerse.',
  },
  {
    icon: 'domain_add',
    title: 'Rol de refugios y albergues',
    text: 'Los establecimientos de resguardo animal deben operar bajo condiciones de bienestar animal, registro y trazabilidad de cada animal.',
  },
]

/* ═══════════════════════════════════════════════════════════
   COMPUTADOS
   ═══════════════════════════════════════════════════════════ */
const visiblePets = computed(() => pets.filter((p) => p.especie === activeCategory.value))

/* ═══════════════════════════════════════════════════════════
   MODAL LEY 700
   ═══════════════════════════════════════════════════════════ */
const openLey700 = () => {
  showLey700.value = true
  isMobileMenuOpen.value = false
}

const closeLey700 = () => {
  showLey700.value = false
}

const closeMobileMenu = () => {
  isMobileMenuOpen.value = false
}

/* Bloquea el scroll del body mientras el modal o el menú móvil están abiertos */
const syncBodyScroll = () => {
  if (typeof document === 'undefined') return
  document.body.style.overflow = showLey700.value || isMobileMenuOpen.value ? 'hidden' : ''
}

watch(showLey700, (isOpen) => {
  syncBodyScroll()
  if (isOpen) {
    nextTick(() => {
      if (modalPanel.value) modalPanel.value.focus()
    })
  }
})

watch(isMobileMenuOpen, syncBodyScroll)

/* Cierra con la tecla Escape */
const onKeydown = (event) => {
  if (event.key !== 'Escape') return
  if (showLey700.value) closeLey700()
  else if (isMobileMenuOpen.value) closeMobileMenu()
}

/* ═══════════════════════════════════════════════════════════
   ANIMACIONES AL HACER SCROLL (IntersectionObserver nativo)
   ═══════════════════════════════════════════════════════════ */
const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

let revealObserver = null
let sectionObserver = null

const getRevealObserver = () => {
  if (revealObserver) return revealObserver
  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-revealed')
        revealObserver.unobserve(entry.target)
      })
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
  )
  return revealObserver
}

/* Directiva `v-reveal`: el valor opcional es el retardo en ms. */
const vReveal = {
  mounted(el, binding) {
    el.classList.add('mp-reveal')
    const delay = binding.value
    if (typeof delay === 'number' && delay > 0) {
      el.style.setProperty('--mp-reveal-delay', delay + 'ms')
    }
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      el.classList.add('is-revealed')
      return
    }
    getRevealObserver().observe(el)
  },
  unmounted(el) {
    if (revealObserver) revealObserver.unobserve(el)
  },
}

/* ═══════════════════════════════════════════════════════════
   SCROLL: SOMBRA DEL NAVBAR + SECCIÓN ACTIVA
   ═══════════════════════════════════════════════════════════ */
const onScroll = () => {
  isScrolled.value = window.scrollY > 8
}

/* ═══════════════════════════════════════════════════════════
   CICLO DE VIDA
   ═══════════════════════════════════════════════════════════ */
const loggedOutMsg = ref(false)

// Formulario de contacto: abre el correo del usuario con la consulta ya redactada (no hay backend de mensajes).
const contact = reactive({ name: '', phone: '', email: '', interest: 'Quiero adoptar responsablemente', message: '' })
const contactMsg = ref('')
const contactError = ref('')
function sendContact() {
  contactMsg.value = ''
  contactError.value = ''
  const nameErr = validateName(contact.name, 'El nombre')
  const emailErr = validateEmail(contact.email)
  const phoneErr = contact.phone.trim() ? validatePhone(contact.phone) : ''
  const msgErr = contact.message.trim().length < 10 ? 'El mensaje debe tener al menos 10 caracteres.' : ''
  if (nameErr || emailErr || phoneErr || msgErr) {
    contactError.value = nameErr || emailErr || phoneErr || msgErr
    return
  }
  const body = `Nombre: ${contact.name.trim()}\nTeléfono: ${contact.phone.trim() || '—'}\nCorreo: ${contact.email.trim()}\nInterés: ${contact.interest}\n\n${contact.message.trim()}`
  window.location.href = `mailto:contacto@matchpet.bo?subject=${encodeURIComponent('Consulta desde MatchPet')}&body=${encodeURIComponent(body)}`
  contactMsg.value = 'Abrimos tu aplicación de correo con la consulta lista para enviar. ¡Gracias por escribirnos!'
}

onMounted(() => {
  try {
    if (sessionStorage.getItem('loggedOut')) {
      sessionStorage.removeItem('loggedOut')
      loggedOutMsg.value = true
      setTimeout(() => (loggedOutMsg.value = false), 3500)
    }
  } catch (_) { /* sessionStorage no disponible */ }
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKeydown)
  onScroll()

  /* Marca la sección visible en el navbar (scroll-spy) */
  if (typeof IntersectionObserver !== 'undefined') {
    sectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible.length) activeSection.value = visible[0].target.id
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: [0, 0.15, 0.5, 1] }
    )
    navLinks.forEach((link) => {
      const el = document.getElementById(link.target)
      if (el) sectionObserver.observe(el)
    })
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKeydown)
  if (revealObserver) revealObserver.disconnect()
  if (sectionObserver) sectionObserver.disconnect()
  if (typeof document !== 'undefined') document.body.style.overflow = ''
})
</script>

<style scoped>
/* ── Menú móvil ───────────────────────────────────────────── */
.mp-menu-enter-active,
.mp-menu-leave-active {
  transition: opacity 0.22s ease, transform 0.22s ease;
}
.mp-menu-enter-from,
.mp-menu-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* ── Overlay del menú móvil ───────────────────────────────── */
.mp-overlay-enter-active,
.mp-overlay-leave-active {
  transition: opacity 0.22s ease;
}
.mp-overlay-enter-from,
.mp-overlay-leave-to {
  opacity: 0;
}

/* ── Filtro de tarjetas "Descúbrelos" ─────────────────────── */
.pet-enter-active,
.pet-leave-active,
.pet-move {
  transition: opacity 0.35s ease, transform 0.35s ease;
}
.pet-enter-from {
  opacity: 0;
  transform: translateY(18px) scale(0.97);
}
.pet-leave-to {
  opacity: 0;
  transform: scale(0.97);
}
.pet-leave-active {
  position: absolute;
  visibility: hidden;
}

/* ── Modal Ley 700 ────────────────────────────────────────── */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.25s ease;
}
.modal-enter-active .mp-modal-panel,
.modal-leave-active .mp-modal-panel {
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
.modal-enter-from .mp-modal-panel,
.modal-leave-to .mp-modal-panel {
  opacity: 0;
  transform: translateY(28px) scale(0.97);
}

@media (prefers-reduced-motion: reduce) {
  .mp-menu-enter-active,
  .mp-menu-leave-active,
  .mp-overlay-enter-active,
  .mp-overlay-leave-active,
  .pet-enter-active,
  .pet-leave-active,
  .pet-move,
  .modal-enter-active,
  .modal-leave-active,
  .modal-enter-active .mp-modal-panel,
  .modal-leave-active .mp-modal-panel {
    transition: none !important;
  }
}
</style>
