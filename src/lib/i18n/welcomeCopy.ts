import type { LangCode } from './languages';

/**
 * Copy for the public welcome page and its footer in English, Spanish, French and Chinese. English is the source; the others are translations that
 * keep the same terms (ruta dual / parcours dual / 双路径 for the dual path, and so on). A native reviewer should do a final pass on each.
 * The product illustrations use made-up sample data and stay in English.
 */
export interface Faq { q: string; a: string }

export interface WelcomeCopy {
  powers: string; and: string;
  proofPoints: string[];
  proofKicker: string; proofTitle: string; proofIntro: string;
  fieldProof: Array<{ label: string; stat: string; body: string }>;
  oneTitle: string; oneIntro: string;
  tabs: Record<string, { label: string; headline: string; copy: string }>;
  tabsAria: string; showcaseNote: string;
  avaKicker: string; avaTitle: string; avaIntro: string; avaCards: Array<{ title: string; body: string }>; avaNote: string;
  flowTitle: string; flowIntro: string; flowSteps: Array<{ step: string; body: string }>; flowFoot: string;
  talentTitle: string; talentIntro: string; talentSteps: string[]; talentCaps: string[];
  insideTitle: string; insideIntro: string; moduleTitle: string; modules: Array<{ outcome: string; body: string; points: string[] }>;
  whoTitle: string; who: string[];
  whyTitle: string; why: string[];
  complianceTitle: string; compliance: string[];
  faqTitle: string; faqGroups: Record<string, string>; faq: Record<string, Faq>;
  ctaTitle: string; ctaBody: string; viewPlans: string; signIn: string;
  footer: { rights: string; product: string; how: string; about: string; pricing: string; demo: string; contact: string; privacy: string; terms: string; security: string; status: string; signIn: string };
}

/** Module names are product names and are not translated; only the outcome, description and points are. */
export const MODULE_NAMES = ['AVA', 'Prospect', 'Intelligence', 'Pipeline', 'Engage', 'Co-Host', 'Automate', 'Talent', 'Analytics'] as const;
export const TAB_IDS = ['prospect', 'intelligence', 'dual', 'crm', 'cohost', 'engage', 'automate', 'talent', 'analytics', 'operate'] as const;

const en: WelcomeCopy = {
  powers: 'Powers', and: 'and',
  proofPoints: ['AVA, your built-in guide on every screen', 'Live text, voice, email, AI, and data stack', 'Pipeline board, map, and Co-Host program', 'Operator-shaped call and hiring tools'],
  proofKicker: 'Proof in the product', proofTitle: 'More than a concept deck.',
  proofIntro: 'AVYRO AI runs on a live calling, messaging, AI and data stack, and every workflow below is built into the product you will use.',
  fieldProof: [
    { label: 'Operational Proof', stat: 'Texting, calling, email, AI', body: 'Twilio, Resend, Anthropic, Supabase, and Vercel power real texting, calling, AI assistance, auth, and deployment, watched by a live System Status page.' },
    { label: 'Workflow Proof', stat: 'End-to-end agent loop', body: 'Lead scoring, verified-number texting, a live pipeline board, Co-Host owner matching, assignments, and interviews are wired into one operating path.' },
  ],
  oneTitle: 'One Platform. From Owner Discovery to Sales and Stays.',
  oneIntro: 'From discovering high-value homeowner opportunities to outreach, broker referrals, vacation rental operations and performance intelligence, AVYRO AI brings the whole workflow together in one platform.',
  tabs: {
    prospect: { label: 'Prospect', headline: 'Discover Your Next Property Opportunity', copy: 'Find, organize, and prioritize homeowner properties, then match each to the right outcome: manage, sell, or both.' },
    intelligence: { label: 'Intelligence', headline: 'Know the Property Before the Conversation', copy: 'Property, owner, revenue, and STR regulation intelligence together in one profile — before your team ever picks up the phone.' },
    dual: { label: 'Dual Path', headline: 'See Both Paths Before You Decide', copy: 'Compare a sale with a temporary rental on the same property, with rental eligibility checked first. Move the assumptions and watch the numbers and the suggested path change. A person confirms every recommendation.' },
    crm: { label: 'Pipeline', headline: 'Watch Every Opportunity Move', copy: 'A live pipeline board built on your real campaign stages, from scored prospect to texted, engaged, hot, and under contract. Drag leads between stages or switch to the map.' },
    cohost: { label: 'Co-Host', headline: 'Turn Listings Into Verified Owners', copy: 'Match Airbnb and Vrbo listings to their real owners through public license records, then send audit offers and follow up, all in a pipeline of its own.' },
    engage: { label: 'Engage', headline: 'Turn Intelligence Into Better Conversations', copy: 'Text campaigns that respect quiet hours and opt-outs, plus live call guidance with property context, directly in the outreach workflow.' },
    automate: { label: 'Automate', headline: 'Automate the Work Between the Work', copy: 'Connect triggers, follow-up, notifications, and routing so your team spends less time on repetitive tasks.' },
    talent: { label: 'Talent', headline: 'Let AI Handle the First Interview', copy: 'AVYRO AI can run structured AI candidate interviews, capture interview intelligence, and help your team identify candidates who deserve the next human conversation.' },
    analytics: { label: 'Analytics', headline: "Know What's Actually Driving Growth", copy: 'Measure pipeline activity, opportunity quality, and team performance from one connected system.' },
    operate: { label: 'Operate', headline: 'Run the Whole Operation From One Place', copy: 'An Executive Overview where every number opens the people behind it, a KPI Monitor that checks every dashboard number against the database, a live System Status page, and Team Chat so nothing slips between teammates.' },
  },
  tabsAria: 'Product areas',
  showcaseNote: 'Illustrative example only. The people, addresses, phone numbers and figures shown are made up and are not real.',
  avaKicker: 'Meet AVA', avaTitle: 'The assistant that knows AVYRO AI inside out.',
  avaIntro: 'AVA lives in the corner of every screen your team uses. Ask her anything about the platform, or just tell her where you want to go, and she will show you.',
  avaCards: [
    { title: 'Ask', body: "Plain-language answers about every screen, drawn from your approved help center and your own team's notes. If she does not know, she says so." },
    { title: 'Show me', body: 'AVA opens any page for you, points at it in the menu and walks you through a whole menu category, one item at a time.' },
    { title: 'Get it done', body: 'Search leads, see counts, check follow-ups and get a daily briefing. When something should change, she asks first and tells you only when it really happened.' },
    { title: 'Talk', body: 'Turn on spoken replies and talk with her out loud, or say "Hey AVA". Captions are always available.' },
  ],
  avaNote: 'AVA is available to admins, owners and agents. She only sees what your role allows, never clicks or types for you, and never changes a record without your approval.',
  flowTitle: 'The Homeowner Acquisition Workflow', flowIntro: "AVYRO AI connects the entire homeowner workflow so information doesn't disappear between disconnected tools.",
  flowSteps: [
    { step: 'Discover', body: 'Property opportunities' }, { step: 'Enrich', body: 'Property + owner intelligence' }, { step: 'Prioritize', body: 'Lead scoring + verification' },
    { step: 'Engage', body: 'Texts, calls + AI teleprompter' }, { step: 'Convert', body: 'Pipeline board + map' }, { step: 'Automate', body: 'Follow-up + workflows' }, { step: 'Analyze', body: 'Performance intelligence' },
  ],
  flowFoot: 'Then route each opportunity to the right outcome: management, a broker referral through NAVEO Homes, or a listing on NAVEO Stays. All of it stays on the same property record.',
  talentTitle: 'Build the Team Behind Your Growth', talentIntro: "AVYRO AI doesn't just help you acquire homeowners — it can also help you build the team responsible for growth.",
  talentSteps: ['Candidate', 'Resume Intelligence', 'AI Interview', 'Scorecard', 'Human Interview', 'Decision'],
  talentCaps: ['Candidate Profiles', 'AI Interview Assistant', 'Interview Calendar', 'AI Voice Interviews', 'Interview Scoring', 'Zoom Interviews', 'Hiring Pipeline'],
  insideTitle: "What's Inside AVYRO AI", insideIntro: 'AVYRO AI organizes everything your team needs into one coherent platform.', moduleTitle: 'AVYRO AI {name}',
  modules: [
    { outcome: 'Ask, and she shows you.', body: 'AVA is the assistant built into every screen. She answers how-to questions, opens the page you need, walks you through the menu and handles routine steps once you approve them.', points: ["Answers from your own help center and your team's notes", 'Searches your leads, follow-ups and counts', 'Speaks, listens and says "Hey AVA"'] },
    { outcome: 'Know who to call first.', body: 'Discover homeowner opportunities, verify owner and contact data, and score every lead.', points: ['Property discovery & lead generation', 'Owner/contact intelligence, skip tracing & enrichment', 'Verification, duplicate matching & lead scoring'] },
    { outcome: 'Walk into every call prepared.', body: 'Revenue estimates, market intelligence, and STR regulations at your fingertips.', points: ['Property & revenue intelligence', 'Sale vs. temporary-rental comparison with a person-confirmed path, shown on your dashboard', 'STR regulation lookups by city/state, with rental eligibility across your leads'] },
    { outcome: 'See every lead move.', body: 'A live board and map built on your real campaign stages, with assignments, notes, and follow-up in one place.', points: ['Drag-and-drop pipeline board & map view', 'Quick views and overview tiles in Lead Management', 'Notes, assignments & activity history'] },
    { outcome: 'Turn research into conversations.', body: 'Text campaigns, email, and calling with AI-assisted guidance, plus seller and owner services for homeowners who may sell.', points: ['Text campaigns with carrier checks, quiet hours & opt-outs', 'Voice, email & a live call teleprompter', 'Seller & owner services for homeowners who may sell'] },
    { outcome: 'Turn listings into owners.', body: 'Match Airbnb and Vrbo listings to verified owners through public license records.', points: ['Owner matching & verification', 'Audit offers by email and text', 'Numbered pages and market filters'] },
    { outcome: 'Reduce manual busywork.', body: 'Workflow automation, lead routing, and alerts that handle the busywork.', points: ['Personal alerts & working hours', 'AI agents & lead routing', 'Automated follow-up & notifications'] },
    { outcome: 'Hire the team that can grow.', body: 'AI voice interviews, scorecards, and a full hiring pipeline for your team.', points: ['AI voice interviews & scheduling', 'Candidate scorecards & role plays', 'Interview calendar & Zoom integration'] },
    { outcome: 'See what is actually converting.', body: 'Acquisition funnel, agent performance, and an Executive Overview where every number drills into the people behind it.', points: ['Executive Overview with drill-down', 'Agent & team performance', 'Live System Status, Team Chat & menu search'] },
  ],
  whoTitle: 'Built for Property Teams, Brokers and Operators',
  who: ['Vacation Rental Management Companies', 'Luxury Property Managers', 'Boutique Hospitality Operators', 'Multi-Market Property Managers', 'Homeowner Acquisition Teams', 'Business Development Teams', 'Broker Referral Partners', 'Operators Running Both Sales and Stays'],
  whyTitle: 'Why Teams Choose AVYRO AI',
  why: [
    'Discover and prioritize high-value homeowner opportunities, with luxury lead access on Business and Enterprise plans', 'Access available property and contact intelligence',
    'Watch every lead move on a live pipeline board and map, from first text to signed contract', 'Ask AVA for help on any screen: she answers, opens the page and walks your team through it',
    'Partner with hosts through the Co-Host program, matched to verified owners', 'Power NAVEO Homes referrals and NAVEO Stays listings from the same property record',
    'Automate outreach and follow-up without losing the personal touch', 'AI-assisted hiring tools to help you build your team', 'Analytics that show what is actually converting',
  ],
  complianceTitle: 'Responsible Data & Compliance',
  compliance: [
    'Access available property and contact intelligence based on your enabled data sources and plan allowances', 'Verified contact workflows help you prioritize outreach with confidence',
    "Texts only between 9am and 8pm in the owner's time zone, never twice, with every opt-out honored", 'No guaranteed owner identity, phone number, or outcome on every lead',
  ],
  faqTitle: 'Frequently Asked Questions',
  faqGroups: { about: 'About AVYRO AI', dual: 'Dual analysis', plans: 'Plans', leads: 'Leads & outreach', enterprise: 'Enterprise & API', more: 'More' },
  faq: {},
  ctaTitle: 'Ready to Grow Smarter?', ctaBody: "Compare Starter, Pro, Business, and Enterprise plans, or sign in if you're already part of an AVYRO AI team.", viewPlans: 'View Plans', signIn: 'Sign In',
  footer: { rights: 'All rights reserved.', product: 'Product', how: 'How it works', about: 'About', pricing: 'Pricing', demo: 'Request a demo', contact: 'Contact Sales', privacy: 'Privacy', terms: 'Terms', security: 'Security', status: 'Status', signIn: 'Sign In' },
};

const es: WelcomeCopy = {
  powers: 'Impulsa a', and: 'y',
  proofPoints: ['AVA, tu guía integrada en cada pantalla', 'Mensajes de texto, voz, correo, IA y datos en vivo', 'Tablero de pipeline, mapa y programa Co-Host', 'Herramientas de llamadas y contratación pensadas para operadores'],
  proofKicker: 'Pruebas en el producto', proofTitle: 'Más que una presentación de conceptos.',
  proofIntro: 'AVYRO AI funciona sobre una pila real de llamadas, mensajes, IA y datos, y cada flujo de trabajo de abajo está integrado en el producto que vas a usar.',
  fieldProof: [
    { label: 'Prueba operativa', stat: 'Textos, llamadas, correo, IA', body: 'Twilio, Resend, Anthropic, Supabase y Vercel hacen posibles los mensajes de texto, las llamadas, la asistencia con IA, la autenticación y el despliegue, vigilados por una página de Estado del sistema en vivo.' },
    { label: 'Prueba de flujo de trabajo', stat: 'Ciclo completo del agente', body: 'La puntuación de leads, los textos a números verificados, un tablero de pipeline en vivo, la coincidencia de propietarios de Co-Host, las asignaciones y las entrevistas están conectados en una sola ruta operativa.' },
  ],
  oneTitle: 'Una plataforma. Del descubrimiento de propietarios a ventas y estadías.',
  oneIntro: 'Desde descubrir oportunidades con propietarios de alto valor hasta el contacto, las referencias a corredores, la operación de alquileres vacacionales y la inteligencia de rendimiento, AVYRO AI reúne todo el flujo de trabajo en una sola plataforma.',
  tabs: {
    prospect: { label: 'Prospección', headline: 'Descubre tu próxima oportunidad inmobiliaria', copy: 'Encuentra, organiza y prioriza propiedades de propietarios, y asigna cada una al resultado adecuado: administrar, vender o ambos.' },
    intelligence: { label: 'Inteligencia', headline: 'Conoce la propiedad antes de la conversación', copy: 'Inteligencia de propiedad, propietario, ingresos y regulación de alquiler a corto plazo reunida en un solo perfil, antes de que tu equipo tome el teléfono.' },
    dual: { label: 'Ruta dual', headline: 'Conoce ambas rutas antes de decidir', copy: 'Compara una venta con un alquiler temporal de la misma propiedad, con la elegibilidad verificada primero. Mueve los supuestos y observa cómo cambian las cifras y la ruta sugerida. Una persona confirma cada recomendación.' },
    crm: { label: 'Pipeline', headline: 'Observa cómo avanza cada oportunidad', copy: 'Un tablero de pipeline en vivo basado en las etapas reales de tus campañas, desde el prospecto puntuado hasta contactado por texto, interesado, caliente y bajo contrato. Arrastra leads entre etapas o cambia al mapa.' },
    cohost: { label: 'Co-Host', headline: 'Convierte anuncios en propietarios verificados', copy: 'Relaciona anuncios de Airbnb y Vrbo con sus verdaderos propietarios mediante registros públicos de licencias, y luego envía ofertas de auditoría y da seguimiento, todo en un pipeline propio.' },
    engage: { label: 'Contacto', headline: 'Convierte la inteligencia en mejores conversaciones', copy: 'Campañas de texto que respetan los horarios de silencio y las bajas, además de guía en vivo durante las llamadas con el contexto de la propiedad, directamente en el flujo de contacto.' },
    automate: { label: 'Automatización', headline: 'Automatiza el trabajo entre tareas', copy: 'Conecta disparadores, seguimiento, notificaciones y enrutamiento para que tu equipo dedique menos tiempo a tareas repetitivas.' },
    talent: { label: 'Talento', headline: 'Deja que la IA haga la primera entrevista', copy: 'AVYRO AI puede realizar entrevistas estructuradas a candidatos con IA, capturar información de las entrevistas y ayudar a tu equipo a identificar a los candidatos que merecen la siguiente conversación con una persona.' },
    analytics: { label: 'Analítica', headline: 'Sabe qué impulsa realmente el crecimiento', copy: 'Mide la actividad del pipeline, la calidad de las oportunidades y el rendimiento del equipo desde un solo sistema conectado.' },
    operate: { label: 'Operación', headline: 'Dirige toda la operación desde un solo lugar', copy: 'Un Resumen ejecutivo donde cada cifra abre a las personas detrás de ella, un Monitor de KPI que compara cada cifra del panel con la base de datos, una página de Estado del sistema en vivo y un Chat de equipo para que nada se pierda entre compañeros.' },
  },
  tabsAria: 'Áreas del producto',
  showcaseNote: 'Solo un ejemplo ilustrativo. Las personas, direcciones, números de teléfono y cifras que se muestran son inventados y no son reales.',
  avaKicker: 'Conoce a AVA', avaTitle: 'La asistente que conoce AVYRO AI a fondo.',
  avaIntro: 'AVA vive en la esquina de cada pantalla que usa tu equipo. Pregúntale lo que quieras sobre la plataforma, o simplemente dile adónde quieres ir, y ella te lo muestra.',
  avaCards: [
    { title: 'Pregunta', body: 'Respuestas en lenguaje sencillo sobre cada pantalla, tomadas de tu centro de ayuda aprobado y de las notas de tu propio equipo. Si no sabe, lo dice.' },
    { title: 'Muéstrame', body: 'AVA abre cualquier página por ti, la señala en el menú y te guía por toda una categoría del menú, elemento por elemento.' },
    { title: 'Hazlo', body: 'Busca leads, consulta cifras, revisa seguimientos y recibe un resumen diario. Cuando algo deba cambiar, primero pregunta y solo te avisa cuando realmente ocurrió.' },
    { title: 'Habla', body: 'Activa las respuestas habladas y conversa con ella en voz alta, o di "Hey AVA". Los subtítulos siempre están disponibles.' },
  ],
  avaNote: 'AVA está disponible para administradores, propietarios y agentes. Solo ve lo que permite tu rol, nunca hace clic ni escribe por ti, y nunca cambia un registro sin tu aprobación.',
  flowTitle: 'El flujo de adquisición de propietarios', flowIntro: 'AVYRO AI conecta todo el flujo de trabajo con propietarios para que la información no se pierda entre herramientas desconectadas.',
  flowSteps: [
    { step: 'Descubrir', body: 'Oportunidades inmobiliarias' }, { step: 'Enriquecer', body: 'Inteligencia de propiedad y propietario' }, { step: 'Priorizar', body: 'Puntuación y verificación de leads' },
    { step: 'Contactar', body: 'Textos, llamadas y teleprompter con IA' }, { step: 'Convertir', body: 'Tablero de pipeline y mapa' }, { step: 'Automatizar', body: 'Seguimiento y flujos de trabajo' }, { step: 'Analizar', body: 'Inteligencia de rendimiento' },
  ],
  flowFoot: 'Después, dirige cada oportunidad al resultado adecuado: gestión, una referencia a un corredor a través de NAVEO Homes o un anuncio en NAVEO Stays. Todo permanece en el mismo registro de la propiedad.',
  talentTitle: 'Construye el equipo detrás de tu crecimiento', talentIntro: 'AVYRO AI no solo te ayuda a captar propietarios: también puede ayudarte a formar el equipo responsable del crecimiento.',
  talentSteps: ['Candidato', 'Análisis del currículum', 'Entrevista con IA', 'Evaluación', 'Entrevista con una persona', 'Decisión'],
  talentCaps: ['Perfiles de candidatos', 'Asistente de entrevistas con IA', 'Calendario de entrevistas', 'Entrevistas de voz con IA', 'Puntuación de entrevistas', 'Entrevistas por Zoom', 'Pipeline de contratación'],
  insideTitle: 'Qué hay dentro de AVYRO AI', insideIntro: 'AVYRO AI organiza todo lo que tu equipo necesita en una plataforma coherente.', moduleTitle: 'AVYRO AI {name}',
  modules: [
    { outcome: 'Pregunta y ella te lo muestra.', body: 'AVA es la asistente integrada en cada pantalla. Responde dudas de uso, abre la página que necesitas, te guía por el menú y se encarga de los pasos rutinarios una vez que los apruebas.', points: ['Respuestas de tu propio centro de ayuda y de las notas de tu equipo', 'Busca tus leads, seguimientos y cifras', 'Habla, escucha y responde a "Hey AVA"'] },
    { outcome: 'Sabe a quién llamar primero.', body: 'Descubre oportunidades con propietarios, verifica los datos de propietario y de contacto, y puntúa cada lead.', points: ['Descubrimiento de propiedades y generación de leads', 'Inteligencia de propietario y contacto, rastreo y enriquecimiento', 'Verificación, detección de duplicados y puntuación de leads'] },
    { outcome: 'Entra preparado a cada llamada.', body: 'Estimaciones de ingresos, inteligencia de mercado y regulaciones de alquiler a corto plazo al alcance de tu mano.', points: ['Inteligencia de propiedad e ingresos', 'Comparación de venta y alquiler temporal con una ruta confirmada por una persona, visible en tu panel', 'Consulta de regulaciones de alquiler a corto plazo por ciudad y estado, con la elegibilidad de alquiler de todos tus leads'] },
    { outcome: 'Ve cómo avanza cada lead.', body: 'Un tablero y un mapa en vivo basados en las etapas reales de tus campañas, con asignaciones, notas y seguimiento en un solo lugar.', points: ['Tablero de pipeline con arrastrar y soltar y vista de mapa', 'Vistas rápidas y paneles de resumen en la gestión de leads', 'Notas, asignaciones e historial de actividad'] },
    { outcome: 'Convierte la investigación en conversaciones.', body: 'Campañas de texto, correo y llamadas con guía asistida por IA, además de servicios para vendedores y propietarios que podrían vender.', points: ['Campañas de texto con verificación de operador, horarios de silencio y bajas', 'Voz, correo y un teleprompter de llamadas en vivo', 'Servicios para vendedores y propietarios que podrían vender'] },
    { outcome: 'Convierte anuncios en propietarios.', body: 'Relaciona anuncios de Airbnb y Vrbo con propietarios verificados mediante registros públicos de licencias.', points: ['Coincidencia y verificación de propietarios', 'Ofertas de auditoría por correo y texto', 'Páginas numeradas y filtros de mercado'] },
    { outcome: 'Reduce el trabajo manual.', body: 'Automatización de flujos de trabajo, enrutamiento de leads y alertas que se encargan de las tareas rutinarias.', points: ['Alertas personales y horarios de trabajo', 'Agentes de IA y enrutamiento de leads', 'Seguimiento y notificaciones automáticos'] },
    { outcome: 'Contrata al equipo que puede crecer.', body: 'Entrevistas de voz con IA, evaluaciones y un pipeline de contratación completo para tu equipo.', points: ['Entrevistas de voz con IA y programación', 'Evaluaciones de candidatos y simulacros de roles', 'Calendario de entrevistas e integración con Zoom'] },
    { outcome: 'Ve qué está convirtiendo realmente.', body: 'Embudo de adquisición, rendimiento de agentes y un Resumen ejecutivo donde cada cifra lleva a las personas detrás de ella.', points: ['Resumen ejecutivo con detalle por niveles', 'Rendimiento de agentes y equipos', 'Estado del sistema en vivo, chat de equipo y búsqueda en el menú'] },
  ],
  whoTitle: 'Creado para equipos de propiedades, corredores y operadores',
  who: ['Empresas de administración de alquileres vacacionales', 'Administradores de propiedades de lujo', 'Operadores de hospitalidad boutique', 'Administradores de propiedades en varios mercados', 'Equipos de captación de propietarios', 'Equipos de desarrollo de negocios', 'Socios de referencia de corredores', 'Operadores que manejan ventas y estadías'],
  whyTitle: 'Por qué los equipos eligen AVYRO AI',
  why: [
    'Descubre y prioriza oportunidades con propietarios de alto valor, con acceso a leads de lujo en los planes Business y Enterprise', 'Accede a la inteligencia de propiedad y contacto disponible',
    'Observa cómo avanza cada lead en un tablero y un mapa en vivo, desde el primer texto hasta el contrato firmado', 'Pide ayuda a AVA en cualquier pantalla: responde, abre la página y guía a tu equipo',
    'Asóciate con anfitriones mediante el programa Co-Host, relacionados con propietarios verificados', 'Impulsa las referencias de NAVEO Homes y los anuncios de NAVEO Stays desde el mismo registro de la propiedad',
    'Automatiza el contacto y el seguimiento sin perder el trato personal', 'Herramientas de contratación asistidas por IA para formar tu equipo', 'Analítica que muestra qué está convirtiendo realmente',
  ],
  complianceTitle: 'Datos responsables y cumplimiento',
  compliance: [
    'Accede a la inteligencia de propiedad y contacto disponible según tus fuentes de datos habilitadas y los límites de tu plan', 'Los flujos de contacto verificado te ayudan a priorizar el contacto con confianza',
    'Textos solo entre las 9 a. m. y las 8 p. m. en la zona horaria del propietario, nunca dos veces, y se respeta cada baja', 'No garantizamos la identidad del propietario, el número de teléfono ni el resultado de cada lead',
  ],
  faqTitle: 'Preguntas frecuentes',
  faqGroups: { about: 'Sobre AVYRO AI', dual: 'Análisis dual', plans: 'Planes', leads: 'Leads y contacto', enterprise: 'Enterprise y API', more: 'Más' },
  faq: {},
  ctaTitle: '¿Listo para crecer con más inteligencia?', ctaBody: 'Compara los planes Starter, Pro, Business y Enterprise, o inicia sesión si ya formas parte de un equipo de AVYRO AI.', viewPlans: 'Ver planes', signIn: 'Iniciar sesión',
  footer: { rights: 'Todos los derechos reservados.', product: 'Producto', how: 'Cómo funciona', about: 'Acerca de', pricing: 'Precios', demo: 'Solicitar una demo', contact: 'Contactar a ventas', privacy: 'Privacidad', terms: 'Términos', security: 'Seguridad', status: 'Estado', signIn: 'Iniciar sesión' },
};

const FAQ_ES: Record<string, Faq> = {
  'What is AVA?': { q: '¿Qué es AVA?', a: 'AVA es la asistente integrada en AVYRO AI. Vive en la esquina de cada pantalla para tus administradores, propietarios y agentes: pregúntale cómo funciona algo, pregúntale dónde está una página y la abre, o pídele que te guíe por el menú. Puede buscar tus leads, revisar seguimientos y dar un resumen diario, y pide tu aprobación antes de cambiar cualquier cosa. Puedes escribirle, o activar las respuestas habladas y conversar con ella.' },
  'What is AVYRO AI?': { q: '¿Qué es AVYRO AI?', a: 'AVYRO AI es la plataforma de crecimiento y operaciones con IA para operadores de alquileres vacacionales y equipos de administración de propiedades: abarca el descubrimiento y enriquecimiento de leads, un tablero y mapa de pipeline en vivo, campañas de texto, el programa Co-Host, herramientas de equipo y (en los planes superiores) herramientas de entrevistas con IA para la contratación.' },
  'How does AVYRO AI work with NAVEO Homes and NAVEO Stays?': { q: '¿Cómo funciona AVYRO AI con NAVEO Homes y NAVEO Stays?', a: 'AVYRO AI es el sistema de registro detrás de ambos. NAVEO Homes lo usa para las solicitudes de propietarios y las referencias a corredores con licencia. NAVEO Stays lo usa para anuncios, precios, calendarios y reservas. El mismo registro de la propiedad puede respaldar una referencia de venta, un anuncio de alquiler o ambos.' },
  'What is the Co-Host program?': { q: '¿Qué es el programa Co-Host?', a: 'Co-Host es un pipeline aparte para anuncios de Airbnb y Vrbo que relacionamos con el propietario real mediante registros públicos de licencias. Las coincidencias se verifican y puedes revisar anuncios, enviar ofertas de auditoría y dar seguimiento por correo o texto. Pro puede explorar el pipeline; el programa completo, con coincidencia de propietarios y contacto, está en Business y Enterprise. Como solo una porción muy pequeña de los anuncios puede relacionarse con un propietario verificado, el volumen de Co-Host es limitado cada mes.' },
  'How does the dual analysis work?': { q: '¿Cómo funciona el análisis dual?', a: 'AVYRO AI ejecuta dos evaluaciones independientes de una propiedad: un análisis de venta (rango de valor, comparables, tiempo hasta una oferta e ingresos netos tras los costos de venta típicos) y un análisis de alquiler temporal / gestión (elegibilidad, ingresos proyectados, costos operativos e ingreso neto temporal). Ninguno da por correcto al otro. Luego se comparan con las reglas locales y el calendario del propietario para recomendar una ruta: venta únicamente, venta + ingresos temporales, alquilar mientras se prepara la venta o salida de inversor.' },
  'How reliable are the estimates?': { q: '¿Qué tan confiables son las estimaciones?', a: 'Las estimaciones son proyecciones ilustrativas basadas en datos de mercado y en supuestos indicados. No son ofertas de alquiler, tasaciones ni garantías de ingresos o de precio de venta. El ingreso por alquiler varía más que el valor de venta, por eso mostramos los supuestos clave y un rango de sensibilidad (por ejemplo, menor ocupación, menor tarifa nocturna, mayores costos) junto al caso base. Los resultados reales dependen de la demanda, los precios, las regulaciones locales, los costos operativos y el calendario de venta.' },
  'How do you decide whether a property can be rented short-term?': { q: '¿Cómo deciden si una propiedad puede alquilarse a corto plazo?', a: 'La elegibilidad se verifica según las reglas locales de permisos, zonificación y HOA antes de proyectar cualquier ingreso por alquiler. Una propiedad puede ser elegible, no elegible (por ejemplo, por una prohibición de la HOA) o condicional. Si no es elegible, el ingreso por alquiler que se muestra es $0 y la recomendación es vender únicamente.' },
  'Can I change plans later?': { q: '¿Puedo cambiar de plan más adelante?', a: 'Sí. Puedes subir o bajar tu plan de AVYRO AI en cualquier momento desde la configuración de facturación de tu cuenta. Los cambios se aplican a tu próximo ciclo de facturación.' },
  'Does every plan include AI tools?': { q: '¿Todos los planes incluyen herramientas de IA?', a: 'Los flujos de trabajo asistidos por IA están disponibles desde el plan Pro. La funcionalidad completa del Asistente de entrevistas con IA, la programación automática y las entrevistas masivas con IA están disponibles en Business y Enterprise.' },
  'Which plans include luxury leads?': { q: '¿Qué planes incluyen leads de lujo?', a: 'El acceso a leads de lujo está incluido en los planes Business y Enterprise, con hasta 40 leads de lujo al mes en Business. Identifica propiedades de lujo en relación con cada mercado local, de modo que una casa de alta gama en un estado de menor costo no pase inadvertida, y agrega vistas y métricas de lujo al panel. Starter y Pro no lo incluyen.' },
  'Which plan includes the complete platform?': { q: '¿Qué plan incluye la plataforma completa?', a: 'Enterprise es el único plan de AVYRO AI que incluye acceso completo a todas las funciones de la plataforma, herramientas avanzadas, integraciones y límites de uso personalizados.' },
  'Can I add more users?': { q: '¿Puedo agregar más usuarios?', a: 'Sí. Starter, Pro y Business incluyen cada uno una cantidad fija de usuarios. Si necesitas más puestos de los que permite tu plan, puedes pasar al siguiente nivel o contactar a ventas para hablar de Enterprise con límites de usuarios personalizados.' },
  'What counts as a lead?': { q: '¿Qué cuenta como lead?', a: 'Un lead es una oportunidad de propietario investigada: una propiedad con un propietario identificado y los datos necesarios para actuar, como un número de teléfono que funciona y una dirección confirmada. Los leads que ya recibiste permanecen en tu cuenta y no cuentan para los meses siguientes.' },
  'Why are the monthly lead allowances limited?': { q: '¿Por qué son limitadas las asignaciones mensuales de leads?', a: 'Porque los buenos leads son difíciles de encontrar. Relacionar un anuncio con su verdadero propietario, conseguir un celular activo y verificar la dirección exige un trabajo de datos real, y solo una pequeña parte de las propiedades califica, especialmente las casas de lujo y los anuncios listos para Co-Host. Dimensionamos cada plan según lo que podemos ofrecer con calidad, y llenamos tu asignación con los leads de mayor puntuación en tus mercados.' },
  'What happens if I reach my plan limit?': { q: '¿Qué pasa si llego al límite de mi plan?', a: 'Se te avisará a medida que te acerques a la asignación mensual de tu plan (usuarios, portafolios, leads o enriquecimientos). Las asignaciones se renuevan cada mes. Si necesitas más antes, hay leads y textos adicionales a las tarifas por unidad que se muestran en cada plan (los leads adicionales cuestan menos en los planes superiores), o puedes subir de plan en cualquier momento para ampliarlas. Tus datos y flujos de trabajo existentes nunca se interrumpen.' },
  'Does AVYRO AI include homeowner data?': { q: '¿AVYRO AI incluye datos de propietarios?', a: 'AVYRO AI te da acceso a la inteligencia de propiedad y contacto disponible según tus fuentes de datos habilitadas y los límites de tu plan. No garantiza un número de teléfono verificado, la identidad del propietario ni otros datos enriquecidos para cada lead.' },
  'How do text campaigns work?': { q: '¿Cómo funcionan las campañas de texto?', a: 'Los textos solo se envían a leads con un celular verificado, solo entre las 9 a. m. y las 8 p. m. en la hora local del propietario, y nunca dos veces al mismo propietario. Primero se revisan los anuncios para contactar solo a anfitriones activos, y cada baja se respeta de inmediato. Pro incluye campañas de texto con volumen limitado; Business incluye volumen completo con información de entrega y respuestas.' },
  'How does Enterprise pricing work?': { q: '¿Cómo funcionan los precios de Enterprise?', a: 'El precio de Enterprise es personalizado y depende del tamaño de tu equipo, tus mercados, el volumen de leads y de Co-Host y los requisitos de funciones. Contacta a ventas y armaremos un plan que se ajuste a tu organización.' },
  'Does Enterprise include custom integrations?': { q: '¿Enterprise incluye integraciones personalizadas?', a: 'Sí. Enterprise incluye integraciones personalizadas, acceso a la API y flujos de datos a medida para tu organización.' },
  'Is there an API?': { q: '¿Hay una API?', a: 'El acceso a la API está incluido en los planes Business y Enterprise. Enterprise también incluye soporte de integración personalizado.' },
};
es.faq = FAQ_ES;

const fr: WelcomeCopy = {
  powers: 'Propulse', and: 'et',
  proofPoints: ['AVA, votre guide intégré sur chaque écran', 'SMS, voix, e-mail, IA et données en direct', 'Tableau de pipeline, carte et programme Co-Host', "Outils d'appels et de recrutement conçus pour les opérateurs"],
  proofKicker: 'La preuve dans le produit', proofTitle: "Bien plus qu'une présentation de concepts.",
  proofIntro: "AVYRO AI repose sur une pile réelle d'appels, de messages, d'IA et de données, et chaque flux de travail ci-dessous est intégré au produit que vous utiliserez.",
  fieldProof: [
    { label: 'Preuve opérationnelle', stat: 'SMS, appels, e-mail, IA', body: "Twilio, Resend, Anthropic, Supabase et Vercel assurent les SMS, les appels, l'assistance par IA, l'authentification et le déploiement, sous le contrôle d'une page d'état du système en direct." },
    { label: 'Preuve de flux de travail', stat: "Boucle complète de l'agent", body: "La notation des leads, les SMS vers des numéros vérifiés, un tableau de pipeline en direct, le rapprochement des propriétaires Co-Host, les affectations et les entretiens sont reliés en un seul parcours opérationnel." },
  ],
  oneTitle: 'Une plateforme. De la découverte des propriétaires à la vente et aux séjours.',
  oneIntro: "De la découverte d'opportunités auprès de propriétaires à forte valeur jusqu'à la prospection, aux recommandations de courtiers, à l'exploitation de locations de vacances et à l'analyse des performances, AVYRO AI réunit tout le flux de travail sur une seule plateforme.",
  tabs: {
    prospect: { label: 'Prospection', headline: 'Découvrez votre prochaine opportunité immobilière', copy: "Trouvez, organisez et priorisez les biens de propriétaires, puis associez chacun au bon résultat : gérer, vendre ou les deux." },
    intelligence: { label: 'Intelligence', headline: 'Connaissez le bien avant la conversation', copy: "L'intelligence sur le bien, le propriétaire, les revenus et la réglementation de la location courte durée réunie dans un seul profil, avant même que votre équipe décroche le téléphone." },
    dual: { label: 'Parcours dual', headline: 'Voyez les deux parcours avant de décider', copy: "Comparez une vente et une location temporaire pour le même bien, en vérifiant d'abord l'éligibilité. Modifiez les hypothèses et voyez les chiffres et le parcours suggéré évoluer. Une personne confirme chaque recommandation." },
    crm: { label: 'Pipeline', headline: 'Suivez chaque opportunité', copy: "Un tableau de pipeline en direct fondé sur les vraies étapes de vos campagnes, du prospect noté au contact par SMS, à l'intérêt, au lead chaud et au contrat signé. Faites glisser les leads d'une étape à l'autre ou passez à la carte." },
    cohost: { label: 'Co-Host', headline: 'Transformez des annonces en propriétaires vérifiés', copy: "Associez les annonces Airbnb et Vrbo à leurs vrais propriétaires grâce aux registres publics de licences, puis envoyez des offres d'audit et assurez le suivi, le tout dans un pipeline distinct." },
    engage: { label: 'Contact', headline: "Transformez l'information en meilleures conversations", copy: "Des campagnes de SMS qui respectent les heures de silence et les désabonnements, ainsi qu'un guidage d'appel en direct avec le contexte du bien, directement dans le flux de prospection." },
    automate: { label: 'Automatisation', headline: "Automatisez le travail entre deux tâches", copy: "Reliez déclencheurs, suivi, notifications et routage pour que votre équipe passe moins de temps sur les tâches répétitives." },
    talent: { label: 'Talents', headline: "Laissez l'IA mener le premier entretien", copy: "AVYRO AI peut mener des entretiens structurés avec des candidats grâce à l'IA, saisir les informations d'entretien et aider votre équipe à repérer les candidats qui méritent le prochain échange humain." },
    analytics: { label: 'Analytique', headline: 'Sachez ce qui fait vraiment croître votre activité', copy: "Mesurez l'activité du pipeline, la qualité des opportunités et les performances de l'équipe depuis un seul système connecté." },
    operate: { label: 'Opérations', headline: "Pilotez toute l'activité depuis un seul endroit", copy: "Une vue d'ensemble de direction où chaque chiffre ouvre les personnes qui se trouvent derrière, un moniteur de KPI qui compare chaque chiffre du tableau de bord à la base de données, une page d'état du système en direct et une messagerie d'équipe pour que rien ne se perde entre collègues." },
  },
  tabsAria: 'Domaines du produit',
  showcaseNote: "Exemple illustratif uniquement. Les personnes, adresses, numéros de téléphone et chiffres affichés sont fictifs et ne sont pas réels.",
  avaKicker: 'Découvrez AVA', avaTitle: "L'assistante qui connaît AVYRO AI sur le bout des doigts.",
  avaIntro: "AVA vit dans le coin de chaque écran que votre équipe utilise. Posez-lui n'importe quelle question sur la plateforme, ou dites-lui simplement où vous voulez aller, et elle vous le montre.",
  avaCards: [
    { title: 'Demandez', body: "Des réponses en langage clair sur chaque écran, tirées de votre centre d'aide approuvé et des notes de votre propre équipe. Si elle ne sait pas, elle le dit." },
    { title: 'Montrez-moi', body: "AVA ouvre n'importe quelle page pour vous, la repère dans le menu et vous guide à travers toute une catégorie du menu, élément par élément." },
    { title: 'Faites-le', body: "Recherchez des leads, consultez les chiffres, vérifiez les relances et recevez un point quotidien. Quand quelque chose doit changer, elle demande d'abord et ne vous le dit que lorsque c'est vraiment fait." },
    { title: 'Parlez', body: 'Activez les réponses vocales et parlez avec elle à voix haute, ou dites « Hey AVA ». Les sous-titres sont toujours disponibles.' },
  ],
  avaNote: "AVA est disponible pour les administrateurs, les propriétaires et les agents. Elle ne voit que ce que votre rôle autorise, ne clique ni ne tape jamais à votre place, et ne modifie jamais un enregistrement sans votre accord.",
  flowTitle: "Le flux d'acquisition de propriétaires", flowIntro: "AVYRO AI relie tout le flux de travail avec les propriétaires pour que l'information ne se perde pas entre des outils déconnectés.",
  flowSteps: [
    { step: 'Découvrir', body: 'Opportunités immobilières' }, { step: 'Enrichir', body: 'Informations sur le bien et le propriétaire' }, { step: 'Prioriser', body: 'Notation et vérification des leads' },
    { step: 'Contacter', body: 'SMS, appels et téléprompteur IA' }, { step: 'Convertir', body: 'Tableau de pipeline et carte' }, { step: 'Automatiser', body: 'Suivi et flux de travail' }, { step: 'Analyser', body: 'Analyse des performances' },
  ],
  flowFoot: "Orientez ensuite chaque opportunité vers le bon résultat : la gestion, une recommandation à un courtier via NAVEO Homes ou une annonce sur NAVEO Stays. Tout reste sur la même fiche du bien.",
  talentTitle: "Constituez l'équipe derrière votre croissance", talentIntro: "AVYRO AI ne vous aide pas seulement à acquérir des propriétaires : il peut aussi vous aider à bâtir l'équipe responsable de la croissance.",
  talentSteps: ['Candidat', 'Analyse du CV', 'Entretien IA', 'Évaluation', 'Entretien humain', 'Décision'],
  talentCaps: ['Profils de candidats', "Assistant d'entretien IA", "Calendrier d'entretiens", 'Entretiens vocaux IA', "Notation des entretiens", 'Entretiens Zoom', 'Pipeline de recrutement'],
  insideTitle: "Ce que contient AVYRO AI", insideIntro: "AVYRO AI organise tout ce dont votre équipe a besoin dans une plateforme cohérente.", moduleTitle: 'AVYRO AI {name}',
  modules: [
    { outcome: 'Demandez, elle vous montre.', body: "AVA est l'assistante intégrée à chaque écran. Elle répond aux questions pratiques, ouvre la page dont vous avez besoin, vous guide dans le menu et gère les étapes courantes une fois que vous les approuvez.", points: ["Réponses issues de votre centre d'aide et des notes de votre équipe", 'Recherche vos leads, relances et chiffres', 'Parle, écoute et répond à « Hey AVA »'] },
    { outcome: 'Sachez qui appeler en premier.', body: "Découvrez des opportunités auprès de propriétaires, vérifiez les données du propriétaire et de contact, et notez chaque lead.", points: ["Découverte de biens et génération de leads", "Informations sur le propriétaire et le contact, recherche et enrichissement", 'Vérification, détection des doublons et notation des leads'] },
    { outcome: 'Abordez chaque appel préparé.', body: "Estimations de revenus, intelligence de marché et réglementation de la location courte durée à portée de main.", points: ['Informations sur le bien et les revenus', "Comparaison vente / location temporaire avec un parcours confirmé par une personne, affichée sur votre tableau de bord", "Consultation de la réglementation par ville et par État, avec l'éligibilité à la location de tous vos leads"] },
    { outcome: 'Voyez chaque lead avancer.', body: "Un tableau et une carte en direct fondés sur les vraies étapes de vos campagnes, avec affectations, notes et suivi au même endroit.", points: ['Tableau de pipeline par glisser-déposer et vue carte', "Vues rapides et tuiles de synthèse dans la gestion des leads", "Notes, affectations et historique d'activité"] },
    { outcome: 'Transformez la recherche en conversations.', body: "Campagnes de SMS, e-mail et appels avec guidage assisté par IA, ainsi que des services pour les vendeurs et propriétaires susceptibles de vendre.", points: ["Campagnes de SMS avec contrôle des opérateurs, heures de silence et désabonnements", 'Voix, e-mail et téléprompteur d\'appel en direct', 'Services aux vendeurs et propriétaires susceptibles de vendre'] },
    { outcome: 'Transformez des annonces en propriétaires.', body: "Associez les annonces Airbnb et Vrbo à des propriétaires vérifiés grâce aux registres publics de licences.", points: ['Rapprochement et vérification des propriétaires', "Offres d'audit par e-mail et SMS", 'Pages numérotées et filtres de marché'] },
    { outcome: 'Réduisez le travail manuel.', body: "Automatisation des flux de travail, routage des leads et alertes qui se chargent des tâches répétitives.", points: ['Alertes personnelles et horaires de travail', 'Agents IA et routage des leads', 'Relances et notifications automatiques'] },
    { outcome: "Recrutez l'équipe qui peut grandir.", body: "Entretiens vocaux IA, évaluations et pipeline de recrutement complet pour votre équipe.", points: ["Entretiens vocaux IA et planification", "Évaluations de candidats et mises en situation", "Calendrier d'entretiens et intégration Zoom"] },
    { outcome: 'Voyez ce qui convertit vraiment.', body: "Entonnoir d'acquisition, performance des agents et une vue d'ensemble de direction où chaque chiffre mène aux personnes qui se trouvent derrière.", points: ["Vue d'ensemble de direction avec exploration détaillée", "Performance des agents et des équipes", "État du système en direct, messagerie d'équipe et recherche dans le menu"] },
  ],
  whoTitle: 'Conçu pour les équipes immobilières, les courtiers et les opérateurs',
  who: ['Sociétés de gestion de locations de vacances', 'Gestionnaires de biens de luxe', "Opérateurs d'hôtellerie de charme", 'Gestionnaires de biens multi-marchés', "Équipes d'acquisition de propriétaires", 'Équipes de développement commercial', 'Courtiers partenaires de recommandation', 'Opérateurs gérant à la fois ventes et séjours'],
  whyTitle: 'Pourquoi les équipes choisissent AVYRO AI',
  why: [
    "Découvrez et priorisez des opportunités auprès de propriétaires à forte valeur, avec accès aux leads de luxe dans les offres Business et Enterprise", "Accédez aux informations disponibles sur les biens et les contacts",
    "Suivez chaque lead sur un tableau et une carte en direct, du premier SMS au contrat signé", "Demandez de l'aide à AVA sur n'importe quel écran : elle répond, ouvre la page et guide votre équipe",
    "Associez-vous à des hôtes grâce au programme Co-Host, mis en relation avec des propriétaires vérifiés", "Alimentez les recommandations NAVEO Homes et les annonces NAVEO Stays à partir de la même fiche du bien",
    "Automatisez la prospection et le suivi sans perdre la touche personnelle", "Outils de recrutement assistés par IA pour bâtir votre équipe", 'Une analytique qui montre ce qui convertit vraiment',
  ],
  complianceTitle: 'Données responsables et conformité',
  compliance: [
    "Accédez aux informations disponibles sur les biens et les contacts selon vos sources de données activées et les limites de votre offre", "Des flux de contact vérifiés vous aident à prioriser la prospection en toute confiance",
    "SMS uniquement entre 9 h et 20 h dans le fuseau horaire du propriétaire, jamais deux fois, et chaque désabonnement est respecté", "Aucune garantie sur l'identité du propriétaire, le numéro de téléphone ni le résultat pour chaque lead",
  ],
  faqTitle: 'Questions fréquentes',
  faqGroups: { about: "À propos d'AVYRO AI", dual: 'Analyse duale', plans: 'Offres', leads: 'Leads et prospection', enterprise: 'Enterprise et API', more: 'Plus' },
  faq: {},
  ctaTitle: 'Prêt à grandir plus intelligemment ?', ctaBody: "Comparez les offres Starter, Pro, Business et Enterprise, ou connectez-vous si vous faites déjà partie d'une équipe AVYRO AI.", viewPlans: 'Voir les offres', signIn: 'Se connecter',
  footer: { rights: 'Tous droits réservés.', product: 'Produit', how: 'Fonctionnement', about: 'À propos', pricing: 'Tarifs', demo: 'Demander une démo', contact: 'Contacter les ventes', privacy: 'Confidentialité', terms: 'Conditions', security: 'Sécurité', status: 'État', signIn: 'Se connecter' },
};

const FAQ_FR: Record<string, Faq> = {
  'What is AVA?': { q: "Qu'est-ce qu'AVA ?", a: "AVA est l'assistante intégrée à AVYRO AI. Elle se trouve dans le coin de chaque écran pour vos administrateurs, propriétaires et agents : demandez-lui comment fonctionne quelque chose, où se trouve une page et elle l'ouvre, ou faites-vous guider dans le menu. Elle peut rechercher vos leads, vérifier les relances et donner un point quotidien, et elle demande votre accord avant de modifier quoi que ce soit. Vous pouvez lui écrire, ou activer les réponses vocales et lui parler." },
  'What is AVYRO AI?': { q: "Qu'est-ce qu'AVYRO AI ?", a: "AVYRO AI est la plateforme de croissance et d'exploitation à base d'IA destinée aux exploitants de locations de vacances et aux équipes de gestion immobilière : découverte et enrichissement des leads, tableau et carte de pipeline en direct, campagnes de SMS, programme Co-Host, outils d'équipe et (dans les offres supérieures) outils d'entretien assistés par IA pour le recrutement." },
  'How does AVYRO AI work with NAVEO Homes and NAVEO Stays?': { q: 'Comment AVYRO AI fonctionne-t-il avec NAVEO Homes et NAVEO Stays ?', a: "AVYRO AI est le système de référence derrière les deux. NAVEO Homes l'utilise pour les demandes de propriétaires et les recommandations à des courtiers agréés. NAVEO Stays l'utilise pour les annonces, les prix, les calendriers et les réservations. La même fiche de bien peut soutenir une recommandation de vente, une annonce de location, ou les deux." },
  'What is the Co-Host program?': { q: 'Quel est le programme Co-Host ?', a: "Co-Host est un pipeline distinct pour les annonces Airbnb et Vrbo que nous associons au vrai propriétaire grâce aux registres publics de licences. Les correspondances sont vérifiées, et vous pouvez consulter les annonces, envoyer des offres d'audit et assurer le suivi par e-mail ou SMS. L'offre Pro permet de parcourir le pipeline ; le programme complet, avec rapprochement des propriétaires et prospection, est dans Business et Enterprise. Comme seule une très petite part des annonces peut être associée à un propriétaire vérifié, le volume Co-Host est limité chaque mois." },
  'How does the dual analysis work?': { q: "Comment fonctionne l'analyse duale ?", a: "AVYRO AI réalise deux évaluations indépendantes d'un bien : une analyse de vente (fourchette de valeur, comparables, délai avant une offre et produit net après les frais de vente habituels) et une analyse de location temporaire / gestion (éligibilité, revenus projetés, charges d'exploitation et revenu net temporaire). Aucune ne suppose que l'autre est correcte. Elles sont ensuite comparées aux règles locales et au calendrier du propriétaire pour recommander un parcours : vente seule, vente + revenus temporaires, location pendant la préparation de la vente, ou sortie d'investisseur." },
  'How reliable are the estimates?': { q: 'Quelle est la fiabilité des estimations ?', a: "Les estimations sont des projections illustratives fondées sur des données de marché et des hypothèses indiquées. Ce ne sont ni des offres de location, ni des évaluations, ni des garanties de revenu ou de prix de vente. Le revenu locatif varie davantage que la valeur de vente ; nous montrons donc les hypothèses clés et une fourchette de sensibilité (par exemple taux d'occupation plus bas, tarif par nuit plus bas, coûts plus élevés) à côté du scénario de base. Les résultats réels dépendent de la demande, des prix, des réglementations locales, des charges d'exploitation et du calendrier de vente." },
  'How do you decide whether a property can be rented short-term?': { q: 'Comment décidez-vous si un bien peut être loué à court terme ?', a: "L'éligibilité est vérifiée au regard des règles locales de permis, de zonage et de copropriété (HOA) avant de projeter tout revenu locatif. Un bien peut être éligible, non éligible (par exemple en raison d'une interdiction de la HOA) ou conditionnel. S'il n'est pas éligible, le revenu locatif affiché est de 0 $ et la recommandation est de vendre uniquement." },
  'Can I change plans later?': { q: "Puis-je changer d'offre plus tard ?", a: "Oui. Vous pouvez passer à une offre supérieure ou inférieure d'AVYRO AI à tout moment depuis les paramètres de facturation de votre compte. Les changements s'appliquent à votre prochain cycle de facturation." },
  'Does every plan include AI tools?': { q: "Toutes les offres incluent-elles des outils d'IA ?", a: "Les flux de travail assistés par IA sont disponibles à partir de l'offre Pro. La fonctionnalité complète de l'assistant d'entretien IA, la planification automatique et les entretiens IA en masse sont disponibles dans Business et Enterprise." },
  'Which plans include luxury leads?': { q: 'Quelles offres incluent les leads de luxe ?', a: "L'accès aux leads de luxe est inclus dans les offres Business et Enterprise, avec jusqu'à 40 leads de luxe par mois dans Business. Il repère les biens de luxe par rapport à chaque marché local, afin qu'une maison haut de gamme dans un État moins cher ne passe pas inaperçue, et ajoute des vues et des indicateurs de luxe au tableau de bord. Starter et Pro ne l'incluent pas." },
  'Which plan includes the complete platform?': { q: 'Quelle offre inclut la plateforme complète ?', a: "Enterprise est la seule offre AVYRO AI qui donne un accès complet à toutes les fonctionnalités de la plateforme, aux outils avancés, aux intégrations et à des limites d'usage personnalisées." },
  'Can I add more users?': { q: "Puis-je ajouter d'autres utilisateurs ?", a: "Oui. Starter, Pro et Business incluent chacune un nombre défini d'utilisateurs. Si vous avez besoin de plus de places que votre offre n'en permet, vous pouvez passer au niveau supérieur ou contacter les ventes pour Enterprise avec des limites d'utilisateurs personnalisées." },
  'What counts as a lead?': { q: "Qu'est-ce qui compte comme un lead ?", a: "Un lead est une opportunité de propriétaire étudiée : un bien dont le propriétaire est identifié et pour lequel on dispose des données nécessaires pour agir, comme un numéro de téléphone valide et une adresse confirmée. Les leads déjà reçus restent dans votre compte et ne comptent pas dans les mois suivants." },
  'Why are the monthly lead allowances limited?': { q: 'Pourquoi les quotas mensuels de leads sont-ils limités ?', a: "Parce que les bons leads sont difficiles à trouver. Associer une annonce à son vrai propriétaire, obtenir un mobile actif et vérifier l'adresse demandent un vrai travail sur les données, et seule une faible part des biens est éligible, surtout les maisons de luxe et les annonces prêtes pour Co-Host. Nous dimensionnons chaque offre selon ce que nous pouvons fournir avec qualité, et nous remplissons votre quota avec les leads les mieux notés de vos marchés." },
  'What happens if I reach my plan limit?': { q: "Que se passe-t-il si j'atteins la limite de mon offre ?", a: "Vous êtes prévenu à l'approche du quota mensuel de votre offre (utilisateurs, portefeuilles, leads ou enrichissements). Les quotas se renouvellent chaque mois. Si vous avez besoin de plus avant, des leads et des SMS supplémentaires sont disponibles aux tarifs unitaires indiqués pour chaque offre (les leads supplémentaires coûtent moins cher dans les offres supérieures), ou vous pouvez passer à une offre supérieure à tout moment pour les augmenter. Vos données et flux de travail existants ne sont jamais interrompus." },
  'Does AVYRO AI include homeowner data?': { q: 'AVYRO AI inclut-il des données de propriétaires ?', a: "AVYRO AI vous donne accès aux informations disponibles sur les biens et les contacts selon vos sources de données activées et les limites de votre offre. Il ne garantit pas un numéro de téléphone vérifié, l'identité du propriétaire ni d'autres données enrichies pour chaque lead." },
  'How do text campaigns work?': { q: 'Comment fonctionnent les campagnes de SMS ?', a: "Les SMS ne sont envoyés qu'aux leads dotés d'un mobile vérifié, uniquement entre 9 h et 20 h à l'heure locale du propriétaire, et jamais deux fois au même propriétaire. Les annonces sont vérifiées d'abord pour ne contacter que des hôtes actifs, et chaque désabonnement est respecté immédiatement. Pro inclut les campagnes de SMS en volume limité ; Business les inclut en volume complet avec des informations de livraison et de réponses." },
  'How does Enterprise pricing work?': { q: 'Comment fonctionne la tarification Enterprise ?', a: "La tarification Enterprise est sur mesure et dépend de la taille de votre équipe, de vos marchés, du volume de leads et de Co-Host, et des fonctionnalités souhaitées. Contactez les ventes et nous élaborerons une offre adaptée à votre organisation." },
  'Does Enterprise include custom integrations?': { q: "Enterprise inclut-il des intégrations personnalisées ?", a: "Oui. Enterprise inclut des intégrations personnalisées, l'accès à l'API et des flux de données sur mesure pour votre organisation." },
  'Is there an API?': { q: 'Existe-t-il une API ?', a: "L'accès à l'API est inclus dans les offres Business et Enterprise. Enterprise comprend aussi une assistance pour les intégrations personnalisées." },
};
fr.faq = FAQ_FR;

const zh: WelcomeCopy = {
  powers: '驱动', and: '和',
  proofPoints: ['AVA：每个页面都有的内置向导', '实时短信、语音、邮件、AI 与数据体系', '管道看板、地图和 Co-Host 计划', '为运营者量身打造的通话与招聘工具'],
  proofKicker: '产品中的实证', proofTitle: '不只是概念演示。',
  proofIntro: 'AVYRO AI 运行在真实的通话、消息、AI 和数据体系之上，下面的每一个工作流程都已内置在您将使用的产品中。',
  fieldProof: [
    { label: '运营实证', stat: '短信、通话、邮件、AI', body: 'Twilio、Resend、Anthropic、Supabase 和 Vercel 为真实的短信、通话、AI 辅助、身份验证和部署提供支持，并由实时系统状态页面持续监控。' },
    { label: '工作流程实证', stat: '端到端的业务员闭环', body: '线索评分、向已验证号码发送短信、实时管道看板、Co-Host 房东匹配、任务分配和面试，都连接在同一条运营路径中。' },
  ],
  oneTitle: '一个平台，从发现房东到销售与住宿。',
  oneIntro: '从发现高价值房东机会，到触达、经纪人转介、度假租赁运营和绩效洞察，AVYRO AI 将整个工作流程整合在一个平台上。',
  tabs: {
    prospect: { label: '开发', headline: '发现您的下一个房产机会', copy: '查找、整理并优先处理房东的房产，然后将每个房产匹配到合适的结果：管理、出售，或两者兼顾。' },
    intelligence: { label: '洞察', headline: '在沟通之前先了解房产', copy: '房产、房东、收入和短租法规信息汇集在同一份档案中，让您的团队在拿起电话之前就做好准备。' },
    dual: { label: '双路径', headline: '决定之前，先看清两条路径', copy: '对同一房产比较出售与临时租赁，并优先检查租赁资格。调整假设，观察数字和建议路径如何变化。每条建议都由专人确认。' },
    crm: { label: '管道', headline: '看着每个机会不断推进', copy: '基于您真实营销阶段的实时管道看板，从已评分的潜在客户，到已发短信、有意向、热门线索和签约中。可在阶段之间拖动线索，或切换到地图。' },
    cohost: { label: 'Co-Host', headline: '把房源变成已验证的房东', copy: '通过公开的许可证记录，将 Airbnb 和 Vrbo 房源匹配到真实房东，然后发送审核报价并跟进，全部在独立的管道中完成。' },
    engage: { label: '触达', headline: '把洞察变成更好的沟通', copy: '遵守静默时段和退订要求的短信营销，以及结合房产背景的实时通话指引，直接嵌入触达流程。' },
    automate: { label: '自动化', headline: '自动完成工作之间的工作', copy: '连接触发器、跟进、通知和分配规则，让您的团队把更少的时间花在重复性任务上。' },
    talent: { label: '人才', headline: '让 AI 完成第一轮面试', copy: 'AVYRO AI 可以进行结构化的 AI 候选人面试，记录面试洞察，并帮助您的团队找出值得进入下一轮真人面谈的候选人。' },
    analytics: { label: '分析', headline: '了解真正推动增长的因素', copy: '在一个互联的系统中衡量管道活动、机会质量和团队绩效。' },
    operate: { label: '运营', headline: '在一个地方管理整个业务', copy: '高管总览让每个数字都能点开背后的人员；KPI 监控把仪表盘上的每个数字与数据库核对；还有实时系统状态页面和团队聊天，确保队友之间不遗漏任何事。' },
  },
  tabsAria: '产品领域',
  showcaseNote: '仅为示意。所显示的人员、地址、电话号码和数字均为虚构，并非真实数据。',
  avaKicker: '认识 AVA', avaTitle: '对 AVYRO AI 了如指掌的助手。',
  avaIntro: 'AVA 就在您团队使用的每个页面的角落里。您可以问她任何有关平台的问题，或者直接告诉她想去哪里，她会带您过去。',
  avaCards: [
    { title: '提问', body: '用通俗的语言解答每个页面的问题，内容来自您已批准的帮助中心和团队自己的笔记。如果她不知道，会直接说明。' },
    { title: '带我去', body: 'AVA 可以为您打开任何页面，在菜单中指出它，并逐项带您浏览整个菜单分类。' },
    { title: '帮我办', body: '搜索线索、查看统计、检查跟进并获取每日简报。需要更改内容时，她会先征求您的同意，并且只在真正完成后才告诉您。' },
    { title: '对话', body: '开启语音回复，与她直接对话，或说「Hey AVA」。字幕始终可用。' },
  ],
  avaNote: 'AVA 面向管理员、所有者和业务员开放。她只能看到您的角色允许的内容，绝不会替您点击或输入，也绝不会在未经您批准的情况下更改任何记录。',
  flowTitle: '房东开发工作流程', flowIntro: 'AVYRO AI 把整个房东工作流程串联起来，让信息不会在互不相通的工具之间丢失。',
  flowSteps: [
    { step: '发现', body: '房产机会' }, { step: '补全', body: '房产与房东信息' }, { step: '排序', body: '线索评分与验证' },
    { step: '触达', body: '短信、电话与 AI 提词器' }, { step: '转化', body: '管道看板与地图' }, { step: '自动化', body: '跟进与工作流程' }, { step: '分析', body: '绩效洞察' },
  ],
  flowFoot: '然后把每个机会引导到合适的结果：管理、通过 NAVEO Homes 转介给经纪人，或在 NAVEO Stays 上架。这一切都保留在同一份房产记录中。',
  talentTitle: '打造推动增长的团队', talentIntro: 'AVYRO AI 不仅帮助您开发房东，还可以帮助您组建负责增长的团队。',
  talentSteps: ['候选人', '简历分析', 'AI 面试', '评分卡', '真人面试', '决定'],
  talentCaps: ['候选人档案', 'AI 面试助手', '面试日历', 'AI 语音面试', '面试评分', 'Zoom 面试', '招聘管道'],
  insideTitle: 'AVYRO AI 里有什么', insideIntro: 'AVYRO AI 把您团队需要的一切整合在一个统一的平台中。', moduleTitle: 'AVYRO AI {name}',
  modules: [
    { outcome: '开口一问，她来带路。', body: 'AVA 是内置于每个页面的助手。她回答操作问题，打开您需要的页面，带您浏览菜单，并在您批准后处理例行步骤。', points: ['答案来自您自己的帮助中心和团队笔记', '搜索您的线索、跟进和统计数据', '会说话、会倾听，并响应「Hey AVA」'] },
    { outcome: '知道先打给谁。', body: '发现房东机会，验证房东和联系方式，并为每条线索评分。', points: ['房产发现与线索生成', '房东与联系人信息、查找与补全', '验证、重复匹配与线索评分'] },
    { outcome: '每次通话都准备充分。', body: '收入估算、市场洞察和短租法规，触手可及。', points: ['房产与收入洞察', '出售与临时租赁对比，路径由专人确认，并显示在您的仪表盘上', '按城市/州查询短租法规，并显示您所有线索的租赁资格'] },
    { outcome: '看着每条线索推进。', body: '基于您真实营销阶段的实时看板和地图，任务分配、笔记和跟进集中在一处。', points: ['可拖放的管道看板和地图视图', '线索管理中的快速视图和总览卡片', '笔记、任务分配与活动记录'] },
    { outcome: '把调研变成对话。', body: '短信营销、邮件和通话，配有 AI 辅助指引，并为可能出售的房东提供卖家与房东服务。', points: ['含运营商检查、静默时段和退订的短信营销', '语音、邮件和实时通话提词器', '面向可能出售房产的房东的卖家与房东服务'] },
    { outcome: '把房源变成房东。', body: '通过公开的许可证记录，将 Airbnb 和 Vrbo 房源匹配到已验证的房东。', points: ['房东匹配与验证', '通过邮件和短信发送审核报价', '分页浏览和市场筛选'] },
    { outcome: '减少手动杂务。', body: '工作流程自动化、线索分配和提醒，处理繁琐的日常事务。', points: ['个人提醒与工作时间', 'AI 业务员与线索分配', '自动跟进与通知'] },
    { outcome: '招到能成长的团队。', body: '为您的团队提供 AI 语音面试、评分卡和完整的招聘管道。', points: ['AI 语音面试与排期', '候选人评分卡与角色演练', '面试日历与 Zoom 集成'] },
    { outcome: '看清真正带来转化的因素。', body: '获客漏斗、业务员绩效，以及让每个数字都能追溯到背后人员的高管总览。', points: ['可逐层下钻的高管总览', '业务员与团队绩效', '实时系统状态、团队聊天与菜单搜索'] },
  ],
  whoTitle: '为地产团队、经纪人和运营者打造',
  who: ['度假租赁管理公司', '豪宅物业经理', '精品酒店运营者', '多市场物业经理', '房东开发团队', '业务拓展团队', '经纪人转介合作伙伴', '同时经营销售与住宿的运营者'],
  whyTitle: '团队为什么选择 AVYRO AI',
  why: [
    '发现并优先处理高价值房东机会；Business 和 Enterprise 套餐可使用豪宅线索', '获取可用的房产与联系人信息',
    '在实时管道看板和地图上跟踪每条线索，从第一条短信到签约', '在任何页面向 AVA 求助：她会回答、打开页面并带您的团队逐步操作',
    '通过 Co-Host 计划与房东合作，并匹配到已验证的房东', '用同一份房产记录支持 NAVEO Homes 转介和 NAVEO Stays 上架',
    '自动化触达与跟进，同时保留人情味', '借助 AI 辅助招聘工具组建您的团队', '清楚显示真正带来转化的数据分析',
  ],
  complianceTitle: '负责任的数据与合规',
  compliance: [
    '根据您启用的数据源和套餐额度获取可用的房产与联系人信息', '经过验证的联系流程帮助您放心地确定触达优先级',
    '仅在房东所在时区的上午 9 点至晚上 8 点发送短信，绝不重复发送，并尊重每一次退订', '不保证每条线索都有房东身份、电话号码或结果',
  ],
  faqTitle: '常见问题',
  faqGroups: { about: '关于 AVYRO AI', dual: '双重分析', plans: '套餐', leads: '线索与触达', enterprise: 'Enterprise 与 API', more: '更多' },
  faq: {},
  ctaTitle: '准备好更聪明地增长了吗？', ctaBody: '比较 Starter、Pro、Business 和 Enterprise 套餐，或者如果您已是 AVYRO AI 团队成员，请直接登录。', viewPlans: '查看套餐', signIn: '登录',
  footer: { rights: '保留所有权利。', product: '产品', how: '工作原理', about: '关于', pricing: '价格', demo: '预约演示', contact: '联系销售', privacy: '隐私', terms: '条款', security: '安全', status: '状态', signIn: '登录' },
};

const FAQ_ZH: Record<string, Faq> = {
  'What is AVA?': { q: 'AVA 是什么？', a: 'AVA 是内置于 AVYRO AI 的助手。她就在每个页面的角落，服务于您的管理员、所有者和业务员：问她某项功能怎么用，问她某个页面在哪里，她就会打开，或者让她带您浏览菜单。她可以搜索您的线索、检查跟进并提供每日简报，并且在更改任何内容之前都会征求您的同意。您可以向她打字，也可以开启语音回复与她对话。' },
  'What is AVYRO AI?': { q: 'AVYRO AI 是什么？', a: 'AVYRO AI 是面向度假租赁运营者和物业管理团队的 AI 增长与运营平台，涵盖线索发现与补全、实时管道看板和地图、短信营销、Co-Host 计划、团队工具，以及（在更高级套餐中）用于招聘的 AI 辅助面试工具。' },
  'How does AVYRO AI work with NAVEO Homes and NAVEO Stays?': { q: 'AVYRO AI 如何与 NAVEO Homes 和 NAVEO Stays 配合？', a: 'AVYRO AI 是两者背后的记录系统。NAVEO Homes 用它处理房东提交和向持牌经纪人的转介；NAVEO Stays 用它管理房源、定价、日历和预订。同一份房产记录既可以支持出售转介，也可以支持租赁上架，或两者兼顾。' },
  'What is the Co-Host program?': { q: '什么是 Co-Host 计划？', a: 'Co-Host 是一条独立的管道，针对 Airbnb 和 Vrbo 房源，我们通过公开的许可证记录将其匹配到真实房东。匹配结果经过验证，您可以查看房源、发送审核报价，并通过邮件或短信跟进。Pro 套餐可浏览该管道；包含房东匹配和触达的完整计划在 Business 和 Enterprise 套餐中。由于只有极少数房源能匹配到已验证的房东，Co-Host 每月的数量有限。' },
  'How does the dual analysis work?': { q: '双重分析如何运作？', a: 'AVYRO AI 对一处房产运行两项独立评估：销售分析（价值区间、可比房源、获得报价的时间以及扣除常规销售成本后的净收益），以及临时租赁/管理分析（资格、预计收入、运营成本和临时净收入）。两者互不假定对方正确。然后结合当地规则和房东的时间安排对两者进行比较，推荐一条路径：仅出售、出售并获得收入、准备出售期间出租，或投资者退出。' },
  'How reliable are the estimates?': { q: '估算有多可靠？', a: '估算是基于市场数据和所述假设的示意性预测，并非租赁报价、评估或对收入或售价的保证。租赁收入比出售价值波动更大，因此我们在基础情景旁展示关键假设和敏感性区间（例如入住率更低、每晚房价更低、成本更高）。实际结果取决于需求、价格、当地法规、运营成本和出售时间安排。' },
  'How do you decide whether a property can be rented short-term?': { q: '如何判断一处房产能否短租？', a: '在预测任何租赁收入之前，会先对照当地的许可、分区和业主协会（HOA）规定检查资格。房产可能符合资格、不符合资格（例如 HOA 禁止），或有条件地符合。如果不符合资格，显示的租赁收入为 $0，建议为仅出售。' },
  'Can I change plans later?': { q: '以后可以更换套餐吗？', a: '可以。您可以随时在账户的账单设置中升级或降级 AVYRO AI 套餐。变更将在下一个计费周期生效。' },
  'Does every plan include AI tools?': { q: '所有套餐都包含 AI 工具吗？', a: 'AI 辅助工作流程从 Pro 套餐开始提供。完整的 AI 面试助手功能、自动排期和批量 AI 面试在 Business 和 Enterprise 套餐中提供。' },
  'Which plans include luxury leads?': { q: '哪些套餐包含豪宅线索？', a: 'Business 和 Enterprise 套餐包含豪宅线索，其中 Business 每月最多 40 条。它按各地市场识别豪宅，因此低成本州的高端住宅不会被忽略，并增加豪宅视图和仪表盘指标。Starter 和 Pro 不包含此项。' },
  'Which plan includes the complete platform?': { q: '哪个套餐包含完整平台？', a: 'Enterprise 是唯一包含全部平台功能、高级工具、集成和自定义使用上限的 AVYRO AI 套餐。' },
  'Can I add more users?': { q: '可以增加更多用户吗？', a: '可以。Starter、Pro 和 Business 各自包含一定数量的用户。如果您需要的席位超过套餐上限，可以升级到更高一级，或联系销售了解支持自定义用户上限的 Enterprise。' },
  'What counts as a lead?': { q: '什么算一条线索？', a: '线索是经过调研的房东机会：房产已确定房东，并具备采取行动所需的数据，例如可用的电话号码和已确认的地址。您已收到的线索会保留在账户中，不会计入以后的月份。' },
  'Why are the monthly lead allowances limited?': { q: '为什么每月线索额度有限？', a: '因为好线索很难找。把房源匹配到真实房东、获得可用的手机号码并验证地址，都需要真正的数据工作，只有一小部分房产符合条件，尤其是豪宅和适合 Co-Host 的房源。我们根据能够保证质量的供应量来设定各套餐，并用您所在市场中评分最高的线索填满您的额度。' },
  'What happens if I reach my plan limit?': { q: '达到套餐上限会怎样？', a: '在接近套餐每月额度（用户、投资组合、线索或补全次数）时，您会收到通知。额度每月刷新。如果您在此之前需要更多，可按各套餐显示的单价购买额外线索和短信（更高级套餐的额外线索更便宜），或随时升级以提高额度。您现有的数据和工作流程不会中断。' },
  'Does AVYRO AI include homeowner data?': { q: 'AVYRO AI 包含房东数据吗？', a: 'AVYRO AI 让您根据所启用的数据源和套餐额度获取可用的房产与联系人信息。它不保证每条线索都有已验证的电话号码、房东身份或其他补全数据。' },
  'How do text campaigns work?': { q: '短信营销如何运作？', a: '短信只发送给有已验证手机号码的线索，只在房东当地时间上午 9 点至晚上 8 点之间发送，并且绝不会向同一房东重复发送。会先检查房源，确保只联系活跃的房东，每一次退订都会立即生效。Pro 套餐包含有限数量的短信营销；Business 套餐包含完整数量，并提供送达和回复洞察。' },
  'How does Enterprise pricing work?': { q: 'Enterprise 如何定价？', a: 'Enterprise 价格为定制，取决于团队规模、市场、线索和 Co-Host 数量以及功能需求。联系销售，我们会为您的组织制定合适的方案。' },
  'Does Enterprise include custom integrations?': { q: 'Enterprise 包含自定义集成吗？', a: '包含。Enterprise 包含自定义集成、API 访问，以及为您的组织量身定制的数据工作流程。' },
  'Is there an API?': { q: '有 API 吗？', a: 'Business 和 Enterprise 套餐包含 API 访问。Enterprise 还包含自定义集成支持。' },
};
zh.faq = FAQ_ZH;

export const WELCOME_COPY: Record<LangCode, WelcomeCopy> = { en, es, fr, zh };
