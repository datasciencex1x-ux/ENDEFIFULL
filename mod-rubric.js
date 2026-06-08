/* ============================================================
   mod-rubric.js · Evaluación con rúbrica END (interactiva)
   ============================================================ */
(function (global) {
  'use strict';
  const { el, clear, toast, confirm } = global.UI;
  const Rubric = global.Rubric;

  function render(main) {
    const casos = global.Store.get().casos;
    let caso = global.Store.current();

    const head = el('.page-head', {}, [
      el('div', {}, [
        el('h1', { text: 'Evaluación con rúbrica' }),
        el('.lead', { text: 'Aplica la rúbrica analítica de la END. Selecciona el nivel de desempeño en cada criterio; el puntaje se calcula automáticamente.' })
      ])
    ]);

    if (!casos.length) {
      clear(main).appendChild(el('.view', {}, [head, emptyCard('No hay casos para evaluar. Genera uno primero.', 'generator', 'Generar caso')]));
      return;
    }

    // Selector de caso
    const sel = el('select.select', { onChange: e => { global.Store.setCurrent(e.target.value); render(main); } },
      casos.map(c => el('option', { value: c.id, selected: caso && caso.id === c.id, text: c.titulo })));
    if (!caso) { caso = casos[0]; global.Store.setCurrent(caso.id); }

    const selector = el('.card.mb-2', {}, [el('.card-pad', {}, [
      el('.field', { style: 'margin:0' }, [el('label.label', { text: 'Caso a evaluar' }), sel])
    ])]);

    // Contenedor de rúbrica que se re-renderiza al cambiar puntajes
    const rubMount = el('div');
    function paint() { clear(rubMount).appendChild(Rubric.renderRubric(global.Store.current(), { interactive: true })); }
    paint();

    const toolbar = el('.btn-row.mb-2.no-print', {}, [
      el('button.btn', { onClick: () => { global.Rubric.applyPauta(caso); toast('Pauta de referencia aplicada', 'ok'); paint(); } }, [el('span.ic', { text: '💡' }), 'Aplicar pauta de referencia']),
      el('button.btn', { onClick: () => global.App.go('export') }, [el('span.ic', { text: '📤' }), 'Exportar evaluación']),
      el('button.btn.btn-ghost', {
        onClick: () => confirm({ title: 'Reiniciar evaluación', message: '¿Borrar los puntajes seleccionados de este caso?', ok: 'Reiniciar', danger: true })
          .then(ok => { if (ok) { global.Store.clearScores(caso.id); toast('Evaluación reiniciada'); paint(); } })
      }, [el('span.ic', { text: '↺' }), 'Reiniciar puntajes'])
    ]);

    // Suscripción para mantener sincronizado el medidor al hacer clic en celdas
    const unsub = global.Store.subscribe(() => paint());

    clear(main).appendChild(el('.view', {}, [
      head, selector,
      el('.card.mb-2', {}, [el('.card-pad', {}, [
        el('h3', { text: caso.titulo, style: 'font-size:17px' }),
        el('.small.muted', { text: caso.meta.eje + ' · ' + caso.meta.nivel + ' · Complejidad ' + caso.meta.complejidad })
      ])]),
      toolbar,
      rubMount
    ]));

    return unsub; // cleanup al cambiar de vista
  }

  function emptyCard(msg, go, label) {
    return el('.card', {}, [el('.empty', {}, [
      el('.e-ic', { text: '📊' }), el('h4', { text: 'Sin casos' }), el('p.muted', { text: msg }),
      el('button.btn.btn-primary.mt-2', { onClick: () => global.App.go(go) }, label)
    ])]);
  }

  (global.MODULES = global.MODULES || []).push({ id: 'rubric', label: 'Rúbrica END', icon: '📊', render });
})(window);
