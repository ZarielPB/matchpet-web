import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import './assets/main.css'
import router from './router'
import { vInputFilter, vNoClip, vModal } from './directives/inputGuards'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.directive('input-filter', vInputFilter)
app.directive('no-clip', vNoClip)
app.directive('modal', vModal)

app.mount('#app')