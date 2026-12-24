# Euro Manantial — landing

## Ejecutar

```powershell
npm.cmd ci
npm.cmd run dev
```

La app queda en `http://localhost:3000`.

## Cotizador

- El proveedor compartido entrega las tasas a la tabla y al cotizador.
- `/api/rates` consulta cada minuto la tabla global de Wilkinsonpc y mantiene una caché CDN de 60 segundos.
- El navegador refresca la fuente cada minuto y al volver a la pestaña.
- Si Wilkinsonpc falla, la aplicación conserva la tasa demostrativa y muestra el estado de respaldo.
- La fuente global es informativa; no sustituye la tasa operativa confirmada por Euro Manantial.
- Las tasas demostrativas se muestran como «Tasas de demostración».
- Los valores de demostración se tomaron del convertidor oficial de `https://euromanantial.com/wp/convertidor/` y se muestran con la fecha publicada allí.
- La tabla usa la tasa de compra y venta que publica el sitio oficial; el código visible permanece como PEN, aunque el sitio oficial usa SOL.
- El monto empieza vacío y acepta formato local, por ejemplo `1.234,50`.
- Las monedas disponibles incluyen PEN para Perú.
- Comprar usa la tasa de venta; vender usa la tasa de compra.
- Los montos se interpretan con máximo dos decimales.
- El resultado COP se redondea a entero con regla de mitad hacia arriba. Esta regla requiere confirmación de negocio antes de producción.
- Estados reproducibles: usa «Simular estado de tasa» para tasa vigente, vencida o ausente.

## Verificación

```powershell
npm.cmd test
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
npm.cmd run test:e2e
```

Las pruebas de navegador cubren compra, venta, estados de tasa, selección desde la tabla, `Cotizar EUR`, `Cotizar PEN`, teclado, gestos móviles, movimiento reducido y desbordamiento a 360 px.

## Librerías nuevas

- `embla-carousel-react`: arrastre, navegación manual y teclado en el carrusel de destinos.
- `@playwright/test`: pruebas de navegador y capturas responsivas.

## Capturas

Las capturas antes/después están en `artifacts/screenshots/before` y `artifacts/screenshots/after`, con versiones de 1440 px, 390 px y 360 px.

## Fuente oficial

La ubicación, teléfono, WhatsApp, correo, redes, foto del local y fotografías de destinos se verificaron contra `https://euromanantial.com/wp/` y sus páginas de contacto y convertidor.

La dirección visible se limita a `Centro Comercial Unicentro · Local 320 · Segundo piso`; se retiró una dirección callejera que no estaba publicada por el sitio oficial.

## Pendientes

- Confirmar horario oficial y enlace de Maps definitivo.
- Conectar las tasas demostrativas con un proveedor real.
- Confirmar la regla de redondeo y el tratamiento de requisitos de operación.
- CRM fase posterior: bandeja de consultas, asignación, cotizaciones, etapas, publicación de tasas e informes.

## Material editorial

Las fotografías del carrusel de viajes son imágenes editoriales descargadas desde Unsplash y almacenadas localmente en `public/images/travel/`. No son fotografías de la página original de Euro Manantial.
