/* ==========================================================================
   CONFIGURACIÓN DEL FRONTEND — BNH MEDICAL
   Aquí puedes pegar la URL de tu Google Apps Script o ajustar valores base.
   ========================================================================== */

const BNH_CONFIG = {
  // 1. Pega aquí la URL "/exec" cuando despliegues tu Google Apps Script
  //    (también puedes configurarla desde el botón "Conectar API" en la pantalla)
  GOOGLE_SCRIPT_URL: "https://script.google.com/a/macros/bnhmedical.com/s/AKfycbyPtDkLSRhVBC7bhDyx1j683qtzJEyVi6Tepl3nmkMVnN-924Jf2i7LyuCHQKNEUlL9/exec",

  // 2. Valores por defecto para las columnas obligatorias de tu plantilla Odoo
  COMPANIA_DEFAULT: "BNH EQUIPOS Y SUMINISTROS MEDICOS S.A",
  TIPO_PRODUCTO_DEFAULT: "Producto Almacenable",
  POLITICA_FACTURACION_DEFAULT: "Cantidades pedidas",
  UNIDAD_MEDIDA_DEFAULT: "unidad",
  IMPUESTO_DEFAULT: "", // Vacío para llenado manual según tu indicación

  // 3. Los 18 encabezados exactos de tu archivo "Plantilla de producto inventario maestro.xlsx"
  ODOO_HEADERS: [
    "Referencia interna",
    "Codigo de barras",
    "Nombre del producto",
    "Tipo de producto",
    "Puede ser vendido",
    "Puede ser comprado",
    "Política de facturación",
    "Política de control",
    "Categoria del producto",
    "Unidad de medida",
    "UoM de compra",
    "Precio de compra",
    "Precio de Venta",
    "Impuestos del cliente",
    "Impuestos de proveedor",
    "Etiquetas de la plantilla de producto",
    "Rastreo",
    "Compañía"
  ],

  // 4. Lote inicial precargado de la factura Mindray AVE-30439169/30439170 (21 SKUs / 37 piezas)
  //    Precio de Venta inicia en 0 para que lo coloques manualmente.
  INITIAL_PRODUCTS: [
    { sku: "120-000179-01", nombre: "3C5A Ultrasonic Transducer", categoria: "Transductores", costo: 1942.75, precioVenta: 0, stock: 2, rastreo: "VERDADERO" },
    { sku: "023-002766-00", nombre: "wireless router", categoria: "Conectividad", costo: 294.50, precioVenta: 0, stock: 1, rastreo: "VERDADERO" },
    { sku: "115-095533-00", nombre: "AC-DC Power Box", categoria: "Fuentes de Poder", costo: 432.25, precioVenta: 0, stock: 1, rastreo: "VERDADERO" },
    { sku: "051-000386-03", nombre: "HV Control Board", categoria: "Tarjetas Electrónicas", costo: 831.25, precioVenta: 0, stock: 1, rastreo: "VERDADERO" },
    { sku: "115-090186-00", nombre: "Tube Handle Assembly (electric)", categoria: "Ensambles Mecánicos", costo: 365.75, precioVenta: 0, stock: 1, rastreo: "VERDADERO" },
    { sku: "023-002288-00", nombre: '2" trackball', categoria: "Periféricos", costo: 185.25, precioVenta: 0, stock: 2, rastreo: "VERDADERO" },
    { sku: "115-077150-00", nombre: "Small Keyboard Kit(EN/dark gray)", categoria: "Periféricos", costo: 432.25, precioVenta: 0, stock: 1, rastreo: "VERDADERO" },
    { sku: "115-104872-00", nombre: "SSD Assembly (FRU/1T)", categoria: "Almacenamiento", costo: 574.75, precioVenta: 0, stock: 1, rastreo: "VERDADERO" },
    { sku: "115-080967-00", nombre: "GPU Module Kit", categoria: "Módulos PC / Video", costo: 1824.00, precioVenta: 0, stock: 1, rastreo: "VERDADERO" },
    { sku: "115-077969-00", nombre: "SW-PHV board Kit", categoria: "Tarjetas Electrónicas", costo: 1130.50, precioVenta: 0, stock: 1, rastreo: "VERDADERO" },
    { sku: "115-083046-01", nombre: "Main Board Assembly (2166/FRU)", categoria: "Tarjetas Principales", costo: 3605.25, precioVenta: 0, stock: 1, rastreo: "VERDADERO" },
    { sku: "115-083045-00", nombre: "PC Module Assembly (FRU)", categoria: "Módulos PC / Video", costo: 2517.50, precioVenta: 0, stock: 1, rastreo: "VERDADERO" },
    { sku: "115-123138-00", nombre: "SSD Assembly(2142/1TWin10/)", categoria: "Almacenamiento", costo: 418.00, precioVenta: 0, stock: 1, rastreo: "VERDADERO" },
    { sku: "115-123139-00", nombre: "HDD Assembly(2142/1TWin10//FRU)", categoria: "Almacenamiento", costo: 351.50, precioVenta: 0, stock: 1, rastreo: "VERDADERO" },
    { sku: "115-109924-00", nombre: "PC Module(FRU)", categoria: "Módulos PC / Video", costo: 1710.00, precioVenta: 0, stock: 1, rastreo: "VERDADERO" },
    { sku: "115-111458-00", nombre: "LCD Assembly (MX3/FRU)", categoria: "Pantallas", costo: 1320.50, precioVenta: 0, stock: 1, rastreo: "VERDADERO" },
    { sku: "115-113640-02", nombre: "Main Board Assembly(2 sockets/FRU)", categoria: "Tarjetas Principales", costo: 3638.50, precioVenta: 0, stock: 1, rastreo: "VERDADERO" },
    { sku: "115-109922-00", nombre: "Main Unit Dual Fans (FRU)", categoria: "Ventilación", costo: 104.50, precioVenta: 0, stock: 1, rastreo: "FALSO" },
    { sku: "115-109923-00", nombre: "Main Unit Triple Fans (FRU)", categoria: "Ventilación", costo: 118.75, precioVenta: 0, stock: 1, rastreo: "FALSO" },
    { sku: "115-114979-01", nombre: "Main Board Assembly(FRU)", categoria: "Tarjetas Principales", costo: 2128.00, precioVenta: 0, stock: 1, rastreo: "VERDADERO" },
    { sku: "115-067749-01", nombre: "Wi-Fi Module", categoria: "Conectividad", costo: 171.00, precioVenta: 0, stock: 15, rastreo: "FALSO" }
  ]
};
