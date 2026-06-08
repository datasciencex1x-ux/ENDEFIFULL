/* ============================================================
   rubric.js · Render de rúbrica END interactiva y cálculo de puntaje
   ============================================================ */
(function (global) {
  'use strict';
  const { el } = global.UI;
  const D = global.DATA;
  const ENGINE = global.ENGINE;

  function score(caso) {
    const rub = ENGINE.buildRubric(caso);
    const sc = caso.rubricaScores || {};
    let total = 0, evaluados = 0;
    rub.criterios.forEach(c => {
      const sel = sc[c.id];
      if (sel) {
        const nivel = c.niveles.find(n => n.id === sel);
        if (nivel) { total += nivel.pts; evaluados++; }
      }
    });
    const maxPts = rub.criterios.length * 4;
    const pct = maxPts ? Math.round((total / maxPts) * 100) : 0;
    return { total, maxPts, evaluados, totalCrit: rub.criterios.length, pct, nivelGlobal: nivelGlobal(pct) };
  }

  function nivelGlobal(pct) {
    if (pct >= 88) return { nombre: 'Destacado', kind: 'green' };
    if (pct >= 70) return { nombre: 'Competente', kind: 'blue' };
    if (pct >= 50) return { nombre: 'Básico', kind: 'gold' };
    return { nombre: 'Insuficiente', kind: 'red' };
  }

  /* opts.interactive: permite seleccionar niveles y persiste vía Store */
  function renderRubric(caso, opts) {
    opts = opts || {};
    const rub = ENGINE.buildRubric(caso);
    const sc = caso.rubricaScores || {};

    const thead = el('thead', {}, [
      el('tr', {}, [
        el('th', { text: 'Criterio (dimensión)' }),
        ...D.NIVELES_RUBRICA.map(n => el('th', { text: `${n.nombre} (${n.pts})` }))
      ])
    ]);

    const tbody = el('tbody', {}, rub.criterios.map(c => {
      const cells = [el('td.crit', {}, [
        document.createTextNode(c.criterio),
        el('small', { text: c.descripcion }),
        c.mbe ? el('small', { text: 'MBE: ' + c.mbe, style: 'color:#0057a8;font-weight:600' }) : null
      ])];
      c.niveles.forEach(n => {
        const selected = sc[c.id] === n.id;
        const td = el('td.lvl' + (selected ? '.is-sel' : ''), {
          dataset: { crit: c.id, lvl: n.id },
          onClick: opts.interactive ? () => {
            global.Store.setScore(caso.id, c.id, n.id);
          } : null
        }, [el('span.pts', { text: n.pts + ' pts' }), document.createTextNode(n.desc)]);
        cells.push(td);
      });
      return el('tr', {}, cells);
    }));

    const table = el('table.rubric', {}, [thead, tbody]);

    const s = score(caso);
    const bar = el('.score-bar.no-print', {}, [
      el('.score-big', { text: s.total + '/' + s.maxPts }),
      el('div', { style: 'min-width:140px' }, [
        global.UI.badge('Nivel global: ' + s.nivelGlobal.nombre, s.nivelGlobal.kind),
        el('.small.muted', { text: `${s.evaluados}/${s.totalCrit} criterios evaluados · ${s.pct}%`, style: 'margin-top:6px' })
      ]),
      el('.score-meter', {}, [el('i', { style: 'width:' + s.pct + '%' })])
    ]);

    const obs = caso.rubricaObs || {};
    let feedbackPanel = null;
    if (opts.interactive) {
      feedbackPanel = el('.card.mt-2.no-print', {}, [
        el('.card-head', {}, [el('.ch-ic', { text: '💬' }), el('h3', { text: 'Retroalimentación' })]),
        el('.card-pad', {}, [
          el('.list', {}, rub.criterios.map(c =>
            el('.field', { style: 'margin-bottom:14px' }, [
              el('label.label', { text: c.criterio }),
              el('textarea.textarea', {
                placeholder: 'Observaciones y retroalimentación para este criterio…',
                style: 'min-height:64px',
                onInput: e => global.Store.setObs(caso.id, c.id, e.target.value)
              }, obs[c.id] || '')
            ])
          )),
          el('.divider'),
          el('.field', { style: 'margin:0' }, [
            el('label.label', { text: 'Comentario global' }),
            el('textarea.textarea', {
              placeholder: 'Síntesis evaluativa y orientaciones de mejora…',
              onInput: e => global.Store.setFeedback(caso.id, e.target.value)
            }, caso.feedback || '')
          ])
        ])
      ]);
    } else {
      // Vista de solo lectura (export/preview): muestra observaciones si existen
      const hasObs = Object.values(obs).some(v => (v || '').trim()) || (caso.feedback || '').trim();
      if (hasObs) {
        feedbackPanel = el('.card.mt-2', {}, [
          el('.card-pad', {}, [
            el('h3', { text: 'Retroalimentación', style: 'font-size:14px;margin-bottom:10px' }),
            ...rub.criterios.filter(c => (obs[c.id] || '').trim()).map(c =>
              el('p', { style: 'margin:0 0 8px', html: '<b>' + global.UI.esc(c.criterio) + ':</b> ' + global.UI.esc(obs[c.id]) })),
            (caso.feedback || '').trim() ? el('p', { style: 'margin-top:10px', html: '<b>Comentario global:</b> ' + global.UI.esc(caso.feedback) }) : null
          ])
        ]);
      }
    }

    return el('div', {}, [
      el('.card', {}, [el('div', { style: 'overflow:auto' }, [table])]),
      opts.interactive ? bar : null,
      feedbackPanel
    ]);
  }

  /* Render de la pauta de referencia (rúbrica con nivel esperado marcado) */
  function renderPauta(caso) {
    const pauta = global.ENGINE.buildPauta(caso);
    const thead = el('thead', {}, [el('tr', {}, [
      el('th', { text: 'Criterio (dimensión)' }),
      el('th', { text: 'Nivel esperado' }),
      el('th', { text: 'Descriptor y justificación' })
    ])]);
    const tbody = el('tbody', {}, pauta.map(p => el('tr', {}, [
      el('td.crit', {}, [document.createTextNode(p.criterio), p.mbe ? el('small', { text: 'MBE: ' + p.mbe, style: 'color:#0057a8;font-weight:600' }) : null]),
      el('td.lvl.is-sel', { style: 'text-align:center;font-weight:700' }, [el('span.pts', { text: p.pts + ' pts' }), document.createTextNode(p.nivelNombre)]),
      el('td', {}, [el('div', { text: p.descriptor }), el('.small.muted', { text: p.justificacion, style: 'margin-top:6px' })])
    ])));
    const maxPts = pauta.length * 4;
    return el('div', {}, [
      el('.card', {}, [el('div', { style: 'overflow:auto' }, [el('table.rubric', {}, [thead, tbody])])]),
      el('.score-bar.no-print', {}, [
        el('.score-big', { text: maxPts + '/' + maxPts }),
        el('div', {}, [global.UI.badge('Referencia: Destacado', 'green'),
          el('.small.muted', { text: 'Logro máximo esperado en todos los criterios', style: 'margin-top:6px' })])
      ])
    ]);
  }

  /* Aplica la pauta de referencia a la evaluación interactiva */
  function applyPauta(caso) {
    global.ENGINE.buildPauta(caso).forEach(p => global.Store.setScore(caso.id, p.id, p.nivelSugerido));
  }

  function pautaText(caso) {
    const pauta = global.ENGINE.buildPauta(caso);
    const L = ['PAUTA DE EVALUACIÓN (RÚBRICA DE REFERENCIA) — ' + caso.titulo, '='.repeat(60)];
    pauta.forEach((p, i) => { L.push(`${i + 1}. ${p.criterio} — Nivel esperado: ${p.nivelNombre} (${p.pts} pts)`); L.push('   ' + p.descriptor); });
    L.push(`Puntaje de referencia: ${pauta.length * 4}/${pauta.length * 4}`);
    return L.join('\n');
  }

  global.Rubric = { renderRubric, renderPauta, applyPauta, pautaText, score, nivelGlobal };
})(window);
