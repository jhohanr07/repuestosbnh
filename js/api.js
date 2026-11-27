/* ==========================================================================
   CONECTOR API CON GOOGLE APPS SCRIPT + RESPALDO LOCAL
   Usa Content-Type: text/plain para evitar bloqueos CORS del navegador hacia Google.
   ========================================================================== */

const BnhApi = {
  getApiUrl() {
    return localStorage.getItem("bnh_gas_url") || BNH_CONFIG.GOOGLE_SCRIPT_URL || "";
  },

  setApiUrl(url) {
    localStorage.setItem("bnh_gas_url", (url || "").trim());
  },

  // Lee el estado completo desde Google Sheets o desde localStorage si aún no hay URL conectada
  async cargarEstado() {
    const url = this.getApiUrl();
    if (url) {
      try {
        const res = await fetch(`${url}?action=obtenerTodo`);
        const json = await res.json();
        if (json && json.ok) {
          this.guardarLocal(json.data);
          return { origen: "cloud", data: json.data };
        }
      } catch (err) {
        console.warn("No se pudo conectar con Google Apps Script, usando copia local:", err);
      }
    }
    return { origen: "local", data: this.leerLocal() };
  },

  // Envía una operación (entrada, salida, garantía, precio) a Google Apps Script
  async enviarAccion(accion, payload) {
    const url = this.getApiUrl();
    if (!url) {
      return { ok: true, localOnly: true };
    }
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: accion, payload })
    });
    return await res.json();
  },

  leerLocal() {
    const raw = localStorage.getItem("bnh_inventario_state_v1");
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (e) {
        console.error(e);
      }
    }
    const estadoInicial = {
      productos: BNH_CONFIG.INITIAL_PRODUCTS.map(p => ({
        ...p,
        codigoBarras: p.sku,
        impuestoCliente: BNH_CONFIG.IMPUESTO_DEFAULT,
        impuestoProveedor: BNH_CONFIG.IMPUESTO_DEFAULT
      })),
      garantias: [],
      kardex: [
        {
          fecha: "2026-11-23 09:00",
          tipo: "ENTRADA INICIAL",
          sku: "LOTE-MINDRAY",
          nombre: "Factura Mindray AVE-30439169/30439170 (21 ítems)",
          cantidad: 37,
          responsable: "Almacén Principal BNH",
          detalle: "PI/ISTO 42437783"
        }
      ]
    };
    this.guardarLocal(estadoInicial);
    return estadoInicial;
  },

  guardarLocal(data) {
    localStorage.setItem("bnh_inventario_state_v1", JSON.stringify(data));
  }
};
