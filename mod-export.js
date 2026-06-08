/* ============================================================
   mod-export.js · Exportación (imprimir/PDF, HTML, texto, JSON)
   ============================================================ */
(function (global) {
  'use strict';
  const { el, clear, toast, download, copy, esc } = global.UI;
  const DocRender = global.DocRender, Rubric = global.Rubric, ENGINE = global.ENGINE;
  const D = global.DATA;

  function render(main) {
    const casos = global.Store.get().casos;
    let caso = global.Store.current();

    const head = el('.page-head', {}, [
      el('div', {}, [
        el('h1', { text: 'Exportar e imprimir' }),
        el('.lead', { text: 'Genera versiones del caso para entregar, imprimir o respaldar. La opción Imprimir/PDF usa el cuadro de impresión del navegador.' })
      ])
    ]);

    if (!casos.length) {
      clear(main).appendChild(el('.view', {}, [head, el('.card', {}, [el('.empty', {}, [
        el('.e-ic', { text: '📤' }), el('h4', { text: 'No hay casos' }),
        el('p.muted', { text: 'Genera un caso antes de exportar.' }),
        el('button.btn.btn-primary.mt-2', { onClick: () => global.App.go('builder') }, 'Construir caso')
      ])])]));
      return;
    }

    if (!caso) { caso = casos[0]; global.Store.setCurrent(caso.id); }
    const incRubrica = el('input', { type: 'checkbox', checked: true });
    const incEspacio = el('input', { type: 'checkbox', checked: false });
    const incResol = el('input', { type: 'checkbox', checked: false });
    const incPauta = el('input', { type: 'checkbox', checked: false });

    const sel = el('select.select', { onChange: e => { global.Store.setCurrent(e.target.value); render(main); } },
      casos.map(c => el('option', { value: c.id, selected: caso.id === c.id, text: c.titulo })));

    const opts = () => ({ rubrica: incRubrica.checked, espacio: incEspacio.checked, resol: incResol.checked, pauta: incPauta.checked });

    const panel = el('.card', {}, [
      el('.card-head', {}, [el('.ch-ic', { text: '📤' }), el('h3', { text: 'Opciones de exportación' })]),
      el('.card-pad', {}, [
        el('.field', {}, [el('label.label', { text: 'Caso' }), sel]),
        el('.field', {}, [
          el('label.label', { text: 'Incluir' }),
          el('label.flex', { style: 'gap:8px;margin-bottom:6px' }, [incRubrica, document.createTextNode(' Rúbrica de evaluación')]),
          el('label.flex', { style: 'gap:8px;margin-bottom:6px' }, [incEspacio, document.createTextNode(' Espacio de respuesta para el/la estudiante')]),
          el('label.flex', { style: 'gap:8px;margin-bottom:6px' }, [incResol, document.createTextNode(' Resolución de referencia (caso resuelto)')]),
          el('label.flex', { style: 'gap:8px' }, [incPauta, document.createTextNode(' Pauta de evaluación (rúbrica de referencia)')])
        ]),
        el('.divider'),
        el('.grid.grid-2', {}, [
          expBtn('🖨️', 'Imprimir / PDF', 'Cuadro de impresión del navegador', () => doPrint(global.Store.current(), opts())),
          expBtn('🌐', 'Descargar HTML', 'Documento autónomo .html', () => doHTML(global.Store.current(), opts())),
          expBtn('📋', 'Copiar texto', 'Al portapapeles', () => { copy(DocRender.renderText(global.Store.current())).then(ok => toast(ok ? 'Copiado' : 'No se pudo copiar', ok ? 'ok' : 'bad')); }),
          expBtn('📄', 'Descargar TXT', 'Texto plano .txt', () => { download(slug(caso) + '.txt', DocRender.renderText(global.Store.current()), 'text/plain'); toast('TXT descargado', 'ok'); }),
          expBtn('🧾', 'Descargar JSON', 'Datos del caso .json', () => { download(slug(caso) + '.json', JSON.stringify(global.Store.current(), null, 2), 'application/json'); toast('JSON descargado', 'ok'); })
        ])
      ])
    ]);

    // Vista previa
    const preview = el('div', {}, [
      DocRender.renderDoc(caso, { autorRespuesta: false }),
      (caso.rubricaScores && Object.keys(caso.rubricaScores).length)
        ? el('div', { style: 'margin-top:18px' }, [el('h3', { style: 'font-size:15px;margin-bottom:10px' }, 'Rúbrica de evaluación'), Rubric.renderRubric(caso, { interactive: false })])
        : null
    ]);

    clear(main).appendChild(el('.view', {}, [
      head,
      el('.grid.grid-sidebar', {}, [panel, el('div', {}, [
        el('.kicker.no-print', { text: 'Vista previa' }), preview
      ])])
    ]));
  }

  function expBtn(ic, title, desc, onClick) {
    return el('.item', { style: 'cursor:pointer', onClick }, [
      el('.it-ic', { text: ic }),
      el('.it-body', {}, [el('.it-title', { text: title }), el('.it-meta', { text: desc })])
    ]);
  }

  function slug(caso) {
    return 'caso-END-' + (caso.meta.eje || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) + '-' + caso.id.slice(-5);
  }

  /* ---- Construcción de HTML autónomo ---- */
  function buildHTML(caso, o) {
    const m = caso.meta;
    const settings = global.Store.get().settings;
    const pie = (settings && settings.institucionPie) || `${D.APP.org} · ${D.APP.institution}`;
    const preguntas = caso.preguntas.map((q, i) =>
      `<li><strong>${esc(q.dimension)}.</strong> ${esc(q.texto)}</li>`).join('');
    // Espacio de respuesta: una plana (página completa) por cada pregunta
    const preguntasEspacio = caso.preguntas.map((q, i) =>
      `<section class="qpage"><div class="qnum">Pregunta ${i + 1}</div>` +
      `<p class="qtext"><strong>${esc(q.dimension)}.</strong> ${esc(q.texto)}</p>` +
      `<div class="resp lined"></div></section>`).join('');

    let rubricaHTML = '';
    if (o.rubrica) {
      const rub = ENGINE.buildRubric(caso);
      const sc = caso.rubricaScores || {};
      const rows = rub.criterios.map(c => {
        const cells = c.niveles.map(n => {
          const on = sc[c.id] === n.id;
          return `<td class="lvl${on ? ' sel' : ''}"><b>${n.pts} pts</b><br>${esc(n.desc)}</td>`;
        }).join('');
        return `<tr><td class="crit"><b>${esc(c.criterio)}</b><br><small>${esc(c.descripcion)}</small>${c.mbe ? '<br><small style="color:#0057a8">MBE: ' + esc(c.mbe) + '</small>' : ''}</td>${cells}</tr>`;
      }).join('');
      const s = Rubric.score(caso);
      const headRow = '<tr><th>Criterio</th>' + D.NIVELES_RUBRICA.map(n => `<th>${n.nombre} (${n.pts})</th>`).join('') + '</tr>';
      const obs = caso.rubricaObs || {};
      const obsRows = rub.criterios.filter(c => (obs[c.id] || '').trim())
        .map(c => `<p style="margin:0 0 6px"><b>${esc(c.criterio)}:</b> ${esc(obs[c.id])}</p>`).join('');
      const fbHTML = (obsRows || (caso.feedback || '').trim())
        ? `<h3 class="sec">Retroalimentación</h3>${obsRows}${(caso.feedback || '').trim() ? `<p style="margin-top:8px"><b>Comentario global:</b> ${esc(caso.feedback)}</p>` : ''}` : '';
      rubricaHTML = `<h3 class="sec">Rúbrica de evaluación (END)</h3>
        <table class="rubric"><thead>${headRow}</thead><tbody>${rows}</tbody></table>
        <p class="score">Puntaje: <b>${s.total}/${s.maxPts}</b> · Nivel global: <b>${s.nivelGlobal.nombre}</b> (${s.pct}%)</p>${fbHTML}`;
    }

    const liC = (arr) => (arr && arr.length) ? '<ul>' + arr.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '';
    const liE = (arr) => (arr && arr.length) ? '<ul>' + arr.map(e => '<li><b>' + esc((e.id ? e.id + ' · ' : '') + e.nombre) + '</b>' + (e.desc ? '<br><small>' + esc(e.desc) + '</small>' : '') + '</li>').join('') + '</ul>' : '';
    const contenidosHTML = (caso.contenidos && caso.contenidos.length) ? `<h3 class="sec">Contenidos</h3>${liC(caso.contenidos)}` : '';
    const discHTML = (caso.estandaresDisc && caso.estandaresDisc.length) ? `<h3 class="sec">Estándares disciplinares</h3>${liE(caso.estandaresDisc)}` : '';
    const pedHTML = (caso.estandaresPed && caso.estandaresPed.length) ? `<h3 class="sec">Estándares pedagógicos (MBE)</h3>${liE(caso.estandaresPed)}` : '';
    const raHTML = (caso.ra && caso.ra.length) ? `<h3 class="sec">Resultados de Aprendizaje (asignatura)</h3><ul>${caso.ra.map(r => '<li>' + esc(r) + '</li>').join('')}</ul>` : '';
    const aprHTML = m.aprendizaje ? `<h3 class="sec">Aprendizaje en foco</h3><p>${esc(m.aprendizaje)}</p>` : '';

    let resolHTML = '';
    if (o.resol) {
      const items = ENGINE.buildResolucion(caso);
      resolHTML = `<h3 class="sec">Resolución de referencia</h3><p style="font-size:13px;color:#6b5418;background:#fbf3e0;border-left:4px solid #f2a900;padding:10px 12px;border-radius:0 8px 8px 0">Respuesta experta orientadora (nivel Destacado); no es la única correcta.</p>` +
        items.map((it, i) => `<p><b>${i + 1}. ${esc(it.dimension)} — ${esc(it.pregunta)}</b><br>${esc(it.respuesta)}</p>`).join('');
    }
    let pautaHTML = '';
    if (o.pauta) {
      const pauta = ENGINE.buildPauta(caso);
      const prows = pauta.map(p => `<tr><td class="crit"><b>${esc(p.criterio)}</b>${p.mbe ? '<br><small style="color:#0057a8">MBE: ' + esc(p.mbe) + '</small>' : ''}</td><td class="lvl sel" style="text-align:center"><b>${p.pts} pts</b><br>${esc(p.nivelNombre)}</td><td><small>${esc(p.descriptor)}</small></td></tr>`).join('');
      pautaHTML = `<h3 class="sec">Pauta de evaluación (rúbrica de referencia)</h3><table class="rubric"><thead><tr><th>Criterio</th><th>Nivel esperado</th><th>Descriptor</th></tr></thead><tbody>${prows}</tbody></table><p class="score">Puntaje de referencia: <b>${pauta.length * 4}/${pauta.length * 4}</b> · Nivel: <b>Destacado</b></p>`;
    }

    return `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(caso.titulo)} · END EFI UNAB</title>
<style>
*{box-sizing:border-box}body{font-family:-apple-system,Segoe UI,Roboto,sans-serif;color:#1a2230;
max-width:820px;margin:24px auto;padding:0 18px;line-height:1.6}
.band{height:6px;background:linear-gradient(90deg,#003a70,#0057a8 60%,#c8102e);border-radius:4px}
.head{display:flex;gap:14px;align-items:center;border-bottom:2px solid #e2e8f1;padding:16px 0;margin-bottom:18px}
.logo{width:46px;height:46px;border-radius:11px;background:linear-gradient(135deg,#c8102e,#e23b52);color:#fff;
display:grid;place-items:center;font-weight:900;font-size:18px}
.org{font-size:11px;text-transform:uppercase;letter-spacing:.5px;color:#7a8699}
h1{font-size:21px;margin:2px 0}h3.sec{font-size:13px;text-transform:uppercase;letter-spacing:.6px;color:#003a70;
border-left:4px solid #c8102e;padding-left:8px;margin:24px 0 8px}
.tags span{display:inline-block;background:#e6f0fa;color:#003a70;font-size:11px;font-weight:700;
padding:4px 10px;border-radius:99px;margin:0 6px 6px 0}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:6px 20px;font-size:14px}
.grid b{display:block;font-size:11px;color:#7a8699;text-transform:uppercase}
.callout{border-left:4px solid #f2a900;background:#fbf3e0;padding:12px 14px;border-radius:0 8px 8px 0;font-size:14px}
ol{padding-left:0;list-style:none;counter-reset:q}
ol li{counter-increment:q;position:relative;padding:12px 14px 12px 44px;background:#f9fbfe;border:1px solid #eef2f7;
border-radius:10px;margin-bottom:10px}
ol li::before{content:counter(q);position:absolute;left:12px;top:12px;width:22px;height:22px;background:#003a70;
color:#fff;border-radius:6px;display:grid;place-items:center;font-weight:700;font-size:12px}
.resp{border:1px dashed #c6d3e4;border-radius:8px;height:90px;margin-top:8px}
.qpage{page-break-before:always;break-before:page;display:flex;flex-direction:column;min-height:24cm;padding-top:6px}
.qpage .qnum{font-size:11px;text-transform:uppercase;letter-spacing:.6px;color:#7a8699;font-weight:700}
.qpage .qtext{font-size:15px;margin:6px 0 10px;background:#f9fbfe;border:1px solid #eef2f7;border-radius:8px;padding:12px 14px}
.qpage .resp.lined{flex:1;height:auto;margin-top:0;border:1px solid #d8e0ec;border-radius:8px;
background-image:repeating-linear-gradient(transparent,transparent 31px,#e2e8f1 31px,#e2e8f1 32px);background-position:0 14px}
.rubric{width:100%;border-collapse:collapse;font-size:12px;margin-top:8px}
.rubric th,.rubric td{border:1px solid #d8e0ec;padding:8px;vertical-align:top}
.rubric th{background:#003a70;color:#fff}.rubric .crit{background:#f5f7fb;width:170px}
.rubric .lvl.sel{background:#003a70;color:#fff}.score{font-size:15px}
.foot{border-top:1px solid #e2e8f1;margin-top:26px;padding-top:12px;font-size:11px;color:#7a8699;
display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px}
@media print{@page{margin:14mm}body{margin:0}.lvl.sel{-webkit-print-color-adjust:exact;print-color-adjust:exact}.qpage{min-height:auto;height:calc(100vh - 28mm)}.qpage .resp.lined,.qpage{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style></head><body>
<div class="band"></div>
<div class="head"><div class="logo">EFI</div><div>
<div class="org">${esc(D.APP.institution)} · ${esc(D.APP.org)}</div>
<h1>${esc(caso.titulo)}</h1>
<div class="org" style="text-transform:none;letter-spacing:0">${esc(D.APP.instrument)} · ${esc(m.asignatura)}</div>
</div></div>
<div class="tags"><span>${esc(m.asignatura)}</span>${m.entorno ? '<span>' + esc(m.entorno) + '</span>' : ''}<span>${esc(m.ejes || m.eje)}</span><span>${esc(m.nivel)}</span><span>Complejidad: ${esc(m.complejidad)}</span></div>
<h3 class="sec">Identificación</h3>
<div class="grid">
<div><b>Asignatura</b>${esc(m.asignatura)}</div><div><b>Entorno pedagógico</b>${esc(m.entorno || '—')}</div>
<div><b>Ejes</b>${esc(m.ejes || m.eje)}</div><div><b>Ámbitos del problema</b>${esc(m.ambitos || m.ambito || '—')}</div>
<div><b>Nivel</b>${esc(m.nivel)}</div><div><b>Unidad temática</b>${esc(m.unidad)}</div>
<div><b>Referencia curricular</b>${esc(m.oa || '—')}</div></div>
${raHTML}
${aprHTML}
${contenidosHTML}
${discHTML}
${pedHTML}
<h3 class="sec">Contexto</h3><p>${esc(caso.contexto)}</p>
<h3 class="sec">Situación pedagógica</h3><p>${esc(caso.situacion)}</p>
${(caso.tensiones && caso.tensiones.length) ? '<div class="callout"><b>Tensiones a resolver:</b> ' + esc(caso.tensiones.join('; ')) + '.</div>' : ''}
<h3 class="sec">Preguntas de reflexión pedagógica</h3><ol>${preguntas}</ol>
${o.espacio ? '<h3 class="sec">Espacio de respuesta</h3><p style="font-size:13px;color:#46546b">Desarrolle su respuesta fundamentada para cada pregunta. Dispone de una plana completa por pregunta.</p>' + preguntasEspacio : ''}
${rubricaHTML}
${resolHTML}
${pautaHTML}
<div class="foot"><span>${esc(pie)}${settings && settings.docente ? ' · Docente: ' + esc(settings.docente) : ''}${caso.autor ? ' · Resuelve: ' + esc(caso.autor) : ''}</span><span>Caso ${esc(caso.id)} · Semilla ${esc(caso.seedUsada)}</span></div>
</body></html>`;
  }

  function doHTML(caso, o) {
    download(slug(caso) + '.html', buildHTML(caso, o), 'text/html');
    toast('HTML descargado', 'ok');
  }
  function doPrint(caso, o) {
    const w = window.open('', '_blank');
    if (!w) { toast('Permite las ventanas emergentes para imprimir', 'warn'); return; }
    w.document.write(buildHTML(caso, o));
    w.document.close();
    w.focus();
    setTimeout(() => { try { w.print(); } catch (e) {} }, 350);
  }

  (global.MODULES = global.MODULES || []).push({ id: 'export', label: 'Exportar', icon: '📤', render });
})(window);
