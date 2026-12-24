# Euro Manantial — landing

## Ejecutar

```powershell
npm.cmd ci
npm.cmd run dev
```

La app queda en `http://localhost:3000`.

## Cotizador

- La tabla y el cotizador comparten una misma fuente de tasas.
- Cuando la fuente es Wilkinsonpc, se muestra una sola «Referencia de mercado» y una «Conversión estimada».
- Las tasas de compra y venta se reservan para datos propios de la mesa.
- `/api/rates` consulta cada minuto la tabla global de Wilkinsonpc y mantiene una caché CDN de 60 segundos.
- El navegador refresca la fuente cada minuto y al volver a la pestaña.
- Si Wilkinsonpc falla, la aplicación conserva las tasas propias de la mesa y muestra el estado de respaldo.
- La fuente global es informativa; no sustituye la tasa operativa confirmada por Euro Manantial.
- La fecha, hora y estado del dato aparecen en tabla y cotizador.
- Las tasas propias de la mesa se muestran con la fecha publicada por el convertidor oficial y permanecen separadas de la referencia Wilkinsonpc.
- El monto empieza vacío y acepta formato local, por ejemplo `1.234,50`.
- Las monedas disponibles incluyen PEN para Perú.
- Comprar usa la tasa de venta; vender usa la tasa de compra.
- Los montos se interpretan con máximo dos decimales.
- El resultado COP se redondea a entero con regla de mitad hacia arriba. Esta regla requiere confirmación de negocio antes de producción.
- El simulador de tasa vigente, vencida o ausente existe solo con `NEXT_PUBLIC_QA_MODE=true`.

## Histórico y mapa

- `/api/history` consulta Frankfurter v2 desde servidor, valida el catálogo y mantiene caché diaria.
- El panel muestra 7D, 30D, 90D y 1Y, estadísticas del filtro activo y estado sin cobertura.
- El mapa usa Natural Earth y D3 Geo; la selección de España sincroniza EUR/COP.
- Los datos históricos son informativos y no se mezclan con la referencia Wilkinsonpc.

## Verificación

```powershell
npm.cmd test
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
npm.cmd run test:e2e
```

Las pruebas de navegador cubren compra, venta, estados de tasa, selección desde la tabla, `Cotizar EUR`, `Cotizar PEN`, teclado, gestos móviles, movimiento reducido, carga del modelo y desbordamiento a 360 px.

## Librerías nuevas

- `embla-carousel-react`: arrastre, navegación manual y teclado en el carrusel de destinos.
- `recharts`: gráfico histórico accesible y responsive.
- `d3-geo` + `world-atlas`: mapa editorial con geometría Natural Earth.
- `@playwright/test`: pruebas de navegador y capturas responsivas.

## Capturas

Las capturas refinadas están en `artifacts/screenshots/after-refined`, con versiones de 1440 px y 390 px.

## Fuente oficial

La ubicación, teléfono, WhatsApp, correo, redes, foto del local y fotografías de destinos se verificaron contra `https://euromanantial.com/wp/` y sus páginas de contacto y convertidor.

La dirección visible es `Unicentro Medellín · Diagonal 66B n.º 34A-76 · Segundo piso · Local 320`.

## Pendientes

- Confirmar horario especial, requisitos de identificación, texto institucional y sello del pie.
- Confirmar autorización y cobertura de los pares históricos antes de publicar como dato operativo.
- Confirmar la regla de redondeo y el tratamiento de requisitos de operación.
- Conectar las tasas demostrativas con un proveedor real.
- CRM fase posterior: bandeja de consultas, asignación, cotizaciones, etapas, publicación de tasas e informes.

## Material editorial

Las fotografías del carrusel de viajes son imágenes editoriales descargadas desde Unsplash y almacenadas localmente en `public/images/travel/`. No son fotografías de la página original de Euro Manantial.
