import { test, expect } from '@playwright/test';

const candidato = {
  identificacion: '1111096007',
  contrasena: 'Testeo123',
};

test('Iniciar sesión como candidato y mostrar su dashboard', async ({ page }) => {
  test.setTimeout(30000);

  // 1. Ir a la página de login
  await page.goto('/login');

  // 2. Ingresar credenciales
  await page.locator('input[name="identification"]').fill(candidato.identificacion);
  await page.locator('input[name="password"]').fill(candidato.contrasena);
  await page.waitForTimeout(500);

  // =========================================================================
  // AQUÍ AGREGAS EL CÓDIGO QUE INVESTIGASTE (JUSTO ANTES DE HACER CLIC)
  // =========================================================================
  
  // 3. Configurar el escuchador del diálogo ANTES de realizar la acción
  page.on('dialog', async (dialog) => {
    console.log(`Mensaje del alert detectado: ${dialog.message()}`);
    
    // Validamos opcionalmente que sea el mensaje esperado
    expect(dialog.message()).toBe('Autenticación Satisfactoria');
    
    // Aceptar el diálogo automáticamente
    await dialog.accept(); 
  });

  // 4. Realizar la acción que abre el alert (hacer clic en el botón Entrar)
  await page.getByRole('button', { name: 'Entrar' }).click();

  // =========================================================================

  // 5. Comprobar que tras aceptar la alerta, se abre el dashboard
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.locator('body')).not.toBeEmpty();
});