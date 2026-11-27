/**
 * ARCHIVO 4: GarantiaService.gs
 * Gestiona el Almacén de Garantía (piezas que van rumbo a Casa Matriz Mindray).
 */

function listarRegistrosGarantia() {
  const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG_BNH.HOJA_GARANTIA);
  if (!hoja || hoja.getLastRow() < 2) return [];

  const datos = hoja.getRange(2, 1, hoja.getLastRow() - 1, 12).getValues();
  return datos.map(f => ({
    id: String(f[0]),
    fecha: String(f[1]),
    sku: String(f[2]),
    nombre: String(f[3]),
    cantidad: Number(f[4] || 1),
    solicitante: String(f[5]),
    cliente: String(f[6]),
    equipo: String(f[7]),
    serial: String(f[8]),
    ticketMindray: String(f[9] || ""),
    guiaDhl: String(f[10] || ""),
    estado: String(f[11] || "1. Esperando Técnico")
  }));
}

function precargarRetornoGarantia_(g) {
  const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG_BNH.HOJA_GARANTIA);
  const idFinal = g.id || ("RMA-" + Utilities.formatString("%04d", hoja.getLastRow()));

  hoja.appendRow([
    idFinal,
    g.fecha,
    g.sku,
    g.nombre,
    g.cantidad,
    g.solicitante,
    g.cliente,
    g.equipo,
    g.serial,
    g.ticketMindray,
    "",
    "1. Esperando Técnico"
  ]);
}

function crearIngresoManualGarantia(g) {
  const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG_BNH.HOJA_GARANTIA);
  const ahora = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm");
  const idFinal = g.id || ("RMA-" + Utilities.formatString("%04d", hoja.getLastRow()));

  hoja.appendRow([
    idFinal,
    ahora,
    g.sku,
    g.nombre,
    Number(g.cantidad || 1),
    g.solicitante,
    g.cliente,
    g.equipo,
    g.serial,
    g.ticketMindray || "",
    g.guiaDhl || "",
    "2. En Almacén Garantía (Por Enviar)"
  ]);
  return { id: idFinal };
}

function actualizarSeguimientoGarantia(p) {
  const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG_BNH.HOJA_GARANTIA);
  if (hoja.getLastRow() < 2) throw new Error("No existen registros de garantía.");

  const ids = hoja.getRange(2, 1, hoja.getLastRow() - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]).trim() === String(p.id).trim()) {
      const fila = i + 2;
      hoja.getRange(fila, 10).setValue(p.ticketMindray || "");
      hoja.getRange(fila, 11).setValue(p.guiaDhl || "");
      hoja.getRange(fila, 12).setValue(p.estado || "2. En Almacén Garantía (Por Enviar)");
      return { actualizado: true };
    }
  }
  throw new Error("ID de garantía no encontrado: " + p.id);
}
