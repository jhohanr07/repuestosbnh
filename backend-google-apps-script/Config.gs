/**
 * ARCHIVO 1: Config.gs
 * Variables globales de configuración de BNH Medical.
 * Si deseas cambiar el nombre de la empresa o de una pestaña, solo edita este archivo.
 */

const CONFIG_BNH = {
  COMPANIA: "BNH EQUIPOS Y SUMINISTROS MEDICOS S.A",
  HOJA_PRODUCTOS: "Productos_Odoo",
  HOJA_KARDEX: "Kardex_Movimientos",
  HOJA_GARANTIA: "Almacen_Garantia",

  // Colores corporativos del logo + BNH MEDICAL para estilizar Google Sheets
  COLOR_AZUL_BNH: "#006085",
  COLOR_VERDE_BNH: "#72AE8F",
  COLOR_TEXTO_BLANCO: "#FFFFFF",

  // Las 18 columnas oficiales de tu plantilla Odoo + columna 19 auxiliar para el stock vivo
  ENCABEZADOS_PRODUCTOS: [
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
    "Compañía",
    "Stock_Actual_Control"
  ]
};
