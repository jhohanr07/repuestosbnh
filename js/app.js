/* ==========================================================================
   LÓGICA PRINCIPAL DE LA INTERFAZ — BNH MEDICAL
   Controla pestañas, entradas, salidas, almacén de garantía y exportación Odoo.
   ========================================================================== */

let estadoApp = {
  productos: [],
  garantias: [],
  kardex: []
};

document.addEventListener("DOMContentLoaded", async () => {
  configurarEventosUI();
  await sincronizarDatos();
});

async function sincronizarDatos() {
  const respuesta = await BnhApi.cargarEstado();
  estadoApp = respuesta.data;
  actualizarIndicadorConexion(respuesta.origen);
  renderizarTodo();
}

function actualizarIndicadorConexion(origen) {
  const badge = document.getElementById("conexionBadge");
  if (origen === "cloud") {
    badge.className = "badge badge-ok";
    badge.textContent = "Conectado a Google Sheets";
  } else {
    badge.className = "badge badge-info";
    badge.textContent = "Modo Local (Navegador)";
  }
}

function renderizarTodo() {
  renderizarKPIs();
  renderizarTablaAlmacen();
  renderizarTablaGarantia();
  renderizarTablaKardex();
  renderizarTablaOdoo();
  llenarSelectoresProductos();
}

function renderizarKPIs() {
  const totalUnidades = estadoApp.productos.reduce((acc, p) => acc + Number(p.stock || 0), 0);
  const valorCosto = estadoApp.productos.reduce((acc, p) => acc + Number(p.stock || 0) * Number(p.costo || 0), 0);
  const esperandoTecnico = estadoApp.garantias.filter(g => g.estado === "1. Esperando Técnico").length;
  const enAlmacenGarantia = estadoApp.garantias.filter(g => g.estado !== "1. Esperando Técnico").length;

  document.getElementById("kpiSkus").textContent = estadoApp.productos.length;
  document.getElementById("kpiUnidades").textContent = `${totalUnidades} uds. disponibles`;
  document.getElementById("kpiCosto").textContent = `$${formatearMoneda(valorCosto)}`;
  document.getElementById("kpiEsperando").textContent = esperandoTecnico;
  document.getElementById("kpiCasaMatriz").textContent = enAlmacenGarantia;
}

function renderizarTablaAlmacen() {
  const filtro = (document.getElementById("buscarInventario").value || "").toLowerCase();
  const tbody = document.getElementById("tablaInventarioBody");
  tbody.innerHTML = "";

  const filtrados = estadoApp.productos.filter(p =>
    p.sku.toLowerCase().includes(filtro) ||
    p.nombre.toLowerCase().includes(filtro) ||
    (p.categoria || "").toLowerCase().includes(filtro)
  );

  filtrados.forEach(prod => {
    const stockBadge = prod.stock > 0
      ? `<span class="badge badge-ok">${prod.stock} uds</span>`
      : `<span class="badge badge-danger">Agotado (0)</span>`;

    const precioTexto = Number(prod.precioVenta) > 0
      ? `$${formatearMoneda(prod.precioVenta)}`
      : `<span class="badge badge-warn">Manual ($0.00)</span>`;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="mono"><strong>${escaparHTML(prod.sku)}</strong></td>
      <td>${escaparHTML(prod.nombre)}</td>
      <td>${escaparHTML(prod.categoria || "Repuestos Médicos")}</td>
      <td class="mono">$${formatearMoneda(prod.costo)}</td>
      <td class="mono">${precioTexto}</td>
      <td>${stockBadge}</td>
      <td>
        <button class="btn btn-outline btn-sm" onclick="abrirModalPrecio('${escaparHTML(prod.sku)}')">
          Editar Precio / IVA
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function renderizarTablaGarantia() {
  const filtro = (document.getElementById("buscarGarantia").value || "").toLowerCase();
  const tbody = document.getElementById("tablaGarantiaBody");
  tbody.innerHTML = "";

  const lista = estadoApp.garantias.filter(g =>
    (g.sku || "").toLowerCase().includes(filtro) ||
    (g.cliente || "").toLowerCase().includes(filtro) ||
    (g.serial || "").toLowerCase().includes(filtro) ||
    (g.ticketMindray || "").toLowerCase().includes(filtro) ||
    (g.guiaDhl || "").toLowerCase().includes(filtro)
  );

  if (lista.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:#68708A;padding:1.5rem;">No hay piezas registradas en el circuito de garantía todavía.</td></tr>`;
    return;
  }

  lista.forEach(item => {
    let badgeClase = "badge-info";
    if (item.estado === "1. Esperando Técnico") badgeClase = "badge-warn";
    if (item.estado === "4. Cerrado / Recibido") badgeClase = "badge-ok";

    const botonRecibir = item.estado === "1. Esperando Técnico"
      ? `<button class="btn btn-entry btn-sm" onclick="confirmarEntregaTecnico('${item.id}')">Confirmar Pieza Técnico</button>`
      : "";

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="mono">${escaparHTML(item.id)}<br><small style="color:#68708A">${escaparHTML(item.fecha)}</small></td>
      <td><strong class="mono">${escaparHTML(item.sku)}</strong><br>${escaparHTML(item.nombre)} (${item.cantidad} ud)</td>
      <td><strong>${escaparHTML(item.cliente)}</strong><br><small>${escaparHTML(item.equipo)} | S/N: <span class="mono">${escaparHTML(item.serial)}</span></small></td>
      <td>${escaparHTML(item.solicitante)}</td>
      <td class="mono">${escaparHTML(item.ticketMindray || "—")}</td>
      <td class="mono">${escaparHTML(item.guiaDhl || "—")}</td>
      <td><span class="badge ${badgeClase}">${escaparHTML(item.estado)}</span></td>
      <td style="display:flex;gap:0.4rem;flex-wrap:wrap;">
        ${botonRecibir}
        <button class="btn btn-outline btn-sm" onclick="abrirModalEditarGarantia('${item.id}')">Ticket / DHL</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function renderizarTablaKardex() {
  const tbody = document.getElementById("tablaKardexBody");
  tbody.innerHTML = "";
  estadoApp.kardex.slice().reverse().forEach(mov => {
    const esEntrada = mov.tipo.includes("ENTRADA");
    const badge = esEntrada
      ? `<span class="badge badge-ok">${escaparHTML(mov.tipo)}</span>`
      : `<span class="badge badge-info">${escaparHTML(mov.tipo)}</span>`;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="mono">${escaparHTML(mov.fecha)}</td>
      <td>${badge}</td>
      <td class="mono">${escaparHTML(mov.sku)}</td>
      <td>${escaparHTML(mov.nombre)}</td>
      <td class="mono"><strong>${esEntrada ? "+" : "-"}${mov.cantidad}</strong></td>
      <td>${escaparHTML(mov.responsable)}</td>
      <td>${escaparHTML(mov.detalle || "")}</td>
    `;
    tbody.appendChild(tr);
  });
}

function renderizarTablaOdoo() {
  const tbody = document.getElementById("tablaOdooBody");
  tbody.innerHTML = "";
  estadoApp.productos.forEach(p => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="mono">${escaparHTML(p.sku)}</td>
      <td class="mono">${escaparHTML(p.codigoBarras || p.sku)}</td>
      <td>${escaparHTML(p.nombre)}</td>
      <td>${BNH_CONFIG.TIPO_PRODUCTO_DEFAULT}</td>
      <td>TRUE</td>
      <td>TRUE</td>
      <td>${escaparHTML(p.categoria || "Repuestos Médicos")}</td>
      <td class="mono">${Number(p.costo).toFixed(2)}</td>
      <td class="mono">${Number(p.precioVenta || 0).toFixed(2)}</td>
      <td>${escaparHTML(p.impuestoCliente || "")}</td>
      <td>${escaparHTML(p.rastreo || "VERDADERO")}</td>
      <td>${BNH_CONFIG.COMPANIA_DEFAULT}</td>
    `;
    tbody.appendChild(tr);
  });
}

function llenarSelectoresProductos() {
  const selectEntrada = document.getElementById("entradaSkuExistente");
  const selectSalida = document.getElementById("salidaSku");
  const selectGarantiaManual = document.getElementById("garantiaManualSku");

  const opcionesTodas = `<option value="">-- Nueva pieza (escribir abajo) --</option>` +
    estadoApp.productos.map(p => `<option value="${escaparHTML(p.sku)}">${escaparHTML(p.sku)} — ${escaparHTML(p.nombre)} (Stock: ${p.stock})</option>`).join("");

  const opcionesConStock = estadoApp.productos
    .map(p => `<option value="${escaparHTML(p.sku)}" ${p.stock <= 0 ? "disabled" : ""}>${escaparHTML(p.sku)} — ${escaparHTML(p.nombre)} (Disp: ${p.stock})</option>`)
    .join("");

  selectEntrada.innerHTML = opcionesTodas;
  selectSalida.innerHTML = opcionesConStock;
  selectGarantiaManual.innerHTML = estadoApp.productos
    .map(p => `<option value="${escaparHTML(p.sku)}">${escaparHTML(p.sku)} — ${escaparHTML(p.nombre)}</option>`)
    .join("");
}

/* ==========================================================================
   EVENTOS DE FORMULARIOS Y VENTANAS MODALES
   ========================================================================== */

function configurarEventosUI() {
  // Cambio de pestañas
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(btn.dataset.tab).classList.add("active");
    });
  });

  // Buscadores en tiempo real
  document.getElementById("buscarInventario").addEventListener("input", renderizarTablaAlmacen);
  document.getElementById("buscarGarantia").addEventListener("input", renderizarTablaGarantia);

  // Autocompletar datos al elegir un SKU existente en Entradas
  document.getElementById("entradaSkuExistente").addEventListener("change", (e) => {
    const prod = estadoApp.productos.find(p => p.sku === e.target.value);
    if (prod) {
      document.getElementById("entradaSku").value = prod.sku;
      document.getElementById("entradaNombre").value = prod.nombre;
      document.getElementById("entradaCategoria").value = prod.categoria || "";
      document.getElementById("entradaCosto").value = prod.costo;
    }
  });

  // Mostrar u ocultar campos Cliente / Equipo / Serial cuando la Salida es por Garantía
  document.getElementById("salidaMotivo").addEventListener("change", (e) => {
    const bloque = document.getElementById("bloqueCamposGarantia");
    const esGarantia = e.target.value === "GARANTIA";
    bloque.classList.toggle("visible", esGarantia);
    document.getElementById("salidaCliente").required = esGarantia;
    document.getElementById("salidaEquipo").required = esGarantia;
    document.getElementById("salidaSerial").required = esGarantia;
  });

  // Guardar Entrada en Almacén Principal
  document.getElementById("formEntrada").addEventListener("submit", async (e) => {
    e.preventDefault();
    const sku = document.getElementById("entradaSku").value.trim();
    const nombre = document.getElementById("entradaNombre").value.trim();
    const categoria = document.getElementById("entradaCategoria").value.trim() || "Repuestos Médicos";
    const cantidad = Number(document.getElementById("entradaCantidad").value);
    const costo = Number(document.getElementById("entradaCosto").value || 0);
    const referenciaDoc = document.getElementById("entradaDocumento").value.trim() || "Ingreso Almacén Principal";

    let prod = estadoApp.productos.find(p => p.sku === sku);
    if (prod) {
      prod.stock = Number(prod.stock) + cantidad;
      if (costo > 0) prod.costo = costo;
    } else {
      prod = {
        sku,
        codigoBarras: sku,
        nombre,
        categoria,
        costo,
        precioVenta: 0,
        impuestoCliente: "",
        impuestoProveedor: "",
        stock: cantidad,
        rastreo: "VERDADERO"
      };
      estadoApp.productos.push(prod);
    }

    estadoApp.kardex.push({
      fecha: obtenerFechaHora(),
      tipo: "ENTRADA PRINCIPAL",
      sku,
      nombre: prod.nombre,
      cantidad,
      responsable: "Almacén Principal",
      detalle: referenciaDoc
    });

    BnhApi.guardarLocal(estadoApp);
    await BnhApi.enviarAccion("registrarEntrada", { sku, nombre, categoria, cantidad, costo, referenciaDoc });
    cerrarModal("modalEntrada");
    e.target.reset();
    renderizarTodo();
    mostrarToast(`Entrada registrada: +${cantidad} ud(s) de ${sku}`);
  });

  // Guardar Salida (Venta o Garantía con precarga para entrega del técnico al día siguiente)
  document.getElementById("formSalida").addEventListener("submit", async (e) => {
    e.preventDefault();
    const solicitante = document.getElementById("salidaSolicitante").value.trim();
    const sku = document.getElementById("salidaSku").value;
    const cantidad = Number(document.getElementById("salidaCantidad").value);
    const motivo = document.getElementById("salidaMotivo").value;

    const prod = estadoApp.productos.find(p => p.sku === sku);
    if (!prod || prod.stock < cantidad) {
      mostrarToast("Error: Stock insuficiente en el Almacén Principal.");
      return;
    }

    const cliente = document.getElementById("salidaCliente").value.trim();
    const equipo = document.getElementById("salidaEquipo").value.trim();
    const serial = document.getElementById("salidaSerial").value.trim();
    const ticketMindray = document.getElementById("salidaTicket").value.trim();

    if (motivo === "GARANTIA" && (!cliente || !equipo || !serial)) {
      mostrarToast("Completa Cliente, Equipo y Serial para salidas por Garantía.");
      return;
    }

    // 1. Descontar del Almacén Principal
    prod.stock -= cantidad;

    // 2. Registrar en Kardex
    const detalleMov = motivo === "GARANTIA"
      ? `Garantía | Cliente: ${cliente} | Equipo: ${equipo} | S/N: ${serial}`
      : "Salida por Venta";

    estadoApp.kardex.push({
      fecha: obtenerFechaHora(),
      tipo: motivo === "GARANTIA" ? "SALIDA GARANTÍA" : "SALIDA VENTA",
      sku: prod.sku,
      nombre: prod.nombre,
      cantidad,
      responsable: solicitante,
      detalle: detalleMov
    });

    // 3. Si es Garantía, dejar PRECARGADO esperando que el técnico entregue la pieza dañada al día siguiente
    let nuevoIdGarantia = null;
    if (motivo === "GARANTIA") {
      nuevoIdGarantia = `RMA-${String(estadoApp.garantias.length + 1).padStart(4, "0")}`;
      estadoApp.garantias.push({
        id: nuevoIdGarantia,
        fecha: obtenerFechaHora(),
        sku: prod.sku,
        nombre: prod.nombre,
        cantidad,
        solicitante,
        cliente,
        equipo,
        serial,
        ticketMindray,
        guiaDhl: "",
        estado: "1. Esperando Técnico"
      });
    }

    BnhApi.guardarLocal(estadoApp);
    await BnhApi.enviarAccion("registrarSalida", {
      idGarantia: nuevoIdGarantia,
      solicitante, sku, cantidad, motivo, cliente, equipo, serial, ticketMindray
    });

    cerrarModal("modalSalida");
    e.target.reset();
    document.getElementById("bloqueCamposGarantia").classList.remove("visible");
    renderizarTodo();
    mostrarToast(
      motivo === "GARANTIA"
        ? `Salida aplicada y ficha ${nuevoIdGarantia} precargada esperando pieza del técnico.`
        : `Salida por Venta registrada (-${cantidad} ud).`
    );
  });

  // Guardar Precio de Venta e Impuesto manual para Odoo
  document.getElementById("formPrecio").addEventListener("submit", async (e) => {
    e.preventDefault();
    const sku = document.getElementById("precioSku").value;
    const precioVenta = Number(document.getElementById("precioValor").value || 0);
    const impuesto = document.getElementById("precioImpuesto").value.trim();

    const prod = estadoApp.productos.find(p => p.sku === sku);
    if (prod) {
      prod.precioVenta = precioVenta;
      prod.impuestoCliente = impuesto;
      prod.impuestoProveedor = impuesto;
    }

    BnhApi.guardarLocal(estadoApp);
    await BnhApi.enviarAccion("actualizarPrecioManual", { sku, precioVenta, impuesto });
    cerrarModal("modalPrecio");
    renderizarTodo();
    mostrarToast(`Precio manual actualizado para ${sku}`);
  });

  // Guardar actualización de Ticket Mindray / Guía DHL / Estado
  document.getElementById("formEditarGarantia").addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("editGarantiaId").value;
    const ticketMindray = document.getElementById("editGarantiaTicket").value.trim();
    const guiaDhl = document.getElementById("editGarantiaDhl").value.trim();
    const estado = document.getElementById("editGarantiaEstado").value;

    const item = estadoApp.garantias.find(g => g.id === id);
    if (item) {
      item.ticketMindray = ticketMindray;
      item.guiaDhl = guiaDhl;
      item.estado = estado;
    }

    BnhApi.guardarLocal(estadoApp);
    await BnhApi.enviarAccion("actualizarGarantia", { id, ticketMindray, guiaDhl, estado });
    cerrarModal("modalEditarGarantia");
    renderizarTodo();
    mostrarToast(`Seguimiento ${id} actualizado.`);
  });

  // Ingreso manual directo al Almacén de Garantía
  document.getElementById("formGarantiaManual").addEventListener("submit", async (e) => {
    e.preventDefault();
    const sku = document.getElementById("garantiaManualSku").value;
    const prod = estadoApp.productos.find(p => p.sku === sku);
    const id = `RMA-${String(estadoApp.garantias.length + 1).padStart(4, "0")}`;

    const nuevo = {
      id,
      fecha: obtenerFechaHora(),
      sku,
      nombre: prod ? prod.nombre : sku,
      cantidad: Number(document.getElementById("garantiaManualCantidad").value || 1),
      solicitante: document.getElementById("garantiaManualTecnico").value.trim(),
      cliente: document.getElementById("garantiaManualCliente").value.trim(),
      equipo: document.getElementById("garantiaManualEquipo").value.trim(),
      serial: document.getElementById("garantiaManualSerial").value.trim(),
      ticketMindray: document.getElementById("garantiaManualTicket").value.trim(),
      guiaDhl: document.getElementById("garantiaManualDhl").value.trim(),
      estado: "2. En Almacén Garantía (Por Enviar)"
    };

    estadoApp.garantias.push(nuevo);
    BnhApi.guardarLocal(estadoApp);
    await BnhApi.enviarAccion("ingresoManualGarantia", nuevo);
    cerrarModal("modalGarantiaManual");
    e.target.reset();
    renderizarTodo();
    mostrarToast(`Pieza ingresada manualmente al Almacén de Garantía (${id}).`);
  });

  // Conectar URL de Google Apps Script
  document.getElementById("formApi").addEventListener("submit", async (e) => {
    e.preventDefault();
    const url = document.getElementById("inputApiUrl").value.trim();
    BnhApi.setApiUrl(url);
    cerrarModal("modalApi");
    await sincronizarDatos();
    mostrarToast(url ? "URL de Google Apps Script guardada." : "Modo local activado.");
  });
}

/* ==========================================================================
   ACCIONES RÁPIDAS Y EXPORTACIÓN EXACTA A ODOO (18 COLUMNAS)
   ========================================================================== */

async function confirmarEntregaTecnico(id) {
  const item = estadoApp.garantias.find(g => g.id === id);
  if (!item) return;
  item.estado = "2. En Almacén Garantía (Por Enviar)";
  estadoApp.kardex.push({
    fecha: obtenerFechaHora(),
    tipo: "ENTRADA GARANTÍA",
    sku: item.sku,
    nombre: item.nombre,
    cantidad: item.cantidad,
    responsable: item.solicitante,
    detalle: `Técnico entregó pieza dañada (${item.id}) para Casa Matriz`
  });
  BnhApi.guardarLocal(estadoApp);
  await BnhApi.enviarAccion("actualizarGarantia", {
    id: item.id,
    ticketMindray: item.ticketMindray,
    guiaDhl: item.guiaDhl,
    estado: item.estado
  });
  renderizarTodo();
  mostrarToast(`Pieza ${item.sku} recibida en Almacén de Garantía.`);
}

function abrirModalPrecio(sku) {
  const prod = estadoApp.productos.find(p => p.sku === sku);
  if (!prod) return;
  document.getElementById("precioSku").value = prod.sku;
  document.getElementById("precioNombreInfo").textContent = `${prod.sku} — ${prod.nombre} (Costo: $${formatearMoneda(prod.costo)})`;
  document.getElementById("precioValor").value = prod.precioVenta || 0;
  document.getElementById("precioImpuesto").value = prod.impuestoCliente || "";
  abrirModal("modalPrecio");
}

function abrirModalEditarGarantia(id) {
  const item = estadoApp.garantias.find(g => g.id === id);
  if (!item) return;
  document.getElementById("editGarantiaId").value = item.id;
  document.getElementById("editGarantiaInfo").textContent = `${item.id} | ${item.sku} — Cliente: ${item.cliente} (S/N: ${item.serial})`;
  document.getElementById("editGarantiaTicket").value = item.ticketMindray || "";
  document.getElementById("editGarantiaDhl").value = item.guiaDhl || "";
  document.getElementById("editGarantiaEstado").value = item.estado;
  abrirModal("modalEditarGarantia");
}

function abrirModalApi() {
  document.getElementById("inputApiUrl").value = BnhApi.getApiUrl();
  abrirModal("modalApi");
}

function descargarPlantillaOdooCSV() {
  const filas = [BNH_CONFIG.ODOO_HEADERS];

  estadoApp.productos.forEach(p => {
    filas.push([
      p.sku,
      p.codigoBarras || p.sku,
      p.nombre,
      BNH_CONFIG.TIPO_PRODUCTO_DEFAULT,
      "TRUE",
      "TRUE",
      BNH_CONFIG.POLITICA_FACTURACION_DEFAULT,
      "",
      p.categoria || "Repuestos Médicos",
      BNH_CONFIG.UNIDAD_MEDIDA_DEFAULT,
      BNH_CONFIG.UNIDAD_MEDIDA_DEFAULT,
      Number(p.costo || 0).toFixed(2),
      Number(p.precioVenta || 0).toFixed(2),
      p.impuestoCliente || "",
      p.impuestoProveedor || "",
      p.categoria || "Mindray",
      p.rastreo || "VERDADERO",
      BNH_CONFIG.COMPANIA_DEFAULT
    ]);
  });

  const csvContenido = "﻿" + filas.map(fila =>
    fila.map(celda => `"${String(celda ?? "").replace(/"/g, '""')}"`).join(",")
  ).join("\r\n");

  const blob = new Blob([csvContenido], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "Plantilla_Productos_Odoo_BNH_Medical.csv";
  link.click();
  mostrarToast("Plantilla oficial de 18 columnas descargada para Odoo.");
}

/* Utilidades de apoyo */
function abrirModal(id) {
  document.getElementById(id).classList.add("open");
}

function cerrarModal(id) {
  document.getElementById(id).classList.remove("open");
}

function mostrarToast(mensaje) {
  const t = document.getElementById("toastMensaje");
  t.textContent = mensaje;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 3600);
}

function formatearMoneda(num) {
  return Number(num || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function obtenerFechaHora() {
  const d = new Date();
  const pad = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function escaparHTML(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
