/* ============================================================
   mod-catalog.js · Catálogo curricular
   Visualiza el catálogo base y permite agregar/eliminar
   unidades temáticas, contenidos y estándares propios.
   ============================================================ */
(function (global) {
  'use strict';
  const { el, clear, toast, confirm, modal, badge } = global.UI;
  const D = global.DATA, Store = global.Store;

  let tab = 'unidades';
  function rerender() { render(document.getElementById('app-main')); }

  function render(main) {
    const view = el('.view', {}, [
      el('.page-head', {}, [
        el('div', {}, [
          el('h1', { text: 'Catálogo curricular' }),
          el('.lead', { text: 'Consulta los referentes base (Bases Curriculares EF y MBE 2021) y agrega tus propias unidades, contenidos y estándares. Lo que agregues queda disponible en el Constructor.' })
        ])
      ]),
      el('.chips.mb-2', {}, [
        chip('Asignaturas', tab === 'asignaturas', () => { tab = 'asignaturas'; rerender(); }),
        chip('Entornos', tab === 'entornos', () => { tab = 'entornos'; rerender(); }),
        chip('Unidades temáticas', tab === 'unidades', () => { tab = 'unidades'; rerender(); }),
        chip('Contenidos', tab === 'contenidos', () => { tab = 'contenidos'; rerender(); }),
        chip('Est. disciplinares', tab === 'estDisc', () => { tab = 'estDisc'; rerender(); }),
        chip('Est. pedagógicos', tab === 'estPed', () => { tab = 'estPed'; rerender(); })
      ]),
      el('div', { id: 'cat-body' }, [body()])
    ]);
    clear(main).appendChild(view);
  }

  function chip(label, on, onClick) { return el('.chip' + (on ? '.is-on' : ''), { onClick, text: label }); }

  function body() {
    if (tab === 'asignaturas') return asignaturasPanel();
    if (tab === 'entornos') return listaPanel('Entornos pedagógico-deportivos', '🤾', D.ENTORNOS, Store.get().catalogo.entornos, t => Store.addEntorno(t), t => Store.deleteEntorno(t), 'Nuevo entorno…');
    if (tab === 'unidades') return unidadesPanel();
    if (tab === 'contenidos') return contenidosPanel();
    if (tab === 'estDisc') return estDiscPanel();
    return estPedPanel();
  }

  /* ---- Asignaturas de la carrera (Decreto EFI 2640/2019) ---- */
  function asignaturasPanel() {
    const all = Store.asignaturasAll();
    return el('.card', {}, [
      el('.card-head', {}, [el('.ch-ic', { text: '🎓' }), el('h3', { text: 'Asignaturas de la carrera' }),
        el('button.btn.btn-sm.btn-primary', { style: 'margin-left:auto', onClick: addAsignatura }, '➕ Agregar')]),
      el('.card-pad', {}, [
        el('p.small.muted.mb-2', { text: 'Plan de Estudios de Pedagogía en Educación Física (UNAB · Decreto 2640/2019). Cada asignatura trae sus Resultados de Aprendizaje y unidades.' }),
        el('.list', {}, all.map(a => el('.item', {}, [
          el('.it-ic', { text: '🎓' }),
          el('.it-body', {}, [
            el('.it-title', { text: a.nombre }),
            el('.it-meta', { text: `${a.semestre ? 'Sem ' + a.semestre + ' · ' : ''}${a.codigo && a.codigo !== '—' ? a.codigo + ' · ' : ''}${a.area || '—'} · ${(Store.raFor(a.id) || []).length} RA · ${a.unidades.length} unidades`, style: 'white-space:normal' })
          ]),
          el('.it-actions', {}, [a.custom ? badge('Propia', 'green') : badge('Plan'), a.custom ? el('button.btn.btn-sm.btn-red', { onClick: () => delAsignatura(a) }, '🗑') : null])
        ])))
      ])
    ]);
  }
  function addAsignatura() {
    const nombre = el('input.input', { placeholder: 'Nombre de la asignatura' });
    const area = el('select.select', {}, ['Disciplinar', 'Didáctica', 'Disciplinar/Didáctica', 'Pedagógica/Práctica'].map(x => el('option', { value: x, text: x })));
    const ra = el('textarea.textarea', { placeholder: 'Resultados de Aprendizaje (uno por línea)' });
    const uni = el('textarea.textarea', { placeholder: 'Unidades (una por línea)' });
    modal({
      title: 'Agregar asignatura',
      body: el('div', {}, [
        el('.field', {}, [el('label.label', { text: 'Nombre' }), nombre]),
        el('.field', {}, [el('label.label', { text: 'Área' }), area]),
        el('.field', {}, [el('label.label', { text: 'Resultados de Aprendizaje' }), ra]),
        el('.field', {}, [el('label.label', { text: 'Unidades (sin contenidos; agrégalos luego)' }), uni])
      ]),
      actions: [{ label: 'Cancelar', onClick: c => c() }, {
        label: 'Agregar', kind: 'primary', onClick: (close) => {
          if (!nombre.value.trim()) { toast('Indica un nombre', 'warn'); return; }
          const unidades = uni.value.split('\n').map(s => s.trim()).filter(Boolean).map(n => ({ nombre: n, contenidos: [] }));
          Store.addAsignatura({ nombre: nombre.value.trim(), area: area.value, ra: ra.value.split('\n').map(s => s.trim()).filter(Boolean), unidades });
          close(); toast('Asignatura agregada', 'ok'); rerender();
        }
      }]
    });
  }
  function delAsignatura(a) { confirm({ title: 'Eliminar asignatura', message: `¿Eliminar “${a.nombre}”?`, ok: 'Eliminar', danger: true }).then(ok => { if (ok) { Store.deleteAsignatura(a.id); toast('Eliminada'); rerender(); } }); }

  /* Panel genérico para listas de strings (asignaturas, entornos) */
  function listaPanel(titulo, ic, base, custom, onAdd, onDel, placeholder) {
    const inp = el('input.input', { placeholder, style: 'flex:1', onKeydown: e => { if (e.key === 'Enter') add(); } });
    function add() { const v = inp.value.trim(); if (v) { onAdd(v); inp.value = ''; toast('Agregado', 'ok'); rerender(); } }
    return el('.card', {}, [
      el('.card-head', {}, [el('.ch-ic', { text: ic }), el('h3', { text: titulo })]),
      el('.card-pad', {}, [
        el('.flex', { style: 'gap:8px' }, [inp, el('button.btn.btn-primary', { onClick: add }, '➕ Agregar')]),
        el('.list.mt-2', {}, base.map(t => el('.item', { style: 'padding:10px 14px' }, [
          el('.it-ic', { text: ic, style: 'width:30px;height:30px;font-size:15px' }),
          el('.it-body', {}, [el('.it-title', { text: t, style: 'font-weight:500;white-space:normal' })]),
          el('.it-actions', {}, [badge('Base')])
        ])).concat(custom.map(t => el('.item', { style: 'padding:10px 14px' }, [
          el('.it-ic', { text: ic, style: 'width:30px;height:30px;font-size:15px;background:#e4f5ec' }),
          el('.it-body', {}, [el('.it-title', { text: t, style: 'font-weight:500;white-space:normal' })]),
          el('.it-actions', {}, [badge('Propia', 'green'), el('button.btn.btn-sm.btn-red', { onClick: () => { onDel(t); rerender(); } }, '🗑')])
        ]))))
      ])
    ]);
  }

  /* ---- Unidades ---- */
  function unidadesPanel() {
    const asigs = Store.asignaturasAll();
    const sel = unidadesPanel._asig || asigs[0].id;
    unidadesPanel._asig = sel;
    const unidades = Store.unidadesFor(sel);
    return el('.card', {}, [
      el('.card-head', {}, [el('.ch-ic', { text: '📘' }), el('h3', { text: 'Unidades por asignatura' }),
        el('button.btn.btn-sm.btn-primary', { style: 'margin-left:auto', onClick: () => addUnidad(sel) }, '➕ Agregar unidad')]),
      el('.card-pad', {}, [
        el('.field', {}, [el('label.label', { text: 'Asignatura' }),
          el('select.select', { onChange: e => { unidadesPanel._asig = e.target.value; rerender(); } },
            asigs.map(a => el('option', { value: a.id, selected: a.id === sel, text: a.nombre })))]),
        el('.list', {}, unidades.map(u => el('.item', {}, [
          el('.it-ic', { text: '📘' }),
          el('.it-body', {}, [
            el('.it-title', { text: u.nombre }),
            el('.it-meta', { text: `${(u.contenidos || []).length} contenidos: ${(u.contenidos || []).join(', ')}`, style: 'white-space:normal' })
          ]),
          el('.it-actions', {}, [
            u.custom ? badge('Propia', 'green') : badge('Plan'),
            u.custom ? el('button.btn.btn-sm.btn-red', { onClick: () => delUnidad(u) }, '🗑') : null
          ])
        ])))
      ])
    ]);
  }
  function addUnidad(asignaturaId) {
    const a = Store.asignaturaById(asignaturaId);
    const nombre = el('input.input', { placeholder: 'Nombre de la unidad' });
    const cont = el('textarea.textarea', { placeholder: 'Contenidos (uno por línea)' });
    modal({
      title: 'Agregar unidad',
      body: el('div', {}, [
        el('p.small.muted', { html: `Asignatura: <b>${(a ? a.nombre : '—')}</b>` }),
        el('.field', {}, [el('label.label', { text: 'Nombre de la unidad' }), nombre]),
        el('.field', {}, [el('label.label', { text: 'Contenidos' }), cont])
      ]),
      actions: [{ label: 'Cancelar', onClick: c => c() }, {
        label: 'Agregar', kind: 'primary', onClick: (close) => {
          if (!nombre.value.trim()) { toast('Indica un nombre', 'warn'); return; }
          Store.addUnidad({ asignaturaId, nombre: nombre.value.trim(), oa: '', aprendizaje: '', contenidos: cont.value.split('\n').map(s => s.trim()).filter(Boolean) });
          close(); toast('Unidad agregada', 'ok'); rerender();
        }
      }]
    });
  }
  function delUnidad(u) { confirm({ title: 'Eliminar unidad', message: `¿Eliminar “${u.nombre}”?`, ok: 'Eliminar', danger: true }).then(ok => { if (ok) { Store.deleteUnidad(u.id); toast('Unidad eliminada'); rerender(); } }); }

  /* ---- Contenidos ---- */
  function contenidosPanel() {
    const extra = Store.contenidosExtra();
    const inp = el('input.input', { placeholder: 'Nuevo contenido…', style: 'flex:1', onKeydown: e => { if (e.key === 'Enter') add(); } });
    function add() { const v = inp.value.trim(); if (v) { Store.addContenido(v); inp.value = ''; toast('Contenido agregado', 'ok'); rerender(); } }
    return el('.card', {}, [
      el('.card-head', {}, [el('.ch-ic', { text: '📑' }), el('h3', { text: 'Contenidos propios' })]),
      el('.card-pad', {}, [
        el('p.small.muted.mb-2', { text: 'Los contenidos de cada unidad ya están disponibles en el Constructor. Aquí puedes registrar contenidos adicionales reutilizables.' }),
        el('.flex', { style: 'gap:8px' }, [inp, el('button.btn', { onClick: add }, 'Agregar')]),
        extra.length ? el('.list.mt-2', {}, extra.map(c => el('.item', { style: 'padding:10px 14px' }, [
          el('.it-ic', { text: '•', style: 'width:28px;height:28px' }),
          el('.it-body', {}, [el('.it-title', { text: c, style: 'font-weight:500;white-space:normal' })]),
          el('.it-actions', {}, [el('button.btn.btn-sm.btn-red', { onClick: () => { Store.deleteContenido(c); rerender(); } }, '🗑')])
        ]))) : el('.empty.mt-2', {}, [el('.e-ic', { text: '📑' }), el('p.muted', { text: 'Aún no agregas contenidos propios.' })])
      ])
    ]);
  }

  /* ---- Estándares disciplinares ---- */
  function estDiscPanel() {
    const all = Store.estDiscAll();
    return el('.card', {}, [
      el('.card-head', {}, [el('.ch-ic', { text: '🎽' }), el('h3', { text: 'Estándares disciplinares' }),
        el('button.btn.btn-sm.btn-primary', { style: 'margin-left:auto', onClick: addEstDisc }, '➕ Agregar')]),
      el('.card-pad', {}, [el('.list', {}, all.map(e => estItem(e, () => delEst('disc', e))))])
    ]);
  }
  function addEstDisc() {
    const nombre = el('input.input', { placeholder: 'Nombre' }); const desc = el('textarea.textarea', { placeholder: 'Descripción' });
    modal({ title: 'Agregar estándar disciplinar', body: el('div', {}, [el('.field', {}, [el('label.label', { text: 'Nombre' }), nombre]), el('.field', {}, [el('label.label', { text: 'Descripción' }), desc])]),
      actions: [{ label: 'Cancelar', onClick: c => c() }, { label: 'Agregar', kind: 'primary', onClick: (close) => { if (!nombre.value.trim()) { toast('Indica un nombre', 'warn'); return; } Store.addEstDisc({ nombre: nombre.value.trim(), desc: desc.value.trim() }); close(); toast('Agregado', 'ok'); rerender(); } }] });
  }

  /* ---- Estándares pedagógicos ---- */
  function estPedPanel() {
    const all = Store.estPedAll(); const doms = {};
    all.forEach(e => { (doms[e.dominio] = doms[e.dominio] || []).push(e); });
    return el('.card', {}, [
      el('.card-head', {}, [el('.ch-ic', { text: '🧭' }), el('h3', { text: 'Estándares pedagógicos (MBE 2021)' }),
        el('button.btn.btn-sm.btn-primary', { style: 'margin-left:auto', onClick: addEstPed }, '➕ Agregar')]),
      el('.card-pad', {}, Object.keys(doms).sort().map(dk => el('div', { style: 'margin-bottom:14px' }, [
        el('.small', { text: D.DOMINIOS_MBE[dk] || ('Dominio ' + dk), style: 'font-weight:700;color:#003a70;margin-bottom:8px' }),
        el('.list', {}, doms[dk].map(e => estItem(e, () => delEst('ped', e))))
      ])))
    ]);
  }
  function addEstPed() {
    const dom = el('select.select', {}, ['A', 'B', 'C', 'D'].map(d => el('option', { value: d, text: D.DOMINIOS_MBE[d] })));
    const nombre = el('input.input', { placeholder: 'Nombre' }); const desc = el('textarea.textarea', { placeholder: 'Descripción' });
    modal({ title: 'Agregar estándar pedagógico', body: el('div', {}, [el('.field', {}, [el('label.label', { text: 'Dominio' }), dom]), el('.field', {}, [el('label.label', { text: 'Nombre' }), nombre]), el('.field', {}, [el('label.label', { text: 'Descripción' }), desc])]),
      actions: [{ label: 'Cancelar', onClick: c => c() }, { label: 'Agregar', kind: 'primary', onClick: (close) => { if (!nombre.value.trim()) { toast('Indica un nombre', 'warn'); return; } Store.addEstPed({ dominio: dom.value, nombre: nombre.value.trim(), desc: desc.value.trim() }); close(); toast('Agregado', 'ok'); rerender(); } }] });
  }

  function estItem(e, onDel) {
    return el('.item', {}, [
      el('.it-ic', { text: e.id.replace(/[^A-Z0-9]/g, '').slice(0, 3), style: 'font-size:11px;font-weight:700' }),
      el('.it-body', {}, [el('.it-title', { text: e.nombre }), el('.it-meta', { text: e.desc, style: 'white-space:normal' })]),
      el('.it-actions', {}, [e.custom ? badge('Propio', 'green') : badge('Base'), e.custom ? el('button.btn.btn-sm.btn-red', { onClick: onDel }, '🗑') : null])
    ]);
  }
  function delEst(kind, e) {
    confirm({ title: 'Eliminar estándar', message: `¿Eliminar “${e.nombre}”?`, ok: 'Eliminar', danger: true }).then(ok => {
      if (!ok) return; if (kind === 'ped') Store.deleteEstPed(e.id); else Store.deleteEstDisc(e.id); toast('Eliminado'); rerender();
    });
  }

  function nivelName(id) { const n = D.NIVELES.find(x => x.id === id); return n ? n.nombre : id; }
  function ejeName(id) { const e = D.EJES.find(x => x.id === id); return e ? e.nombre : id; }

  (global.MODULES = global.MODULES || []).push({ id: 'catalog', label: 'Catálogo', icon: '📚', render });
})(window);
