/* ============================================================
   mod-banco.js · Banco de casos por defecto
   Batería de 5 casos de alta calidad por asignatura, generados
   de forma determinista (situación + resolución + rúbrica END).
   ============================================================ */
(function (global) {
  'use strict';
  const { el, clear, toast, badge } = global.UI;
  const D = global.DATA, ENGINE = global.ENGINE, Store = global.Store;

  let asignaturaId = null;
  function rerender() { render(document.getElementById('app-main')); }

  function asignaturaOptions(currentId) {
    const all = Store.asignaturasAll();
    const orden = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
    const opt = a => el('option', { value: a.id, selected: currentId === a.id, text: a.nombre + (a.codigo && a.codigo !== '—' ? ' (' + a.codigo + ')' : '') });
    const groups = [];
    const sin = all.filter(a => !a.semestre);
    if (sin.length) groups.push(el('optgroup', { label: 'Currículum escolar y propias' }, sin.map(opt)));
    orden.forEach(s => { const g = all.filter(a => a.semestre === s); if (g.length) groups.push(el('optgroup', { label: 'Semestre ' + s }, g.map(opt))); });
    return groups;
  }

  function render(main) {
    if (!asignaturaId) asignaturaId = (Store.getDraft() && Store.getDraft().asignaturaId) || 'fisiologia';
    const a = Store.asignaturaById(asignaturaId) || Store.asignaturasAll()[0];
    asignaturaId = a.id;
    const casos = ENGINE.defaultBank(asignaturaId);

    const head = el('.page-head', {}, [
      el('div', {}, [
        el('h1', { text: 'Banco de casos' }),
        el('.lead', { text: 'Batería de 5 casos por asignatura, listos para usar. Cada uno trae situación, preguntas de reflexión, resolución de referencia y rúbrica END. Ábrelos, guárdalos o expórtalos.' })
      ]),
      el('.spacer'),
      el('button.btn.btn-primary', { onClick: () => saveAll(casos) }, [el('span.ic', { text: '📥' }), 'Guardar los 5 en biblioteca'])
    ]);

    const selector = el('.card.mb-2', {}, [el('.card-pad', {}, [
      el('.field', { style: 'margin:0' }, [
        el('label.label', { text: 'Asignatura' }),
        el('select.select', { onChange: e => { asignaturaId = e.target.value; rerender(); } }, asignaturaOptions(asignaturaId))
      ]),
      el('.flex.flex-wrap.mt-2', { style: 'gap:8px' }, [
        badge(a.area || '—', 'blue'),
        a.semestre ? badge('Semestre ' + a.semestre) : null,
        badge((Store.raFor(a.id) || []).length + ' RA'),
        badge(a.unidades.length + ' unidades')
      ])
    ])]);

    const list = el('.grid.grid-2', {}, casos.map(caso => caseCard(caso)));

    clear(main).appendChild(el('.view', {}, [head, selector, list]));
  }

  function caseCard(caso) {
    const sc = caso.rubricaScores && Object.keys(caso.rubricaScores).length;
    return el('.card', {}, [
      el('.card-pad', {}, [
        el('.flex.flex-wrap.mb-2', { style: 'gap:6px' }, [
          badge(caso.meta.ambito, 'green'),
          badge('Complejidad: ' + caso.meta.complejidad, 'gold'),
          badge(caso.meta.nivel),
          caso.meta.entorno ? badge(caso.meta.entorno) : null
        ]),
        el('h3', { text: caso.titulo, style: 'font-size:16px;margin-bottom:6px' }),
        el('.small.muted', { text: 'Unidad: ' + caso.meta.unidad }),
        el('p.small', { style: 'margin-top:8px;color:#46546b', text: trunc(caso.situacion, 220) }),
        el('.btn-row.mt-2', {}, [
          el('button.btn.btn-sm.btn-primary', { onClick: () => { Store.saveCaso(caso); toast('Caso abierto', 'ok'); global.App.go('generator'); } }, [el('span.ic', { text: '↗' }), 'Abrir']),
          el('button.btn.btn-sm', { onClick: () => { Store.saveCaso(caso); toast('Guardado en biblioteca', 'ok'); } }, [el('span.ic', { text: '💾' }), 'Guardar']),
          el('button.btn.btn-sm', { onClick: () => { Store.saveCaso(caso); global.App.go('export'); } }, [el('span.ic', { text: '📤' }), 'Exportar'])
        ])
      ])
    ]);
  }

  function trunc(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s; }

  function saveAll(casos) {
    casos.forEach(c => Store.saveCaso(c));
    toast('Se guardaron 5 casos en la biblioteca', 'ok');
  }

  (global.MODULES = global.MODULES || []).push({ id: 'banco', label: 'Banco', icon: '🗂️', render });
})(window);
