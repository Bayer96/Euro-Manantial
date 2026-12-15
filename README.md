# Euro Manantial — landing

## Ejecutar

```powershell
cd web
npm.cmd install
npm.cmd run dev
```

La app queda en `http://localhost:3000`.

## Cotizador

- El proveedor compartido entrega las tasas a la tabla y al cotizador.
- Las tasas demostrativas usan centavos: USD 4012.50 / 4050.25, EUR 4300.00 / 4345.00 y MXN 220.00 / 225.00.
- Comprar usa la tasa de venta; vender usa la tasa de compra.
- Los montos se interpretan con máximo dos decimales. El resultado COP se redondea a entero con regla de mitad hacia arriba.
- Estados reproducibles: abre el cotizador y usa «Simular estado de tasa» para tasa vencida o ausente.

## Pendientes

- Sustituir las fotos reales del local, horario confirmado, teléfono/WhatsApp y enlace oficial de Maps.
- Conectar el proveedor demostrativo con el panel futuro.
- CRM fase posterior: bandeja de consultas, asignación, cotizaciones, etapas, publicación de tasas e informes.

## Material editorial

Las fotografías del carrusel de viajes son imágenes editoriales descargadas desde Unsplash y almacenadas localmente en `public/images/travel/`. No son fotografías de la página original de Euro Manantial.
