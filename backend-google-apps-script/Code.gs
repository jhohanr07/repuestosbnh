/**
 * ARCHIVO 2: Code.gs
 * Punto de entrada de la API Web (doGet / doPost) e inicializador automático de pestañas.
 */

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) ? e.parameter.action : "obtenerTodo";

  if (action === "exportarOdoo") {
    return respuestaJSON({ ok: true, filas: obtenerMatrizOdoo18Columnas() });
  }

  const data = {
    productos: listarProductosInventario(),
    garantias: listarRegistrosGarantia(),
    kardex: listarMovimientosKardex()
  };

  return respuestaJSON({ ok: true, data: data });
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const action = body.action;
    const payload = body.payload || {};
    let resultado = {};

    switch (action) {
      case "registrarEntrada":
        resultado = registrarEntradaAlmacen(payload);
        break;
      case "registrarSalida":
        resultado = registrarSalidaAlmacen(payload);
        break;
      case "actualizarPrecioManual":
        resultado = actualizarPrecioManualOdoo(payload);
        break;
      case "actualizarGarantia":
        resultado = actualizarSeguimientoGarantia(payload);
        break;
      case "ingresoManualGarantia":
        resultado = crearIngresoManualGarantia(payload);
        break;
      default:
        throw new Error("Acción no reconocida: " + action);
    }

    return respuestaJSON({ ok: true, resultado: resultado });
  } catch (err) {
    return respuestaJSON({ ok: false, error: err.message });
  }
}

function respuestaJSON(objeto) {
  return ContentService
    .createTextOutput(JSON.stringify(objeto))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Ejecuta esta función UNA SOLA VEZ desde el botón "Ejecutar" en Apps Script.
 * Creará las 3 pestañas con colores corporativos y cargará las 21 piezas Mindray.
 */
function inicializarSistemaBNH() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. Crear o preparar pestaña Productos_Odoo
  let hProd = ss.getSheetByName(CONFIG_BNH.HOJA_PRODUCTOS);
  if (!hProd) hProd = ss.insertSheet(CONFIG_BNH.HOJA_PRODUCTOS);
  if (hProd.getLastRow() === 0) {
    hProd.appendRow(CONFIG_BNH.ENCABEZADOS_PRODUCTOS);
    hProd.getRange(1, 1, 1, CONFIG_BNH.ENCABEZADOS_PRODUCTOS.length)
      .setBackground(CONFIG_BNH.COLOR_AZUL_BNH)
      .setFontColor(CONFIG_BNH.COLOR_TEXTO_BLANCO)
      .setFontWeight("bold");
    cargarLoteInicialMindray_(hProd);
  }

  // 2. Crear o preparar pestaña Kardex_Movimientos
  let hKardex = ss.getSheetByName(CONFIG_BNH.HOJA_KARDEX);
  if (!hKardex) hKardex = ss.insertSheet(CONFIG_BNH.HOJA_KARDEX);
  if (hKardex.getLastRow() === 0) {
    const encKardex = ["Fecha", "Tipo_Movimiento", "SKU", "Nombre_Pieza", "Cantidad", "Responsable", "Detalle"];
    hKardex.appendRow(encKardex);
    hKardex.getRange(1, 1, 1, encKardex.length)
      .setBackground(CONFIG_BNH.COLOR_AZUL_BNH)
      .setFontColor(CONFIG_BNH.COLOR_TEXTO_BLANCO)
      .setFontWeight("bold");
  }

  // 3. Crear o preparar pestaña Almacen_Garantia
  let hGar = ss.getSheetByName(CONFIG_BNH.HOJA_GARANTIA);
  if (!hGar) hGar = ss.insertSheet(CONFIG_BNH.HOJA_GARANTIA);
  if (hGar.getLastRow() === 0) {
    const encGar = ["ID_RMA", "Fecha", "SKU", "Nombre_Pieza", "Cantidad", "Solicitante_Tecnico", "Cliente", "Equipo", "Serial", "Ticket_Mindray", "Guia_DHL", "Estado"];
    hGar.appendRow(encGar);
    hGar.getRange(1, 1, 1, encGar.length)
      .setBackground(CONFIG_BNH.COLOR_VERDE_BNH)
      .setFontColor(CONFIG_BNH.COLOR_TEXTO_BLANCO)
      .setFontWeight("bold");
  }
}

function cargarLoteInicialMindray_(hoja) {
  const lote = [
    ["120-000179-01", "3C5A Ultrasonic Transducer", "Transductores", 1942.75, 2, "VERDADERO"],
    ["023-002766-00", "wireless router", "Conectividad", 294.50, 1, "VERDADERO"],
    ["115-095533-00", "AC-DC Power Box", "Fuentes de Poder", 432.25, 1, "VERDADERO"],
    ["051-000386-03", "HV Control Board", "Tarjetas Electrónicas", 831.25, 1, "VERDADERO"],
    ["115-090186-00", "Tube Handle Assembly (electric)", "Ensambles Mecánicos", 365.75, 1, "VERDADERO"],
    ["023-002288-00", '2" trackball', "Periféricos", 185.25, 2, "VERDADERO"],
    ["115-077150-00", "Small Keyboard Kit(EN/dark gray)", "Periféricos", 432.25, 1, "VERDADERO"],
    ["115-104872-00", "SSD Assembly (FRU/1T)", "Almacenamiento", 574.75, 1, "VERDADERO"],
    ["115-080967-00", "GPU Module Kit", "Módulos PC / Video", 1824.00, 1, "VERDADERO"],
    ["115-077969-00", "SW-PHV board Kit", "Tarjetas Electrónicas", 1130.50, 1, "VERDADERO"],
    ["115-083046-01", "Main Board Assembly (2166/FRU)", "Tarjetas Principales", 3605.25, 1, "VERDADERO"],
    ["115-083045-00", "PC Module Assembly (FRU)", "Módulos PC / Video", 2517.50, 1, "VERDADERO"],
    ["115-123138-00", "SSD Assembly(2142/1TWin10/)", "Almacenamiento", 418.00, 1, "VERDADERO"],
    ["115-123139-00", "HDD Assembly(2142/1TWin10//FRU)", "Almacenamiento", 351.50, 1, "VERDADERO"],
    ["115-109924-00", "PC Module(FRU)", "Módulos PC / Video", 1710.00, 1, "VERDADERO"],
    ["115-111458-00", "LCD Assembly (MX3/FRU)", "Pantallas", 1320.50, 1, "VERDADERO"],
    ["115-113640-02", "Main Board Assembly(2 sockets/FRU)", "Tarjetas Principales", 3638.50, 1, "VERDADERO"],
    ["115-109922-00", "Main Unit Dual Fans (FRU)", "Ventilación", 104.50, 1, "FALSO"],
    ["115-109923-00", "Main Unit Triple Fans (FRU)", "Ventilación", 118.75, 1, "FALSO"],
    ["115-114979-01", "Main Board Assembly(FRU)", "Tarjetas Principales", 2128.00, 1, "VERDADERO"],
    ["115-067749-01", "Wi-Fi Module", "Conectividad", 171.00, 15, "FALSO"]
  ];

  const filas = lote.map(item => [
    item[0], item[0], item[1], "Producto Almacenable", true, true,
    "Cantidades pedidas", "", item[2], "unidad", "unidad",
    item[3], 0, "", "", item[2], item[5], CONFIG_BNH.COMPANIA, item[4]
  ]);

  hoja.getRange(2, 1, filas.length, filas[0].length).setValues(filas);
}
