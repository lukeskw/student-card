import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import jsQR from 'jsqr'
import { PNG } from 'pngjs'

type Data = Record<string, Record<string, string>>
const existing = {
  email: 'student@example.com',
  name: 'Example Student',
  cpf: '12345678901',
  cpfKey: '12345678901',
  cnh: '',
  birthDate: '1998-03-09',
  institution: 'Example University',
  course: 'Science',
  level: 'Graduação',
  enrollment: '123',
  year: '2027',
  code: 'test-use-code',
  validationId: 'test-card-id',
  version: 'version-1',
  photoData: '',
}
const initialData: Data = {
  'admins/admin-uid': { role: 'admin' },
  'students/student@example.com': existing,
  'cpfIndex/12345678901': { email: existing.email },
  'cards/test-card-id': {
    name: existing.name,
    institution: existing.institution,
    year: existing.year,
    code: existing.code,
  },
}

async function setup(
  page: Page,
  user: { uid: string; email: string },
  records: Data = initialData,
) {
  await page.context().route('**/*', (route) => {
    const url = new URL(route.request().url())
    return url.origin === 'http://127.0.0.1:4175' ? route.continue() : route.abort()
  })
  await page.addInitScript(
    ({ user, records }) => {
      if (!localStorage.getItem('e2e-seeded')) {
        localStorage.setItem('e2e-store', JSON.stringify(records))
        localStorage.setItem('e2e-next-user', JSON.stringify(user))
        localStorage.setItem('e2e-seeded', 'true')
      }
    },
    { user, records },
  )
}

async function signIn(page: Page) {
  await page.getByRole('button', { name: 'Entrar com Google' }).click()
}

test('student signs in, sees their card and QR opens its validation page', async ({ page }) => {
  await setup(page, { uid: 'student-uid', email: existing.email })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Acesse sua carteirinha' })).toBeVisible()
  await signIn(page)
  await expect(page.getByText(existing.name)).toBeVisible()
  await expect(page.getByText('DATA NASC.: 03/09/1998')).toBeVisible()
  await expect(page.getByText(existing.code)).toBeVisible()
  const qrImage = PNG.sync.read(
    await page
      .locator('svg')
      .filter({ has: page.locator('title', { hasText: 'Código de validação' }) })
      .screenshot(),
  )
  const decoded = jsQR(new Uint8ClampedArray(qrImage.data), qrImage.width, qrImage.height)
  expect(decoded?.data).toBe('http://127.0.0.1:4175/validation/test-card-id')
  await page.goto(new URL(decoded!.data).pathname)
  await expect(page.getByRole('heading', { name: 'Carteirinha válida!' })).toBeVisible()
  await expect(page.getByText(existing.name)).toBeVisible()
})

test('non-admin user cannot open the admin panel', async ({ page }) => {
  await setup(page, { uid: 'student-uid', email: existing.email })
  await page.goto('/admin')
  await signIn(page)
  await expect(page.getByText('Acesso restrito a administradores.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Admin Panel' })).toHaveCount(0)
})

test('admin creates, edits, validates, and deletes a student', async ({ page }) => {
  await setup(page, { uid: 'admin-uid', email: 'admin@example.com' })
  await page.goto('/admin')
  await signIn(page)
  await expect(page.getByRole('heading', { name: 'Admin Panel' })).toBeVisible()
  const fields = {
    'E-mail Google': 'new@example.com',
    'Nome completo': 'New Student',
    CPF: '987.654.321-00',
    'Data de nascimento': '2001-01-01',
    'Instituição de ensino': 'New University',
    Curso: 'Computing',
    'Nível de ensino': 'Graduação',
    Matrícula: '456',
    'Ano de validade': '2028',
  }
  for (const [name, value] of Object.entries(fields))
    await page.getByLabel(name, { exact: true }).fill(value)
  await page.getByRole('button', { name: 'Cadastrar estudante' }).click()
  await expect(
    page.locator('[data-sonner-toast]').filter({ hasText: 'Carteirinha cadastrada com sucesso.' }),
  ).toBeVisible()
  const stored = (await page.evaluate(() =>
    JSON.parse(localStorage.getItem('e2e-store') || '{}'),
  )) as Data
  const newStudent = stored['students/new@example.com']
  expect(newStudent.validationId).toMatch(/^[0-9a-f-]{36}$/)
  expect(stored['cpfIndex/98765432100'].email).toBe('new@example.com')
  await page.getByRole('button', { name: 'Editar New Student' }).click()
  await expect(page.getByRole('textbox', { name: /E-mail Google/ })).toBeDisabled()
  await expect(page.getByText('O e-mail de acesso não pode ser alterado.')).toHaveClass(
    /text-red-700/,
  )
  await page.getByLabel('Nome completo', { exact: true }).fill('Updated Student')
  await page.getByRole('button', { name: 'Salvar alterações' }).click()
  await expect(
    page.locator('[data-sonner-toast]').filter({ hasText: 'Carteirinha atualizada com sucesso.' }),
  ).toBeVisible()
  await page.goto(`/validation/${newStudent.validationId}`)
  await expect(page.getByText('Updated Student')).toBeVisible()
  await page.goto('/admin')
  page.once('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Excluir Updated Student' }).click()
  await expect(
    page.locator('[data-sonner-toast]').filter({ hasText: 'Carteirinha excluída com sucesso.' }),
  ).toBeVisible()
  await page.goto(`/validation/${newStudent.validationId}`)
  await expect(page.getByText('Carteirinha não encontrada.')).toBeVisible()
  const afterDelete = (await page.evaluate(() =>
    JSON.parse(localStorage.getItem('e2e-store') || '{}'),
  )) as Data
  expect(afterDelete['students/new@example.com']).toBeUndefined()
  expect(afterDelete['cpfIndex/98765432100']).toBeUndefined()
  expect(afterDelete[`cards/${newStudent.validationId}`]).toBeUndefined()
})

test('admin automatically indexes legacy student records', async ({ page }) => {
  const { cpfKey: _cpfKey, ...legacy } = existing
  void _cpfKey
  const records: Data = {
    'admins/admin-uid': { role: 'admin' },
    'students/student@example.com': legacy,
  }
  await setup(page, { uid: 'admin-uid', email: 'admin@example.com' }, records)
  await page.goto('/admin')
  await signIn(page)
  await expect(page.getByRole('button', { name: 'Cadastrar estudante' })).toBeEnabled()
  const stored = (await page.evaluate(() =>
    JSON.parse(localStorage.getItem('e2e-store') || '{}'),
  )) as Data
  expect(stored['cpfIndex/12345678901'].email).toBe(existing.email)
  expect(stored['students/student@example.com'].cpfKey).toBe('12345678901')
})

test('duplicate email and CPF are rejected without changing records', async ({ page }) => {
  await setup(page, { uid: 'admin-uid', email: 'admin@example.com' })
  await page.goto('/admin')
  await signIn(page)
  await expect(page.getByRole('heading', { name: 'Admin Panel' })).toBeVisible()
  const fields = {
    'E-mail Google': existing.email,
    'Nome completo': 'Another Student',
    CPF: '98765432100',
    'Data de nascimento': '2001-01-01',
    'Instituição de ensino': 'University',
    Curso: 'Computing',
    'Nível de ensino': 'Graduação',
    Matrícula: '456',
    'Ano de validade': '2028',
  }
  for (const [name, value] of Object.entries(fields))
    await page.getByLabel(name, { exact: true }).fill(value)
  await page.getByRole('button', { name: 'Cadastrar estudante' }).click()
  await expect(
    page
      .locator('[data-sonner-toast]')
      .filter({ hasText: 'Já existe uma carteirinha para este e-mail.' }),
  ).toBeVisible()
  await page.getByLabel('E-mail Google', { exact: true }).fill('another@example.com')
  await page.getByLabel('CPF', { exact: true }).fill('123.456.789-01')
  await page.getByRole('button', { name: 'Cadastrar estudante' }).click()
  await expect(
    page
      .locator('[data-sonner-toast]')
      .filter({ hasText: 'Já existe uma carteirinha para este CPF.' }),
  ).toBeVisible()
  const stored = (await page.evaluate(() =>
    JSON.parse(localStorage.getItem('e2e-store') || '{}'),
  )) as Data
  expect(stored['students/another@example.com']).toBeUndefined()
  expect(stored['students/student@example.com'].name).toBe(existing.name)
})

test('certificate button displays the delayed error page', async ({ page }) => {
  await setup(page, { uid: 'student-uid', email: existing.email })
  await page.goto('/validation/test-card-id')
  await page.getByRole('button', { name: 'BAIXAR CERTIFICADO DE ATRIBUTOS' }).click()
  await expect(page.getByRole('button', { name: 'AGUARDE...' })).toBeDisabled()
  await expect(page.getByRole('heading', { name: '500' })).toBeVisible({ timeout: 7_000 })
  await expect(page).toHaveURL(/\/server-error$/)
})

test('admin opens a read-only student preview in a new tab', async ({ page }) => {
  await setup(page, { uid: 'admin-uid', email: 'admin@example.com' })
  await page.goto('/admin')
  await signIn(page)
  const previewLink = page.getByRole('link', { name: 'Visualizar Example Student em nova aba' })
  await expect(previewLink).toHaveAttribute('href', '/admin/preview/test-card-id')
  const popupPromise = page.waitForEvent('popup')
  await previewLink.click()
  const preview = await popupPromise
  await expect(preview).toHaveURL(/\/admin\/preview\/test-card-id$/)
  await expect(preview.getByText('Prévia de administrador')).toBeVisible()
  await expect(preview.getByText(existing.name)).toBeVisible()
  await expect(preview.getByText(`CPF: ${existing.cpf}`)).toBeVisible()
  await expect(preview.getByRole('button', { name: 'Sair' })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Admin Panel' })).toBeVisible()
})

test('a student cannot view another student through the admin preview', async ({ page }) => {
  await setup(page, { uid: 'student-uid', email: existing.email })
  await page.goto('/admin/preview/test-card-id')
  await signIn(page)
  await expect(page.getByText('Acesso restrito a administradores.')).toBeVisible()
  await expect(page.getByText(existing.name)).toHaveCount(0)
  expect(await page.evaluate(() => localStorage.getItem('e2e-preview-queries'))).toBeNull()
})

test('admin can preview cards created before UUID links existed', async ({ page }) => {
  const { validationId: _validationId, ...legacy } = existing
  void _validationId
  const records: Data = { ...initialData, 'students/student@example.com': legacy }
  await setup(page, { uid: 'admin-uid', email: 'admin@example.com' }, records)
  await page.goto('/admin')
  await signIn(page)
  const previewLink = page.getByRole('link', { name: 'Visualizar Example Student em nova aba' })
  await expect(previewLink).toHaveAttribute('href', '/admin/preview/test-use-code')
  const popupPromise = page.waitForEvent('popup')
  await previewLink.click()
  const preview = await popupPromise
  await expect(preview.getByText(existing.name)).toBeVisible()
})

test('login errors appear in a toast', async ({ page }) => {
  await setup(page, { uid: 'student-uid', email: existing.email })
  await page.goto('/')
  await page.evaluate(() => localStorage.removeItem('e2e-next-user'))
  await signIn(page)
  await expect(
    page
      .locator('[data-sonner-toast]')
      .filter({ hasText: 'Não foi possível entrar com Google. Tente novamente.' }),
  ).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Acesse sua carteirinha' })).toBeVisible()
})

test('request failures show a toast and allow retry', async ({ page }) => {
  await setup(page, { uid: 'admin-uid', email: 'admin@example.com' })
  await page.goto('/admin')
  await page.evaluate(() => localStorage.setItem('e2e-fail-read', 'admins/admin-uid'))
  await signIn(page)
  await expect(
    page.locator('[data-sonner-toast]').filter({ hasText: 'Não foi possível verificar o acesso.' }),
  ).toBeVisible()
  await page.evaluate(() => localStorage.removeItem('e2e-fail-read'))
  await page.getByRole('button', { name: 'Tentar novamente' }).click()
  await expect(page.getByRole('heading', { name: 'Admin Panel' })).toBeVisible()
})
