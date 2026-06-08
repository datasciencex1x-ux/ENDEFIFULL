/* ============================================================
   mod-params.js · Constructor de casos
   El/la docente elige nivel, eje, unidad temática, contenidos,
   estándares pedagógicos y disciplinares, y dimensiones de la
   rúbrica END. Puede agregar elementos nuevos al catálogo.
   ============================================================ */
(function (global) {
  'use strict';
  const { el, clear, toast, modal, badge } = global.UI;
  const D = global.DATA, ENGINE = global.ENGINE, Store = global.Store;

  function rerender() { render(document.getElementById('app-main')); }
  function sync(sel) { Store.setDraft(sel); }

  function render(main) {
    const sel = Object.assign({}, Store.getDraft());
    if (!Array.isArray(sel.contenidos)) sel.contenidos = [];
    if (!Array.isArray(sel.estPed)) sel.estPed = [];
    if (!Array.isArray(sel.estDisc)) sel.estDisc = [];
    if (!Array.isArray(sel.dimensiones)) sel.dimensiones = [];

    if (!Array.isArray(sel.ejes)) sel.ejes = sel.eje ? [sel.eje] : [D.EJES[0].id];
    if (!Array.isArray(sel.ambitos)) sel.ambitos = sel.ambito ? [sel.ambito] : [D.AMBITOS[0].id];
    if (!sel.ejes.length) sel.ejes = [D.EJES[0].id];
    if (!sel.ambitos.length) sel.ambitos = [D.AMBITOS[0].id];
    if (!sel.asignaturaId) sel.asignaturaId = 'fisiologia';
    if (!Array.isArray(sel.ra)) sel.ra = [];
    const asig = Store.asignaturaById(sel.asignaturaId) || Store.asignaturasAll()[0];
    if (asig) sel.asignaturaId = asig.id;
    const raDisponibles = Store.raFor(sel.asignaturaId);
    const unidades = Store.unidadesFor(sel.asignaturaId, sel.nivel, sel.ejes[0]);
    if (sel.unidadId && !unidades.some(u => u.id === sel.unidadId)) sel.unidadId = '';
    if (!sel.unidadId && unidades[0]) sel.unidadId = unidades[0].id;
    const unidad = Store.unidadById(sel.unidadId);

    const view = el('.view', {}, [
      el('.page-head', {}, [
        el('div', {}, [
          el('h1', { text: 'Constructor de casos' }),
          el('.lead', { text: 'Selecciona los componentes curriculares y construye un caso de reflexión pedagógica con su rúbrica basada en la END. Puedes agregar tus propias unidades, contenidos y estándares.' })
        ]),
        el('.spacer'),
        el('.btn-row', {}, [
          el('button.btn', { onClick: () => autocompletar(sel) }, [el('span.ic', { text: '🎲' }), 'Autocompletar']),
          el('button.btn.btn-primary.btn-lg', { onClick: () => construir(sel) }, [el('span.ic', { text: '🧩' }), 'Construir caso'])
        ])
      ]),

      // 1. Asignatura de la carrera + Resultados de Aprendizaje
      el('.card', {}, [
        el('.card-head', {}, [el('.ch-ic', { text: '🎓' }), el('h3', { text: '1 · Asignatura de la carrera' }),
          el('button.btn.btn-sm.btn-ghost.badge', { style: 'margin-left:auto', onClick: () => addAsignaturaDialog(sel) }, '➕ Agregar asignatura')]),
        el('.card-pad', {}, [
          el('p.small.muted.mb-2', { text: 'Plan de Estudios de Pedagogía en Educación Física (UNAB · Decreto 2640/2019). Al elegir la asignatura se cargan sus Resultados de Aprendizaje y unidades.' }),
          el('.field', {}, [el('label.label', { text: 'Asignatura' }),
            el('select.select', { onChange: e => { sel.asignaturaId = e.target.value; sel.ra = []; sel.unidadId = ''; sel.contenidos = []; sync(sel); rerender(); } },
              asignaturaOptions(sel.asignaturaId))]),
          el('.field', {}, [
            el('label.flex.label', { style: 'justify-content:space-between' }, [
              el('span', { text: 'Resultados de Aprendizaje (selecciona los que trabajarás)' }),
              el('button.btn.btn-sm.btn-ghost', { onClick: () => addRADialog(sel) }, '➕ Agregar RA')]),
            raDisponibles.length ? el('.list', {}, raDisponibles.map((r, i) => raRow(r, sel)))
              : el('p.muted', { text: 'Esta asignatura no tiene RA cargados. Agrega uno.' })
          ])
        ])
      ]),

      // 2. Contexto escolar (nivel, eje, entorno, ámbito)
      el('.card.mt-3', {}, [
        el('.card-head', {}, [el('.ch-ic', { text: '🏫' }), el('h3', { text: '2 · Contexto del caso' })]),
        el('.card-pad', {}, [
          el('.grid.grid-2', {}, [
            el('.field', {}, [el('label.label', { text: 'Nivel escolar' }),
              el('select.select', { onChange: e => { sel.nivel = e.target.value; sel.unidadId = ''; sync(sel); rerender(); } },
                D.NIVELES.map(n => el('option', { value: n.id, selected: sel.nivel === n.id, text: `${n.etapa} — ${n.nombre}` })))]),
            el('.field', {}, [el('label.label', { text: 'Entorno pedagógico-deportivo' }),
              selectAdd(Store.entornosAll(), sel.entorno, v => { sel.entorno = v; sync(sel); },
                'Agregar entorno', txt => { const en = Store.addEntorno(txt); sel.entorno = en; sync(sel); rerender(); })])
          ]),
          el('.field', {}, [el('label.label', { text: 'Ejes curriculares (Bases EFyS) — puedes elegir varios' }),
            el('.chips', {}, D.EJES.map(ej => chip(ej.nombre, sel.ejes.includes(ej.id), () => { toggleMulti(sel, 'ejes', ej.id); if (sel.asignaturaId === 'escolar') sel.unidadId = ''; sync(sel); rerender(); }))),
            el('.hint', { text: sel.ejes.length > 1 ? 'El caso integrará los ejes seleccionados.' : '' })]),
          el('.field', {}, [el('label.label', { text: 'Ámbitos del problema — puedes elegir varios' }),
            el('.chips', {}, D.AMBITOS.map(a => chip(a.nombre, sel.ambitos.includes(a.id), () => { toggleMulti(sel, 'ambitos', a.id); sync(sel); rerender(); }))),
            el('.hint', { text: ambitoHint(sel.ambitos[0]) + (sel.ambitos.length > 1 ? ' El caso integrará ' + sel.ambitos.length + ' aristas.' : '') })])
        ])
      ]),

      // 2. Unidad temática
      el('.card.mt-3', {}, [
        el('.card-head', {}, [el('.ch-ic', { text: '📘' }), el('h3', { text: '3 · Unidad temática' }),
          el('button.btn.btn-sm.btn-ghost.badge', { style: 'margin-left:auto', onClick: () => addUnidadDialog(sel) }, '➕ Agregar unidad')]),
        el('.card-pad', {}, [
          unidades.length ? el('.field', {}, [
            el('label.label', { text: 'Selecciona una unidad de la asignatura' }),
            el('select.select', { onChange: e => { sel.unidadId = e.target.value; sel.contenidos = []; sync(sel); rerender(); } },
              unidades.map(u => el('option', { value: u.id, selected: sel.unidadId === u.id, text: u.nombre + (u.custom ? ' (propia)' : '') })))
          ]) : el('p.muted', { text: 'Esta asignatura no tiene unidades cargadas. Agrega una nueva.' }),
          unidad ? el('.callout.mt-2', { html: `<b>${global.UI.esc(unidad.nombre)}</b> · ${(unidad.contenidos || []).length} contenidos` + (unidad.aprendizaje ? '<br>' + global.UI.esc(unidad.aprendizaje) : '') }) : null
        ])
      ]),

      // 3. Contenidos
      el('.card.mt-3', {}, [
        el('.card-head', {}, [el('.ch-ic', { text: '📑' }), el('h3', { text: '4 · Contenidos' }),
          badge(sel.contenidos.length + ' seleccionados', 'blue')]),
        el('.card-pad', {}, [
          contenidosBox(sel, unidad),
          addInline('Agregar contenido…', (txt) => { Store.addContenido(txt); if (!sel.contenidos.includes(txt)) sel.contenidos.push(txt); sync(sel); rerender(); })
        ])
      ]),

      // 4. Estándares disciplinares
      el('.card.mt-3', {}, [
        el('.card-head', {}, [el('.ch-ic', { text: '🎽' }), el('h3', { text: '5 · Estándares disciplinares' }),
          el('button.btn.btn-sm.btn-ghost.badge', { style: 'margin-left:auto', onClick: () => addEstDiscDialog(sel) }, '➕ Agregar')]),
        el('.card-pad', {}, [estChecklist(Store.estDiscAll(), sel.estDisc, (id, on) => toggle(sel, 'estDisc', id, on))])
      ]),

      // 5. Estándares pedagógicos
      el('.card.mt-3', {}, [
        el('.card-head', {}, [el('.ch-ic', { text: '🧭' }), el('h3', { text: '6 · Estándares pedagógicos (MBE 2021)' }),
          el('button.btn.btn-sm.btn-ghost.badge', { style: 'margin-left:auto', onClick: () => addEstPedDialog(sel) }, '➕ Agregar')]),
        el('.card-pad', {}, [estPedByDominio(sel)])
      ]),

      // 6. Dimensiones de la rúbrica END
      el('.card.mt-3', {}, [
        el('.card-head', {}, [el('.ch-ic', { text: '📊' }), el('h3', { text: '7 · Dimensiones de la rúbrica END' }),
          badge(sel.dimensiones.length + ' criterios', 'blue')]),
        el('.card-pad', {}, [
          el('p.small.muted.mb-2', { text: 'Cada dimensión genera una pregunta de reflexión y un criterio en la rúbrica END (4 niveles de desempeño).' }),
          el('.list', {}, D.DIMENSIONES.map(d => dimRow(d, sel)))
        ])
      ]),

      // 7. Detalles
      el('.card.mt-3', {}, [
        el('.card-head', {}, [el('.ch-ic', { text: '⚙️' }), el('h3', { text: '8 · Detalles del caso' })]),
        el('.card-pad', {}, [
          el('.grid.grid-2', {}, [
            el('.field', {}, [el('label.label', { text: 'Título (opcional)' }),
              el('input.input', { value: sel.titulo || '', placeholder: 'Se genera automáticamente si lo dejas vacío', onInput: e => { sel.titulo = e.target.value; } })]),
            el('.field', {}, [el('label.label', { text: 'Autor/a (opcional)' }),
              el('input.input', { value: sel.autor || '', onInput: e => { sel.autor = e.target.value; } })]),
            el('.field', {}, [el('label.label', { text: 'Complejidad' }),
              el('.chips', {}, D.COMPLEJIDAD.map(c => chip(c.nombre, sel.complejidad === c.id, () => { sel.complejidad = c.id; sync(sel); rerender(); })))]),
            el('.field', {}, [el('label.label', { text: 'Semilla (opcional)' }),
              el('input.input', { value: sel.seed || '', placeholder: 'Reproduce la misma narrativa', onInput: e => { sel.seed = e.target.value; } })])
          ]),
          el('.field', {}, [el('label.label', { text: 'Situación pedagógica personalizada (opcional)' }),
            el('textarea.textarea', { placeholder: 'Si la dejas vacía, se redacta automáticamente una situación coherente con tu selección.', onInput: e => { sel.situacionCustom = e.target.value; } }, sel.situacionCustom || '')])
        ])
      ]),

      el('.btn-row.mt-3', {}, [
        el('button.btn.btn-primary.btn-lg', { onClick: () => construir(sel) }, [el('span.ic', { text: '🧩' }), 'Construir caso']),
        el('button.btn.btn-lg', { onClick: () => { sync(sel); toast('Selección guardada', 'ok'); } }, [el('span.ic', { text: '💾' }), 'Guardar selección']),
        el('button.btn.btn-ghost', { onClick: () => { Store.setDraft(defaultsDraft()); rerender(); toast('Selección restablecida'); } }, 'Restablecer')
      ])
    ]);

    clear(main).appendChild(view);
  }

  /* ---------- componentes ---------- */
  function chip(label, on, onClick) { return el('.chip' + (on ? '.is-on' : ''), { onClick, text: label }); }

  function raRow(r, sel) {
    const on = sel.ra.includes(r);
    return el('.item', { style: 'cursor:pointer;padding:10px 14px', onClick: () => {
      const i = sel.ra.indexOf(r); if (i >= 0) sel.ra.splice(i, 1); else sel.ra.push(r); sync(sel); rerender();
    } }, [
      el('.it-ic', { text: on ? '☑' : '☐', style: 'width:30px;height:30px;font-size:15px;' + (on ? 'background:#003a70;color:#fff' : '') }),
      el('.it-body', {}, [el('.it-title', { text: r, style: 'font-weight:500;white-space:normal' })])
    ]);
  }

  function addAsignaturaDialog(sel) {
    const nombre = el('input.input', { placeholder: 'Nombre de la asignatura' });
    const area = el('select.select', {}, ['Disciplinar', 'Didáctica', 'Disciplinar/Didáctica', 'Pedagógica/Práctica', 'Currículum escolar'].map(x => el('option', { value: x, text: x })));
    const ra = el('textarea.textarea', { placeholder: 'Resultados de Aprendizaje (uno por línea)' });
    modal({
      title: 'Agregar asignatura',
      body: el('div', {}, [
        el('.field', {}, [el('label.label', { text: 'Nombre' }), nombre]),
        el('.field', {}, [el('label.label', { text: 'Área' }), area]),
        el('.field', {}, [el('label.label', { text: 'Resultados de Aprendizaje' }), ra])
      ]),
      actions: [{ label: 'Cancelar', onClick: c => c() }, {
        label: 'Agregar', kind: 'primary', onClick: (close) => {
          if (!nombre.value.trim()) { toast('Indica un nombre', 'warn'); return; }
          const a = Store.addAsignatura({ nombre: nombre.value.trim(), area: area.value, ra: ra.value.split('\n').map(s => s.trim()).filter(Boolean), unidades: [] });
          if (a) { sel.asignaturaId = a.id; sel.ra = []; sel.unidadId = ''; sync(sel); }
          close(); toast('Asignatura agregada', 'ok'); rerender();
        }
      }]
    });
  }

  function addRADialog(sel) {
    const txt = el('textarea.textarea', { placeholder: 'Redacta el Resultado de Aprendizaje' });
    modal({
      title: 'Agregar Resultado de Aprendizaje',
      body: el('.field', {}, [el('label.label', { text: 'Resultado de Aprendizaje' }), txt]),
      actions: [{ label: 'Cancelar', onClick: c => c() }, {
        label: 'Agregar', kind: 'primary', onClick: (close) => {
          if (!txt.value.trim()) { toast('Escribe el RA', 'warn'); return; }
          Store.addRA(sel.asignaturaId, txt.value.trim());
          if (!sel.ra.includes(txt.value.trim())) sel.ra.push(txt.value.trim());
          sync(sel); close(); toast('RA agregado', 'ok'); rerender();
        }
      }]
    });
  }

  function selectAdd(items, current, onChange, addTitle, onAdd) {
    const opts = items.slice();
    if (current && !opts.includes(current)) opts.unshift(current);
    const select = el('select.select', { style: 'flex:1', onChange: e => onChange(e.target.value) },
      opts.map(v => el('option', { value: v, selected: v === current, text: v })));
    const addBtn = el('button.btn', { title: addTitle, onClick: () => {
      const inp = el('input.input', { placeholder: addTitle });
      modal({
        title: addTitle,
        body: el('.field', {}, [el('label.label', { text: 'Nombre' }), inp]),
        actions: [{ label: 'Cancelar', onClick: c => c() }, {
          label: 'Agregar', kind: 'primary', onClick: (close) => {
            if (!inp.value.trim()) { toast('Indica un nombre', 'warn'); return; }
            onAdd(inp.value.trim()); close(); toast('Agregado', 'ok');
          }
        }]
      });
    } }, '➕');
    return el('.flex', { style: 'gap:8px' }, [select, addBtn]);
  }

  function toggle(sel, key, id, on) {
    const i = sel[key].indexOf(id);
    if (on && i < 0) sel[key].push(id);
    if (!on && i >= 0) sel[key].splice(i, 1);
    sync(sel);
  }

  function contenidosBox(sel, unidad) {
    const base = unidad ? unidad.contenidos : [];
    const extra = Store.contenidosExtra();
    const all = [];
    base.concat(extra).concat(sel.contenidos).forEach(c => { if (!all.includes(c)) all.push(c); });
    if (!all.length) return el('p.muted', { text: 'Selecciona una unidad o agrega contenidos.' });
    return el('.list', {}, all.map(c => {
      const on = sel.contenidos.includes(c);
      return el('.item', { style: 'cursor:pointer;padding:10px 14px', onClick: () => { toggle(sel, 'contenidos', c, !on); rerender(); } }, [
        el('.it-ic', { text: on ? '☑' : '☐', style: 'width:30px;height:30px;font-size:15px;' + (on ? 'background:#003a70;color:#fff' : '') }),
        el('.it-body', {}, [el('.it-title', { text: c, style: 'font-weight:500;white-space:normal' })])
      ]);
    }));
  }

  function estChecklist(items, selected, onToggle) {
    return el('.list', {}, items.map(e => {
      const on = selected.includes(e.id);
      return el('.item', { style: 'cursor:pointer', onClick: () => { onToggle(e.id, !on); rerender(); } }, [
        el('.it-ic', { text: on ? '☑' : '☐', style: on ? 'background:#003a70;color:#fff' : '' }),
        el('.it-body', {}, [
          el('.it-title', { text: e.id + ' · ' + e.nombre + (e.custom ? ' (propio)' : '') }),
          el('.it-meta', { text: e.desc, style: 'white-space:normal' })
        ])
      ]);
    }));
  }

  function estPedByDominio(sel) {
    const items = Store.estPedAll();
    const doms = {};
    items.forEach(e => { (doms[e.dominio] = doms[e.dominio] || []).push(e); });
    return el('div', {}, Object.keys(doms).sort().map(dk =>
      el('div', { style: 'margin-bottom:14px' }, [
        el('.small', { text: D.DOMINIOS_MBE[dk] || ('Dominio ' + dk), style: 'font-weight:700;color:#003a70;margin-bottom:8px' }),
        estChecklist(doms[dk], sel.estPed, (id, on) => toggle(sel, 'estPed', id, on))
      ])
    ));
  }

  function dimRow(d, sel) {
    const on = sel.dimensiones.includes(d.id);
    return el('.item', { style: 'cursor:pointer', onClick: () => { toggle(sel, 'dimensiones', d.id, !on); rerender(); } }, [
      el('.it-ic', { text: on ? '☑' : '☐', style: on ? 'background:#003a70;color:#fff' : '' }),
      el('.it-body', {}, [
        el('.it-title', { text: d.nombre }),
        el('.it-meta', { text: d.descripcion + ' · MBE: ' + (d.mbe || []).join(', '), style: 'white-space:normal' })
      ])
    ]);
  }

  function addInline(placeholder, onAdd) {
    const inp = el('input.input', { placeholder, style: 'flex:1', onKeydown: e => { if (e.key === 'Enter') go(); } });
    function go() { const v = inp.value.trim(); if (v) { onAdd(v); } }
    return el('.flex.mt-2', { style: 'gap:8px' }, [inp, el('button.btn.btn-sm', { onClick: go }, 'Agregar')]);
  }

  /* ---------- modales de "agregar" ---------- */
  function addUnidadDialog(sel) {
    const a = Store.asignaturaById(sel.asignaturaId);
    const nombre = el('input.input', { placeholder: 'Nombre de la unidad' });
    const cont = el('textarea.textarea', { placeholder: 'Contenidos (uno por línea)' });
    modal({
      title: 'Agregar unidad a la asignatura',
      body: el('div', {}, [
        el('p.small.muted', { html: `Asignatura: <b>${global.UI.esc(a ? a.nombre : '—')}</b>` }),
        el('.field', {}, [el('label.label', { text: 'Nombre de la unidad' }), nombre]),
        el('.field', {}, [el('label.label', { text: 'Contenidos' }), cont])
      ]),
      actions: [{ label: 'Cancelar', onClick: c => c() }, {
        label: 'Agregar', kind: 'primary', onClick: (close) => {
          if (!nombre.value.trim()) { toast('Indica un nombre', 'warn'); return; }
          const u = Store.addUnidad({
            asignaturaId: sel.asignaturaId, nivel: sel.nivel, eje: sel.eje,
            nombre: nombre.value.trim(), oa: '',
            aprendizaje: '', contenidos: cont.value.split('\n').map(s => s.trim()).filter(Boolean)
          });
          sel.unidadId = u.id; sel.contenidos = []; sync(sel); close(); toast('Unidad agregada', 'ok'); rerender();
        }
      }]
    });
  }

  function addEstDiscDialog(sel) {
    const nombre = el('input.input', { placeholder: 'Nombre del estándar' });
    const desc = el('textarea.textarea', { placeholder: 'Descripción' });
    modal({
      title: 'Agregar estándar disciplinar',
      body: el('div', {}, [el('.field', {}, [el('label.label', { text: 'Nombre' }), nombre]), el('.field', {}, [el('label.label', { text: 'Descripción' }), desc])]),
      actions: [{ label: 'Cancelar', onClick: c => c() }, {
        label: 'Agregar', kind: 'primary', onClick: (close) => {
          if (!nombre.value.trim()) { toast('Indica un nombre', 'warn'); return; }
          const e = Store.addEstDisc({ nombre: nombre.value.trim(), desc: desc.value.trim() });
          if (!sel.estDisc.includes(e.id)) sel.estDisc.push(e.id); sync(sel); close(); toast('Estándar agregado', 'ok'); rerender();
        }
      }]
    });
  }

  function addEstPedDialog(sel) {
    const nombre = el('input.input', { placeholder: 'Nombre del estándar' });
    const desc = el('textarea.textarea', { placeholder: 'Descripción' });
    const dom = el('select.select', {}, ['A', 'B', 'C', 'D'].map(d => el('option', { value: d, text: D.DOMINIOS_MBE[d] })));
    modal({
      title: 'Agregar estándar pedagógico',
      body: el('div', {}, [el('.field', {}, [el('label.label', { text: 'Dominio' }), dom]), el('.field', {}, [el('label.label', { text: 'Nombre' }), nombre]), el('.field', {}, [el('label.label', { text: 'Descripción' }), desc])]),
      actions: [{ label: 'Cancelar', onClick: c => c() }, {
        label: 'Agregar', kind: 'primary', onClick: (close) => {
          if (!nombre.value.trim()) { toast('Indica un nombre', 'warn'); return; }
          const e = Store.addEstPed({ dominio: dom.value, nombre: nombre.value.trim(), desc: desc.value.trim() });
          if (!sel.estPed.includes(e.id)) sel.estPed.push(e.id); sync(sel); close(); toast('Estándar agregado', 'ok'); rerender();
        }
      }]
    });
  }

  /* ---------- acciones ---------- */
  function construir(sel) {
    sync(sel);
    if (!sel.dimensiones.length) { toast('Selecciona al menos una dimensión de la rúbrica', 'warn'); return; }
    const caso = ENGINE.buildCaso(sel);
    Store.saveCaso(caso);
    toast('Caso construido', 'ok');
    global.App.go('generator');
  }
  function autocompletar(sel) {
    const caso = ENGINE.generateAuto({ asignaturaId: sel.asignaturaId, ra: sel.ra, entorno: sel.entorno, ambitos: sel.ambitos, nivel: sel.nivel, ejes: sel.ejes, complejidad: sel.complejidad, dimensiones: sel.dimensiones, autor: sel.autor, seed: sel.seed });
    Store.saveCaso(caso);
    toast('Caso autocompletado', 'ok');
    global.App.go('generator');
  }
  // Opciones de asignatura agrupadas por semestre (optgroup)
  function asignaturaOptions(currentId) {
    const all = Store.asignaturasAll();
    const orden = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
    const opt = a => el('option', { value: a.id, selected: currentId === a.id, text: a.nombre + (a.codigo && a.codigo !== '—' ? ' (' + a.codigo + ')' : '') });
    const groups = [];
    // Currículum escolar y asignaturas propias (sin semestre)
    const sinSem = all.filter(a => !a.semestre);
    if (sinSem.length) groups.push(el('optgroup', { label: 'Currículum escolar y propias' }, sinSem.map(opt)));
    orden.forEach(s => {
      const g = all.filter(a => a.semestre === s);
      if (g.length) groups.push(el('optgroup', { label: 'Semestre ' + s }, g.map(opt)));
    });
    return groups;
  }

  function toggleMulti(sel, key, id) {
    const arr = sel[key] || (sel[key] = []);
    const i = arr.indexOf(id);
    if (i >= 0) { if (arr.length > 1) arr.splice(i, 1); } else arr.push(id);
  }
  function ambitoHint(id) {
    const a = D.AMBITOS.find(x => x.id === id); if (!a) return '';
    const f = a.enfoque ? a.enfoque.charAt(0).toUpperCase() + a.enfoque.slice(1) : '';
    return f + (a.mbe ? '. Estándares MBE sugeridos: ' + a.mbe.join(', ') + '.' : '');
  }
  function defaultsDraft() {
    return { asignaturaId: 'fisiologia', ra: [], entorno: D.ENTORNOS[1], ambitos: [D.AMBITOS[0].id], nivel: D.NIVELES[1].id, ejes: [D.EJES[0].id], unidadId: '', contenidos: [], estPed: ['EP2', 'EP3'], estDisc: ['A'], dimensiones: D.DIMENSIONES.slice(0, 4).map(d => d.id), complejidad: 2, autor: '', seed: '', titulo: '', situacionCustom: '' };
  }

  (global.MODULES = global.MODULES || []).push({ id: 'builder', label: 'Constructor', icon: '🧩', render });
})(window);
