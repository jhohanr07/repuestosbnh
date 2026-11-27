/**
 * ARCHIVO 3: InventarioService.gs
 * Controla lecturas de stock, Entradas en Almacén Principal, Salidas y Precio Manual.
 */

function listarProductosInventario() {
  const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG_BNH.HOJA_PRODUCTOS);
  if (!hoja || hoja.getLastRow() < 2) return [];

  const datos = hoja.getRange(2, 1, hoja.getLastRow() - 1, 19).getValues();
  return datos.map(f => ({
    sku: String(f[0]),
    codigoBarras: String(f[1]),
    nombre: String(f[2]),
    categoria: String(f[8]),
    costo: Number(f[11] || 0),
    precioVenta: Number(f[12] || 0),
    impuestoCliente: String(f[13] || ""),
    impuestoProveedor: String(f[14] || ""),
    rastreo: String(f[16] || "VERDADERO"),
    stock: Number(f[18] || 0)
  }));
}

function listarMovimientosKardex() {
  const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG_BNH.HOJA_KARDEX);
  if (!hoja || hoja.getLastRow() < 2) return [];

  const datos = hoja.getRange(2, 1, hoja.getLastRow() - 1, 7).getValues();
  return datos.map(f => ({
    fecha: String(f[0]),
    tipo: String(f[1]),
    sku: String(f[2]),
    nombre: String(f[3]),
    cantidad: Number(f[4] || 0),
    responsable: String(f[5]),
    detalle: String(f[6])
  }));
}

function registrarEntradaAlmacen(p) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const hProd = ss.getSheetByName(CONFIG_BNH.HOJA_PRODUCTOS);
  const hKardex = ss.getSheetByName(CONFIG_BNH.HOJA_KARDEX);
  const ahora = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm");

  const totalFilas = hProd.getLastRow();
  let filaEncontrada = -1;

  if (totalFilas >= 2) {
    const skus = hProd.getRange(2, 1, totalFilas - 1, 1).getValues();
    for (let i = 0; i < skus.length; i++) {
      if (String(skus[i][0]).trim() === String(p.sku).trim()) {
        filaEncontrada = i + 2;
        break;
      }
    }
  }

  if (filaEncontrada > 0) {
    const stockActual = Number(hProd.getRange(filaEncontrada, 19).getValue() || 0);
    hProd.getRange(filaEncontrada, 19).setValue(stockActual + Number(p.cantidad));
    if (Number(p.costo) > 0) {
      hProd.getRange(filaEncontrada, 12).setValue(Number(p.costo));
    }
  } else {
    hProd.appendRow([
      p.sku, p.sku, p.nombre, "Producto Almacenable", true, true,
      "Cantidades pedidas", "", p.categoria || "Repuestos Médicos", "unidad", "unidad",
      Number(p.costo || 0), 0, "", "", p.categoria || "Mindray", "VERDADERO",
      CONFIG_BNH.COMPANIA, Number(p.cantidad)
    ]);
  }

  hKardex.appendRow([ahora, "ENTRADA PRINCIPAL", p.sku, p.nombre, Number(p.cantidad), "Almacén Principal", p.referenciaDoc || ""]);
  return { sku: p.sku };
}

function registrarSalidaAlmacen(p) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const hProd = ss.getSheetByName(CONFIG_BNH.HOJA_PRODUCTOS);
  const hKardex = ss.getSheetByName(CONFIG_BNH.HOJA_KARDEX);
  const ahora = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm");

  const skus = hProd.getRange(2, 1, hProd.getLastRow() - 1, 19).getValues();
  for (let i = 0; i < skus.length; i++) {
    if (String(skus[i][0]).trim() === String(p.sku).trim()) {
      const fila = i + 2;
      const stockDisponible = Number(skus[i][18] || 0);
      if (stockDisponible < Number(p.cantidad)) {
        throw new Error("Stock insuficiente para " + p.sku);
      }

      hProd.getRange(fila, 19).setValue(stockDisponible - Number(p.cantidad));
      const nombrePieza = String(skus[i][2]);
      const detalle = p.motivo === "GARANTIA"
        ? "Garantía | Cliente: " + p.cliente + " | Equipo: " + p.equipo + " | S/N: " + p.serial
        : "Salida por Venta";

      hKardex.appendRow([
        ahora,
        p.motivo === "GARANTIA" ? "SALIDA GARANTÍA" : "SALIDA VENTA",
        p.sku,
        nombrePieza,
        Number(p.cantidad),
        p.solicitante,
        detalle
      ]);

      // Si es Garantía, deja la pieza precargada esperando entrega física del técnico
      if (p.motivo === "GARANTIA") {
        precargarRetornoGarantia_({
          id: p.idGarantia,
          fecha: ahora,
          sku: p.sku,
          nombre: nombrePieza,
          cantidad: Number(p.cantidad),
          solicitante: p.solicitante,
          cliente: p.cliente,
          equipo: p.equipo,
          serial: p.serial,
          ticketMindray: p.ticketMindray || ""
        });
      }
      return { sku: p.sku };
    }
  }
  throw new Error("No se encontró el SKU " + p.sku);
}

function actualizarPrecioManualOdoo(p) {
  const hProd = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG_BNH.HOJA_PRODUCTOS);
  const skus = hProd.getRange(2, 1, hProd.getLastRow() - 1, 1).getValues();

  for (let i = 0; i < skus.length; i++) {
    if (String(skus[i][0]).trim() === String(p.sku).trim()) {
      const fila = i + 2;
      hProd.getRange(fila, 13).setValue(Number(p.precioVenta || 0));
      hProd.getRange(fila, 14).setValue(p.impuesto || "");
      hProd.getRange(fila, 15).setValue(p.impuesto || "");
      return { actualizado: true };
    }
  }
  throw new Error("SKU no encontrado para actualizar precio.");
}
