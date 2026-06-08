/* ============================================================
   engine.js · Motor de construcción de casos END
   - buildCaso(sel): compone un caso a partir de las selecciones del/la docente
     (nivel, eje, unidad temática, contenidos, estándares y dimensiones).
   - generateAuto(params): autocompleta una selección y construye el caso.
   - buildRubric(caso): rúbrica END (un criterio por dimensión).
   ============================================================ */
(function (global) {
  'use strict';
  const D = global.DATA;
  const Store = () => global.Store;

  function rng(seed) {
    let s = seed >>> 0;
    return function () {
      s |= 0; s = (s + 0x6D2B79F5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashStr(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function pick(rand, arr) { return arr[Math.floor(rand() * arr.length)]; }
  function pickN(rand, arr, n) { const c = arr.slice(), o = []; while (o.length < n && c.length) o.push(c.splice(Math.floor(rand() * c.length), 1)[0]); return o; }
  function find(list, id) { return list.find(x => x.id === id); }
  function listar(arr) {
    if (!arr || !arr.length) return '';
    if (arr.length === 1) return arr[0];
    return arr.slice(0, -1).join(', ') + ' y ' + arr[arr.length - 1];
  }
  function minus(s) {
    s = String(s || '').trim();
    if (!s) return '';
    s = s.charAt(0).toLowerCase() + s.slice(1);
    return /[.…!?]$/.test(s) ? s : s + '.';
  }

  /* Construcción manual a partir de una selección explícita */
  function buildCaso(sel) {
    sel = sel || {};
    // Ejes (multiselección): primario = primero
    let ejeIds = (Array.isArray(sel.ejes) && sel.ejes.length ? sel.ejes : (sel.eje ? [sel.eje] : [])).filter(id => find(D.EJES, id));
    if (!ejeIds.length) ejeIds = [D.EJES[0].id];
    const ejesObj = ejeIds.map(id => find(D.EJES, id));
    const eje = ejesObj[0];
    const nivel = find(D.NIVELES, sel.nivel) || D.NIVELES[0];
    const comp = find(D.COMPLEJIDAD, +sel.complejidad) || D.COMPLEJIDAD[1];
    const asignaturaObj = (Store().asignaturaById && Store().asignaturaById(sel.asignaturaId)) || null;
    const asignatura = asignaturaObj ? asignaturaObj.nombre : (sel.asignatura || 'Educación Física y Salud');
    const raDisponibles = (Store().raFor && sel.asignaturaId) ? Store().raFor(sel.asignaturaId) : (asignaturaObj ? asignaturaObj.ra : []);
    const ra = (Array.isArray(sel.ra) && sel.ra.length) ? sel.ra.slice() : raDisponibles.slice(0, 2);
    const entorno = (sel.entorno && String(sel.entorno).trim()) || 'Clase escolar de Educación Física';
    const entornoEsEscolar = /clase escolar/i.test(entorno);
    // Ámbitos (multiselección): primario = primero
    let ambitoIds = (Array.isArray(sel.ambitos) && sel.ambitos.length ? sel.ambitos : (sel.ambito ? [sel.ambito] : [])).filter(id => D.AMBITOS && find(D.AMBITOS, id));
    if (!ambitoIds.length) ambitoIds = [(D.AMBITOS && D.AMBITOS[0].id) || 'aprendizaje'];
    const ambitosObj = ambitoIds.map(id => find(D.AMBITOS, id)).filter(Boolean);
    const ambito = ambitosObj[0] || { id: 'aprendizaje', nombre: 'Aprendizaje motor y disciplinar' };

    let unidad = sel.unidadId ? Store().unidadById(sel.unidadId) : null;
    if (!unidad) unidad = Store().unidadesFor(sel.asignaturaId, nivel.id, eje.id)[0] || null;

    let dims = (sel.dimensiones || []).filter(id => find(D.DIMENSIONES, id));
    if (!dims.length) dims = D.DIMENSIONES.slice(0, 4).map(d => d.id);

    let contenidos = (sel.contenidos && sel.contenidos.length) ? sel.contenidos.slice()
      : (unidad ? unidad.contenidos.slice() : []);

    const estPed = (sel.estPed || []).map(id => Store().estById(id)).filter(Boolean);
    const estDisc = (sel.estDisc || []).map(id => Store().estById(id)).filter(Boolean);

    const seedNum = (sel.seed != null && sel.seed !== '') ? hashStr(String(sel.seed))
      : (Date.now() ^ Math.floor(Math.random() * 1e9));
    const rand = rng(seedNum);

    const establecimiento = pick(rand, D.BANCO.establecimientos);
    const curso = pick(rand, D.BANCO.cursos);
    const tensBank = (ambito.tensiones && ambito.tensiones.length) ? ambito.tensiones : D.BANCO.tensiones;
    const tensiones = pickN(rand, tensBank, comp.id);
    // foco principal y secundario tomados de los contenidos seleccionados
    const focos = contenidos.length ? pickN(rand, contenidos, Math.min(contenidos.length, 3)) : [];
    const foco = focos[0] || eje.foco;
    const otrosFocos = focos.slice(1);

    const contenidosFrase = contenidos.length
      ? `, abordando específicamente ${listar(focos)}` : '';
    const entornoFrase = entornoEsEscolar
      ? 'una clase de Educación Física'
      : `una sesión de ${entorno}`;
    const oaRef = (unidad && unidad.oa) ? unidad.oa : ((unidad && unidad.nivel) ? 'OA del eje ' + eje.nombre : '');
    const ejeFrase = ejesObj.length > 1 ? 'integrando los ejes ' + listar(ejesObj.map(e => e.nombre)) : 'del eje ' + eje.nombre;
    const contexto = `En ${establecimiento}, en el marco de la asignatura ${asignatura}, una o un docente en formación planifica ${entornoFrase} ` +
      `con ${curso}, correspondiente a ${nivel.nombre} (${nivel.edad}). La sesión forma parte de la unidad “${unidad ? unidad.nombre : eje.nombre}”` +
      `${oaRef ? ' (' + oaRef + ')' : ''}, ${ejeFrase}${contenidosFrase}.` +
      (ra.length ? ` El Resultado de Aprendizaje en foco apunta a ${minus(ra[0])}`
        : (unidad && unidad.aprendizaje ? ` El aprendizaje esperado se orienta a ${minus(unidad.aprendizaje)}` : ''));

    let situacion;
    if (sel.situacionCustom && sel.situacionCustom.trim()) {
      situacion = sel.situacionCustom.trim();
    } else {
      const banco = (ambito.detonantes && ambito.detonantes.length)
        ? ambito.detonantes
        : ((D.DETONANTES_EJE && D.DETONANTES_EJE[eje.id]) || D.BANCO.detonantes);
      let detonante = pick(rand, banco).replace(/\{C\}/g, foco);
      if (!entornoEsEscolar) detonante = `En una sesión de ${entorno}, ${minus(detonante)}`;

      // Factores de complicación (intermedio: 1; avanzado: 2)
      let complicaciones = '';
      if (comp.id >= 2) {
        const n = comp.id >= 3 ? 2 : 1;
        complicaciones = ' ' + pickN(rand, D.BANCO.complicaciones, n).join(' ');
      }
      // Aristas adicionales: una por cada ámbito extra seleccionado; si solo hay
      // uno y el caso es de alta complejidad, se cruza un segundo ámbito al azar.
      let segundoAmbito = '';
      const extra = ambitosObj.slice(1).filter(a => a.detonantes && a.detonantes.length);
      if (extra.length) {
        segundoAmbito = ' ' + extra.map(a2 => {
          const d2 = pick(rand, a2.detonantes).replace(/\{C\}/g, foco);
          return `A la vez, emerge otra arista del problema (${a2.nombre.toLowerCase()}): ${minus(d2)}`;
        }).join(' ');
      } else if (comp.id >= 3 && D.AMBITOS) {
        const otros = D.AMBITOS.filter(a => a.id !== ambito.id && a.detonantes && a.detonantes.length);
        if (otros.length) {
          const amb2 = pick(rand, otros);
          const d2 = pick(rand, amb2.detonantes).replace(/\{C\}/g, foco);
          segundoAmbito = ` A la vez, emerge una segunda arista del problema (${amb2.nombre.toLowerCase()}): ${minus(d2)}`;
        }
      }
      const cierreFoco = otrosFocos.length ? ` sin descuidar el trabajo de ${listar(otrosFocos)}` : '';
      const cierreComplejo = comp.id >= 3
        ? ` La o el docente debe priorizar entre objetivos en tensión, tomar decisiones con información incompleta y justificar su actuación${cierreFoco}, resguardando el aprendizaje de todas y todos.`
        : ` La o el docente debe decidir cómo continuar la sesión${cierreFoco}, resguardando el aprendizaje de todas y todos.`;
      situacion = `${detonante}${complicaciones}${segundoAmbito} Esto compromete el logro del aprendizaje esperado y exige ` +
        `articular los contenidos de ${asignatura} con la enseñanza de ${entornoEsEscolar ? 'la clase' : entorno}. ` +
        `La situación demanda ${tensiones.join(', y ')}.` + cierreComplejo;
    }

    const preguntas = dims.map(id => {
      const dim = find(D.DIMENSIONES, id);
      return { dimensionId: id, dimension: dim.nombre, texto: pick(rand, dim.prompts) };
    });

    return {
      id: 'caso_' + Date.now().toString(36) + '_' + Math.floor(rand() * 1e4),
      createdAt: new Date().toISOString(),
      titulo: sel.titulo && sel.titulo.trim() ? sel.titulo.trim() : tituloCaso(eje, unidad, entorno, entornoEsEscolar, rand),
      autor: (sel.autor || '').trim(),
      seedUsada: (sel.seed != null && sel.seed !== '') ? String(sel.seed) : seedNum.toString(36),
      ra: ra,
      seleccion: {
        asignaturaId: sel.asignaturaId || (asignaturaObj ? asignaturaObj.id : 'escolar'), ra: ra,
        entorno, ambito: ambito.id, ambitos: ambitoIds,
        nivel: nivel.id, eje: eje.id, ejes: ejeIds, unidadId: unidad ? unidad.id : '',
        contenidos: contenidos, estPed: estPed.map(e => e.id), estDisc: estDisc.map(e => e.id),
        dimensiones: dims, complejidad: comp.id
      },
      meta: {
        asignatura: asignatura, asignaturaArea: asignaturaObj ? asignaturaObj.area : '', entorno: entorno,
        ambito: ambito.nombre, ambitos: ambitosObj.map(a => a.nombre).join(' · '),
        eje: eje.nombre, ejes: ejesObj.map(e => e.nombre).join(' · '), ejeColor: eje.color, nivel: nivel.nombre, etapa: nivel.etapa, edad: nivel.edad,
        complejidad: comp.nombre,
        unidad: unidad ? unidad.nombre : '—', oa: unidad ? unidad.oa : '—',
        aprendizaje: unidad ? (unidad.aprendizaje || '') : ''
      },
      contenidos,
      estandaresPed: estPed.map(e => ({ id: e.id, nombre: e.nombre, dominio: e.dominio, desc: e.desc })),
      estandaresDisc: estDisc.map(e => ({ id: e.id, nombre: e.nombre, desc: e.desc })),
      contexto, situacion, tensiones, preguntas
    };
  }

  /* Autogeneración: completa una selección razonable y construye */
  function generateAuto(params) {
    params = params || {};
    const nivel = (find(D.NIVELES, params.nivel) || D.NIVELES[1]).id;
    const ejes = (Array.isArray(params.ejes) && params.ejes.length ? params.ejes : (params.eje ? [params.eje] : [])).filter(id => find(D.EJES, id));
    if (!ejes.length) ejes.push(D.EJES[0].id);
    const eje = ejes[0];
    const ambitos = (Array.isArray(params.ambitos) && params.ambitos.length ? params.ambitos : (params.ambito ? [params.ambito] : []));
    const seedNum = (params.seed != null && params.seed !== '') ? hashStr(String(params.seed)) : (Date.now() ^ Math.floor(Math.random() * 1e9));
    const rand = rng(seedNum);
    const unidades = Store().unidadesFor(params.asignaturaId || 'escolar', nivel, eje);
    const unidad = unidades.length ? unidades[Math.floor(rand() * unidades.length)] : null;
    const contenidos = unidad ? pickN(rand, unidad.contenidos, Math.min(3, unidad.contenidos.length)) : [];
    // estándar disciplinar alineado al eje
    const ejeToDisc = { habilidades: ['A', 'B'], vida_activa: ['D', 'C'], seguridad_juego: ['E', 'F'] };
    return buildCaso({
      asignaturaId: params.asignaturaId || 'escolar', ra: params.ra, entorno: params.entorno, ambitos: ambitos, ambito: params.ambito,
      nivel, ejes: ejes, eje, unidadId: unidad ? unidad.id : '', contenidos,
      estPed: pickN(rand, ['EP2', 'EP3', 'EP7', 'EP9'], 2),
      estDisc: (ejeToDisc[eje] || ['A']).concat('C').slice(0, 2),
      dimensiones: (params.dimensiones && params.dimensiones.length) ? params.dimensiones : D.DIMENSIONES.slice(0, 4).map(d => d.id),
      complejidad: params.complejidad || 2, autor: params.autor || '',
      seed: (params.seed != null && params.seed !== '') ? params.seed : null
    });
  }

  function tituloCaso(eje, unidad, entorno, entornoEsEscolar, rand) {
    const verbos = ['Resolviendo', 'Decidiendo en', 'Enseñando', 'Gestionando', 'Repensando'];
    const base = unidad ? unidad.nombre.toLowerCase() : eje.nombre.toLowerCase();
    const cierre = entornoEsEscolar ? 'en la clase de Educación Física' : 'en ' + entorno;
    return `${pick(rand, verbos)} ${base} ${cierre}`;
  }

  function buildRubric(caso) {
    const dims = (caso.seleccion && caso.seleccion.dimensiones) || caso.preguntas.map(p => p.dimensionId);
    const crits = dims.map(id => {
      const dim = find(D.DIMENSIONES, id);
      const niveles = D.NIVELES_RUBRICA.map(nr => ({ id: nr.id, nombre: nr.nombre, pts: nr.pts, desc: (D.DESCRIPTORES[id] && D.DESCRIPTORES[id][nr.id]) || '' }));
      const mbe = (dim.mbe || []).map(e => e).join(', ');
      return { id, criterio: dim.nombre, descripcion: dim.descripcion, mbe, niveles };
    });
    return { criterios: crits, maxPts: crits.length * 4 };
  }

  /* ---- Resolución de referencia (caso resuelto en profundidad) ---- */
  function buildResolucion(caso) {
    const m = caso.meta;
    const conts = (caso.contenidos && caso.contenidos.length) ? caso.contenidos : (m.aprendizaje ? [m.aprendizaje] : ['el contenido de la unidad']);
    const c1 = conts[0];
    const contList = conts.join(', ');
    const disc = (caso.estandaresDisc || []).map(e => e.nombre).join('; ') || 'el conocimiento disciplinar de la Educación Física';
    const ped = (caso.estandaresPed || []).map(e => e.id + ' (' + e.nombre + ')').join('; ') || 'los estándares del Marco para la Buena Enseñanza';
    const tens = (caso.tensiones && caso.tensiones.length) ? caso.tensiones.join('; ') : 'la atención a la diversidad y la seguridad';
    const ra = (caso.ra && caso.ra.length) ? caso.ra : [];
    const oa = m.oa, unidad = m.unidad, eje = m.eje, nivel = m.nivel;
    const oaTxt = oa ? 'el ' + oa : (ra.length ? 'el Resultado de Aprendizaje en foco' : 'el aprendizaje esperado de la unidad');
    const inl = (s) => minus(s).replace(/[.\s]+$/, '');
    const aprendizaje = (m.aprendizaje ? inl(m.aprendizaje) : (ra[0] ? inl(ra[0]) : ('el aprendizaje del eje ' + eje)));
    const asignatura = m.asignatura || 'Educación Física y Salud';
    const entorno = m.entorno || 'la clase de Educación Física';
    const enEntorno = /clase escolar/i.test(entorno) ? 'la clase de Educación Física' : entorno;
    const amb = (D.AMBITOS && find(D.AMBITOS, caso.seleccion && caso.seleccion.ambito)) || (D.AMBITOS && D.AMBITOS[0]) || { enfoque: '', accion: '' };
    const enfoqueFrase = amb.enfoque ? ` En este caso, ${amb.enfoque}.` : '';
    const accionFrase = amb.accion ? ` ${amb.accion}` : '';
    const esAlta = caso.seleccion && caso.seleccion.complejidad >= 3;
    const altaFrase = esAlta
      ? ' Por tratarse de un caso de alta complejidad, es necesario jerarquizar los problemas: atender primero lo que condiciona la seguridad y el clima de aprendizaje, y solo entonces avanzar en el objetivo motor, asumiendo que se decide con información incompleta y recursos limitados.'
      : '';
    const altaDecision = esAlta
      ? ' Dado que conviven varios factores, se prioriza explícitamente: se resuelve primero la arista que bloquea la participación (clima/seguridad), se ajusta la meta de la sesión a lo realizable en el tiempo y espacio disponibles, y se documenta la decisión para la reflexión posterior.'
      : '';

    const T = {
      analisis:
        `El núcleo del caso es un problema de orden didáctico-pedagógico —no meramente conductual—: al situar los contenidos de ${asignatura} en ${enEntorno}, dentro de la unidad «${unidad}» (${oa}) del eje ${eje}, la situación compromete directamente el logro del aprendizaje esperado (${aprendizaje}). Un análisis riguroso exige formular hipótesis sobre sus causas: (i) un diseño de tarea que no gradúa el desafío ni explicita los criterios de logro; (ii) una gestión del tiempo, el espacio o los agrupamientos que no favorece la participación; y (iii) factores socioemocionales —miedo al error, motivación y clima de aula— que median el desempeño. En el contexto de ${nivel} conviene distinguir la dimensión motriz (el dominio de ${c1}) de la cognitiva y la actitudinal, porque cada una demanda decisiones pedagógicas distintas. Atribuir la dificultad solo a la "falta de habilidad" del estudiantado invisibiliza la responsabilidad del diseño y la mediación docente, que son precisamente las variables sobre las que es posible intervenir.${enfoqueFrase}${altaFrase}`,
      fundamentacion:
        `Las decisiones se fundamentan en tres planos articulados. En lo disciplinar, en ${asignatura} y en ${disc}: ${ra.length ? 'el Resultado de Aprendizaje en foco (' + inl(ra[0]) + ') y ' : ''}los contenidos en juego (${contList}) requieren, según la evidencia sobre aprendizaje motor, práctica variada y distribuida, progresión gradual de la complejidad, modelado y retroalimentación frecuente y específica. La transposición didáctica del saber de ${asignatura} a ${enEntorno} supone convertirlo en tareas motrices significativas y contextualizadas, no en explicaciones teóricas descontextualizadas. En lo pedagógico, la propuesta se alinea con los estándares del MBE ${ped}, que mandatan altas expectativas, inclusión y aprendizaje profundo, y con el Diseño Universal del Aprendizaje (DUA), que ofrece múltiples formas de participación, representación y expresión. En lo curricular, se resguarda el alineamiento constructivo entre objetivos, actividades y evaluación.`,
      decisiones:
        `Se implementaría una secuencia para ${enEntorno} centrada en ${c1}, organizada en tres momentos y con decisiones explícitas de diferenciación. Inicio (≈10–15 min): activación, recuperación de saberes previos y presentación de la meta y de los criterios de logro visibles, conectando explícitamente con ${asignatura}. Desarrollo (≈25–30 min): estaciones o tareas con dificultad graduada (nivel base → desafío) que permitan a cada estudiante trabajar ${contList} a su ritmo; se aplican adecuaciones DUA (variar implementos, distancias, tiempos, reglas y roles), se asignan roles (ejecutante, observador-registrador y apoyo entre pares) y se intercalan microinstancias de retroalimentación. Cierre (≈8–10 min): puesta en común, síntesis del aprendizaje y autoevaluación breve.${accionFrase}${altaDecision} Esta organización resuelve ${tens} al combinar la participación de todas y todos con un desafío motor pertinente y seguro, y contempla un plan alternativo ante imprevistos de espacio, tiempo o recursos.`,
      evaluacion:
        `La evaluación sería coherente con ${oaTxt} y predominantemente formativa, sin descuidar la evidencia para decisiones sumativas cuando corresponda. Se diagnostica el punto de partida; durante la clase se monitorea con una lista de cotejo o rúbrica de la habilidad asociada a ${c1}, con criterios observables y niveles de logro, complementada con autoevaluación y coevaluación entre pares. La evidencia (pauta de observación, registro de desempeño o una breve cápsula de video) permite ajustar la enseñanza en tiempo real. La retroalimentación se entrega de forma específica, oportuna y orientada a la acción —siguiendo la lógica "qué logras / qué falta / cómo avanzar" (p. ej., "logras ${c1} en situación estable; para avanzar, intenta hacerlo en desplazamiento y bajo oposición")—, de modo de promover la autorregulación y el cierre de la brecha de aprendizaje.`,
      reflexion:
        `La reflexión sobre la práctica se estructura en cuatro movimientos —describir, informar, confrontar y reconstruir—: describir lo ocurrido con evidencia; explicar las decisiones tomadas y sus supuestos; confrontarlas con el conocimiento disciplinar y didáctico y con los estándares profesionales; y reconstruir la práctica proyectando mejoras. De este caso se desprende la necesidad de anticipar la heterogeneidad mediante el diseño de tareas multinivel y de explicitar los criterios de logro desde el inicio. En una próxima implementación se ajustaría la planificación (variantes de la tarea, roles alternativos y más tiempo para la retroalimentación) y se documentarían los resultados para una toma de decisiones basada en evidencia. La reflexión sistemática y colaborativa con otras y otros docentes consolida el aprendizaje profesional continuo y la mejora de los aprendizajes del estudiantado.${esAlta ? ' En un caso de esta complejidad, la reflexión también pondera los dilemas éticos y de equidad implicados en haber priorizado unos objetivos sobre otros.' : ''}`
    };

    return caso.preguntas.map(q => ({
      dimensionId: q.dimensionId,
      dimension: q.dimension,
      pregunta: q.texto,
      respuesta: T[q.dimensionId] || 'Respuesta de referencia no disponible para esta dimensión.'
    }));
  }

  /* ---- Pauta de referencia (rúbrica con nivel esperado y justificación) ---- */
  function buildPauta(caso) {
    const rub = buildRubric(caso);
    return rub.criterios.map(c => {
      const destacado = c.niveles.find(n => n.id === 'destacado');
      return {
        id: c.id, criterio: c.criterio, mbe: c.mbe,
        nivelSugerido: 'destacado', nivelNombre: 'Destacado', pts: 4,
        descriptor: destacado ? destacado.desc : '',
        justificacion: `Una respuesta de nivel Destacado en este criterio ${descJustif(c.id)}`
      };
    });
  }
  function descJustif(id) {
    const map = {
      analisis: 'caracteriza con precisión el problema pedagógico e integra los factores del contexto y del estudiantado, evitando explicaciones reduccionistas.',
      fundamentacion: 'sustenta las decisiones con conocimiento disciplinar de la Educación Física, el OA de la unidad y los estándares pertinentes.',
      decisiones: 'propone una secuencia didáctica coherente, viable e inclusiva, con adecuaciones explícitas para la diversidad y la seguridad.',
      evaluacion: 'diseña evaluación alineada al aprendizaje, con evidencias claras y retroalimentación formativa para la autorregulación.',
      reflexion: 'reflexiona críticamente sobre la propia práctica y proyecta mejoras fundamentadas y realistas.'
    };
    return map[id] || 'evidencia el desempeño esperado descrito en la rúbrica.';
  }

  global.ENGINE = { buildCaso, generateAuto, buildRubric, buildResolucion, buildPauta, defaultBank, hashStr };

  /* ---- Batería por defecto: 5 casos de alta calidad por asignatura ----
     Deterministas (semilla por asignatura+índice), variando ámbito,
     complejidad, nivel y unidad; alineados a los RA y contenidos. */
  function inferEje(a) {
    const n = (a.nombre || '').toLowerCase();
    if (/(fisiolog|nutric|bioenerg|entrenamiento|salud|condición)/.test(n)) return 'vida_activa';
    if (/(primeros auxilios|prevención|naturaleza|escenarios naturales|seguridad)/.test(n)) return 'seguridad_juego';
    if (/(inclus|divers|ética|convivencia|recreación|juego|psicolog)/.test(n)) return 'seguridad_juego';
    if (/(didáctic|currículum|fundamentos|taller|práctica|investigación|cultura|pedagog|aprendizaje y desarrollo)/.test(n)) return 'habilidades';
    return 'habilidades';
  }
  function inferEntorno(a) {
    const n = (a.nombre || '').toLowerCase();
    if (/hándbol|balonmano/.test(n)) return 'Handball';
    if (/voleibol|básquetbol|basquetbol/.test(n)) return 'Voleibol';
    if (/fútbol|hockey/.test(n)) return 'Fútbol';
    if (/tenis/.test(n)) return 'Tenis de mesa';
    if (/gimnasia|natación|atletismo|deportes/.test(n)) return 'Atletismo';
    if (/naturaleza|escenarios naturales/.test(n)) return 'Actividades en contacto con la naturaleza';
    if (/folclore|danza|expres/.test(n)) return 'Danza y expresión corporal';
    if (/acondicionamiento|fisiolog|entrenamiento|bioenerg|nutric/.test(n)) return 'Acondicionamiento físico';
    return 'Clase escolar de Educación Física';
  }

  function defaultBank(asignaturaId) {
    const St = Store();
    const a = St.asignaturaById && St.asignaturaById(asignaturaId);
    if (!a) return [];
    const unidades = St.unidadesFor(asignaturaId) || [];
    const ra = (St.raFor && St.raFor(asignaturaId)) || a.ra || [];
    const eje = inferEje(a);
    const entorno = inferEntorno(a);
    const ejeToDisc = { habilidades: ['A', 'B'], vida_activa: ['D', 'C'], seguridad_juego: ['E', 'H'] };
    const variantes = [
      { ambito: 'aprendizaje', comp: 2, nivel: 'eb2' },
      { ambito: 'convivencia', comp: 3, nivel: 'em1' },
      { ambito: 'inclusion', comp: 3, nivel: 'eb1' },
      { ambito: 'motivacion', comp: 2, nivel: 'em1' },
      { ambito: 'seguridad', comp: 3, nivel: 'em2' }
    ];
    return variantes.map((v, i) => {
      const u = unidades.length ? unidades[i % unidades.length] : null;
      const amb = (D.AMBITOS && find(D.AMBITOS, v.ambito)) || null;
      const caso = buildCaso({
        asignaturaId,
        ra: ra.length ? [ra[i % ra.length]] : [],
        entorno, ambito: v.ambito, nivel: v.nivel, eje,
        unidadId: u ? u.id : '',
        contenidos: u ? u.contenidos.slice(0, Math.min(3, u.contenidos.length)) : [],
        estPed: (amb && amb.mbe && amb.mbe.length) ? amb.mbe.slice() : ['EP3', 'EP7'],
        estDisc: (ejeToDisc[eje] || ['A']).slice(0, 2),
        dimensiones: D.DIMENSIONES.map(d => d.id),
        complejidad: v.comp,
        seed: 'banco-' + asignaturaId + '-' + (i + 1)
      });
      caso.id = 'banco_' + asignaturaId + '_' + (i + 1);
      caso.banco = true;
      return caso;
    });
  }
})(window);
