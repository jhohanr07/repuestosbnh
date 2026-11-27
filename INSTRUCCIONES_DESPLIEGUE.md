# Guía Paso a Paso de Implementación y Despliegue — BNH Medical

Esta guía explica cómo poner en marcha tu aplicación de inventario y garantías conectando **Google Sheets + Google Apps Script** con **GitHub + Vercel**, y cómo migrar tu catálogo cuando tengas **Odoo** instalado.

---

## Estructura del Paquete

```text
bnh-medical-inventario-odoo/
├── DESIGN.md                           # Documentación de la paleta oficial + BNH MEDICAL
├── INSTRUCCIONES_DESPLIEGUE.md         # Esta guía paso a paso
├── frontend-vercel/                    # Carpeta lista para subir a GitHub y Vercel
│   ├── index.html                      # Ventanas, tablas y formularios principales
│   ├── vercel.json                     # Configuración automática para Vercel
│   ├── assets/
│   │   └── logo-bnh.png                # Logotipo oficial + BNH MEDICAL
│   ├── css/
│   │   └── theme-bnh.css               # Colores (#006085, #72AE8F, #68708A) y estilos
│   └── js/
│       ├── config.js                   # Configuración y los 21 ítems Mindray precargados
│       ├── api.js                      # Comunicación con Google Apps Script
│       └── app.js                      # Lógica de Entradas, Salidas, Garantías y CSV Odoo
└── backend-google-apps-script/         # 5 módulos separados para Google Sheets
    ├── Config.gs
    ├── Code.gs
    ├── InventarioService.gs
    ├── GarantiaService.gs
    └── OdooExport.gs
```

---

## Paso 1: Configurar tu Base de Datos en Google Sheets y Apps Script

1. Entra a Google Drive y crea una **Hoja de cálculo de Google** en blanco llamada `Inventario BNH Medical`.
2. En el menú superior, haz clic en **Extensiones -> Apps Script**.
3. Verás un archivo inicial llamado `Código.gs`. Cámbiale el nombre a `Code` y pega dentro el contenido de `backend-google-apps-script/Code.gs`.
4. Haz clic en el botón **`+` (Añadir un archivo -> Script)** cuatro veces para crear los demás módulos separados y pega su código correspondiente:
   - `Config` (pega `Config.gs`)
   - `InventarioService` (pega `InventarioService.gs`)
   - `GarantiaService` (pega `GarantiaService.gs`)
   - `OdooExport` (pega `OdooExport.gs`)
5. Guarda todo con el ícono del disquete (`Ctrl + S`).
6. En la barra superior del editor de Apps Script, selecciona la función **`inicializarSistemaBNH`** en el menú desplegable y presiona **Ejecutar**.
   - *Nota:* Google te pedirá autorizar permisos la primera vez (haz clic en *Revisar permisos -> Tu cuenta -> Configuración avanzada -> Ir al proyecto -> Permitir*).
   - Esto creará automáticamente las 3 pestañas (`Productos_Odoo`, `Kardex_Movimientos` y `Almacen_Garantia`) con los colores de **BNH Medical** y cargará las **21 referencias (37 piezas)** de tu factura Mindray con el precio de venta en `0`.
7. Ahora haz clic arriba a la derecha en **Implementar -> Nueva implementación**:
   - En **Selecciona el tipo** (ícono de engranaje), elige **Aplicación web**.
   - En **Ejecutar como**, selecciona **Yo**.
   - En **Quién tiene acceso**, selecciona **Cualquier persona** (esto permite que tu página en Vercel pueda leer y guardar movimientos sin errores de permisos).
   - Presiona **Implementar** y copia la **URL de la aplicación web** (termina en `/exec`).

---

## Paso 2: Subir la Interfaz a GitHub y Desplegar en Vercel

1. Entra en [GitHub](https://github.com) y crea un repositorio nuevo (por ejemplo: `bnh-medical-inventario`).
2. Sube el contenido que está **dentro** de la carpeta `frontend-vercel/` (`index.html`, `vercel.json`, y las carpetas `assets`, `css` y `js`) a la raíz de ese repositorio.
   - *Consejo opcional:* Antes de subirlo, puedes abrir `js/config.js` y pegar tu URL `/exec` en `GOOGLE_SCRIPT_URL: "TU_URL_AQUI"`, o bien pegarla luego desde el botón **Conectar Google Script** en la pantalla.
3. Entra en [Vercel](https://vercel.com) con tu cuenta de GitHub y haz clic en **Add New... -> Project**.
4. Selecciona tu repositorio `bnh-medical-inventario`.
   - En **Framework Preset**, déjalo en **Other** (no requiere compilación).
   - Si subiste la carpeta `frontend-vercel` completa en vez de su contenido, en **Root Directory** elige `frontend-vercel`.
5. Haz clic en **Deploy**. En menos de 30 segundos tendrás tu enlace público `https://...vercel.app`.
6. Abre tu aplicación en Vercel, haz clic en **Conectar Google Script** arriba a la derecha, pega tu URL `/exec` y guarda.

---

## Paso 3: Descargar e Importar en Odoo cuando esté instalado

1. Abre tu aplicación web y revisa que hayas colocado los precios manuales deseados desde el botón **Editar Precio / IVA**.
2. Entra en la pestaña **4. Plantilla Maestro Odoo (18 Columnas)** y haz clic en **Descargar CSV para Odoo**.
3. En tu nuevo sistema Odoo, ve a **Inventario -> Productos -> Productos -> Favoritos -> Importar registros**, sube el archivo `Plantilla_Productos_Odoo_BNH_Medical.csv` y presiona **Importar**. Odoo reconocerá las 18 columnas de inmediato.
