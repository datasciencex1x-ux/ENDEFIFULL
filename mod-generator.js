/* ============================================================
   mod-generator.js · Caso actual (vista previa y acciones)
   ============================================================ */
(function (global) {
  'use strict';
  const { el, clear, toast, badge } = global.UI;
  const ENGINE = global.ENGINE, DocRender = global.DocRender, Store = global.Store;
  let showResol = false;

  function render(main) {
    const caso = Store.current();

    const head = el('.page-head', {}, [
      el('div', {}, [
        el('h1', { text: 'Caso actual' }),
        el('.lead', { text: 'Vista previa del caso construido. Desde aquí puedes evaluarlo con la rúbrica END o exportarlo.' })
      ]),
      el('.spacer'),
      el('.btn-row', {}, [
        el('button.btn', { onClick: () => global.App.go('builder') }, [el('span.ic', { text: '🧩' }), 'Constructor']),
        el('button.btn.btn-primary', { onClick: () => quickAuto(main) }, [el('span.ic', { text: '🎲' }), 'Caso rápido'])
      ])
    ]);

    let body;
    if (!caso) {
      body = el('.card', {}, [el('.empty', {}, [
        el('.e-ic', { text: '🧩' }),
        el('h4', { text: 'Sin caso activo' }),
        el('p.muted', { text: 'Construye un caso desde el Constructor o genera uno rápido.' }),
        el('.btn-row.mt-2', { style: 'justify-content:center' }, [
          el('button.btn.btn-primary', { onClick: () => global.App.go('builder') }, 'Ir al Constructor'),
          el('button.btn', { onClick: () => quickAuto(main) }, 'Caso rápido')
        ])
      ])]);
    } else {
      const evaluado = caso.rubricaScores && Object.keys(caso.rubricaScores).length;
      const summary = el('.card.mb-2', {}, [el('.card-pad', {}, [
        el('.flex.flex-wrap', { style: 'gap:8px' }, [
          badge(caso.meta.asignatura, 'red'), caso.meta.entorno ? badge(caso.meta.entorno) : null,
          caso.meta.ambito ? badge(caso.meta.ambito, 'green') : null,
          badge(caso.meta.eje, 'blue'), badge(caso.meta.nivel), badge('Unidad: ' + caso.meta.unidad),
          badge((caso.estandaresDisc || []).length + ' est. disc.'),
          badge((caso.estandaresPed || []).length + ' est. ped.'),
          badge(caso.preguntas.length + ' criterios END', 'gold'),
          evaluado ? badge('Evaluado', 'green') : null
        ])
      ])]);
      const actions = el('.btn-row.mb-2.no-print', {}, [
        el('button.btn' + (showResol ? '.btn-primary' : ''), { onClick: () => { showResol = !showResol; render(main); } }, [el('span.ic', { text: '💡' }), showResol ? 'Ocultar resolución' : 'Ver resolución de referencia']),
        el('button.btn.btn-primary', { onClick: () => global.App.go('rubric') }, [el('span.ic', { text: '📊' }), 'Evaluar con rúbrica END']),
        el('button.btn', { onClick: () => global.App.go('export') }, [el('span.ic', { text: '📤' }), 'Exportar']),
        el('button.btn', { onClick: () => { global.UI.copy(DocRender.renderText(caso)).then(ok => toast(ok ? 'Caso copiado' : 'No se pudo copiar', ok ? 'ok' : 'bad')); } }, [el('span.ic', { text: '📋' }), 'Copiar texto']),
        el('button.btn.btn-ghost', { onClick: () => duplicate(caso, main) }, [el('span.ic', { text: '⧉' }), 'Duplicar'])
      ]);
      const resol = showResol ? el('div', {}, [
        el('.kicker.mt-3', { text: 'Caso resuelto en profundidad' }),
        DocRender.renderResolucion(caso),
        el('.kicker.mt-3', { text: 'Rúbrica de referencia (pauta)' }),
        global.Rubric.renderPauta(caso),
        el('.btn-row.mt-2.no-print', {}, [
          el('button.btn', { onClick: () => { global.UI.copy(DocRender.renderResolucionText(caso)).then(ok => toast(ok ? 'Resolución copiada' : 'No se pudo copiar', ok ? 'ok' : 'bad')); } }, [el('span.ic', { text: '📋' }), 'Copiar resolución']),
          el('button.btn', { onClick: () => { global.Rubric.applyPauta(caso); toast('Pauta aplicada a la evaluación', 'ok'); global.App.go('rubric'); } }, [el('span.ic', { text: '✓' }), 'Aplicar pauta a la evaluación'])
        ])
      ]) : null;
      body = el('div', {}, [summary, actions, DocRender.renderDoc(caso), resol]);
    }

    clear(main).appendChild(el('.view', {}, [head, body]));
  }

  function quickAuto(main) {
    const d = Store.getDraft();
    const caso = ENGINE.generateAuto({ asignaturaId: d.asignaturaId, ra: d.ra, entorno: d.entorno, ambitos: d.ambitos, nivel: d.nivel, ejes: d.ejes, complejidad: d.complejidad, dimensiones: d.dimensiones });
    Store.saveCaso(caso); toast('Caso generado', 'ok'); render(main);
  }
  function duplicate(caso, main) {
    const copy = JSON.parse(JSON.stringify(caso));
    copy.id = 'caso_' + Date.now().toString(36); copy.createdAt = new Date().toISOString();
    copy.titulo = caso.titulo + ' (copia)'; delete copy.rubricaScores;
    Store.saveCaso(copy); toast('Caso duplicado', 'ok'); render(main);
  }

  (global.MODULES = global.MODULES || []).push({ id: 'generator', label: 'Caso actual', icon: '📝', render });
})(window);
