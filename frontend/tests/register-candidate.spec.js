import { test, expect } from '@playwright/test';

const datosCandidato = {
  nombres: 'Miguel Angel',
  apellidos: 'Torres Prado',
  genero: 'Masculino',
  tipoIdentificacion: 'CC',
  identificacion: '1111096007',
  fechaNacimiento: '2000-01-15',
  departamento: '76',
  ciudad: '150',
  telefono: '3012222567',
  correo: 'migue.ang15@hotmail.com',
  contrasena: 'Testeo123',
};

test('Registrar un candidato usando Cali y verificar el resultado', async ({ page }) => {
    test.setTimeout(30000);
  // Limpiar datos guardados por pruebas anteriores.
  await page.goto('/register');
  await page.waitForTimeout(1500);
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  // Paso 1: seleccionar el tipo de usuario.
  await page.waitForTimeout(1000);
  await page.getByRole('button', { name: 'Candidato' }).click();

  // Paso 2: completar datos personales.
  await page.waitForTimeout(1000);
  await page.locator('input[name="names"]').fill(datosCandidato.nombres);
  await page.waitForTimeout(1000);
  await page.locator('input[name="lastnames"]').fill(datosCandidato.apellidos);

  await page.waitForTimeout(1000);
  await page.locator('select[name="gender"]').selectOption(datosCandidato.genero);
  await page.waitForTimeout(1000);
  await page.locator('select[name="type_identification"]').selectOption(datosCandidato.tipoIdentificacion);

  // Identificación y correo ficticios únicos para evitar duplicados.
  await page.waitForTimeout(1000);
  const identificacion = `PW${Date.now()}`;
  await page.waitForTimeout(1000);
  const correo = `playwright.${Date.now()}@example.com`;

  await page.waitForTimeout(1000);
  await page.locator('input[name="identification"]').fill(datosCandidato.identificacion);
  await page.waitForTimeout(1000);
  await page.locator('input[name="birthdate"]').fill(datosCandidato.fechaNacimiento);

  await page.waitForTimeout(1000);
  await page.getByRole('button', { name: 'Siguiente ➡' }).click();

  // Paso 3: datos de contacto y cuenta.
  await page.waitForTimeout(1000);
  await page.locator('select[name="department"]').selectOption(datosCandidato.departamento);
  await page.waitForTimeout(1000);
  await page.locator('select[name="id_city"]').selectOption(datosCandidato.ciudad);
  await page.waitForTimeout(1000);

  await page.waitForTimeout(1000);
  await page.locator('input[name="phone"]').fill(datosCandidato.telefono);
  await page.waitForTimeout(1000);
  await page.locator('input[name="email"]').fill(datosCandidato.correo);
  await page.waitForTimeout(1000);
  await page.locator('input[name="password"]').fill(datosCandidato.contrasena);
  await page.waitForTimeout(1000);

  // Aceptar la alerta de resultado del backend.
  let mensajeAlerta = '';

  page.once('dialog', async (dialog) => {
    mensajeAlerta = dialog.message();
    await dialog.accept();
  });

  await page.getByRole('button', { name: 'Finalizar' }).click();

  // Comprobar que el backend completó el registro.
  await expect.poll(() => mensajeAlerta).toBe('Registro realizado correctamente.');
  await page.waitForTimeout(2000);
  // Comprobar redirección al inicio de sesión.
  await expect(page).toHaveURL(/\/login$/);
});
