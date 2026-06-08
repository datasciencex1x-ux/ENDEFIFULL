/* ============================================================
   data.js · Modelo de dominio
   Simulador de Casos END · Escuela de Ciencias del Deporte UNAB
   Fuentes:
   - Marco para la Buena Enseñanza (MBE) 2021 — Estándares pedagógicos.
   - Orientaciones Didácticas EFI (Unidad de Currículum y Evaluación, Mineduc, 2023).
   - Bases Curriculares de Educación Física y Salud (Mineduc).
   Los catálogos curriculares son editables y ampliables por el/la docente.
   ============================================================ */
(function (global) {
  'use strict';

  const APP = {
    name: 'END',
    subtitle: 'Educación Física UNAB',
    version: '3.0 PRO',
    org: 'Escuela de Ciencias del Deporte',
    orgShort: 'EFI',
    institution: 'Universidad Andrés Bello',
    instrument: 'Evaluación Nacional Diagnóstica (END) — Reflexión Pedagógica',
    storageKey: 'efi_end_sim_v3'
  };

  /* Niveles educativos del sistema escolar chileno */
  const NIVELES = [
    { id: 'eb1', etapa: 'Educación Básica', nombre: '1° a 4° Básico (Primer ciclo)', edad: '6–10 años' },
    { id: 'eb2', etapa: 'Educación Básica', nombre: '5° a 8° Básico (Segundo ciclo)', edad: '10–14 años' },
    { id: 'em1', etapa: 'Educación Media', nombre: '1° y 2° Medio (Formación general)', edad: '14–16 años' },
    { id: 'em2', etapa: 'Educación Media', nombre: '3° y 4° Medio (Formación diferenciada)', edad: '16–18 años' }
  ];

  /* Ejes de las Bases Curriculares de Educación Física y Salud */
  const EJES = [
    { id: 'habilidades', nombre: 'Habilidades motrices', color: '#0057a8',
      foco: 'Desarrollo de habilidades motrices básicas, específicas y especializadas; patrones de movimiento, coordinación y resolución de problemas motores.' },
    { id: 'vida_activa', nombre: 'Vida activa y saludable', color: '#1a7f4b',
      foco: 'Condición física, hábitos de actividad física, autocuidado, alimentación e higiene postural orientados a un estilo de vida saludable.' },
    { id: 'seguridad_juego', nombre: 'Seguridad, juego limpio y liderazgo', color: '#c8102e',
      foco: 'Actitudes, trabajo colaborativo, juego limpio, autocuidado, liderazgo y prácticas seguras en contextos de actividad física y deporte.' }
  ];

  /* Principios de la Actualización de la Priorización Curricular (Orientaciones EFI 2023) */
  const PRINCIPIOS = [
    'Bienestar, convivencia y salud mental',
    'Contextualización',
    'Integración de aprendizajes',
    'Profesionalidad docente'
  ];

  /* ---------------------------------------------------------
     ENTORNOS pedagógico-deportivos donde se sitúa el caso
     (la asignatura se "cruza" con uno de estos entornos).
     Editables y ampliables.
     --------------------------------------------------------- */
  const ENTORNOS = [
    'Clase escolar de Educación Física',
    'Handball', 'Voleibol', 'Básquetbol', 'Fútbol', 'Atletismo', 'Natación',
    'Gimnasia', 'Danza y expresión corporal', 'Tenis de mesa', 'Rugby',
    'Juegos predeportivos', 'Acondicionamiento físico',
    'Actividades en contacto con la naturaleza'
  ];

  /* ---------------------------------------------------------
     ASIGNATURAS de la carrera de Pedagogía en Educación Física
     UNAB — Plan de Estudios (Decreto EFI 2640/2019).
     Cada asignatura trae sus Resultados de Aprendizaje (RA) y sus
     Unidades con contenidos. El/la docente puede agregar más.
     --------------------------------------------------------- */
  const ASIGNATURAS_EFI = [
    { id: "deportes1", codigo: "EFIS110", semestre: "I", nombre: "Deportes I: Gimnasia, Natación y Atletismo", area: "Disciplinar/Didáctica",
      ra: ["Comprender los conceptos teórico-prácticos de la gimnasia, la natación y el atletismo.", "Aplicar la metodología de enseñanza-aprendizaje de cada disciplina deportiva individual.", "Potenciar una cultura deportiva, inclusiva y de vida saludable."],
      unidades: [
        { nombre: "Conceptos teórico-prácticos de cada disciplina", contenidos: ["gimnasia", "natación", "atletismo", "reglamento básico"] },
        { nombre: "Metodología del proceso enseñanza-aprendizaje", contenidos: ["progresiones metodológicas", "adaptaciones al contexto escolar"] },
        { nombre: "Cultura deportiva, inclusión y vida saludable", contenidos: ["beneficios de la práctica", "inclusión", "vida saludable"] }
      ] },
    { id: "motricidad_juego", codigo: "EFIS120", semestre: "I", nombre: "Motricidad y Juego", area: "Disciplinar",
      ra: ["Describir las características del desarrollo motor humano en cada etapa.", "Aplicar los principios del aprendizaje motriz.", "Emplear el juego como herramienta de enseñanza-aprendizaje en ambientes inclusivos."],
      unidades: [
        { nombre: "Etapas del desarrollo motor", contenidos: ["etapas evolutivas", "dominio motor", "aspectos cuantitativos y cualitativos del movimiento"] },
        { nombre: "Aprendizaje motor", contenidos: ["aprendizaje motor y su contexto", "competencia motriz", "habilidades motrices", "evaluación motriz"] },
        { nombre: "El juego, un recurso pedagógico", contenidos: ["el juego como recurso de aprendizaje", "juego y creatividad", "estrategias y metodologías del juego"] },
        { nombre: "Construcción de propuestas de juego", contenidos: ["resolución de problemáticas motrices", "diseño de propuestas lúdicas"] }
      ] },
    { id: "aprendizaje_desarrollo", codigo: "EDUC213", semestre: "II", nombre: "Aprendizaje y Desarrollo", area: "Pedagógica",
      ra: ["Comprender el aprendizaje y el desarrollo desde una perspectiva biopsicosocial.", "Identificar las etapas del desarrollo cognitivo y socioemocional."],
      unidades: [
        { nombre: "Aprendizaje y desarrollo desde una perspectiva biopsicosocial", contenidos: ["desarrollo complejo (Morin)", "epigenética", "desarrollo individual y socialmente situado (Dewey, Vygotsky)"] },
        { nombre: "Etapas del desarrollo cognitivo y socioemocional", contenidos: ["características de las etapas", "inteligencia emocional"] },
        { nombre: "Teorías de aprendizaje", contenidos: ["aprendizajes implícitos", "teorías del siglo XX"] }
      ] },
    { id: "pedagogia_aprendizaje", codigo: "EDUC214", semestre: "II", nombre: "Pedagogía y Aprendizaje", area: "Pedagógica",
      ra: ["Analizar el acto educativo como práctica reflexionada y situada.", "Relacionar la psicología educativa con la enseñanza desde un enfoque crítico-constructivista."],
      unidades: [
        { nombre: "Educación y saber pedagógico", contenidos: ["pedagogía y educación", "la educación como fenómeno"] },
        { nombre: "Nociones centrales de la psicología educativa", contenidos: ["enseñanza y aprendizaje", "aportes y tensiones"] },
        { nombre: "El acto educativo como práctica reflexionada y situada", contenidos: ["análisis de la práctica", "reflexión situada"] }
      ] },
    { id: "anatomia", codigo: "MORF012", semestre: "II", nombre: "Anatomía", area: "Disciplinar",
      ra: ["Comprender la nomenclatura anatómica general para el estudio del movimiento.", "Relacionar y analizar los componentes del sistema musculoesquelético para fundamentar el análisis del movimiento humano."],
      unidades: [
        { nombre: "Generalidades de anatomía", contenidos: ["posición anatómica", "planos y ejes", "movimientos", "clasificación del sistema musculoesquelético (SME)"] },
        { nombre: "Esqueleto axial", contenidos: ["cráneo y columna", "tórax y abdomen", "relación con el sistema cardiorrespiratorio"] },
        { nombre: "Miembro superior e inferior", contenidos: ["cintura escapular", "cintura pélvica", "análisis del movimiento"] }
      ] },
    { id: "deportes2", codigo: "EFIS210", semestre: "II", nombre: "Deportes II: Gimnasia, Natación y Atletismo", area: "Disciplinar/Didáctica",
      ra: ["Ejecutar e integrar los movimientos de cada disciplina deportiva individual.", "Identificar estrategias de enseñanza para resolver tareas motrices.", "Implementar intervenciones pedagógico-deportivas en distintos contextos sociales."],
      unidades: [
        { nombre: "Integración de los movimientos de cada disciplina", contenidos: ["gimnasia", "natación", "atletismo"] },
        { nombre: "Potenciación del aprendizaje", contenidos: ["estrategias para resolver tareas motrices", "progresiones"] },
        { nombre: "Construcción pedagógico-deportiva en un contexto social", contenidos: ["contextos sociales", "inclusión"] }
      ] },
    { id: "taller2", codigo: "EFIS220", semestre: "II", nombre: "Taller Pedagógico II: Construcción de su Identidad Profesional", area: "Pedagógica/Práctica",
      ra: ["Reflexionar sobre la construcción de la identidad profesional docente.", "Comprender la cultura escolar como escenario formativo."],
      unidades: [
        { nombre: "Identidad profesional docente", contenidos: ["rol docente", "trayectoria formativa"] },
        { nombre: "La escuela como escenario formativo", contenidos: ["cultura escolar", "contextos"] }
      ] },
    { id: "cultura_educacion", codigo: "EDUC301", semestre: "III", nombre: "Cultura y Educación", area: "Formación general",
      ra: ["Analizar el proceso educacional desde su contexto social y cultural.", "Reflexionar críticamente sobre la función de la educación en la sociedad."],
      unidades: [
        { nombre: "Dimensión social y cultural de la educación", contenidos: ["conceptos y definiciones", "modernidad y globalización"] },
        { nombre: "Marcos contextuales y paradigmas", contenidos: ["paradigmas históricos de referencia"] },
        { nombre: "Proceso educacional: reflexiones contingentes", contenidos: ["proceso educacional nacional"] }
      ] },
    { id: "fundamentos_curriculum", codigo: "EFIS310", semestre: "III", nombre: "Fundamentos y Currículum de la Educación Física", area: "Didáctica",
      ra: ["Comprender los fundamentos epistemológicos de la Educación Física.", "Interpretar los sustentos teóricos del currículo en distintos contextos escolares.", "Diseñar procesos curriculares y adaptaciones para la Educación Física."],
      unidades: [
        { nombre: "Consideraciones epistemológicas de la EF", contenidos: ["concepto de Educación Física", "concepto de cuerpo", "paradigmas de la Educación Física"] },
        { nombre: "Marco curricular de la EF", contenidos: ["bases del currículo de EF", "enfoques curriculares", "marco curricular nacional", "Diseño Universal del Aprendizaje (DUA)"] },
        { nombre: "Diseño y desarrollo curricular", contenidos: ["modelos de planificación", "adaptaciones curriculares"] },
        { nombre: "Construcción de procesos de enseñanza", contenidos: ["procesos curriculares de la EF", "secuencias didácticas"] }
      ] },
    { id: "deportes3", codigo: "EFIS320", semestre: "III", nombre: "Deportes III: Gimnasia, Natación y Atletismo", area: "Disciplinar/Didáctica",
      ra: ["Analizar la enseñanza de las disciplinas desde diferentes contextos educacionales.", "Ejecutar un proyecto deportivo social."],
      unidades: [
        { nombre: "Diferentes contextos educacionales", contenidos: ["identificación de contextos", "adaptación de la enseñanza"] },
        { nombre: "Proyecto deportivo social", contenidos: ["diseño de proyecto", "impacto comunitario"] }
      ] },
    { id: "taller3", codigo: "EDUC302", semestre: "III", nombre: "Taller Pedagógico III: Ideas Filosóficas y Educación", area: "Formación general",
      ra: ["Integrar postulados filosóficos con el quehacer educativo.", "Elaborar análisis de la educación de manera reflexiva, crítica y creativa."],
      unidades: [
        { nombre: "Conocer pensando", contenidos: ["¿qué es educación?", "desafíos y problemáticas"] },
        { nombre: "Filosofía, educación y creatividad", contenidos: ["pensamiento crítico y autónomo"] }
      ] },
    { id: "diversidad", codigo: "EDUC315", semestre: "IV", nombre: "Diversidad y Potenciación de Aprendizajes", area: "Pedagógica",
      ra: ["Reflexionar sobre la inclusión y la potenciación de aprendizajes.", "Diseñar estrategias de aprendizaje en y para las diferencias."],
      unidades: [
        { nombre: "Fundamentos de una pedagogía de las diferencias", contenidos: ["diversidad", "derechos"] },
        { nombre: "La escuela como institución promotora de la diversidad", contenidos: ["cultura escolar inclusiva"] },
        { nombre: "Principios de una didáctica de las diferencias", contenidos: ["nociones de DUA", "adecuaciones"] },
        { nombre: "Estrategias de potenciación de aprendizajes en y para las diferencias", contenidos: ["estrategias inclusivas"] }
      ] },
    { id: "didactica_basica", codigo: "EFIS410", semestre: "IV", nombre: "Didáctica y Evaluación para Preescolar y Enseñanza Básica", area: "Didáctica",
      ra: ["Planificar el proceso de enseñanza-aprendizaje de la EF para preescolar y básica.", "Gestionar y evaluar el proceso de enseñanza-aprendizaje."],
      unidades: [
        { nombre: "Componentes básicos de la didáctica general", contenidos: ["concepto didáctico", "elementos del proceso"] },
        { nombre: "Proceso de planificación", contenidos: ["diseño de planificaciones de clase"] },
        { nombre: "Implementación del proceso de enseñanza", contenidos: ["gestión de la clase"] },
        { nombre: "Evaluación del proceso de enseñanza-aprendizaje", contenidos: ["instrumentos", "retroalimentación"] }
      ] },
    { id: "bioenergetica", codigo: "EFIS420", semestre: "IV", nombre: "Bioenergética y Nutrición del Ejercicio", area: "Disciplinar",
      ra: ["Comprender la bioenergética y la integración de las vías metabólicas en el ejercicio.", "Aplicar los fundamentos de la nutrición para fundamentar una alimentación sana y adecuada.", "Evaluar el estado nutricional aplicando técnicas antropométricas y de composición corporal."],
      unidades: [
        { nombre: "Bioenergética", contenidos: ["metabolismo de hidratos de carbono", "metabolismo de lípidos", "metabolismo de aminoácidos", "integración de vías metabólicas en el ejercicio"] },
        { nombre: "Fundamentos de la nutrición", contenidos: ["macronutrientes, micronutrientes y agua", "bases fisiológicas y bioquímicas"] },
        { nombre: "Alimentación y nutrición", contenidos: ["requerimientos nutricionales", "gasto y balance energético"] },
        { nombre: "Valoración nutricional", contenidos: ["composición corporal", "antropometría aplicada al joven deportista"] }
      ] },
    { id: "handbol", codigo: "EFIS430", semestre: "IV", nombre: "Hándbol", area: "Disciplinar/Didáctica",
      ra: ["Comprender las características teóricas y prácticas del balonmano.", "Comprender las habilidades motoras y fundamentos del deporte colectivo de oposición y colaboración.", "Gestionar estrategias didácticas para el aprendizaje de la disciplina."],
      unidades: [
        { nombre: "Conceptos teórico-prácticos del hándbol", contenidos: ["evolución histórica", "reglamento", "deporte de oposición y colaboración como herramienta pedagógica"] },
        { nombre: "Metodología del proceso enseñanza-aprendizaje", contenidos: ["relación con el desarrollo motor", "fundamentos del juego y adaptaciones escolares", "técnica y táctica"] },
        { nombre: "Didáctica para el aprendizaje", contenidos: ["didáctica aplicada al hándbol", "instrumentos de observación", "evaluación de la gestión pedagógica"] }
      ] },
    { id: "taller4_digital", codigo: "EFIS440", semestre: "IV", nombre: "Taller Pedagógico IV: Aprendizaje Digital", area: "Didáctica",
      ra: ["Emplear herramientas digitales de producción, gestión y comunicación para el aprendizaje.", "Diseñar instrumentos evaluativos con recursos tecnológicos."],
      unidades: [
        { nombre: "Software de aplicación", contenidos: ["herramientas digitales para la docencia"] },
        { nombre: "Integración de recursos educativos digitales", contenidos: ["recursos para espacios educativos"] },
        { nombre: "Propuestas evaluativas", contenidos: ["instrumentos evaluativos digitales"] }
      ] },
    { id: "creatividad", codigo: "EDUC416", semestre: "V", nombre: "Creatividad y Metodologías Alternativas", area: "Pedagógica",
      ra: ["Generar experiencias de aprendizaje desde perspectivas creativas e innovadoras.", "Manejar metodologías innovadoras y de trabajo cooperativo."],
      unidades: [
        { nombre: "El aprendizaje a partir de la experiencia", contenidos: ["reflexión y aprendizaje", "la pregunta como generadora de indagación"] },
        { nombre: "Creatividad y aprendizaje", contenidos: ["creatividad e innovación", "herramientas creativas"] },
        { nombre: "Situaciones de aprendizaje y alternativas", contenidos: ["intervención pedagógica innovadora"] },
        { nombre: "Textos y contextos", contenidos: ["metodologías cooperativas", "proyectos creativos"] }
      ] },
    { id: "fisiologia", codigo: "BIOL170", semestre: "V", nombre: "Fisiología del Ejercicio", area: "Disciplinar",
      ra: ["Comprender la respuesta y adaptación de los sistemas corporales al ejercicio en relación con la homeostasis.", "Analizar el funcionamiento del sistema neuromuscular en reposo y durante el ejercicio físico.", "Analizar la organización funcional del sistema endocrino y su respuesta al ejercicio.", "Analizar la respuesta cardiorrespiratoria al ejercicio y su contribución a la homeostasis."],
      unidades: [
        { nombre: "Organización celular y excitabilidad", contenidos: ["estructura y función de los compartimentos subcelulares", "organización de la membrana celular y transporte", "señalización celular", "células excitables", "potencial de membrana y excitabilidad celular", "sinapsis, neurotransmisores y receptores"] },
        { nombre: "Sistema neuromuscular", contenidos: ["organización del sistema neuromuscular", "músculo esquelético: placa motora y bases de la contracción", "aspectos mecánicos y energéticos de la contracción muscular", "tipos de unidades musculares; maduración y ejercicio en niños y adolescentes"] },
        { nombre: "Sistema endocrino", contenidos: ["principios generales de fisiología endocrina", "eje hipotálamo-hipófisis", "regulación hormonal del crecimiento", "regulación hormonal del metabolismo energético", "regulación hormonal de la glicemia", "respuestas y adaptaciones endocrinas al ejercicio"] },
        { nombre: "Sistema cardiorrespiratorio", contenidos: ["función cardiaca: electrofisiología, ciclo y gasto cardiaco", "regulación de la presión arterial", "mecánica ventilatoria", "ventilación y perfusión pulmonar", "difusión y transporte de gases", "respuesta cardiorrespiratoria al ejercicio físico"] },
        { nombre: "Termorregulación e hidratación", contenidos: ["organización del sistema renal y líquidos corporales", "balance de agua y osmolaridad en reposo y ejercicio", "mecanismos de regulación de la temperatura corporal", "respuesta fisiológica a temperaturas ambientales extremas", "fatiga central y periférica, aguda y crónica"] }
      ] },
    { id: "tenis", codigo: "EFIS510", semestre: "V", nombre: "Tenis", area: "Disciplinar/Didáctica",
      ra: ["Comprender la didáctica global del aprendizaje del tenis.", "Gestionar y evaluar el proceso de enseñanza-aprendizaje en la iniciación deportiva."],
      unidades: [
        { nombre: "Componentes básicos de la didáctica del tenis", contenidos: ["pretenis y tenis adaptado", "características de los juegos", "principios tácticos del juego"] },
        { nombre: "Proceso de planificación", contenidos: ["planes y programas para la iniciación deportiva", "diseño de planificaciones de clase"] },
        { nombre: "Implementación del proceso", contenidos: ["rol del profesor", "estilos de enseñanza", "estrategias metodológicas"] },
        { nombre: "Evaluación del proceso", contenidos: ["instrumentos y procedimientos", "retroalimentación", "análisis y toma de decisiones"] }
      ] },
    { id: "practica1", codigo: "EFIS520", semestre: "V", nombre: "Integrado I: Práctica Progresiva I (Inicial, Básica y Media)", area: "Práctica",
      ra: ["Vincular la formación con realidades educativas de educación inicial, básica y media."],
      unidades: [
        { nombre: "Inserción en la práctica", contenidos: ["observación", "registro pedagógico"] },
        { nombre: "Reflexión de la experiencia", contenidos: ["análisis de la práctica"] }
      ] },
    { id: "primeros_aux", codigo: "EFIS610", semestre: "VI", nombre: "Prevención y Primeros Auxilios", area: "Disciplinar",
      ra: ["Identificar peligros y evaluar riesgos en actividades físicas.", "Aplicar protocolos de primeros auxilios urbanos y en ambiente agreste."],
      unidades: [
        { nombre: "Prevención de riesgo", contenidos: ["identificación de peligros", "evaluación de riesgos", "matriz de riesgo educacional"] },
        { nombre: "Primeros auxilios urbanos", contenidos: ["cadena de atención a la víctima (protocolo actualizado)", "RCP (norma AHA última versión) y DEA", "control de hemorragias"] },
        { nombre: "Primeros auxilios en ambiente agreste", contenidos: ["atención de sangrado, heridas y quemaduras", "apósitos y vendajes", "lesiones óseas, articulares y musculares", "shock", "urgencias respiratorias, neurológicas y abdominales"] }
      ] },
    { id: "didactica_media", codigo: "EFIS620", semestre: "VI", nombre: "Didáctica y Evaluación para la Enseñanza Media", area: "Didáctica",
      ra: ["Diseñar situaciones de aprendizaje pertinentes al currículo y al contexto de la enseñanza media.", "Aplicar estilos de enseñanza y estrategias facilitadoras del aprendizaje motriz."],
      unidades: [
        { nombre: "Orientaciones didácticas para la enseñanza media", contenidos: ["características biopsicológicas", "transversalidad del aprendizaje", "inclusión y NEE"] },
        { nombre: "Estilos de enseñanza", contenidos: ["tradicionales, socializadores, participativos y creativos", "Bases Curriculares y Planes y Programas de EFyS de E. Media"] },
        { nombre: "Estrategias facilitadoras del aprendizaje", contenidos: ["juegos, deporte y expresión corporal", "actividades en el medio natural", "condición física"] },
        { nombre: "Planificación y recursos de la enseñanza", contenidos: ["programación de la EF para E. Media", "OA e indicadores de evaluación"] }
      ] },
    { id: "naturaleza", codigo: "EFIS630", semestre: "VI", nombre: "Deporte en Escenarios Naturales", area: "Disciplinar/Didáctica",
      ra: ["Planificar actividades de cuidado y protección del medio para la comunidad escolar de forma integradora.", "Generar salidas a terreno seguras considerando variables geográficas, climáticas y de convivencia.", "Desarrollar prácticas deportivas en la naturaleza que promuevan la vida activa y el autocuidado."],
      unidades: [
        { nombre: "Naturaleza y sociedad", contenidos: ["medioambiente y meteorología", "actividades en el medio natural en el país"] },
        { nombre: "Técnicas de campamento", contenidos: ["equipo personal y grupal", "técnicas de campamento y vida al aire libre"] },
        { nombre: "Seguridad", contenidos: ["gestión de riesgo", "principios no deje rastro (NOLS)", "buena convivencia"] },
        { nombre: "Planificación de actividades en la naturaleza", contenidos: ["salidas y travesías", "variables geográficas y climáticas", "desarrollo de actividades terrestres", "desarrollo de actividades acuáticas"] }
      ] },
    { id: "practica2", codigo: "EFIS640", semestre: "VI", nombre: "Práctica Progresiva II", area: "Práctica",
      ra: ["Propiciar procesos de enseñanza-aprendizaje de la motricidad en contextos diversos.", "Implementar procesos pedagógicos de mejora continua a través de la reflexión situada."],
      unidades: [
        { nombre: "Conocimiento pedagógico y curricular", contenidos: ["referentes del contexto escolar", "rol docente como agente de cambio"] },
        { nombre: "Procesos de enseñanza-aprendizaje", contenidos: ["motricidad humana", "ambientes sustentables", "diseño de estrategias y planificaciones"] },
        { nombre: "Reflexión pedagógica", contenidos: ["resultados de aprendizaje alcanzados", "pautas y resultados de evaluación", "retroalimentación"] }
      ] },
    { id: "investigacion", codigo: "EFIS700", semestre: "VII", nombre: "Investigación en Educación Física", area: "Pedagógica",
      ra: ["Elaborar proyectos de investigación educativa con sus consideraciones éticas."],
      unidades: [
        { nombre: "Metodologías de la investigación", contenidos: ["enfoque cuantitativo", "enfoque cualitativo"] },
        { nombre: "Proyecto de investigación", contenidos: ["diseño", "consideraciones éticas"] }
      ] },
    { id: "psicologia_deporte", codigo: "EFIS710", semestre: "VII", nombre: "Educación Física, Deporte y Psicología", area: "Disciplinar",
      ra: ["Comprender los procesos psicológicos presentes en la formación y el deporte.", "Aplicar herramientas de la psicología del deporte."],
      unidades: [
        { nombre: "Introducción a la psicología del deporte", contenidos: ["historia", "conceptos"] },
        { nombre: "Procesos psicológicos en el deporte", contenidos: ["motivación", "formación, recreación y rendimiento"] },
        { nombre: "Herramientas psicológicas", contenidos: ["técnicas de intervención"] }
      ] },
    { id: "entrenamiento", codigo: "EFIS720", semestre: "VII", nombre: "Planificación y Evaluación del Entrenamiento", area: "Disciplinar",
      ra: ["Analizar protocolos de evaluación de la condición física para proponer pautas de ejercicios.", "Diseñar las diferentes etapas y la periodización del entrenamiento deportivo.", "Aplicar principios de prehabilitación, corrección y adaptación al entrenamiento."],
      unidades: [
        { nombre: "Historia y fundamentos del entrenamiento", contenidos: ["modelos de entrenamiento y su progresión"] },
        { nombre: "Análisis de la condición física", contenidos: ["protocolos de evaluación", "prehabilitación, corrección y adaptación", "cualidades físicas"] },
        { nombre: "Planificación del entrenamiento", contenidos: ["etapas y periodización"] }
      ] },
    { id: "futbol_hockey", codigo: "EFIS730", semestre: "VII", nombre: "Deportes IV: Fútbol y Hockey", area: "Disciplinar/Didáctica",
      ra: ["Comprender los fundamentos técnico-tácticos de los deportes de invasión (fútbol, hockey).", "Gestionar estrategias didácticas y evaluar el aprendizaje de los deportes de invasión."],
      unidades: [
        { nombre: "Fundamentos técnico-tácticos", contenidos: ["conducción, pase y control", "principios tácticos de invasión", "reglamento"] },
        { nombre: "Didáctica de los deportes de invasión", contenidos: ["juegos modificados", "progresiones metodológicas", "evaluación"] }
      ] },
    { id: "practica3", codigo: "EFIS740", semestre: "VII", nombre: "Integrador II: Práctica Progresiva III", area: "Práctica",
      ra: ["Problematizar el quehacer en el ámbito de la Educación Física en la práctica."],
      unidades: [
        { nombre: "Problemáticas en el ámbito de la EF", contenidos: ["análisis de casos", "reflexión situada"] }
      ] },
    { id: "folclore", codigo: "EFIS810", semestre: "VIII", nombre: "Folclore e Interculturalidad", area: "Disciplinar/Didáctica",
      ra: ["Comprender las manifestaciones socioculturales del folclore.", "Aplicar la expresión corporal y rítmica a través de bailes y danzas de Chile."],
      unidades: [
        { nombre: "Manifestaciones socioculturales", contenidos: ["identidad", "interculturalidad"] },
        { nombre: "Expresión corporal y rítmica", contenidos: ["ritmo", "coordinación"] },
        { nombre: "Bailes y danzas de Chile", contenidos: ["zonas y repertorio"] }
      ] },
    { id: "efs", codigo: "EFIS820", semestre: "VIII", nombre: "Educación Física y Salud", area: "Disciplinar/Didáctica",
      ra: ["Evaluar y prescribir actividad física orientada a la salud."],
      unidades: [
        { nombre: "Educación Física y salud", contenidos: ["promoción de la salud", "vida activa"] },
        { nombre: "Evaluación y prescripción del ejercicio", contenidos: ["evaluación funcional", "prescripción del ejercicio"] }
      ] },
    { id: "deportes5", codigo: "EFIS830", semestre: "VIII", nombre: "Deportes V: Básquetbol y Voleibol", area: "Disciplinar/Didáctica",
      ra: ["Comprender los fundamentos técnico-tácticos del básquetbol y el voleibol.", "Promover el trabajo en equipo y un proyecto deportivo social."],
      unidades: [
        { nombre: "Fundamentos del básquetbol y el voleibol", contenidos: ["gestos técnicos", "reglamento", "táctica"] },
        { nombre: "Trabajo en equipo", contenidos: ["roles", "cohesión grupal"] },
        { nombre: "Proyecto deportivo social", contenidos: ["organización", "impacto comunitario"] }
      ] },
    { id: "practica4", codigo: "EFIS840", semestre: "VIII", nombre: "Práctica Progresiva IV: Gestión, Deporte y Valores", area: "Práctica",
      ra: ["Evaluar la gestión pedagógica y aplicar principios de deporte y valores en la práctica."],
      unidades: [
        { nombre: "Evaluación de la gestión", contenidos: ["gestión pedagógica"] },
        { nombre: "Aplicación de principios de deporte y valores", contenidos: ["juego limpio", "valores"] },
        { nombre: "Proyecto deportivo", contenidos: ["organización de eventos"] }
      ] },
    { id: "etica", codigo: "EFIS910", semestre: "IX", nombre: "Ética Profesional", area: "Pedagógica",
      ra: ["Reflexionar sobre los conceptos de ética y deporte en el ejercicio profesional docente."],
      unidades: [
        { nombre: "Conceptos de ética y deporte", contenidos: ["ética profesional", "deporte"] },
        { nombre: "El problema de la felicidad y el bienestar", contenidos: ["bienestar", "buen vivir"] }
      ] },
    { id: "inclusion", codigo: "EFIS920", semestre: "IX", nombre: "Proyectos de Inclusión en Educación Física", area: "Didáctica",
      ra: ["Diseñar proyectos de inclusión en Educación Física para contextos diversos."],
      unidades: [
        { nombre: "Contextos diversos y Educación Física", contenidos: ["diversidad", "NEE"] },
        { nombre: "Proyectos y contextos diversos", contenidos: ["diseño de proyectos inclusivos"] }
      ] },
    { id: "taller_integracion", codigo: "EFIS930", semestre: "IX", nombre: "Taller de Integración Pedagógica Disciplinaria", area: "Pedagógica/Práctica",
      ra: ["Integrar los saberes pedagógicos y disciplinares en propuestas situadas."],
      unidades: [
        { nombre: "Integración pedagógica disciplinaria", contenidos: ["articulación de saberes", "reflexión"] }
      ] },
    { id: "practica_profesional", codigo: "EFIS940", semestre: "IX", nombre: "Práctica Profesional (Inicial, Básica y Media)", area: "Práctica",
      ra: ["Diseñar, implementar y evaluar propuestas pedagógicas en la práctica profesional."],
      unidades: [
        { nombre: "Diseño e implementación de propuestas", contenidos: ["diagnóstico", "planificación", "estrategias", "instrumentos de evaluación", "responsabilidad social y ética profesional"] },
        { nombre: "Ejecución de la propuesta", contenidos: ["monitoreo de los aprendizajes", "ajustes a la planificación", "ejecución práctica", "adecuación curricular según necesidades inclusivas"] },
        { nombre: "De la experiencia al saber profesional", contenidos: ["la experiencia como medio de aprendizaje pedagógico, disciplinar, ético y emocional", "rol de la reflexión en la construcción del saber profesional", "trabajo colaborativo con pares en la resolución de problemáticas"] }
      ] },
    { id: "seminario", codigo: "EFIS950", semestre: "X", nombre: "Seminario de Título", area: "Pedagógica",
      ra: ["Desarrollar un proyecto de investigación sobre problemáticas de la Educación Física."],
      unidades: [
        { nombre: "Problemáticas en el ámbito de la EF", contenidos: ["definición del problema"] },
        { nombre: "Proyecto de investigación", contenidos: ["diseño", "desarrollo"] }
      ] },
    { id: "practica_profesional2", codigo: "EFIS960", semestre: "X", nombre: "Integrador III: Práctica Profesional II", area: "Práctica",
      ra: ["Consolidar el desempeño profesional integrando práctica y reflexión."],
      unidades: [
        { nombre: "Práctica profesional II", contenidos: ["desempeño profesional", "reflexión final"] }
      ] },
    { id: "neuroeducacion", codigo: "EDUC111", semestre: "I", nombre: "Neuroeducación", area: "Pedagógica",
      ra: ["Comprender los fundamentos de una pedagogía corporizada y situada de los procesos cognitivos.", "Relacionar las bases neuroanatómicas con los fenómenos cognitivos.", "Comprender los aportes de la relación cognición, cerebro y educación."],
      unidades: [
        { nombre: "Fundamentos de una pedagogía corporizada y situada", contenidos: ["procesos cognitivos y afectivos", "corporización del aprendizaje"] },
        { nombre: "Bases neuroanatómicas de la cognición", contenidos: ["memoria, atención y percepción", "lenguaje y pensamiento"] },
        { nombre: "Cognición, cerebro y educación", contenidos: ["corteza prefrontal y función ejecutiva", "neuroeducación aplicada al aula"] }
      ] },
    { id: "taller1", codigo: "EDUC110", semestre: "I", nombre: "Taller Pedagógico I: Sistema Educativo, Estructura y Complejidades", area: "Pedagógica",
      ra: ["Analizar la escuela en sus dimensiones espaciales y socio-contextuales.", "Comprender el sistema educativo, su estructura y complejidades."],
      unidades: [
        { nombre: "La escuela como lugar de contradicciones", contenidos: ["origen de la escuela moderna", "función social y política de la escuela", "tradición y cambio en la escuela"] },
        { nombre: "La escuela como lugar y territorio", contenidos: ["organización espacial de la escuela", "variables ambientales que inciden en el aprendizaje"] }
      ] },
    { id: "habilidades_com", codigo: "CEGHC11", semestre: "I", nombre: "Habilidades Comunicativas", area: "Formación general",
      ra: ["Exponer un tema con propiedad lingüística y comunicativa, haciendo uso de TIC.", "Expresar de manera oral y escrita con solidez argumentativa."],
      unidades: [
        { nombre: "Comunicación verbal y no verbal", contenidos: ["expresión oral", "comunicación no verbal", "uso de TIC"] },
        { nombre: "La argumentación y la expresión oral y escrita", contenidos: ["estructura argumentativa", "exposición de posturas con solidez"] }
      ] },
    { id: "antropologia", codigo: "HUF124", semestre: "III", nombre: "Antropología Filosófica", area: "Formación general",
      ra: ["Reflexionar sobre la condición humana desde la antropología filosófica.", "Integrar postulados filosóficos con el quehacer educativo."],
      unidades: [
        { nombre: "El ser humano y la pregunta antropológica", contenidos: ["concepciones del ser humano", "libertad y sentido"] },
        { nombre: "Corporalidad y existencia", contenidos: ["cuerpo y persona", "dimensión ética y social"] }
      ] },
    { id: "seminario_grado", codigo: "EFIS800", semestre: "VIII", nombre: "Seminario de Grado", area: "Investigación",
      ra: ["Formular un proyecto de investigación conducente al grado académico."],
      unidades: [
        { nombre: "Problematización", contenidos: ["definición del problema", "estado del arte"] },
        { nombre: "Diseño del proyecto", contenidos: ["objetivos y metodología", "resguardos éticos"] }
      ] },
    { id: "pensamiento_critico", codigo: "CEGPC13", semestre: "IX", nombre: "Pensamiento Crítico", area: "Formación general",
      ra: ["Desarrollar el pensamiento crítico mediante la argumentación basada en criterios, hechos y evidencias.", "Analizar discursos identificando modelos de refutación y falacias."],
      unidades: [
        { nombre: "Pensamiento crítico y argumentación", contenidos: ["criterios, hechos y evidencias", "construcción de argumentos"] },
        { nombre: "Refutación y falacias", contenidos: ["modelos de refutación", "técnicas de refutación", "falacias más comunes"] }
      ] },
  ];

  /* Lista simple de nombres (compatibilidad) */
  const ASIGNATURAS = ASIGNATURAS_EFI.map(a => a.nombre);

  /* ---------------------------------------------------------
     UNIDADES TEMÁTICAS (curriculares, editables)
     Cada unidad enlaza nivel + eje + OA de referencia + contenidos.
     --------------------------------------------------------- */
  const UNIDADES = [
    // 1° a 4° Básico (Bases Curriculares EFyS · EF01–EF04)
    { id: 'u-eb1-hab', nivel: 'eb1', eje: 'habilidades', nombre: 'Habilidades motrices básicas: locomoción, manipulación y estabilidad', oa: 'EF01 OA 01 · EF02 OA 01', oaTexto: 'Demostrar habilidades motrices básicas de locomoción, manipulación y estabilidad en una variedad de juegos y actividades físicas.',
      aprendizaje: 'Demostrar habilidades motrices básicas de locomoción, manipulación y estabilidad en una variedad de juegos y actividades físicas.',
      contenidos: ['correr, saltar y galopar', 'lanzar, atrapar y golpear implementos', 'equilibrio, giros y rodar', 'esquema corporal, lateralidad y ubicación espacio-temporal'] },
    { id: 'u-eb1-vida', nivel: 'eb1', eje: 'vida_activa', nombre: 'Vida activa, condición física y hábitos saludables', oa: 'EF02 OA 06 · EF02 OA 08', oaTexto: 'Ejecutar actividades físicas de intensidad moderada a vigorosa y practicar hábitos de vida activa y saludable.',
      aprendizaje: 'Ejecutar actividades físicas de intensidad moderada a vigorosa y practicar hábitos de higiene, postura, hidratación y alimentación saludable.',
      contenidos: ['juegos y circuitos de intensidad moderada a vigorosa', 'noción de frecuencia cardíaca', 'hidratación, higiene y postura', 'activación y vuelta a la calma'] },
    { id: 'u-eb1-seg', nivel: 'eb1', eje: 'seguridad_juego', nombre: 'Juego limpio, trabajo en equipo y prácticas seguras', oa: 'EF02 OA 09 · EF02 OA 10', oaTexto: 'Practicar actividades físicas en forma segura, demostrando la adquisición de hábitos y actitudes como el respeto por las reglas y el trabajo en equipo.',
      aprendizaje: 'Practicar juegos y actividades físicas en forma segura, respetando reglas, demostrando juego limpio, trabajo en equipo y autocuidado.',
      contenidos: ['reglas simples y turnos', 'cooperación y respeto', 'reconocimiento de riesgos y autocuidado', 'reconocimiento y regulación de emociones'] },

    // 5° a 8° Básico (Bases Curriculares EFyS · EF05–EF08)
    { id: 'u-eb2-hab', nivel: 'eb2', eje: 'habilidades', nombre: 'Habilidades motrices específicas en juegos y predeportes', oa: 'EF05 OA 01 · EF06 OA 03', oaTexto: 'Demostrar la aplicación de las habilidades motrices específicas de locomoción, manipulación y estabilidad en juegos y deportes.',
      aprendizaje: 'Aplicar habilidades motrices específicas y principios tácticos en juegos colectivos y predeportivos.',
      contenidos: ['pase, recepción y conducción', 'lanzamiento y precisión a objetivo', 'principios tácticos de invasión', 'ocupación y uso del espacio'] },
    { id: 'u-eb2-vida', nivel: 'eb2', eje: 'vida_activa', nombre: 'Condición física y vida activa para la salud', oa: 'EF05 OA 06 · EF06 OA 07', oaTexto: 'Desarrollar la condición física a través del mejoramiento de la resistencia cardiovascular, la fuerza, la flexibilidad y la velocidad.',
      aprendizaje: 'Desarrollar la condición física (resistencia, fuerza, flexibilidad y velocidad) y promover hábitos de vida activa y saludable.',
      contenidos: ['resistencia cardiovascular', 'fuerza, flexibilidad y velocidad', 'medición e interpretación de la frecuencia cardíaca', 'plan personal de actividad física'] },
    { id: 'u-eb2-seg', nivel: 'eb2', eje: 'seguridad_juego', nombre: 'Liderazgo, juego limpio e inclusión', oa: 'EF06 OA 09 · EF06 OA 10', oaTexto: 'Practicar actividades físicas y/o deportivas demostrando comportamientos seguros y un manejo adecuado de los materiales y procedimientos.',
      aprendizaje: 'Desempeñar roles, resolver conflictos y promover el juego limpio, el liderazgo y la participación inclusiva en forma segura.',
      contenidos: ['roles y arbitraje', 'resolución de conflictos', 'inclusión y participación', 'autocuidado y prevención de riesgos'] },

    // 1° y 2° Medio (Bases Curriculares EFyS · EF1M–EF2M)
    { id: 'u-em1-hab', nivel: 'em1', eje: 'habilidades', nombre: 'Habilidades específicas y táctica en deportes de colaboración-oposición', oa: 'EF1M OA 01 · EF1M OA 02', oaTexto: 'Perfeccionar y aplicar controladamente las habilidades motrices específicas de locomoción, manipulación y estabilidad; aplicar principios y estrategias tácticas.',
      aprendizaje: 'Perfeccionar y aplicar habilidades motrices específicas con principios y estrategias tácticas en deportes de colaboración-oposición.',
      contenidos: ['técnica deportiva específica', 'estrategias tácticas ofensivas y defensivas', 'deportes de colaboración-oposición', 'toma de decisiones en juego'] },
    { id: 'u-em1-vida', nivel: 'em1', eje: 'vida_activa', nombre: 'Plan de entrenamiento y condición física para la salud', oa: 'EF1M OA 03 · EF1M OA 04', oaTexto: 'Diseñar, aplicar y evaluar un plan de entrenamiento personal para alcanzar una condición física saludable, desarrollando la resistencia cardiovascular, la fuerza muscular, la velocidad y la flexibilidad.',
      aprendizaje: 'Diseñar, aplicar y evaluar un plan de entrenamiento personal para mejorar la condición física orientada a la salud.',
      contenidos: ['diseño de un plan de entrenamiento', 'indicadores de condición física', 'alimentación saludable e hidratación', 'prevención de lesiones'] },
    { id: 'u-em1-seg', nivel: 'em1', eje: 'seguridad_juego', nombre: 'Liderazgo, trabajo en equipo y seguridad', oa: 'EF1M OA 05 · EF1M OA 06', oaTexto: 'Promover el desarrollo de actitudes de liderazgo, trabajo en equipo y juego limpio; practicar actividad física en forma segura.',
      aprendizaje: 'Ejercer liderazgo, trabajo colaborativo, juego limpio y prácticas seguras en la organización de actividades físicas y deportivas.',
      contenidos: ['liderazgo y roles', 'juego limpio y resolución de conflictos', 'protocolos de seguridad y autocuidado', 'organización de eventos deportivos'] },

    // 3° y 4° Medio · Formación General (Planes y Programas EFyS 3°-4° medio)
    { id: 'u-em2-hab', nivel: 'em2', eje: 'habilidades', nombre: 'Habilidades especializadas y promoción de la actividad física', oa: 'EFyS 3°-4° medio (FG) OA 03', oaTexto: 'Aplicar habilidades motrices especializadas y conocimientos disciplinares para participar y promover la actividad física en distintos contextos.',
      aprendizaje: 'Aplicar habilidades motrices especializadas y conocimientos disciplinares para promover la actividad física en distintos contextos.',
      contenidos: ['habilidades motrices especializadas', 'diseño de programas de actividad física', 'motricidad expresiva y rítmica', 'evaluación del desempeño motor'] },
    { id: 'u-em2-vida', nivel: 'em2', eje: 'vida_activa', nombre: 'Autogestión de un estilo de vida activo y saludable', oa: 'EFyS 3°-4° medio (FG) OA 01', oaTexto: 'Diseñar, aplicar y evaluar un plan de entrenamiento personal o grupal para alcanzar una condición física saludable y autogestionar un estilo de vida activo.',
      aprendizaje: 'Diseñar, aplicar y evaluar un plan personal de entrenamiento y autogestionar un estilo de vida activo y saludable, integrando salud física y mental.',
      contenidos: ['autogestión del entrenamiento', 'hábitos saludables sostenibles', 'actividad física y salud mental', 'monitoreo e interpretación de indicadores'] },
    { id: 'u-em2-seg', nivel: 'em2', eje: 'seguridad_juego', nombre: 'Liderazgo inclusivo, seguridad y vida al aire libre', oa: 'EFyS 3°-4° medio (FG) OA 05', oaTexto: 'Promover el bienestar, el liderazgo, el trabajo en equipo, la inclusión y el autocuidado en actividades físicas, deportivas y en contacto con la naturaleza.',
      aprendizaje: 'Promover el bienestar, el liderazgo inclusivo, el trabajo en equipo y el autocuidado en actividades físicas, deportivas y en la naturaleza.',
      contenidos: ['actividades en contacto con la naturaleza', 'gestión de riesgos y seguridad', 'liderazgo inclusivo', 'primeros auxilios básicos'] }
  ];

  /* ---------------------------------------------------------
     ESTÁNDARES PEDAGÓGICOS — MBE 2021 (texto oficial)
     --------------------------------------------------------- */
  const DOMINIOS_MBE = {
    A: 'Dominio A: Preparación del proceso de enseñanza y aprendizaje',
    B: 'Dominio B: Creación de un ambiente propicio para el aprendizaje',
    C: 'Dominio C: Enseñanza para el aprendizaje de todos/as los/as estudiantes',
    D: 'Dominio D: Responsabilidades profesionales'
  };
  const ESTANDARES_PED = [
    { id: 'EP1', dominio: 'A', nombre: 'Aprendizaje y desarrollo de los/as estudiantes',
      desc: 'Comprende cómo aprenden los/as estudiantes y los factores que influyen en su desarrollo, atendiendo a las diferencias individuales en el diseño de la enseñanza.' },
    { id: 'EP2', dominio: 'A', nombre: 'Conocimiento disciplinar, didáctico y del currículum escolar',
      desc: 'Demuestra una comprensión amplia, profunda y crítica de la disciplina, su didáctica y el currículum, para hacer el saber accesible y significativo.' },
    { id: 'EP3', dominio: 'A', nombre: 'Planificación de la enseñanza',
      desc: 'Planifica experiencias de aprendizaje efectivas, inclusivas y pertinentes considerando el currículum, el contexto y los conocimientos previos.' },
    { id: 'EP4', dominio: 'A', nombre: 'Planificación de la evaluación',
      desc: 'Planifica la evaluación con diversas modalidades para producir evidencias, monitorear el logro y retroalimentar.' },
    { id: 'EP5', dominio: 'B', nombre: 'Ambiente respetuoso y organizado',
      desc: 'Establece un ambiente de aula respetuoso, inclusivo y organizado que favorece el aprendizaje y la buena convivencia.' },
    { id: 'EP6', dominio: 'B', nombre: 'Desarrollo personal y social',
      desc: 'Promueve el bienestar y el desarrollo de competencias socioemocionales, actitudes y hábitos para el ejercicio de la ciudadanía.' },
    { id: 'EP7', dominio: 'C', nombre: 'Estrategias de enseñanza para el logro de aprendizajes profundos',
      desc: 'Implementa estrategias con comunicación clara, altas expectativas y actividades inclusivas y desafiantes orientadas a aprendizajes profundos.' },
    { id: 'EP8', dominio: 'C', nombre: 'Estrategias para el desarrollo de habilidades del pensamiento',
      desc: 'Promueve el pensamiento crítico, creativo y la metacognición para un aprendizaje comprensivo, reflexivo y autónomo.' },
    { id: 'EP9', dominio: 'C', nombre: 'Evaluación y retroalimentación para el aprendizaje',
      desc: 'Utiliza la evaluación y la retroalimentación para monitorear y potenciar el aprendizaje, ajustando apoyos y propiciando la autoevaluación.' },
    { id: 'EP10', dominio: 'D', nombre: 'Ética profesional',
      desc: 'Actúa éticamente resguardando los derechos y el bienestar de las y los estudiantes y de la comunidad escolar.' },
    { id: 'EP11', dominio: 'D', nombre: 'Aprendizaje profesional continuo',
      desc: 'Demuestra compromiso con su aprendizaje profesional, transformando sus prácticas mediante la reflexión sistemática y la colaboración.' },
    { id: 'EP12', dominio: 'D', nombre: 'Compromiso con el mejoramiento continuo de la comunidad escolar',
      desc: 'Participa en iniciativas de mejoramiento del centro educativo asumiendo responsabilidad compartida por las metas institucionales.' }
  ];

  /* ---------------------------------------------------------
     ESTÁNDARES DISCIPLINARES — Educación Física y Salud
     Basados en las Bases Curriculares y las Orientaciones EFI.
     Editables y ampliables por el/la docente.
     --------------------------------------------------------- */
  const ESTANDARES_DISC = [
    { id: 'A', nombre: 'Fundamentos de la motricidad humana',
      desc: 'Domina los fundamentos epistemológicos, socioculturales, orgánicos y pedagógicos, así como los enfoques teóricos de la motricidad humana, y su relevancia tanto para el desarrollo de los/as estudiantes como para la disciplina, a fin de promover los aprendizajes en Educación Física y Salud desde una perspectiva humanizadora.' },
    { id: 'B', nombre: 'Fundamentos del desarrollo y aprendizaje de la motricidad',
      desc: 'Comprende los fundamentos y características del desarrollo y el aprendizaje de la motricidad en la infancia y la juventud, para contribuir al desarrollo integral de sus estudiantes.' },
    { id: 'C', nombre: 'Fundamentos de la evaluación específica en Educación Física y Salud',
      desc: 'Conoce e implementa diversos procedimientos evaluativos propios del campo de la Educación Física y Salud, para retroalimentar y certificar los aprendizajes, considerando la multidimensionalidad de la persona y de las manifestaciones de la motricidad humana.' },
    { id: 'D', nombre: 'Manifestaciones de la motricidad humana y vida activa',
      desc: 'Organiza y media aprendizajes colaborativos y situados relacionados con hábitos de vida activa saludable tanto de sus estudiantes como de la comunidad educativa, considerando las diversas manifestaciones de la motricidad y la singularidad de la cultura territorial.' },
    { id: 'E', nombre: 'Manifestaciones deportivas de la cultura',
      desc: 'Organiza y media aprendizajes relacionados con las manifestaciones deportivas, contribuyendo a la superación personal, interpersonal y social, a la formación valórica, la toma de decisiones y el logro de propósitos vinculados al bien común de niños, niñas y jóvenes.' },
    { id: 'F', nombre: 'Manifestaciones expresivas de la motricidad humana',
      desc: 'Propone y media aprendizajes relacionados con las manifestaciones de la motricidad que favorezcan la afectividad, el autoconocimiento, el diálogo y la buena convivencia entre sus estudiantes y con la comunidad.' },
    { id: 'G', nombre: 'Manifestaciones motrices, recreación y tiempo libre escolar',
      desc: 'Diseña e implementa procesos de aprendizaje de las manifestaciones motrices —tradicionales, emergentes y alternativas— que relevan el ocio, el tiempo libre y la recreación como parte de la formación, y se realizan en los espacios escolares o en contacto con la naturaleza.' },
    { id: 'H', nombre: 'Manifestaciones motrices, responsabilidad social y ecología integral',
      desc: 'Organiza procesos de aprendizaje de niños/as y jóvenes relacionados con las manifestaciones motrices en el marco de una cultura del diálogo, el cuidado y el encuentro con el medioambiente, con los demás y consigo mismos.' }
  ];

  /* ---------------------------------------------------------
     DIMENSIONES DE LA RÚBRICA END (reflexión pedagógica)
     Cada dimensión se asocia a estándares MBE de referencia.
     --------------------------------------------------------- */
  const DIMENSIONES = [
    { id: 'analisis', nombre: 'Análisis de la situación pedagógica', mbe: ['EP1', 'EP7'],
      descripcion: 'Identifica y caracteriza el problema o dilema didáctico considerando el contexto y a las y los estudiantes.',
      prompts: ['¿Qué problema o necesidad pedagógica central se observa en la situación y cómo lo caracteriza considerando el contexto?'] },
    { id: 'fundamentacion', nombre: 'Fundamentación didáctica y disciplinar', mbe: ['EP2', 'EP3'],
      descripcion: 'Sustenta las decisiones con conocimiento disciplinar de la Educación Física, el currículum y los estándares.',
      prompts: ['Fundamente, desde el conocimiento disciplinar y el currículum, las decisiones que tomaría en esta situación.'] },
    { id: 'decisiones', nombre: 'Toma de decisiones pedagógicas', mbe: ['EP3', 'EP7'],
      descripcion: 'Propone una respuesta didáctica coherente, inclusiva y viable para el contexto.',
      prompts: ['¿Qué estrategia o secuencia didáctica implementaría? Descríbala considerando la diversidad del curso.'] },
    { id: 'evaluacion', nombre: 'Evaluación y retroalimentación', mbe: ['EP4', 'EP9'],
      descripcion: 'Diseña formas de evaluar el logro y de retroalimentar el proceso de aprendizaje motor.',
      prompts: ['¿Cómo evaluaría el logro de los aprendizajes y qué retroalimentación entregaría?'] },
    { id: 'reflexion', nombre: 'Reflexión sobre la práctica', mbe: ['EP8', 'EP11'],
      descripcion: 'Analiza críticamente su propio actuar docente y proyecta mejoras.',
      prompts: ['¿Qué aprendizajes sobre su práctica docente extrae y qué ajustaría en una próxima implementación?'] }
  ];

  const COMPLEJIDAD = [
    { id: 1, nombre: 'Básico', desc: 'Situación acotada, un solo foco pedagógico.' },
    { id: 2, nombre: 'Intermedio', desc: 'Varios factores en juego; requiere priorizar y fundamentar.' },
    { id: 3, nombre: 'Avanzado', desc: 'Dilema complejo: múltiples factores, tensiones en competencia, restricciones de contexto y cruce de ámbitos (p. ej. aprendizaje + convivencia).' }
  ];

  /* Bancos narrativos para autogenerar la situación */
  const BANCO = {
    establecimientos: [
      'un establecimiento municipal de zona urbana con cursos numerosos',
      'una escuela rural multigrado con recursos limitados',
      'un colegio particular subvencionado con jornada escolar completa',
      'un liceo técnico-profesional con infraestructura deportiva básica',
      'un establecimiento con un proyecto de inclusión y un PIE activo'
    ],
    cursos: [
      'un curso de 32 estudiantes con marcada heterogeneidad de desempeño motor',
      'un grupo donde conviven estudiantes muy activos con otros poco participativos',
      'un curso con dos estudiantes con necesidades educativas especiales',
      'un grupo que muestra desmotivación frente a la asignatura',
      'un curso con conflictos recurrentes durante los juegos competitivos'
    ],
    tensiones: [
      'equilibrar la participación de todas y todos sin reducir el desafío motor',
      'mantener la seguridad sin limitar la exploración y la autonomía',
      'atender la diversidad de niveles dentro de un mismo objetivo de clase',
      'sostener la motivación frente al error y la frustración',
      'integrar la dimensión actitudinal con el desarrollo de la habilidad motriz'
    ],
    // Factores de complicación para casos de mayor complejidad
    complicaciones: [
      'Además, la o el docente dispone de solo 45 minutos y comparte el patio con otro curso.',
      'A esto se suma la presión por la cobertura curricular y una evaluación sumativa próxima.',
      'Los implementos disponibles son insuficientes para el total de estudiantes.',
      'Ese día no cuenta con el apoyo del equipo PIE para dos estudiantes con necesidades educativas especiales.',
      'Una apoderada manifestó por escrito su preocupación por la seguridad de su hijo en la actividad.',
      'El curso regresa de un recreo conflictivo y llega disperso e inquieto a la clase.',
      'Las condiciones climáticas obligan a reubicar la clase en un espacio reducido y techado.'
    ],
    // Detonantes específicos de Educación Física por eje. {C} = contenido en foco.
    detonantes: [
      'Durante la clase, varias y varios estudiantes se restan de participar argumentando que "no son buenos para el deporte".'
    ]
  };

  /* Detonantes orientados a la asignatura, parametrizados por el contenido en foco */
  const DETONANTES_EJE = {
    habilidades: [
      'Durante la práctica de {C}, una parte del curso ejecuta el patrón motor de forma inestable y deja de intentarlo por temor a equivocarse frente a sus compañeras y compañeros.',
      'Al introducir {C}, las y los estudiantes con mayor dominio avanzan rápidamente mientras otro grupo no logra coordinar el movimiento, ampliando la brecha de desempeño.',
      'Mientras trabajan {C} en un juego reducido, la ejecución técnica se desordena y aparecen movimientos con riesgo de lesión.',
      'Al evaluar {C}, se observa que el grupo reproduce el gesto de forma mecánica pero no logra aplicarlo en situaciones reales de juego.'
    ],
    vida_activa: [
      'Al desarrollar {C}, buena parte del curso trabaja a baja intensidad y no relaciona la actividad con sus beneficios para la salud.',
      'Durante una tarea centrada en {C}, varias y varios estudiantes se fatigan tempranamente y manifiestan desinterés por continuar.',
      'Al trabajar {C}, las y los estudiantes no logran interpretar los indicadores de esfuerzo (frecuencia cardíaca, percepción de esfuerzo) ni regular su actividad.',
      'Al proponer {C}, el estudiantado asocia la actividad física solo con el rendimiento deportivo y no con el autocuidado y el bienestar.'
    ],
    seguridad_juego: [
      'Durante un juego centrado en {C}, surge un conflicto por una jugada considerada injusta y algunos estudiantes quedan al margen de la actividad.',
      'Al organizar los equipos para trabajar {C}, se generan reclamos por exclusión y se quiebra el clima de juego limpio.',
      'Mientras practican {C}, se observan conductas de riesgo en el uso del espacio y de los implementos.',
      'Al asignar roles en {C}, el liderazgo queda concentrado en pocos estudiantes y el resto adopta una actitud pasiva.'
    ]
  };

  /* ---------------------------------------------------------
     ÁMBITOS del problema pedagógico. Permiten que el caso aborde
     no solo el aprendizaje motor, sino también convivencia y clima,
     inclusión, motivación y seguridad. Cada ámbito sugiere estándares
     MBE y aporta detonantes y tensiones propios ({C} = contenido).
     --------------------------------------------------------- */
  const AMBITOS = [
    { id: 'aprendizaje', nombre: 'Aprendizaje motor y disciplinar', mbe: ['EP2', 'EP7'],
      enfoque: 'el foco está en el diseño didáctico para el logro del aprendizaje motor y disciplinar',
      accion: '', tensiones: null, detonantes: null /* usa detonantes por eje */ },
    { id: 'convivencia', nombre: 'Convivencia y clima escolar', mbe: ['EP5', 'EP6'],
      enfoque: 'el foco está en restablecer un clima de respeto y abordar la situación de manera formativa, no punitiva',
      accion: 'Antes de retomar la tarea, se detiene la actividad para restablecer los acuerdos de convivencia, se aborda la situación mediante una conversación restaurativa breve y se redistribuyen los roles para reincorporar a quienes quedaron al margen.',
      tensiones: ['restablecer un clima de respeto sin detener el aprendizaje', 'abordar el conflicto de manera formativa y no punitiva', 'reconstruir los acuerdos de convivencia con participación del curso'],
      detonantes: [
        'Durante la actividad de {C}, se produce una situación de burla hacia un o una estudiante, que decide retirarse, afectando el clima de la clase.',
        'Al formar equipos para {C}, un grupo excluye sistemáticamente a algunas compañeras y compañeros, deteriorando la convivencia.',
        'Surge un conflicto entre estudiantes durante {C} que escala a una discusión y tensiona el clima del curso.',
        'Varias y varios estudiantes incumplen los acuerdos de convivencia mientras trabajan {C}, generando desorden y malestar.'
      ] },
    { id: 'inclusion', nombre: 'Inclusión y atención a la diversidad', mbe: ['EP1', 'EP5'],
      enfoque: 'el foco está en asegurar la participación efectiva de todas y todos mediante adecuaciones pertinentes',
      accion: 'Se incorporan adecuaciones específicas (variantes de la tarea, apoyos entre pares, materiales alternativos y consignas accesibles) para asegurar la participación de todas y todos sin estigmatizar.',
      tensiones: ['adecuar la tarea sin estigmatizar', 'equilibrar el desafío para distintos niveles', 'garantizar la participación efectiva de todas y todos'],
      detonantes: [
        'Un o una estudiante con necesidades educativas especiales queda al margen de la tarea de {C} por falta de adecuaciones.',
        'Las diferencias de desempeño en {C} hacen que quienes tienen menor dominio se inhiban y dejen de participar.',
        'Una estudiante manifiesta incomodidad con la actividad de {C} por razones culturales o corporales, sin que exista una alternativa prevista.'
      ] },
    { id: 'motivacion', nombre: 'Motivación y compromiso', mbe: ['EP6', 'EP7'],
      enfoque: 'el foco está en dar sentido a la tarea y sostener el compromiso frente al error',
      accion: 'Se explicita el sentido de la tarea, se ofrecen opciones y niveles de logro alcanzables, y se reconocen los avances para sostener el compromiso y la autorregulación.',
      tensiones: ['dar sentido a la actividad', 'sostener la motivación frente al error y la frustración', 'promover la autonomía y la autorregulación'],
      detonantes: [
        'La mayoría del curso muestra desinterés y baja participación al iniciar {C}, sin percibir su sentido.',
        'Tras varios intentos fallidos en {C}, un grupo se frustra y abandona la tarea.',
        'Las y los estudiantes participan solo por la calificación y no se involucran en el aprendizaje de {C}.'
      ] },
    { id: 'seguridad', nombre: 'Seguridad y autocuidado', mbe: ['EP5', 'EP6'],
      enfoque: 'el foco está en gestionar el riesgo y promover el autocuidado sin limitar la exploración',
      accion: 'Se establece y modela un protocolo de seguridad (organización del espacio, uso correcto de implementos y calentamiento adecuado) antes de continuar con la actividad.',
      tensiones: ['gestionar el riesgo sin limitar la exploración', 'promover el autocuidado', 'organizar el espacio y los implementos de forma segura'],
      detonantes: [
        'Durante {C}, se observan conductas de riesgo en el uso del espacio y los implementos que podrían provocar lesiones.',
        'Un o una estudiante sufre una caída leve al ejecutar {C} y el grupo no sabe cómo actuar.',
        'El calentamiento previo a {C} resulta insuficiente y aumenta el riesgo de lesión durante la actividad.'
      ] }
  ];

  /* Niveles de desempeño de la rúbrica END */
  const NIVELES_RUBRICA = [
    { id: 'destacado', nombre: 'Destacado', pts: 4, color: '#1a7f4b' },
    { id: 'competente', nombre: 'Competente', pts: 3, color: '#0057a8' },
    { id: 'basico', nombre: 'Básico', pts: 2, color: '#b7791f' },
    { id: 'insuficiente', nombre: 'Insuficiente', pts: 1, color: '#c8102e' }
  ];

  const DESCRIPTORES = {
    analisis: {
      destacado: 'Identifica con precisión el problema pedagógico e integra de forma articulada los factores del contexto y de las y los estudiantes.',
      competente: 'Identifica el problema pedagógico y considera factores relevantes del contexto.',
      basico: 'Menciona el problema de forma general, con escasa referencia al contexto.',
      insuficiente: 'No identifica con claridad el problema o lo describe de manera errónea.'
    },
    fundamentacion: {
      destacado: 'Fundamenta sólidamente con conocimiento disciplinar, currículum y estándares pertinentes.',
      competente: 'Fundamenta con conocimiento disciplinar y alude a referentes curriculares.',
      basico: 'Fundamenta de manera parcial o con referentes poco pertinentes.',
      insuficiente: 'No fundamenta sus decisiones o lo hace sin base disciplinar.'
    },
    decisiones: {
      destacado: 'Propone una secuencia didáctica coherente, viable e inclusiva, adecuada a la diversidad del curso.',
      competente: 'Propone decisiones pertinentes y mayormente viables para el contexto.',
      basico: 'Propone acciones generales con limitada coherencia o viabilidad.',
      insuficiente: 'No propone una respuesta didáctica o esta es inadecuada al contexto.'
    },
    evaluacion: {
      destacado: 'Diseña evaluación alineada al aprendizaje, con evidencias claras y retroalimentación formativa.',
      competente: 'Plantea formas de evaluación coherentes con el aprendizaje esperado.',
      basico: 'Menciona la evaluación de modo genérico, sin evidencias claras.',
      insuficiente: 'No considera la evaluación de los aprendizajes.'
    },
    reflexion: {
      destacado: 'Reflexiona críticamente sobre su práctica y proyecta mejoras fundamentadas.',
      competente: 'Reflexiona sobre su práctica e identifica aspectos a mejorar.',
      basico: 'Reflexión superficial, con escasa proyección de mejoras.',
      insuficiente: 'No reflexiona sobre su propia práctica docente.'
    }
  };

  /* Asignatura del currículum escolar: agrupa las unidades OA por nivel/eje */
  ASIGNATURAS_EFI.unshift({
    id: 'escolar', codigo: '—', nombre: 'Educación Física y Salud (currículum escolar)', area: 'Currículum escolar',
    ra: ['Conducir aprendizajes de Educación Física y Salud según las Bases Curriculares y los Planes y Programas (Mineduc).'],
    unidades: UNIDADES.map(u => ({ id: u.id, nombre: u.nombre, oa: u.oa, aprendizaje: u.aprendizaje, nivel: u.nivel, eje: u.eje, contenidos: u.contenidos.slice() }))
  });

  /* Asigna id, asignaturaId y nombre de asignatura a cada unidad */
  ASIGNATURAS_EFI.forEach(a => {
    a.unidades.forEach((u, i) => {
      if (!u.id) u.id = 'u-' + a.id + '-' + (i + 1);
      u.asignaturaId = a.id;
      u.asignatura = a.nombre;
      if (!('oa' in u)) u.oa = '';
      if (!('aprendizaje' in u)) u.aprendizaje = '';
    });
  });
  function asignaturaById(id) { return ASIGNATURAS_EFI.find(a => a.id === id) || null; }

  global.DATA = {
    APP, NIVELES, EJES, PRINCIPIOS, ASIGNATURAS, ASIGNATURAS_EFI, ENTORNOS, AMBITOS, UNIDADES,
    DOMINIOS_MBE, ESTANDARES_PED, ESTANDARES_DISC,
    DIMENSIONES, COMPLEJIDAD, BANCO, DETONANTES_EJE, NIVELES_RUBRICA, DESCRIPTORES,
    asignaturaById
  };
})(window);
