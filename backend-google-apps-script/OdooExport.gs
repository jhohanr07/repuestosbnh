/**
 * ARCHIVO 5: OdooExport.gs
 * Extrae únicamente las primeras 18 columnas exactas de la hoja Productos_Odoo,
 * ignorando la columna 19 de control interno para que Odoo la importe directo.
 */

function obtenerMatrizOdoo18Columnas() {
  const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG_BNH.HOJA_PRODUCTOS);
  if (!hoja || hoja.getLastRow() < 1) return [];

  return hoja.getRange(1, 1, hoja.getLastRow(), 18).getValues();
}
