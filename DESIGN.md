# Sistema de Diseño — BNH Medical Inventario & Garantías

Este documento define los tokens visuales extraídos directamente del logotipo oficial **+ BNH MEDICAL** para mantener consistencia visual en toda la aplicación web.

## 1. Paleta de Colores Corporativa

| Token CSS | Código HEX | RGB | Uso Principal |
| :--- | :--- | :--- | :--- |
| `--bnh-primary` | `#006085` | `rgb(0, 96, 133)` | Color principal de las siglas **BNH**. Encabezados, botones primarios, pestañas activas y enlaces. |
| `--bnh-primary-dark` | `#004966` | `rgb(0, 73, 102)` | Estado `:hover` y `:active` de botones primarios (alto contraste AA/AAA). |
| `--bnh-primary-soft` | `#E6F1F5` | `rgb(230, 241, 245)` | Fondos suaves de insignias, filas seleccionadas y cabeceras secundarias. |
| `--bnh-accent` | `#72AE8F` | `rgb(114, 174, 143)` | Verde salvia de la cruz médica (**+**). Indicadores de stock saludable, entradas y bordes de acento. |
| `--bnh-accent-dark` | `#3E7B5C` | `rgb(62, 123, 92)` | Texto accesible sobre fondos verdes suaves y botones de confirmación de entrada. |
| `--bnh-accent-soft` | `#EDF6F1` | `rgb(237, 246, 241)` | Fondo de etiquetas de disponibilidad y alertas de éxito. |
| `--bnh-slate` | `#68708A` | `rgb(104, 112, 138)` | Gris pizarra de la palabra **MEDICAL**. Subtítulos, etiquetas de formulario y textos secundarios. |
| `--bnh-ink` | `#1C2434` | `rgb(28, 36, 52)` | Texto principal de alta legibilidad en tablas y números. |
| `--bnh-bg` | `#F4F7FA` | `rgb(244, 247, 250)` | Fondo general limpio de la aplicación para reducir fatiga visual. |
| `--bnh-surface` | `#FFFFFF` | `rgb(255, 255, 255)` | Tarjetas, tablas y ventanas modales. |

## 2. Colores Semánticos de Operación

- **Alerta / Esperando Técnico:** `#B45309` sobre `#FEF3C7` (indica piezas pendientes de entrega física al Almacén de Garantía).
- **Tránsito / RMA Casa Matriz:** `#006085` sobre `#E6F1F5` (piezas con Ticket Mindray o Guía DHL asignada).
- **Error / Sin Stock:** `#B91C1C` sobre `#FEE2E2` (bloqueo de salidas sin existencia).

## 3. Tipografía y Accesibilidad

- **Fuente de Interfaz:** `Inter`, `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `sans-serif`.
- **Fuente Monoespaciada (SKUs, Seriales, Guías DHL y Precios):** `JetBrains Mono`, `Consolas`, `monospace` con `font-variant-numeric: tabular-nums` para alinear decimales.
- **Accesibilidad:** Todos los campos tienen `<label>` visible, foco de teclado claro (`outline: 2px solid #006085`) y áreas táctiles mínimas de `40px`.
