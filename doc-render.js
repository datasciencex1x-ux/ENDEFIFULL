/* ============================================================
   doc-render.js · Render del documento de un caso END
   ============================================================ */
(function (global) {
  'use strict';
  const { el } = global.UI;
  const D = global.DATA;

  function metaRow(label, value) { return el('.mg', {}, [el('b', { text: label }), el('span', { text: value })]); }

  function estList(items, kindLabel) {
    if (!items || !items.length) return null;
    return el('ul', { style: 'margin:0;padding-left:18px' }, items.map(e =>
      el('li', { style: 'margin-bottom:6px' }, [
        el('strong', { text: (e.id ? e.id + ' · ' : '') + e.nombre }),
        e.desc ? el('div.small.muted', { text: e.desc }) : null
      ])
    ));
  }

  function renderDoc(caso, opts) {
    opts = opts || {};
    const m = caso.meta;
    const settings = global.Store ? global.Store.get().settings : {};
    const pie = (settings && settings.institucionPie) || `${D.APP.org} · ${D.APP.institution}`;

    return el('.doc', { id: 'caso-doc' }, [
      el('.doc-band'),
      el('.doc-inner', {}, [
        el('.doc-head', {}, [
          el('.d-logo', { text: 'EFI' }),
          el('div', {}, [
            el('.d-org', { text: `${D.APP.institution} · ${D.APP.org}` }),
            el('h2', { text: caso.titulo }),
            el('.small.muted', { text: `${D.APP.instrument} · ${m.asignatura}` })
          ])
        ]),

        el('.doc-tags', {}, [
          el('span.badge.red', { text: m.asignatura }),
          m.entorno ? el('span.badge', { text: m.entorno }) : null,
          el('span.badge.blue', { text: m.ejes || m.eje }),
          (m.ambitos || m.ambito) ? el('span.badge.green', { text: m.ambitos || m.ambito }) : null,
          el('span.badge', { text: m.nivel }),
          el('span.badge.gold', { text: 'Complejidad: ' + m.complejidad })
        ]),

        el('.doc-sec', {}, [
          el('h3', { text: 'Identificación del caso' }),
          el('.meta-grid', {}, [
            metaRow('Asignatura', m.asignatura),
            metaRow('Entorno pedagógico', m.entorno || '—'),
            metaRow('Ejes curriculares', m.ejes || m.eje),
            metaRow('Nivel', m.nivel),
            metaRow('Ámbitos del problema', m.ambitos || m.ambito || 'Aprendizaje motor y disciplinar'),
            metaRow('Unidad temática', m.unidad),
            metaRow('Referencia curricular', m.oa || '—')
          ])
        ]),

        (caso.ra && caso.ra.length) ? el('.doc-sec', {}, [
          el('h3', { text: 'Resultados de Aprendizaje (asignatura)' }),
          el('ul', { style: 'margin:0;padding-left:18px' }, caso.ra.map(r => el('li', { text: r, style: 'margin-bottom:6px' })))
        ]) : null,

        m.aprendizaje ? el('.doc-sec', {}, [
          el('h3', { text: 'Aprendizaje en foco' }),
          el('p', { text: m.aprendizaje })
        ]) : null,

        (caso.contenidos && caso.contenidos.length) ? el('.doc-sec', {}, [
          el('h3', { text: 'Contenidos' }),
          el('ul', { style: 'margin:0;padding-left:18px' }, caso.contenidos.map(c => el('li', { text: c })))
        ]) : null,

        (caso.estandaresDisc && caso.estandaresDisc.length) ? el('.doc-sec', {}, [
          el('h3', { text: 'Estándares disciplinares' }),
          estList(caso.estandaresDisc)
        ]) : null,

        (caso.estandaresPed && caso.estandaresPed.length) ? el('.doc-sec', {}, [
          el('h3', { text: 'Estándares pedagógicos (MBE)' }),
          estList(caso.estandaresPed)
        ]) : null,

        el('.doc-sec', {}, [
          el('h3', { text: 'Contexto' }),
          el('p', { text: caso.contexto })
        ]),

        el('.doc-sec', {}, [
          el('h3', { text: 'Situación pedagógica' }),
          el('p', { text: caso.situacion }),
          caso.tensiones && caso.tensiones.length ? el('.callout', { html: '<b>Tensiones a resolver:</b> ' + caso.tensiones.join('; ') + '.' }) : null
        ]),

        el('.doc-sec', {}, [
          el('h3', { text: 'Preguntas de reflexión pedagógica' }),
          el('ol.doc-q', {}, caso.preguntas.map(q =>
            el('li', {}, [el('strong', { text: q.dimension + '. ' }), document.createTextNode(q.texto)])
          ))
        ]),

        opts.autorRespuesta ? el('.doc-sec', {}, [
          el('h3', { text: 'Espacio de respuesta' }),
          el('.callout', { text: 'Desarrolle su respuesta fundamentada para cada pregunta, considerando los criterios de la rúbrica de evaluación.' })
        ]) : null,

        el('.doc-foot', {}, [
          el('span', { text: pie + ((settings && settings.docente) ? ' · Docente: ' + settings.docente : '') + ((caso.autor) ? ' · Resuelve: ' + caso.autor : '') }),
          el('span', { text: `Caso ${caso.id} · Semilla ${caso.seedUsada} · ${global.UI.fmtDate(caso.createdAt)}` })
        ])
      ])
    ]);
  }

  function renderText(caso) {
    const m = caso.meta; const L = [];
    L.push(`${D.APP.institution} — ${D.APP.org}`);
    L.push(D.APP.instrument); L.push('');
    L.push(`CASO: ${caso.titulo}`); L.push('='.repeat(60));
    L.push(`Asignatura: ${m.asignatura}   |   Entorno: ${m.entorno || '—'}`);
    L.push(`Ejes: ${m.ejes || m.eje}   |   Ámbitos: ${m.ambitos || m.ambito || '—'}   |   Nivel: ${m.nivel}   |   Complejidad: ${m.complejidad}`);
    L.push(`Unidad temática: ${m.unidad}`);
    if (m.oa) L.push(`Referencia curricular: ${m.oa}`);
    if (caso.ra && caso.ra.length) { L.push(''); L.push('RESULTADOS DE APRENDIZAJE (ASIGNATURA)'); caso.ra.forEach(r => L.push('• ' + r)); }
    if (m.aprendizaje) { L.push(''); L.push('APRENDIZAJE EN FOCO'); L.push(m.aprendizaje); }
    if (caso.contenidos && caso.contenidos.length) { L.push(''); L.push('CONTENIDOS'); caso.contenidos.forEach(c => L.push('• ' + c)); }
    if (caso.estandaresDisc && caso.estandaresDisc.length) { L.push(''); L.push('ESTÁNDARES DISCIPLINARES'); caso.estandaresDisc.forEach(e => L.push(`• ${e.id} ${e.nombre}`)); }
    if (caso.estandaresPed && caso.estandaresPed.length) { L.push(''); L.push('ESTÁNDARES PEDAGÓGICOS (MBE)'); caso.estandaresPed.forEach(e => L.push(`• ${e.id} ${e.nombre}`)); }
    L.push(''); L.push('CONTEXTO'); L.push(caso.contexto);
    L.push(''); L.push('SITUACIÓN PEDAGÓGICA'); L.push(caso.situacion);
    if (caso.tensiones && caso.tensiones.length) L.push(`Tensiones a resolver: ${caso.tensiones.join('; ')}.`);
    L.push(''); L.push('PREGUNTAS DE REFLEXIÓN PEDAGÓGICA');
    caso.preguntas.forEach((q, i) => L.push(`${i + 1}. [${q.dimension}] ${q.texto}`));
    L.push(''); L.push(`Caso ${caso.id} · Semilla ${caso.seedUsada} · ${global.UI.fmtDate(caso.createdAt)}`);
    return L.join('\n');
  }

  /* Resolución de referencia (caso resuelto en profundidad) */
  function renderResolucion(caso) {
    const items = global.ENGINE.buildResolucion(caso);
    return el('.doc', {}, [
      el('.doc-band'),
      el('.doc-inner', {}, [
        el('.doc-head', {}, [
          el('.d-logo', { text: 'EFI' }),
          el('div', {}, [
            el('.d-org', { text: `${D.APP.institution} · ${D.APP.org}` }),
            el('h2', { text: 'Resolución de referencia' }),
            el('.small.muted', { text: caso.titulo })
          ])
        ]),
        el('.callout.mb-2', { text: 'Respuesta experta orientadora. No es la única correcta: ilustra el desempeño de nivel Destacado para guiar la evaluación y la retroalimentación.' }),
        el('div', {}, items.map((it, i) =>
          el('.doc-sec', {}, [
            el('h3', { text: `${i + 1}. ${it.dimension}` }),
            el('p', { html: '<b>Pregunta:</b> ' + global.UI.esc(it.pregunta) }),
            el('p', { text: it.respuesta })
          ])
        ))
      ])
    ]);
  }

  function renderResolucionText(caso) {
    const items = global.ENGINE.buildResolucion(caso);
    const L = ['RESOLUCIÓN DE REFERENCIA — ' + caso.titulo, '='.repeat(60),
      'Respuesta experta orientadora (nivel Destacado).', ''];
    items.forEach((it, i) => { L.push(`${i + 1}. ${it.dimension}`); L.push('Pregunta: ' + it.pregunta); L.push(it.respuesta); L.push(''); });
    return L.join('\n');
  }

  global.DocRender = { renderDoc, renderText, renderResolucion, renderResolucionText };
})(window);
