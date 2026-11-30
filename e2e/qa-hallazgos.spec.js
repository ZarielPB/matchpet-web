import { test, expect } from '@playwright/test'
import creds from './credentials.json' with { type: 'json' }
import { dismissWelcome } from './helpers.js'

// Revisión QA: regresiones de los hallazgos corregidos (no crean datos).
test.describe('QA: validaciones y comportamiento', () => {
  test('registro de adoptante: rechaza nombre con números, teléfono con letras y exige los términos', async ({ page }) => {
    await page.goto('/registro')
    await page.locator('#nombre').fill('Juan123')
    await page.locator('#celular').fill('abc')
    await page.locator('#correo').fill('qa.validacion@matchpet.test')
    await page.locator('input[type=password]').nth(0).fill('Clave-Segura-1')
    await page.locator('input[type=password]').nth(1).fill('Clave-Segura-1')
    await page.locator('form button[type=submit]').click()
    await expect(page.getByText(/solo puede contener letras/i)).toBeVisible()
    await expect(page.getByText(/teléfono válido/i)).toBeVisible()
    await expect(page.getByText(/aceptar los términos/i)).toBeVisible()
    await expect(page).toHaveURL(/registro/)
  })

  test('registro de refugio: exige aceptar la declaración y valida el teléfono', async ({ page }) => {
    await page.goto('/registro-refugio')
    await page.locator('#resp_name').fill('Responsable Prueba')
    await page.locator('#resp_phone').fill('12')
    await page.locator('#shelter_name').fill('Refugio de prueba')
    await page.locator('#shelter_city').selectOption({ index: 1 })
    await page.locator('#shelter_address').fill('Calle Falsa 123')
    await page.locator('#shelter_email').fill('qa.refugio@matchpet.test')
    await page.locator('input[type=password]').nth(0).fill('Clave-Segura-1')
    await page.locator('input[type=password]').nth(1).fill('Clave-Segura-1')
    await page.locator('form button[type=submit]').click()
    await expect(page.getByText(/teléfono válido/i)).toBeVisible()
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
    await page.locator('#full-name').fill('Ana')
    await page.locator('#email').fill('ana@matchpet.test')
    await page.locator('#phone').fill('12')
    await page.locator('#contact-message').fill('Quiero adoptar un perro')
    await page.getByRole('button', { name: /Enviar Consulta/i }).click()
    await expect(page.getByText(/teléfono válido/i)).toBeVisible()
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
