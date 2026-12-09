import { test, expect } from '@playwright/test';

test('El registro de candidato valida los campos obligatorios', async ({ page }) => {
  await page.goto('/register');

  // Seleccionar el tipo de cuenta.
  await page.getByRole('button', { name: 'Candidato' }).click();

  // Comprobar que se muestra el paso de datos personales.
  await expect(
    page.getByRole('heading', { name: 'Datos personales' })
  ).toBeVisible();

  // Capturar y aceptar la alerta cuando aparezca.
  let mensajeAlerta = '';

  page.once('dialog', async (dialog) => {
    mensajeAlerta = dialog.message();
    await dialog.accept();
  });

  // Intentar avanzar sin completar los campos.
  await page.getByRole('button', { name: 'Siguiente ➡' }).click();

  // Verificar el mensaje de validación.
  expect(mensajeAlerta).toBe(
    'Por favor completa todos los campos obligatorios.'
  );
});