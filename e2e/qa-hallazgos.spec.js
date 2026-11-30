import { test, expect } from '@playwright/test'
import creds from './credentials.json' with { type: 'json' }
import { dismissWelcome, login } from './helpers.js'

// Revisión QA: regresiones de los hallazgos corregidos (no crean datos).
test.describe('QA: validaciones y comportamiento', () => {
  test('registro de adoptante: rechaza nombre con números, teléfono con letras y exige los términos', async ({ page }) => {
    await page.goto('/registro')
    // máscaras: los números no entran al nombre ni las letras al teléfono
    await page.locator('#nombre').pressSequentially('Juan123')
    await expect(page.locator('#nombre')).toHaveValue('Juan')
    await page.locator('#celular').pressSequentially('7a1b2')
    await expect(page.locator('#celular')).toHaveValue('712')
    await page.locator('#correo').fill('qa.validacion@matchpet.test')
    await page.locator('input[type=password]').nth(0).fill('Clave-Segura-1')
    await page.locator('input[type=password]').nth(1).fill('Clave-Segura-1')
    await page.locator('form button[type=submit]').click()
    await expect(page.getByText(/sin código de país/i)).toBeVisible()
    await expect(page.getByText(/aceptar los términos/i)).toBeVisible()
    await expect(page).toHaveURL(/registro/)
  })

  test('registro de refugio: exige aceptar la declaración y valida el teléfono', async ({ page }) => {
    await page.goto('/registro-refugio')
    await page.locator('#resp_name').fill('Responsable Prueba')
    await page.locator('#resp_phone').fill('123456789012')
    await page.locator('#shelter_name').fill('Refugio de prueba')
    await expect(page.locator('#shelter_city option')).toHaveText(['Ciudad', 'La Paz', 'El Alto', 'Cochabamba', 'Santa Cruz'])
    await page.locator('#shelter_city').selectOption({ index: 1 })
    await page.locator('#shelter_address').fill('Calle Falsa 123')
    await page.locator('#shelter_email').fill('qa.refugio@matchpet.test')
    await page.locator('input[type=password]').nth(0).fill('Clave-Segura-1')
    await page.locator('input[type=password]').nth(1).fill('Clave-Segura-1')
    await page.locator('form button[type=submit]').click()
    await expect(page.getByText(/sin código de país/i)).toBeVisible()
    await expect(page.getByText(/aceptar la declaración/i)).toBeVisible()
    await expect(page).toHaveURL(/registro-refugio/)
  })

  test('una ruta inexistente muestra la página 404 en lugar de redirigir en silencio', async ({ page }) => {
    await page.goto('/esta-ruta-no-existe')
    await expect(page.getByRole('heading', { name: /Página no encontrada/i })).toBeVisible()
    await expect(page).toHaveURL(/esta-ruta-no-existe/)
  })

  test('login: etiqueta en español sin opciones muertas y el error no persiste al volver', async ({ page }) => {
    await page.goto('/login')
    await expect(page.getByText('Sign Up')).toHaveCount(0)
    await expect(page.getByText('Recordarme')).toHaveCount(0)
    await page.locator('input[type=email]').fill('nadie@matchpet.test')
    await page.locator('input[type=password]').first().fill('clave-incorrecta')
    await page.locator('form button[type=submit]').click()
    await expect(page.getByText(/incorrectos/i)).toBeVisible()
    await page.goto('/registro')
    await page.getByRole('link', { name: /Iniciar Sesión/i }).first().click()
    await expect(page.getByText(/incorrectos/i)).toHaveCount(0)
  })

  test('tras el login vuelve a la pantalla que se había pedido', async ({ page }) => {
    await page.goto('/favoritos')
    await expect(page).toHaveURL(/login\?redirect=\/favoritos/)
    await page.locator('input[type=email]').fill(creds.adoptante.email)
    await page.locator('input[type=password]').first().fill(creds.adoptante.password)
    await page.locator('form button[type=submit]').click()
    await page.waitForURL(/favoritos/, { timeout: 30_000 })
    await dismissWelcome(page)
  })

  test('visitante: el botón de solicitar lleva al login y no es un botón muerto', async ({ page }) => {
    await page.goto('/catalogo')
    await page.locator('article').first().click()
    const link = page.getByRole('link', { name: /Inicia sesión para solicitar/i })
    await expect(link).toBeVisible()
    await link.click()
    await expect(page).toHaveURL(/login\?redirect=/)
  })

  test('formulario de contacto: valida antes de abrir el correo', async ({ page }) => {
    await page.goto('/')
    await page.locator('#email').fill('ana@matchpet.test')
    await page.locator('#full-name').pressSequentially('Ana9')
    await expect(page.locator('#full-name')).toHaveValue('Ana')
    await page.locator('#phone').fill('12')
    await page.locator('#contact-message').fill('Quiero adoptar un perro')
    await page.getByRole('button', { name: /Enviar Consulta/i }).click()
    await expect(page.getByText(/sin código de país/i)).toBeVisible()
  })

  test('cerrar sesión limpia el estado: el siguiente usuario no ve datos del anterior', async ({ page }) => {
    await page.goto('/login')
    await page.locator('input[type=email]').fill(creds.adoptante.email)
    await page.locator('input[type=password]').first().fill(creds.adoptante.password)
    await page.locator('form button[type=submit]').click()
    await page.waitForURL(/catalogo|dashboard/, { timeout: 30_000 })
    await dismissWelcome(page)
    await page.goto('/adoptante/dashboard')
    await dismissWelcome(page)
    await page.getByRole('button', { name: /Cerrar sesión/i }).first().click()
    await page.waitForURL('**/', { timeout: 15_000 })
    await page.goto('/favoritos')
    await expect(page).toHaveURL(/login/)
  })
})

// Segunda revisión QA: máscaras de entrada, listas cerradas y teclado.
test.describe('QA 2: entradas, listas y accesibilidad', () => {
  test('contraseñas: no se copian ni se pega en la confirmación', async ({ page }) => {
    await page.goto('/registro')
    const blocked = (sel, type) => page.locator(sel).evaluate((el, t) => !el.dispatchEvent(new ClipboardEvent(t, { bubbles: true, cancelable: true })), type)
    expect(await blocked('#password', 'copy')).toBe(true)
    expect(await blocked('#confirm_password', 'copy')).toBe(true)
    expect(await blocked('#confirm_password', 'paste')).toBe(true)
    expect(await blocked('#password', 'paste')).toBe(false)
  })

  test('el perfil del adoptante ofrece solo las 4 ciudades del sistema', async ({ page }) => {
    await login(page, 'adoptante')
    await page.goto('/adoptante/perfil')
    await expect(page.locator('#city option:not([disabled])')).toHaveText(['La Paz', 'El Alto', 'Cochabamba', 'Santa Cruz'])
  })

  test('catálogo: la tarjeta se abre con el teclado y el modal de solicitud se cierra con Escape', async ({ page }) => {
    await login(page, 'adoptante')
    await page.goto('/catalogo')
    const card = page.locator('article[tabindex="0"]').first()
    await card.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/mascota\/|\/catalogo\/|\/pets?\//)
    const request = page.getByRole('button', { name: /Solicitar adopción/i }).first()
    if (await request.isVisible().catch(() => false)) {
      await request.click()
      await expect(page.getByRole('dialog')).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(page.getByRole('dialog')).toHaveCount(0)
    }
  })

  test('refugio: el panel de solicitudes tiene el filtro «Canceladas»', async ({ page }) => {
    await login(page, 'refugio')
    await page.goto('/refugio/solicitudes')
    await page.getByRole('button', { name: 'Canceladas' }).click()
    await expect(page.getByRole('button', { name: 'Canceladas' })).toHaveAttribute('aria-pressed', 'true')
  })

  test('la portada ya no muestra redes sociales ni textos en inglés del footer', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('footer a[aria-label="Instagram"]')).toHaveCount(0)
    await expect(page.getByText('Discovery')).toHaveCount(0)
  })
})

// Retroalimentación inmediata (sin esperar a enviar) y barra de avance del registro.
test.describe('QA 3: retroalimentación al instante', () => {
  test('registro: cada campo avisa qué falta mientras se escribe y la barra de avance se llena', async ({ page }) => {
    await page.goto('/registro')
    const bar = page.getByRole('progressbar')
    await expect(bar).toHaveAttribute('aria-valuenow', '0')

    await page.locator('#correo').pressSequentially('ana')
    await expect(page.getByText(/Falta el símbolo @/)).toBeVisible()
    await page.locator('#correo').pressSequentially('@gmail')
    await expect(page.getByText(/Falta el punto del dominio/)).toBeVisible()
    await page.locator('#correo').pressSequentially('.com')
    await expect(page.getByText(/Falta el punto|Falta el símbolo/)).toHaveCount(0)

    await page.locator('#password').pressSequentially('abc')
    await expect(page.getByText(/Te falta: 5 caracteres más, un número/)).toBeVisible()
    await page.locator('#password').pressSequentially('defg1')

    await page.locator('#celular').pressSequentially('7 1-2 3')
    await expect(page.locator('#celular')).toHaveValue('7123') // sin espacios ni guiones
    await expect(page.getByText(/sin código de país/)).toBeVisible()

    await page.locator('#nombre').pressSequentially('Ana Pérez')
    await page.locator('#celular').fill('71234567')
    await page.locator('#confirm_password').pressSequentially('abcdefg1')
    await page.locator('input[type=checkbox]').check()
    await expect(bar).toHaveAttribute('aria-valuenow', '100')
  })

  test('login: avisa al instante si falta el correo o la contraseña', async ({ page }) => {
    await page.goto('/login')
    await page.locator('#email').pressSequentially('sin-arroba')
    await expect(page.getByText(/Falta el símbolo @/)).toBeVisible()
    await page.locator('#password').focus()
    await page.locator('#password').pressSequentially('x')
    await page.locator('#password').fill('')
    await expect(page.getByText('Escribe tu contraseña.')).toBeVisible()
  })
})

// Portada: contacto, pie y modal de la Ley 700; máscaras y límites de los campos.
test.describe('QA 4: portada y límites de entrada', () => {
  test('contacto: envía, muestra la ventana de confirmación, no redirige y limpia los datos', async ({ page }) => {
    let sent = null
    await page.route('**/rest/v1/contact_messages*', (route) => { sent = route.request().postDataJSON(); route.fulfill({ status: 201, body: '' }) })
    await page.goto('/')
    await page.locator('#full-name').fill('Ana Pérez')
    await page.locator('#phone').fill('71234567')
    await page.locator('#email').fill('ana@gmail.com')
    await page.locator('#contact-message').fill('Quiero adoptar un perro responsablemente.')
    await page.getByRole('button', { name: /Enviar Consulta/i }).click()
    await expect(page.getByRole('dialog', { name: /Mensaje enviado/i })).toBeVisible()
    await expect(page.getByText(/Nos comunicaremos contigo/)).toBeVisible()
    expect(sent.email).toBe('ana@gmail.com')
    await expect(page).toHaveURL(/localhost:\d+\/$/)
    await page.getByRole('button', { name: 'Entendido' }).click()
    await expect(page.locator('#full-name')).toHaveValue('')
    await expect(page.locator('#contact-message')).toHaveValue('')
  })

  test('pie: sin enlaces legales y con la cuenta y los teléfonos de contacto', async ({ page }) => {
    await page.goto('/')
    const footer = page.locator('footer')
    await expect(footer.getByText('Políticas de Privacidad')).toHaveCount(0)
    await expect(footer.getByText('Términos de Adopción')).toHaveCount(0)
    await expect(footer.getByText('jeysisinani@gmail.com')).toBeVisible()
    await expect(footer.getByText('69929711 / 75201345')).toBeVisible()
  })

  test('modal de la Ley 700: un solo botón de cierre y la etiqueta legible', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: /Conoce más/i }).first().click()
    const dialog = page.getByRole('dialog', { name: /Ley 700/ })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByText('Legislación de Bolivia')).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Cerrar' })).toHaveCount(1)
    await dialog.getByRole('button', { name: 'Cerrar' }).click()
    await expect(page.getByRole('dialog', { name: /Ley 700/ })).toHaveCount(0)
  })

  test('registro: sin +591, sin espacios iniciales ni símbolos, con límites de longitud', async ({ page }) => {
    await page.goto('/registro-refugio')
    await page.locator('#resp_phone').pressSequentially('+591 7000-0000 99')
    await expect(page.locator('#resp_phone')).toHaveValue('59170000') // solo dígitos y 8 como máximo
    await page.locator('#resp_name').pressSequentially('  Ana! <Pérez>?')
    await expect(page.locator('#resp_name')).toHaveValue('Ana Pérez')
    await page.locator('#shelter_name').pressSequentially('  Huellitas! <b>?')
    await expect(page.locator('#shelter_name')).toHaveValue('Huellitas b')
    await page.locator('#shelter_email').pressSequentially(' a b!@x.com')
    await expect(page.locator('#shelter_email')).toHaveValue('ab@x.com')
    await page.locator('#shelter_address').fill('x'.repeat(300))
    expect((await page.locator('#shelter_address').inputValue()).length).toBeLessThanOrEqual(150)
    await page.locator('#shelter_name').fill('y'.repeat(300))
    expect((await page.locator('#shelter_name').inputValue()).length).toBeLessThanOrEqual(100)
  })
})
