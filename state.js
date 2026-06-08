/* ============================================================
   state.js · Estado de la aplicación + persistencia (localStorage)
   Incluye catálogo editable (unidades, contenidos y estándares
   agregados por el/la docente) que se combina con los datos base.
   ============================================================ */
(function (global) {
  'use strict';
  const D = global.DATA;
  const KEY = D.APP.storageKey;

  const defaults = () => ({
    version: 3,
    settings: {
      docente: '',
      institucionPie: `${D.APP.org} · ${D.APP.institution}`
    },
    // Selección de trabajo del Constructor
    draft: {
      asignaturaId: 'fisiologia',
      ra: [],           // Resultados de Aprendizaje seleccionados (textos)
      entorno: D.ENTORNOS[1],
      ambitos: [D.AMBITOS[0].id],
      nivel: D.NIVELES[1].id,
      ejes: [D.EJES[0].id],
      unidadId: '',
      contenidos: [],
      estPed: ['EP2', 'EP3'],
      estDisc: ['A'],
      dimensiones: D.DIMENSIONES.slice(0, 4).map(d => d.id),
      complejidad: 2,
      autor: '',
      seed: ''
    },
    // Catálogo personalizado del/la docente
    catalogo: {
      asignaturas: [],  // asignaturas propias {id, nombre, area, ra:[], unidades:[], custom:true}
      raExtra: {},      // RA agregados a asignaturas base: { asignaturaId: [textos] }
      entornos: [],     // strings (entornos pedagógico-deportivos)
      unidades: [],     // {id, asignaturaId, nivel, eje, nombre, oa, aprendizaje, contenidos:[], custom:true}
      contenidos: [],   // strings adicionales globales
      estPed: [],       // {id, dominio, nombre, desc, custom:true}
      estDisc: []       // {id, nombre, desc, custom:true}
    },
    casos: [],
    currentId: null
  });

  let state = null;
  const subs = [];

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      const base = defaults();
      if (raw) {
        const p = JSON.parse(raw);
        state = Object.assign(base, p);
        state.settings = Object.assign(base.settings, p.settings || {});
        state.draft = Object.assign(base.draft, p.draft || p.params || {});
        state.catalogo = Object.assign(base.catalogo, p.catalogo || {});
        ['asignaturas', 'entornos', 'unidades', 'contenidos', 'estPed', 'estDisc'].forEach(k => {
          if (!Array.isArray(state.catalogo[k])) state.catalogo[k] = [];
        });
        if (!state.catalogo.raExtra || typeof state.catalogo.raExtra !== 'object') state.catalogo.raExtra = {};
        if (!state.draft.asignaturaId) state.draft.asignaturaId = 'fisiologia';
        if (!Array.isArray(state.draft.ra)) state.draft.ra = [];
        // Migración: eje/ambito (string) -> ejes/ambitos (arreglo)
        if (!Array.isArray(state.draft.ejes)) state.draft.ejes = state.draft.eje ? [state.draft.eje] : [D.EJES[0].id];
        if (!Array.isArray(state.draft.ambitos)) state.draft.ambitos = state.draft.ambito ? [state.draft.ambito] : [D.AMBITOS[0].id];
        if (!Array.isArray(state.casos)) state.casos = [];
      } else state = base;
    } catch (e) { console.warn('Estado corrupto, reiniciando:', e); state = defaults(); }
  }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn(e); } }
  function emit() { subs.forEach(fn => { try { fn(state); } catch (e) { console.error(e); } }); }
  function uid(pfx) { return pfx + '_' + Date.now().toString(36) + Math.floor(Math.random() * 1e3); }

  const Store = {
    get: () => state,
    subscribe(fn) { subs.push(fn); return () => { const i = subs.indexOf(fn); if (i >= 0) subs.splice(i, 1); }; },

    /* ---- Selección de trabajo ---- */
    setDraft(patch) { Object.assign(state.draft, patch); persist(); emit(); },
    getDraft() { return state.draft; },
    setSettings(patch) { Object.assign(state.settings, patch); persist(); emit(); },

    /* ---- Asignaturas de la carrera (base + propias) ---- */
    asignaturasAll() { return D.ASIGNATURAS_EFI.concat(state.catalogo.asignaturas); },
    asignaturaById(id) { return Store.asignaturasAll().find(a => a.id === id) || null; },
    // RA combinados: los de la asignatura + los agregados por el/la docente
    raFor(asignaturaId) {
      const a = Store.asignaturaById(asignaturaId);
      const extra = state.catalogo.raExtra[asignaturaId] || [];
      return (a ? a.ra.slice() : []).concat(extra);
    },
    addAsignatura(obj) {
      const a = Object.assign({ id: uid('asig'), nombre: '', area: 'Disciplinar', ra: [], unidades: [] }, obj, { custom: true });
      if (!a.nombre) return null;
      a.unidades = (a.unidades || []).map((u, i) => Object.assign({
        id: 'u-' + a.id + '-' + (i + 1), asignaturaId: a.id, asignatura: a.nombre,
        oa: 'Asignatura propia', aprendizaje: '', contenidos: []
      }, u));
      state.catalogo.asignaturas.unshift(a); persist(); emit(); return a;
    },
    deleteAsignatura(id) { state.catalogo.asignaturas = state.catalogo.asignaturas.filter(a => a.id !== id); persist(); emit(); },
    addRA(asignaturaId, txt) {
      txt = String(txt || '').trim(); if (!txt) return;
      const cust = state.catalogo.asignaturas.find(a => a.id === asignaturaId);
      if (cust) { cust.ra.push(txt); } else { (state.catalogo.raExtra[asignaturaId] = state.catalogo.raExtra[asignaturaId] || []).push(txt); }
      persist(); emit();
    },

    entornosAll() { return D.ENTORNOS.concat(state.catalogo.entornos); },
    addEntorno(txt) { txt = String(txt || '').trim(); if (txt && !Store.entornosAll().includes(txt)) { state.catalogo.entornos.unshift(txt); persist(); emit(); } return txt; },
    deleteEntorno(txt) { state.catalogo.entornos = state.catalogo.entornos.filter(e => e !== txt); persist(); emit(); },

    /* ---- Unidades ---- */
    // Unidades de una asignatura (base) + unidades propias asociadas a ella.
    unidadesFor(asignaturaId, nivel, eje) {
      const a = Store.asignaturaById(asignaturaId);
      let base = a ? a.unidades.slice() : [];
      if (asignaturaId === 'escolar' && (nivel || eje)) {
        base = base.filter(u => (!nivel || u.nivel === nivel) && (!eje || u.eje === eje));
      }
      const propias = state.catalogo.unidades.filter(u => u.asignaturaId === asignaturaId);
      return base.concat(propias);
    },
    allUnidades() {
      const out = [];
      Store.asignaturasAll().forEach(a => a.unidades.forEach(u => out.push(u)));
      return out.concat(state.catalogo.unidades).concat(D.UNIDADES);
    },
    unidadById(id) { return Store.allUnidades().find(u => u.id === id) || null; },
    estPedAll() { return D.ESTANDARES_PED.concat(state.catalogo.estPed); },
    estDiscAll() { return D.ESTANDARES_DISC.concat(state.catalogo.estDisc); },
    estById(id) {
      return Store.estPedAll().concat(Store.estDiscAll()).find(e => e.id === id) || null;
    },
    contenidosExtra() { return state.catalogo.contenidos.slice(); },

    /* ---- CRUD catálogo (solo elementos custom son editables/eliminables) ---- */
    addUnidad(u) {
      u = Object.assign({ id: uid('u-cus'), nivel: D.NIVELES[0].id, eje: D.EJES[0].id, nombre: '', oa: '', aprendizaje: '', contenidos: [] }, u, { custom: true });
      state.catalogo.unidades.unshift(u); persist(); emit(); return u;
    },
    updateUnidad(id, patch) { const u = state.catalogo.unidades.find(x => x.id === id); if (u) { Object.assign(u, patch); persist(); emit(); } return u; },
    deleteUnidad(id) { state.catalogo.unidades = state.catalogo.unidades.filter(u => u.id !== id); persist(); emit(); },

    addEstPed(e) { e = Object.assign({ id: uid('EP-c'), dominio: 'A', nombre: '', desc: '' }, e, { custom: true }); state.catalogo.estPed.unshift(e); persist(); emit(); return e; },
    deleteEstPed(id) { state.catalogo.estPed = state.catalogo.estPed.filter(e => e.id !== id); persist(); emit(); },
    addEstDisc(e) { e = Object.assign({ id: uid('ED-c'), nombre: '', desc: '' }, e, { custom: true }); state.catalogo.estDisc.unshift(e); persist(); emit(); return e; },
    deleteEstDisc(id) { state.catalogo.estDisc = state.catalogo.estDisc.filter(e => e.id !== id); persist(); emit(); },

    addContenido(txt) { txt = String(txt || '').trim(); if (txt && !state.catalogo.contenidos.includes(txt)) { state.catalogo.contenidos.unshift(txt); persist(); emit(); } },
    deleteContenido(txt) { state.catalogo.contenidos = state.catalogo.contenidos.filter(c => c !== txt); persist(); emit(); },

    /* ---- Casos ---- */
    saveCaso(caso) {
      const i = state.casos.findIndex(c => c.id === caso.id);
      if (i >= 0) state.casos[i] = caso; else state.casos.unshift(caso);
      state.currentId = caso.id; persist(); emit(); return caso;
    },
    getCaso(id) { return state.casos.find(c => c.id === id) || null; },
    current() { return state.currentId ? Store.getCaso(state.currentId) : null; },
    setCurrent(id) { state.currentId = id; persist(); emit(); },
    deleteCaso(id) {
      state.casos = state.casos.filter(c => c.id !== id);
      if (state.currentId === id) state.currentId = state.casos[0] ? state.casos[0].id : null;
      persist(); emit();
    },
    updateCaso(id, patch) { const c = Store.getCaso(id); if (c) { Object.assign(c, patch); persist(); emit(); } return c; },

    setScore(casoId, criterioId, nivelId) {
      const c = Store.getCaso(casoId); if (!c) return;
      c.rubricaScores = c.rubricaScores || {}; c.rubricaScores[criterioId] = nivelId; persist(); emit();
    },
    setObs(casoId, criterioId, texto) {
      const c = Store.getCaso(casoId); if (!c) return;
      c.rubricaObs = c.rubricaObs || {}; c.rubricaObs[criterioId] = texto; persist();
    },
    setFeedback(casoId, texto) {
      const c = Store.getCaso(casoId); if (!c) return;
      c.feedback = texto; persist();
    },
    clearScores(casoId) { const c = Store.getCaso(casoId); if (c) { c.rubricaScores = {}; c.rubricaObs = {}; c.feedback = ''; persist(); emit(); } },

    exportAll() {
      return JSON.stringify({
        app: D.APP.name, version: D.APP.version, exportedAt: new Date().toISOString(),
        settings: state.settings, catalogo: state.catalogo, casos: state.casos
      }, null, 2);
    },
    importAll(json, mode) {
      const data = JSON.parse(json);
      const incoming = Array.isArray(data.casos) ? data.casos : [];
      if (mode === 'replace') state.casos = incoming;
      else { const ids = new Set(state.casos.map(c => c.id)); incoming.forEach(c => { if (!ids.has(c.id)) state.casos.unshift(c); }); }
      if (data.catalogo) ['asignaturas', 'entornos', 'unidades', 'contenidos', 'estPed', 'estDisc'].forEach(k => {
        if (Array.isArray(data.catalogo[k])) data.catalogo[k].forEach(it => {
          const exists = state.catalogo[k].some(x => (x.id && x.id === it.id) || x === it);
          if (!exists) state.catalogo[k].unshift(it);
        });
      });
      if (data.settings) state.settings = Object.assign(state.settings, data.settings);
      persist(); emit(); return incoming.length;
    },
    resetAll() { state = defaults(); persist(); emit(); }
  };

  load();
  global.Store = Store;
})(window);
