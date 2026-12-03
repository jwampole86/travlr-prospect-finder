import type { LangCode } from '@/lib/i18n/languages';

/**
 * Body copy for the Product, How it works, About, Request a demo and Contact Sales pages, plus the inquiry form, in English, Spanish, French and
 * Chinese. English is the source. Icons stay in the components and are matched to this copy by position, so every language must keep the same
 * number of pillars, items, steps and points (a test enforces it). A native reviewer should do a final pass on each translation.
 */
export interface PillarCopy { name: string; tagline: string; items: Array<{ title: string; body: string }> }
export interface StepCopy { name: string; body: string; points: string[] }

export interface PagesCopy {
  product: {
    kicker: string; h1: string; sub: string; demo: string; how: string; pillars: PillarCopy[]; ctaTitle: string; ctaBody: string;
    dualTitle: string; dualIntro: string; dualLink: string;
    complianceTitle: string; complianceIntro: string; compliance: string[];
    rolesTitle: string; roles: Array<{ title: string; body: string }>;
    accessTitle: string; accessBody: string; plansLink: string; salesLink: string;
    faqTitle: string;
  };
  how: {
    kicker: string; h1: string; sub: string; step: string; anywhere: string; controlLabel: string;
    steps: Array<StepCopy & { control: string }>;
    journeyTitle: string; journeyIntro: string; journey: Array<{ title: string; body: string; who: 'avyro' | 'team' | 'together' | 'owner' }>; actors: Record<'avyro' | 'team' | 'together' | 'owner', string>;
    autoTitle: string; auto: string[]; peopleTitle: string; people: string[];
    faqTitle: string; faq: Array<{ q: string; a: string }>;
    ctaTitle: string; demo: string; explore: string;
  };
  about: {
    kicker: string; h1: string; sub: string; whatTitle: string; whatBody: string;
    pillarsTitle: string; pillars: Array<{ title: string; body: string }>;
    stays: string; staysP1: string; staysP2: string;
    dualTitle: string; dualBody: string; dualPoints: string[]; dualLink: string;
    believeTitle: string; beliefs: Array<{ title: string; body: string }>;
    statusTitle: string; statusIntro: string; status: Array<{ label: string; items: string[] }>;
    whoTitle: string; who: Array<{ title: string; body: string }>;
    ctaTitle: string; ctaBody: string; demo: string; sales: string; security: string;
  };
  demo: { h1: string; sub: string };
  sales: { badge: string; h1: string; sub: string };
  form: {
    firstName: string; lastName: string; workEmail: string; company: string; website: string; properties: string; team: string; software: string; useCase: string; volume: string; volumePlaceholder: string; message: string;
    submit: string; submitting: string; submitDemo: string; submitEnterprise: string; required: string; error: string; thanks: string; thanksDemo: (email: string) => string; thanksEnterprise: (email: string) => string;
  };
}

/** Splits "{stays}" / "{homes}" placeholders so link elements can be placed inside a translated sentence. */
export function splitPlaceholders(text: string): string[] { return text.split(/(\{[a-z]+\})/g).filter(Boolean); }

const en: PagesCopy = {
  product: {
    "kicker": "Product",
    "h1": "Acquire owners. Run operations. Scale with confidence.",
    "sub": "AVYRO AI is not a channel manager. It is the growth, intelligence and operating layer for vacation rental businesses: the tools that help you find, qualify, onboard and run properties.",
    "demo": "Request a demo",
    "how": "See how it works",
    "pillars": [
      {
        "name": "Acquisition",
        "tagline": "Find the owners worth calling, and reach them properly.",
        "items": [
          {
            "title": "Lead scoring",
            "body": "Every lead gets a score from property, market and engagement signals, so your team starts with the best opportunities."
          },
          {
            "title": "Verified owners and phones",
            "body": "Owner and contact data is enriched and checked, with landlines and bad numbers screened out before anyone is texted."
          },
          {
            "title": "Compliant text and email campaigns",
            "body": "Audience rules, quiet hours, opt-out handling and a no-repeat window are built in. Replies are read and routed, and call times can be scheduled by text."
          },
          {
            "title": "Co-Host matching",
            "body": "Match Airbnb and Vrbo listings to the owners behind them through public license records."
          },
          {
            "title": "Pipeline and map views",
            "body": "See every lead move through your stages on a board and a map, with assignments and follow-ups in one place."
          },
          {
            "title": "Luxury lead tiers",
            "body": "Market-aware luxury tiers and quick views show which high-value homes to pursue first, and which are ready to text right now."
          },
          {
            "title": "Skip tracing and enrichment",
            "body": "Owner names, phone numbers and addresses are traced and checked from your enabled data sources, and the result is recorded on every lead. Not every lead can be traced, and the app says so."
          }
        ]
      },
      {
        "name": "Intelligence",
        "tagline": "Walk into every conversation prepared.",
        "items": [
          {
            "title": "Revenue estimates",
            "body": "A property-level estimate of what a home could earn as a managed vacation rental, using market data for its area."
          },
          {
            "title": "Dual-path analysis",
            "body": "Compare a sale with a temporary rental for a property, with short-term rental eligibility checked first. A person confirms the recommended path: Sell + Earn, Rent while preparing to list, Sell only or Investor exit. Your dashboard shows the outcomes and rental eligibility across your leads. All figures are illustrative estimates, not offers or guarantees."
          },
          {
            "title": "Regulation research",
            "body": "City-level short-term rental rules, kept current, so you know whether a home is worth pursuing before you call."
          },
          {
            "title": "Property reports",
            "body": "Listing quality scoring and property reports that give an owner conversation something concrete to start from."
          },
          {
            "title": "Human-confirmed recommendations",
            "body": "Draft analyses are built from lead data and a person reviews every one: check the inputs, see the sale and rental numbers, get an optional AI second opinion, then confirm or override with a written reason."
          }
        ]
      },
      {
        "name": "Operations",
        "tagline": "Onboard owners and keep the business running.",
        "items": [
          {
            "title": "Onboarding and agreements",
            "body": "Onboarding checklists, contract templates and DocuSign workflows take an owner from yes to signed."
          },
          {
            "title": "Owner portal",
            "body": "Owners see onboarding progress, documents and statements in one place."
          },
          {
            "title": "Tasks, alerts and coordination",
            "body": "Follow-up tasks, personal alerts, and cleaner job coordination keep nothing waiting on a person to remember."
          },
          {
            "title": "Managed properties and owner statements",
            "body": "Property records and monthly owner statements keep the books for every property you manage."
          },
          {
            "title": "Turnover and cleaner check-in",
            "body": "Turnover scheduling and cleaner check-in with photos keep each stay ready."
          }
        ]
      },
      {
        "name": "Oversight and team",
        "tagline": "See the whole operation and trust the numbers.",
        "items": [
          {
            "title": "Executive Overview",
            "body": "Every panel drills into the people behind the number, so a figure is something you can act on."
          },
          {
            "title": "KPI Monitor",
            "body": "Checks every dashboard number against the database and flags a count that does not match, instead of trusting it."
          },
          {
            "title": "System status",
            "body": "A live status page shows whether the platform and its data feeds are healthy."
          },
          {
            "title": "Team Chat",
            "body": "Keep teammates on the same page without leaving the platform."
          },
          {
            "title": "Agent performance and coaching",
            "body": "See how each agent is doing and where coaching would help."
          },
          {
            "title": "AI-assisted hiring",
            "body": "Structured AI candidate interviews and interview intelligence help you find who deserves a human conversation."
          }
        ]
      },
      {
        "name": "AVA, your assistant",
        "tagline": "Nobody on your team gets stuck.",
        "items": [
          {
            "title": "Answers about every screen",
            "body": "AVA answers from your approved help center and the notes your own team adds, and tells you plainly when she does not know."
          },
          {
            "title": "Shows you the way",
            "body": "Ask where something is and she opens the page, points at it in the menu, or walks you through a whole menu category item by item."
          },
          {
            "title": "Finds and counts your leads",
            "body": "Search leads, check follow-ups, get a daily briefing and see counts by stage, source, state or skip-trace result, within your role."
          },
          {
            "title": "Acts only with your approval",
            "body": "She can prepare a follow-up or a stage change, but nothing changes until you approve it, and she reports it done only once it is saved."
          },
          {
            "title": "Talks and listens",
            "body": "Turn on spoken replies and have a conversation, or say \"Hey AVA\". Captions and typing always work."
          }
        ]
      }
    ],
    "ctaTitle": "See it on your own market",
    "ctaBody": "Tell us how you find and onboard owners today, and we will show you where AVYRO fits.",
    "dualTitle": "Dual-path analysis: four possible answers",
    "dualIntro": "Every property is compared two ways, a sale and a temporary rental, with rental eligibility checked first. The recommended path is one of these four, and a person confirms it.",
    "dualLink": "Read the methodology and a worked example",
    "complianceTitle": "Compliance is built in, not bolted on",
    "complianceIntro": "The product enforces these rules itself, so they do not depend on someone remembering.",
    "compliance": [
      "Texts only go out between 9am and 8pm in the owner's time zone.",
      "STOP, unsubscribe and do-not-contact end a sequence and cancel anything waiting to go out.",
      "No one is texted twice in the same window, and landlines and invalid numbers are screened out first.",
      "Scheduled launch emails carry a working unsubscribe link, the required footer and a postal address. A message that would break a rule is blocked, not sent.",
      "Texts need recorded consent, with its date, source and the exact wording shown.",
      "A person approves each scheduled launch message, and sending stays blocked until a compliance checklist is complete."
    ],
    "rolesTitle": "What each person sees",
    "roles": [
      {
        "title": "Admins and account owners",
        "body": "Settings, approvals, the Executive Overview, the KPI Monitor, system status, and the review and approval queues."
      },
      {
        "title": "Agents",
        "body": "Their leads, the pipeline board and map, follow-up tasks and outreach, with AVA to answer questions and open pages."
      },
      {
        "title": "Property owners",
        "body": "A portal with onboarding progress, documents and statements."
      }
    ],
    "accessTitle": "Plans, access and integrations",
    "accessBody": "Plans scale by users, portfolios, monthly leads and AI usage. Enterprise adds multi-market rollups, custom roles, audit logs, SSO, API access and custom integrations. E-signature runs through DocuSign.",
    "plansLink": "Compare plans",
    "salesLink": "Talk to sales about Enterprise",
    "faqTitle": "Product questions"
  },
  how: {
    "kicker": "How it works",
    "h1": "Find. Onboard. Operate. Grow.",
    "sub": "One system from the first list of homes to a running portfolio, with AVA, your built-in assistant, to show you the way.",
    "step": "Step",
    "anywhere": "Anywhere",
    "steps": [
      {
        "name": "Find",
        "body": "AVYRO builds your owner pipeline from property and listing data, then enriches and scores every lead. Owner and phone data is verified, bad numbers are screened out, and the leads worth a call float to the top.",
        "points": [
          "Lead scoring and prioritization",
          "Verified owner and phone data",
          "Sale vs. temporary-rental analysis, with rental eligibility checked first",
          "Co-Host matching from public license records"
        ],
        "control": "Your team decides which leads to pursue. The score and the checks only help it start with the best."
      },
      {
        "name": "Onboard",
        "body": "Compliant text and email outreach opens the conversation, replies are read and routed, and calls are scheduled by text. When an owner says yes, checklists, agreements and DocuSign take them to signed.",
        "points": [
          "Campaigns with quiet hours, opt-outs and a no-repeat window",
          "Call scheduling by text",
          "Onboarding checklists and e-signature"
        ],
        "control": "Opt-outs are honored automatically, and your team decides who is contacted and what is offered."
      },
      {
        "name": "Operate",
        "body": "Once a property is live, tasks, alerts and coordination tools keep the work moving, and owners follow their progress in a portal.",
        "points": [
          "Follow-up tasks and personal alerts",
          "Cleaner and job coordination",
          "Owner portal for progress and documents"
        ],
        "control": "Your team and the owner do the work and make the decisions. The tools make sure nothing waits on someone remembering."
      },
      {
        "name": "Grow",
        "body": "See what is actually converting: the acquisition funnel, agent performance and market data, with every number tied back to the people behind it.",
        "points": [
          "Acquisition funnel and campaign results",
          "Dual-path outcomes and rental eligibility on your dashboard",
          "Agent performance and coaching",
          "Market and regulation intelligence"
        ],
        "control": "Every number opens the people behind it, so you can act on it rather than just read it."
      },
      {
        "name": "Ask AVA",
        "body": "At every step, AVA is there. She is the assistant built into each screen: she answers how-to questions, opens the page you need, walks you through the menu, finds leads and follow-ups, and can speak and listen. When something should change she asks you first, and only reports it done once it really is.",
        "points": [
          "Answers from your help center and your team's own notes",
          "Opens pages, points at them and runs guided tours",
          "Available to admins, owners and agents, within their role"
        ],
        "control": "AVA asks before she changes anything, and reports it done only once it is saved."
      }
    ],
    "ctaTitle": "Want to see the flow with your data?",
    "demo": "Request a demo",
    "explore": "Explore the product",
    "controlLabel": "You stay in control",
    "journeyTitle": "One property, start to finish",
    "journeyIntro": "An illustrative path for a single home. Which steps you use, and in what order, depends on your business.",
    "journey": [
      {
        "title": "A lead is scored",
        "body": "The property enters your pipeline and gets a score from property, market and engagement signals.",
        "who": "avyro"
      },
      {
        "title": "The owner and phone are checked",
        "body": "Owner and contact data is enriched and verified. Landlines and bad numbers are screened out before anyone is texted.",
        "who": "avyro"
      },
      {
        "title": "Sale and rental are compared",
        "body": "Short-term rental eligibility is checked first, then a sale estimate and a temporary rental estimate are prepared. A person reviews and confirms the recommended path.",
        "who": "together"
      },
      {
        "title": "Outreach opens the conversation",
        "body": "A text or email goes out inside quiet hours, with opt-outs honored and no repeat inside the window.",
        "who": "together"
      },
      {
        "title": "Replies are read and routed",
        "body": "Replies are read and sent to the right person, and a call can be booked by text.",
        "who": "together"
      },
      {
        "title": "The owner says yes",
        "body": "Checklists, contract templates and DocuSign take the owner from yes to signed. For a sale, a licensed partner brokerage represents the owner.",
        "who": "team"
      },
      {
        "title": "The property is running",
        "body": "Tasks, alerts and cleaner coordination keep work moving, and the owner follows progress, documents and statements in the portal.",
        "who": "owner"
      }
    ],
    "actors": {
      "avyro": "AVYRO",
      "team": "Your team",
      "together": "AVYRO + your team",
      "owner": "The owner"
    },
    "autoTitle": "What AVYRO does for you",
    "auto": [
      "Scores and enriches every lead",
      "Screens out landlines and bad numbers before anyone is texted",
      "Applies quiet hours, opt-outs and a no-repeat window to every campaign",
      "Checks dashboard numbers against the database with the KPI Monitor"
    ],
    "peopleTitle": "What stays with people",
    "people": [
      "Confirming every dual-path recommendation before it is shared with an owner",
      "Approving any change AVA prepares, such as a follow-up or a stage change",
      "Deciding who to contact and what to offer",
      "Representing the owner in a sale, which is done by a licensed partner brokerage"
    ],
    "faqTitle": "Common questions about the flow",
    "faq": [
      {
        "q": "Is AVYRO a channel manager?",
        "a": "No. AVYRO is the growth, intelligence and operating layer for vacation rental businesses: finding, qualifying, onboarding and running properties."
      },
      {
        "q": "What if a home cannot be rented short-term?",
        "a": "Eligibility is checked first. If rentals are not allowed, for example under an HOA rule, no rental income is projected and the answer is Sell only."
      },
      {
        "q": "Who confirms the recommended path?",
        "a": "A person on your team reviews and confirms every recommendation before it is used with an owner. All figures are illustrative estimates, not offers, appraisals or guarantees."
      },
      {
        "q": "Can I see the flow on my own market?",
        "a": "Yes. Request a demo, tell us how you find and onboard owners today, and we will walk through the flow with your market."
      }
    ]
  },
  about: {
    "kicker": "About",
    "h1": "Technology built by operators, for operators.",
    "sub": "AVYRO powers modern vacation rental operations, starting with {stays} and {homes} and built for operators who want to grow.",
    "whatTitle": "What we do",
    "whatBody": "AVYRO AI is the technology and operations platform behind a vacation rental business: the systems that find homeowners, qualify them, onboard them, and run their properties. We build the tools so a team can do that with less busywork and better information. AVA, the assistant built into the platform, answers questions, opens the right page and walks new teammates through the menu.",
    "pillarsTitle": "Four things the platform does",
    "pillars": [
      {
        "title": "Acquire",
        "body": "Scored homeowner leads with verified owners and phones, compliant text and email campaigns, Co-Host matching from public license records, and a live pipeline board and map."
      },
      {
        "title": "Understand",
        "body": "Revenue estimates, short-term rental regulation research, property reports, and a dual-path analysis that compares a sale with a temporary rental, with eligibility checked first."
      },
      {
        "title": "Operate",
        "body": "Onboarding checklists, contract templates and e-signature, an owner portal with statements, follow-up tasks, alerts and cleaner coordination."
      },
      {
        "title": "Guide",
        "body": "AVA answers how-to questions, opens the page you need, finds and counts leads within your role, and asks for your approval before she changes anything."
      }
    ],
    "stays": "Our relationship with NAVEO Stays",
    "staysP1": "{stays} is the consumer marketplace where guests book high-quality homes and owners raise their hand to list. It runs on AVYRO, which makes it our first major customer and our proving ground. Every feature is shaped by running a real operation. {homes}, which supports owners through a home sale, runs on AVYRO as well.",
    "staysP2": "The two are distinct on purpose. NAVEO Stays is the storefront for travelers and homeowners. AVYRO AI is the platform for the operators and managers behind it, and it is built to serve other operators too.",
    "dualTitle": "How we approach the sell-or-rent decision",
    "dualBody": "Most owners are shown one option. We run two separate estimates on a property, a sale and a temporary rental, and compare them side by side. Neither assumes the other is right, and every estimate shows the assumptions behind it.",
    "dualPoints": [
      "Eligibility is checked against local permit, zoning and HOA rules before any rental income is projected.",
      "The sale estimate shows typical selling costs and net proceeds; the rental estimate shows operating costs and a range from a cautious case to an upside case.",
      "A person reviews and confirms every recommended path (Sell + Earn, Rent while preparing to list, Sell only or Investor exit) before it is used with an owner.",
      "A sale is handled by a licensed partner brokerage. Estimates are illustrative, not offers, appraisals or guarantees."
    ],
    "dualLink": "Read the methodology and a worked example",
    "believeTitle": "What we believe",
    "beliefs": [
      {
        "title": "Respectful outreach",
        "body": "Owner acquisition should be intelligent and respectful, not a blast to every number. Audiences are filtered, owners and phones are verified, and no one is texted twice in the same window."
      },
      {
        "title": "Compliance is part of the product",
        "body": "Consent, quiet hours and opt-outs are built in, not bolted on. A message that would break a rule is blocked rather than sent."
      },
      {
        "title": "People stay in charge",
        "body": "AI prepares and suggests. A person approves any change and confirms every analysis before it is shared."
      },
      {
        "title": "Numbers you can trace",
        "body": "Every dashboard figure opens the people behind it, and a KPI Monitor checks each number against the database so a wrong count is caught instead of trusted."
      },
      {
        "title": "Honest about what is built",
        "body": "Software should earn trust by doing what it says, so we describe what is built and say plainly what is coming."
      }
    ],
    "statusTitle": "What is built, and what is next",
    "statusIntro": "We would rather be specific than impressive. This is where things stand today.",
    "status": [
      {
        "label": "Available now",
        "items": [
          "Lead scoring, verified owners and phones, and compliant text and email campaigns",
          "Co-Host matching, a live pipeline board and map, onboarding and e-signature",
          "Owner portal, tasks, alerts, the Executive Overview and KPI Monitor",
          "AVA, the built-in assistant",
          "Dual-path analysis with a review screen where a person confirms each lead's path, and the dashboard view of outcomes and rental eligibility",
          "Scheduled launch email and text sequences, with a person approving each message and sending blocked until a compliance checklist is complete"
        ]
      },
      {
        "label": "Planned",
        "items": [
          "Sending the launch sequences without a person approving each message, once the approval step has proven itself"
        ]
      },
      {
        "label": "Exploring",
        "items": [
          "Robotic assistance for on-site tasks"
        ]
      }
    ],
    "whoTitle": "Who AVYRO is for",
    "who": [
      {
        "title": "Vacation rental operators and property managers",
        "body": "Teams that want to find owners, onboard them and run properties from one system."
      },
      {
        "title": "Homeowners weighing a sale or a rental",
        "body": "Through NAVEO Homes and NAVEO Stays, owners see both options before they decide."
      },
      {
        "title": "Licensed brokers and agents",
        "body": "Partners who want clients that already understand eligibility, regulation and their options."
      },
      {
        "title": "Multi-market teams",
        "body": "Enterprise plans add multi-market rollups, custom roles, audit logs, SSO and API access."
      }
    ],
    "ctaTitle": "See how it fits your business",
    "ctaBody": "Tell us how you find and onboard owners today and we will show you where AVYRO fits.",
    "demo": "Request a demo",
    "sales": "Talk to sales about Enterprise",
    "security": "Read about security"
  },
  demo: { h1: 'Request a demo', sub: 'Tell us a little about your business and how you find and onboard owners today. We will reach out to set up a walkthrough on your own market.' },
  sales: { badge: 'Full Platform Access', h1: 'Talk to Sales About Enterprise', sub: 'Enterprise is the only AVYRO AI plan with full access to every feature: multi-market rollups, the full Co-Host program, full AI suite, API access, custom integrations, SSO, audit logs, and dedicated support. Lead and Co-Host allowances are scoped to the supply available in your markets, so tell us where you operate.' },
  form: {
    firstName: 'First Name', lastName: 'Last Name', workEmail: 'Work Email', company: 'Company', website: 'Company Website', properties: 'Number of Properties Managed', team: 'Number of Team Members',
    software: 'Current Vacation Rental Software / PMS', useCase: 'Primary Use Case', volume: 'Estimated Lead Volume (per month) and Markets', volumePlaceholder: 'e.g. 1,500 leads a month across 10 markets', message: 'Message',
    submit: 'Submit', submitting: 'Submitting…', submitDemo: 'Request a demo', submitEnterprise: 'Request Enterprise Access', required: 'Please fill in all required fields', error: 'Unable to submit your request. Please try again.',
    thanks: "Thanks — we've got your request",
    thanksDemo: (e) => `We will reach out to ${e} shortly to set up your walkthrough.`, thanksEnterprise: (e) => `A member of our sales team will reach out to ${e} shortly to discuss AVYRO AI Enterprise.`,
  },
};

const es: PagesCopy = {
  product: {
    "kicker": "Producto",
    "h1": "Capta propietarios. Gestiona operaciones. Crece con confianza.",
    "sub": "AVYRO AI no es un channel manager. Es la capa de crecimiento, inteligencia y operaciones para negocios de alquiler vacacional: las herramientas que te ayudan a encontrar, calificar, incorporar y gestionar propiedades.",
    "demo": "Solicitar una demo",
    "how": "Ver cómo funciona",
    "pillars": [
      {
        "name": "Captación",
        "tagline": "Encuentra a los propietarios que vale la pena llamar y contáctalos como se debe.",
        "items": [
          {
            "title": "Puntuación de leads",
            "body": "Cada lead recibe una puntuación basada en señales de la propiedad, el mercado y la interacción, para que tu equipo empiece por las mejores oportunidades."
          },
          {
            "title": "Propietarios y teléfonos verificados",
            "body": "Los datos del propietario y del contacto se enriquecen y se comprueban, y los teléfonos fijos y números erróneos se descartan antes de enviar un mensaje."
          },
          {
            "title": "Campañas de texto y correo conformes",
            "body": "Reglas de audiencia, horas de silencio, gestión de bajas y una ventana sin repetición vienen integradas. Las respuestas se leen y se dirigen, y las llamadas se pueden programar por mensaje de texto."
          },
          {
            "title": "Emparejamiento de Co-Host",
            "body": "Relaciona anuncios de Airbnb y Vrbo con los propietarios que están detrás mediante registros públicos de licencias."
          },
          {
            "title": "Vistas de pipeline y mapa",
            "body": "Ve cómo cada lead avanza por tus etapas en un tablero y en un mapa, con asignaciones y seguimientos en un solo lugar."
          },
          {
            "title": "Niveles de leads de lujo",
            "body": "Niveles de lujo adaptados al mercado y vistas rápidas muestran qué viviendas de alto valor perseguir primero y cuáles están listas para recibir un mensaje ahora."
          },
          {
            "title": "Skip tracing y enriquecimiento",
            "body": "Los nombres, teléfonos y direcciones de los propietarios se localizan y se comprueban con tus fuentes de datos activadas, y el resultado queda registrado en cada lead. No todos los leads se pueden localizar, y la aplicación lo indica."
          }
        ]
      },
      {
        "name": "Inteligencia",
        "tagline": "Entra preparado a cada conversación.",
        "items": [
          {
            "title": "Estimaciones de ingresos",
            "body": "Una estimación por propiedad de lo que podría generar una vivienda como alquiler vacacional gestionado, con datos del mercado de su zona."
          },
          {
            "title": "Análisis de ruta dual",
            "body": "Compara una venta con un alquiler temporal para una propiedad, verificando primero la elegibilidad para alquiler de corta estancia. Una persona confirma la ruta recomendada: Venta + Ingresos temporales, Alquilar mientras se prepara la venta, Venta únicamente o Salida de inversor. Tu panel muestra los resultados y la elegibilidad para alquilar en todos tus leads. Todas las cifras son estimaciones ilustrativas, no ofertas ni garantías."
          },
          {
            "title": "Investigación normativa",
            "body": "Reglas de alquiler de corta estancia a nivel de ciudad, siempre actualizadas, para saber si vale la pena ir tras una vivienda antes de llamar."
          },
          {
            "title": "Informes de propiedad",
            "body": "Puntuación de calidad del anuncio e informes de propiedad que dan a la conversación con el propietario algo concreto de lo que partir."
          },
          {
            "title": "Recomendaciones confirmadas por personas",
            "body": "Los análisis borrador se crean a partir de los datos del lead y una persona revisa cada uno: comprueba los datos, ve las cifras de venta y alquiler, recibe una segunda opinión opcional de IA y luego confirma o cambia la ruta con una razón por escrito."
          }
        ]
      },
      {
        "name": "Operaciones",
        "tagline": "Incorpora propietarios y mantén el negocio en marcha.",
        "items": [
          {
            "title": "Incorporación y contratos",
            "body": "Listas de incorporación, plantillas de contrato y flujos de DocuSign llevan al propietario del sí a la firma."
          },
          {
            "title": "Portal del propietario",
            "body": "Los propietarios ven el avance de su incorporación, sus documentos y sus estados de cuenta en un solo lugar."
          },
          {
            "title": "Tareas, alertas y coordinación",
            "body": "Tareas de seguimiento, alertas personales y coordinación de limpiezas evitan que algo dependa de que alguien se acuerde."
          },
          {
            "title": "Propiedades gestionadas y estados de cuenta",
            "body": "Los registros de propiedad y los estados de cuenta mensuales del propietario llevan las cuentas de cada propiedad que gestionas."
          },
          {
            "title": "Rotación y registro de limpieza",
            "body": "La programación de rotaciones y el registro de limpieza con fotos mantienen cada estancia lista."
          }
        ]
      },
      {
        "name": "Supervisión y equipo",
        "tagline": "Ve toda la operación y confía en las cifras.",
        "items": [
          {
            "title": "Resumen Ejecutivo",
            "body": "Cada panel abre a las personas que hay detrás de la cifra, para que puedas actuar sobre ella."
          },
          {
            "title": "KPI Monitor",
            "body": "Comprueba cada cifra del panel con la base de datos y señala un recuento que no coincide, en lugar de fiarse de él."
          },
          {
            "title": "Estado del sistema",
            "body": "Una página de estado en vivo muestra si la plataforma y sus fuentes de datos funcionan bien."
          },
          {
            "title": "Team Chat",
            "body": "Mantén a tu equipo en sintonía sin salir de la plataforma."
          },
          {
            "title": "Rendimiento y coaching de agentes",
            "body": "Mira cómo le va a cada agente y dónde ayudaría el coaching."
          },
          {
            "title": "Contratación asistida por IA",
            "body": "Las entrevistas estructuradas de candidatos con IA y la inteligencia de entrevista te ayudan a encontrar a quién merece una conversación humana."
          }
        ]
      },
      {
        "name": "AVA, tu asistente",
        "tagline": "Nadie de tu equipo se queda atascado.",
        "items": [
          {
            "title": "Respuestas sobre cada pantalla",
            "body": "AVA responde a partir de tu centro de ayuda aprobado y de las notas que añade tu propio equipo, y te dice con claridad cuando no sabe algo."
          },
          {
            "title": "Te muestra el camino",
            "body": "Pregúntale dónde está algo y abre la página, la señala en el menú o te guía por una categoría completa del menú, elemento por elemento."
          },
          {
            "title": "Encuentra y cuenta tus leads",
            "body": "Busca leads, revisa seguimientos, recibe un resumen diario y consulta recuentos por etapa, fuente, estado o resultado de skip trace, según tu rol."
          },
          {
            "title": "Actúa solo con tu aprobación",
            "body": "Puede preparar un seguimiento o un cambio de etapa, pero nada cambia hasta que lo apruebes, y solo informa de que está hecho cuando ya se guardó."
          },
          {
            "title": "Habla y escucha",
            "body": "Activa las respuestas habladas y conversa, o di «Hey AVA». Los subtítulos y escribir siempre funcionan."
          }
        ]
      }
    ],
    "ctaTitle": "Velo en tu propio mercado",
    "ctaBody": "Cuéntanos cómo encuentras e incorporas propietarios hoy y te mostraremos dónde encaja AVYRO.",
    "dualTitle": "Análisis de ruta dual: cuatro respuestas posibles",
    "dualIntro": "Cada propiedad se compara de dos maneras, una venta y un alquiler temporal, verificando primero la elegibilidad para alquilar. La ruta recomendada es una de estas cuatro, y una persona la confirma.",
    "dualLink": "Lee la metodología y un ejemplo detallado",
    "complianceTitle": "El cumplimiento es parte del producto, no un añadido",
    "complianceIntro": "El propio producto aplica estas reglas, así que no dependen de que alguien se acuerde.",
    "compliance": [
      "Los textos solo salen entre las 9 a. m. y las 8 p. m. en la zona horaria del propietario.",
      "STOP, la baja y «no contactar» terminan una secuencia y cancelan todo lo que estaba pendiente de enviar.",
      "Nadie recibe dos textos en la misma ventana, y los teléfonos fijos y los números no válidos se descartan primero.",
      "Los correos de lanzamiento programados llevan un enlace de baja que funciona, el pie obligatorio y una dirección postal. Un mensaje que incumpliría una regla se bloquea, no se envía.",
      "Los textos requieren un consentimiento registrado, con su fecha, su origen y el texto exacto que se mostró.",
      "Una persona aprueba cada mensaje de lanzamiento programado, y el envío sigue bloqueado hasta completar una lista de verificación de cumplimiento."
    ],
    "rolesTitle": "Qué ve cada persona",
    "roles": [
      {
        "title": "Administradores y propietarios de la cuenta",
        "body": "Ajustes, aprobaciones, el Resumen Ejecutivo, el KPI Monitor, el estado del sistema y las colas de revisión y aprobación."
      },
      {
        "title": "Agentes",
        "body": "Sus leads, el tablero de pipeline y el mapa, las tareas de seguimiento y la comunicación, con AVA para responder dudas y abrir páginas."
      },
      {
        "title": "Propietarios de las viviendas",
        "body": "Un portal con el avance de la incorporación, los documentos y los estados de cuenta."
      }
    ],
    "accessTitle": "Planes, acceso e integraciones",
    "accessBody": "Los planes escalan según usuarios, carteras, leads mensuales y uso de IA. Enterprise añade consolidación multimercado, roles personalizados, registros de auditoría, SSO, acceso a la API e integraciones personalizadas. La firma electrónica funciona con DocuSign.",
    "plansLink": "Comparar planes",
    "salesLink": "Habla con ventas sobre Enterprise",
    "faqTitle": "Preguntas sobre el producto"
  },
  how: {
    "kicker": "Cómo funciona",
    "h1": "Encuentra. Incorpora. Opera. Crece.",
    "sub": "Un solo sistema desde la primera lista de viviendas hasta una cartera en marcha, con AVA, tu asistente integrado, para mostrarte el camino.",
    "step": "Paso",
    "anywhere": "En todo momento",
    "steps": [
      {
        "name": "Encuentra",
        "body": "AVYRO crea tu pipeline de propietarios a partir de datos de propiedades y anuncios, y luego enriquece y puntúa cada lead. Los datos de propietario y teléfono se verifican, los números erróneos se descartan y los leads que valen una llamada suben al principio.",
        "points": [
          "Puntuación y priorización de leads",
          "Datos verificados de propietario y teléfono",
          "Análisis de venta frente a alquiler temporal, con la elegibilidad verificada primero",
          "Emparejamiento de Co-Host con registros públicos de licencias"
        ],
        "control": "Tu equipo decide qué leads trabajar. La puntuación y las verificaciones solo ayudan a empezar por los mejores."
      },
      {
        "name": "Incorpora",
        "body": "La comunicación conforme por texto y correo abre la conversación, las respuestas se leen y se dirigen, y las llamadas se programan por mensaje. Cuando un propietario dice que sí, las listas, los contratos y DocuSign lo llevan hasta la firma.",
        "points": [
          "Campañas con horas de silencio, bajas y ventana sin repetición",
          "Programación de llamadas por texto",
          "Listas de incorporación y firma electrónica"
        ],
        "control": "Las bajas se respetan automáticamente, y tu equipo decide a quién se contacta y qué se ofrece."
      },
      {
        "name": "Opera",
        "body": "Cuando una propiedad ya está activa, las tareas, alertas y herramientas de coordinación mantienen el trabajo en marcha, y los propietarios siguen su progreso en un portal.",
        "points": [
          "Tareas de seguimiento y alertas personales",
          "Coordinación de limpieza y trabajos",
          "Portal del propietario con progreso y documentos"
        ],
        "control": "Tu equipo y el propietario hacen el trabajo y toman las decisiones. Las herramientas evitan que algo dependa de que alguien se acuerde."
      },
      {
        "name": "Crece",
        "body": "Mira qué está convirtiendo de verdad: el embudo de captación, el rendimiento de los agentes y los datos de mercado, con cada cifra vinculada a las personas que hay detrás.",
        "points": [
          "Embudo de captación y resultados de campañas",
          "Resultados de ruta dual y elegibilidad para alquilar en tu panel",
          "Rendimiento y coaching de agentes",
          "Inteligencia de mercado y normativa"
        ],
        "control": "Cada cifra abre a las personas que hay detrás, para que puedas actuar en lugar de solo leerla."
      },
      {
        "name": "Pregunta a AVA",
        "body": "En cada paso, AVA está ahí. Es el asistente integrado en cada pantalla: responde dudas de uso, abre la página que necesitas, te guía por el menú, encuentra leads y seguimientos, y puede hablar y escuchar. Cuando algo debe cambiar, te pregunta primero y solo informa de que está hecho cuando realmente lo está.",
        "points": [
          "Respuestas de tu centro de ayuda y de las notas de tu equipo",
          "Abre páginas, las señala y realiza recorridos guiados",
          "Disponible para administradores, propietarios y agentes, según su rol"
        ],
        "control": "AVA pregunta antes de cambiar nada, y solo informa de que está hecho cuando ya se guardó."
      }
    ],
    "ctaTitle": "¿Quieres ver el flujo con tus datos?",
    "demo": "Solicitar una demo",
    "explore": "Explorar el producto",
    "controlLabel": "Tú mantienes el control",
    "journeyTitle": "Una propiedad, de principio a fin",
    "journeyIntro": "Un recorrido ilustrativo de una sola vivienda. Qué pasos usas, y en qué orden, depende de tu negocio.",
    "journey": [
      {
        "title": "Se puntúa un lead",
        "body": "La propiedad entra en tu pipeline y recibe una puntuación según señales de la propiedad, el mercado y la interacción.",
        "who": "avyro"
      },
      {
        "title": "Se verifican el propietario y el teléfono",
        "body": "Los datos del propietario y del contacto se enriquecen y se verifican. Los teléfonos fijos y los números erróneos se descartan antes de enviar un mensaje.",
        "who": "avyro"
      },
      {
        "title": "Se comparan venta y alquiler",
        "body": "Primero se verifica la elegibilidad para alquiler de corta estancia; luego se preparan una estimación de venta y una de alquiler temporal. Una persona revisa y confirma la ruta recomendada.",
        "who": "together"
      },
      {
        "title": "La comunicación abre la conversación",
        "body": "Un texto o correo sale dentro de las horas permitidas, respetando las bajas y sin repetir dentro de la ventana.",
        "who": "together"
      },
      {
        "title": "Las respuestas se leen y se dirigen",
        "body": "Las respuestas se leen y se envían a la persona adecuada, y se puede programar una llamada por mensaje de texto.",
        "who": "together"
      },
      {
        "title": "El propietario dice que sí",
        "body": "Listas, plantillas de contrato y DocuSign llevan al propietario del sí a la firma. En una venta, una correduría asociada con licencia representa al propietario.",
        "who": "team"
      },
      {
        "title": "La propiedad está en marcha",
        "body": "Las tareas, alertas y la coordinación de limpieza mantienen el trabajo en marcha, y el propietario sigue el progreso, los documentos y los estados de cuenta en el portal.",
        "who": "owner"
      }
    ],
    "actors": {
      "avyro": "AVYRO",
      "team": "Tu equipo",
      "together": "AVYRO + tu equipo",
      "owner": "El propietario"
    },
    "autoTitle": "Lo que AVYRO hace por ti",
    "auto": [
      "Puntúa y enriquece cada lead",
      "Descarta teléfonos fijos y números erróneos antes de enviar un mensaje",
      "Aplica horas de silencio, bajas y una ventana sin repetición a cada campaña",
      "Comprueba las cifras del panel con la base de datos mediante el KPI Monitor"
    ],
    "peopleTitle": "Lo que queda en manos de las personas",
    "people": [
      "Confirmar cada recomendación de ruta dual antes de compartirla con un propietario",
      "Aprobar cualquier cambio que AVA prepare, como un seguimiento o un cambio de etapa",
      "Decidir a quién contactar y qué ofrecer",
      "Representar al propietario en una venta, algo que hace una correduría asociada con licencia"
    ],
    "faqTitle": "Preguntas frecuentes sobre el flujo",
    "faq": [
      {
        "q": "¿AVYRO es un channel manager?",
        "a": "No. AVYRO es la capa de crecimiento, inteligencia y operaciones para negocios de alquiler vacacional: encontrar, calificar, incorporar y gestionar propiedades."
      },
      {
        "q": "¿Qué pasa si una vivienda no se puede alquilar a corto plazo?",
        "a": "La elegibilidad se verifica primero. Si no se permite alquilar, por ejemplo por una regla de la HOA, no se proyectan ingresos de alquiler y la respuesta es Venta únicamente."
      },
      {
        "q": "¿Quién confirma la ruta recomendada?",
        "a": "Una persona de tu equipo revisa y confirma cada recomendación antes de usarla con un propietario. Todas las cifras son estimaciones ilustrativas, no ofertas, tasaciones ni garantías."
      },
      {
        "q": "¿Puedo ver el flujo en mi propio mercado?",
        "a": "Sí. Solicita una demo, cuéntanos cómo encuentras e incorporas propietarios hoy y recorreremos el flujo con tu mercado."
      }
    ]
  },
  about: {
    "kicker": "Acerca de",
    "h1": "Tecnología creada por operadores, para operadores.",
    "sub": "AVYRO impulsa las operaciones modernas de alquiler vacacional, empezando por {stays} y {homes}, y está pensado para operadores que quieren crecer.",
    "whatTitle": "Qué hacemos",
    "whatBody": "AVYRO AI es la plataforma de tecnología y operaciones detrás de un negocio de alquiler vacacional: los sistemas que encuentran a los propietarios, los califican, los incorporan y gestionan sus propiedades. Creamos las herramientas para que un equipo lo haga con menos trabajo manual y mejor información. AVA, el asistente integrado en la plataforma, responde preguntas, abre la página correcta y guía a los nuevos compañeros por el menú.",
    "pillarsTitle": "Cuatro cosas que hace la plataforma",
    "pillars": [
      {
        "title": "Captar",
        "body": "Leads de propietarios puntuados, con propietarios y teléfonos verificados, campañas conformes de texto y correo, emparejamiento de Co-Host con registros públicos de licencias, y un tablero de pipeline y un mapa en vivo."
      },
      {
        "title": "Entender",
        "body": "Estimaciones de ingresos, investigación de la normativa de alquiler de corta estancia, informes de propiedad y un análisis de ruta dual que compara una venta con un alquiler temporal, verificando primero la elegibilidad."
      },
      {
        "title": "Operar",
        "body": "Listas de incorporación, plantillas de contrato y firma electrónica, un portal del propietario con estados de cuenta, tareas de seguimiento, alertas y coordinación de limpieza."
      },
      {
        "title": "Guiar",
        "body": "AVA responde dudas de uso, abre la página que necesitas, encuentra y cuenta leads según tu rol, y pide tu aprobación antes de cambiar nada."
      }
    ],
    "stays": "Nuestra relación con NAVEO Stays",
    "staysP1": "{stays} es el mercado para consumidores donde los huéspedes reservan viviendas de alta calidad y los propietarios levantan la mano para publicar. Funciona con AVYRO, lo que lo convierte en nuestro primer gran cliente y nuestro banco de pruebas. Cada función está moldeada por operar un negocio real. {homes}, que acompaña a los propietarios en la venta de su vivienda, también funciona con AVYRO.",
    "staysP2": "Los dos son distintos a propósito. NAVEO Stays es el escaparate para viajeros y propietarios. AVYRO AI es la plataforma para los operadores y gestores que están detrás, y está pensada para servir también a otros operadores.",
    "dualTitle": "Cómo abordamos la decisión de vender o alquilar",
    "dualBody": "A la mayoría de los propietarios se les muestra una sola opción. Nosotros hacemos dos estimaciones separadas de una propiedad, una venta y un alquiler temporal, y las comparamos lado a lado. Ninguna supone que la otra es correcta, y cada estimación muestra sus supuestos.",
    "dualPoints": [
      "La elegibilidad se verifica con las reglas locales de permisos, zonificación y HOA antes de proyectar cualquier ingreso por alquiler.",
      "La estimación de venta muestra los costos habituales y el ingreso neto; la de alquiler muestra los costos operativos y un rango entre un caso prudente y uno favorable.",
      "Una persona revisa y confirma cada ruta recomendada (Venta + Ingresos temporales, Alquilar mientras se prepara la venta, Venta únicamente o Salida de inversor) antes de usarla con un propietario.",
      "La venta la gestiona una correduría asociada con licencia. Las estimaciones son ilustrativas, no son ofertas, tasaciones ni garantías."
    ],
    "dualLink": "Lee la metodología y un ejemplo detallado",
    "believeTitle": "En qué creemos",
    "beliefs": [
      {
        "title": "Contacto respetuoso",
        "body": "La captación de propietarios debe ser inteligente y respetuosa, no un envío masivo a cada número. Se filtran las audiencias, se verifican propietarios y teléfonos, y nadie recibe dos mensajes en la misma ventana."
      },
      {
        "title": "El cumplimiento es parte del producto",
        "body": "El consentimiento, las horas de silencio y las bajas están integrados, no añadidos después. Un mensaje que incumpliría una regla se bloquea en lugar de enviarse."
      },
      {
        "title": "Las personas mandan",
        "body": "La IA prepara y sugiere. Una persona aprueba cualquier cambio y confirma cada análisis antes de compartirlo."
      },
      {
        "title": "Cifras que se pueden rastrear",
        "body": "Cada cifra del panel abre a las personas que hay detrás, y un KPI Monitor comprueba cada número con la base de datos para detectar un recuento erróneo en lugar de fiarse de él."
      },
      {
        "title": "Honestos sobre lo que está construido",
        "body": "El software debe ganarse la confianza haciendo lo que dice, por eso describimos lo que está construido y decimos con claridad lo que viene."
      }
    ],
    "statusTitle": "Qué está construido y qué viene",
    "statusIntro": "Preferimos ser concretos a impresionar. Así están las cosas hoy.",
    "status": [
      {
        "label": "Disponible ahora",
        "items": [
          "Puntuación de leads, propietarios y teléfonos verificados, y campañas conformes de texto y correo",
          "Emparejamiento de Co-Host, tablero de pipeline y mapa en vivo, incorporación y firma electrónica",
          "Portal del propietario, tareas, alertas, Resumen Ejecutivo y KPI Monitor",
          "AVA, el asistente integrado",
          "Análisis de ruta dual con una pantalla de revisión donde una persona confirma la ruta de cada lead, y la vista en el panel de resultados y elegibilidad para alquilar",
          "Secuencias de lanzamiento programadas por correo y texto, con una persona que aprueba cada mensaje y con el envío bloqueado hasta completar una lista de cumplimiento"
        ]
      },
      {
        "label": "Planificado",
        "items": [
          "Enviar las secuencias de lanzamiento sin que una persona apruebe cada mensaje, cuando el paso de aprobación haya demostrado su valor"
        ]
      },
      {
        "label": "En exploración",
        "items": [
          "Asistencia robótica para tareas en la propiedad"
        ]
      }
    ],
    "whoTitle": "Para quién es AVYRO",
    "who": [
      {
        "title": "Operadores de alquiler vacacional y gestores de propiedades",
        "body": "Equipos que quieren encontrar propietarios, incorporarlos y gestionar propiedades desde un solo sistema."
      },
      {
        "title": "Propietarios que sopesan vender o alquilar",
        "body": "Con NAVEO Homes y NAVEO Stays, los propietarios ven ambas opciones antes de decidir."
      },
      {
        "title": "Corredores y agentes con licencia",
        "body": "Socios que quieren clientes que ya entienden la elegibilidad, la normativa y sus opciones."
      },
      {
        "title": "Equipos multimercado",
        "body": "Los planes Enterprise añaden consolidación multimercado, roles personalizados, registros de auditoría, SSO y acceso a la API."
      }
    ],
    "ctaTitle": "Mira cómo encaja en tu negocio",
    "ctaBody": "Cuéntanos cómo encuentras e incorporas propietarios hoy y te mostraremos dónde encaja AVYRO.",
    "demo": "Solicitar una demo",
    "sales": "Habla con ventas sobre Enterprise",
    "security": "Lee sobre seguridad"
  },
  demo: { h1: 'Solicitar una demo', sub: 'Cuéntanos un poco sobre tu negocio y cómo encuentras e incorporas propietarios hoy. Nos pondremos en contacto para organizar un recorrido en tu propio mercado.' },
  sales: { badge: 'Acceso completo a la plataforma', h1: 'Habla con ventas sobre Enterprise', sub: 'Enterprise es el único plan de AVYRO AI con acceso completo a todas las funciones: consolidación multimercado, el programa Co-Host completo, suite de IA completa, acceso a la API, integraciones personalizadas, SSO, registros de auditoría y soporte dedicado. Las asignaciones de leads y Co-Host se ajustan a la oferta disponible en tus mercados, así que dinos dónde operas.' },
  form: {
    firstName: 'Nombre', lastName: 'Apellido', workEmail: 'Correo de trabajo', company: 'Empresa', website: 'Sitio web de la empresa', properties: 'Número de propiedades gestionadas', team: 'Número de miembros del equipo',
    software: 'Software de alquiler vacacional / PMS actual', useCase: 'Caso de uso principal', volume: 'Volumen estimado de leads (por mes) y mercados', volumePlaceholder: 'p. ej., 1,500 leads al mes en 10 mercados', message: 'Mensaje',
    submit: 'Enviar', submitting: 'Enviando…', submitDemo: 'Solicitar una demo', submitEnterprise: 'Solicitar acceso Enterprise', required: 'Completa todos los campos obligatorios', error: 'No se pudo enviar tu solicitud. Inténtalo de nuevo.',
    thanks: 'Gracias, recibimos tu solicitud',
    thanksDemo: (e) => `Nos pondremos en contacto con ${e} en breve para organizar tu recorrido.`, thanksEnterprise: (e) => `Un miembro de nuestro equipo de ventas se pondrá en contacto con ${e} en breve para hablar de AVYRO AI Enterprise.`,
  },
};

const fr: PagesCopy = {
  product: {
    "kicker": "Produit",
    "h1": "Acquérez des propriétaires. Gérez les opérations. Grandissez en confiance.",
    "sub": "AVYRO AI n'est pas un channel manager. C'est la couche de croissance, d'intelligence et d'exploitation des entreprises de location saisonnière : les outils qui vous aident à trouver, qualifier, intégrer et gérer des biens.",
    "demo": "Demander une démo",
    "how": "Voir le fonctionnement",
    "pillars": [
      {
        "name": "Acquisition",
        "tagline": "Trouvez les propriétaires qui valent un appel, et contactez-les comme il se doit.",
        "items": [
          {
            "title": "Notation des leads",
            "body": "Chaque lead reçoit une note issue de signaux sur le bien, le marché et l'engagement, pour que votre équipe commence par les meilleures opportunités."
          },
          {
            "title": "Propriétaires et téléphones vérifiés",
            "body": "Les données du propriétaire et du contact sont enrichies et vérifiées ; les lignes fixes et les mauvais numéros sont écartés avant tout SMS."
          },
          {
            "title": "Campagnes SMS et e-mail conformes",
            "body": "Règles d'audience, heures de silence, gestion des désinscriptions et fenêtre anti-répétition sont intégrées. Les réponses sont lues et acheminées, et les appels peuvent être planifiés par SMS."
          },
          {
            "title": "Mise en relation Co-Host",
            "body": "Associez les annonces Airbnb et Vrbo aux propriétaires qui se trouvent derrière, grâce aux registres publics de licences."
          },
          {
            "title": "Vues pipeline et carte",
            "body": "Voyez chaque lead avancer dans vos étapes sur un tableau et sur une carte, avec attributions et relances au même endroit."
          },
          {
            "title": "Niveaux de leads haut de gamme",
            "body": "Des niveaux haut de gamme adaptés au marché et des vues rapides montrent quels logements de valeur poursuivre en premier, et lesquels sont prêts à recevoir un SMS maintenant."
          },
          {
            "title": "Skip tracing et enrichissement",
            "body": "Les noms, numéros de téléphone et adresses des propriétaires sont retrouvés et vérifiés à partir de vos sources de données activées, et le résultat est enregistré sur chaque lead. Tous les leads ne peuvent pas être retrouvés, et l'application l'indique."
          }
        ]
      },
      {
        "name": "Intelligence",
        "tagline": "Abordez chaque conversation préparé.",
        "items": [
          {
            "title": "Estimations de revenus",
            "body": "Une estimation par bien de ce qu'un logement pourrait rapporter en location saisonnière gérée, d'après les données de marché de sa zone."
          },
          {
            "title": "Analyse en parcours dual",
            "body": "Comparez une vente et une location temporaire pour un bien, l'éligibilité à la location courte durée étant vérifiée d'abord. Une personne confirme le parcours recommandé : Vente + Revenus temporaires, Louer pendant la préparation de la vente, Vente seule ou Sortie d'investisseur. Votre tableau de bord montre les résultats et l'éligibilité à la location sur l'ensemble de vos leads. Tous les chiffres sont des estimations illustratives, pas des offres ni des garanties."
          },
          {
            "title": "Veille réglementaire",
            "body": "Règles de location courte durée au niveau de la ville, tenues à jour, pour savoir si un bien vaut la peine d'être poursuivi avant d'appeler."
          },
          {
            "title": "Rapports sur les biens",
            "body": "Notation de la qualité de l'annonce et rapports sur les biens qui donnent à la conversation avec le propriétaire un point de départ concret."
          },
          {
            "title": "Recommandations confirmées par des personnes",
            "body": "Les analyses brouillon sont construites à partir des données du lead et une personne examine chacune : vérifier les données, voir les chiffres de vente et de location, obtenir un second avis IA facultatif, puis confirmer ou modifier le parcours avec une raison écrite."
          }
        ]
      },
      {
        "name": "Opérations",
        "tagline": "Intégrez les propriétaires et gardez l'activité en marche.",
        "items": [
          {
            "title": "Intégration et contrats",
            "body": "Listes d'intégration, modèles de contrat et flux DocuSign mènent un propriétaire du oui à la signature."
          },
          {
            "title": "Portail propriétaire",
            "body": "Les propriétaires voient l'avancement de leur intégration, leurs documents et leurs relevés au même endroit."
          },
          {
            "title": "Tâches, alertes et coordination",
            "body": "Tâches de suivi, alertes personnelles et coordination des interventions de ménage : rien n'attend qu'une personne s'en souvienne."
          },
          {
            "title": "Biens gérés et relevés propriétaires",
            "body": "Les fiches de biens et les relevés mensuels des propriétaires tiennent les comptes de chaque bien que vous gérez."
          },
          {
            "title": "Rotations et pointage du ménage",
            "body": "La planification des rotations et le pointage du ménage avec photos gardent chaque séjour prêt."
          }
        ]
      },
      {
        "name": "Supervision et équipe",
        "tagline": "Voyez toute l'activité et fiez-vous aux chiffres.",
        "items": [
          {
            "title": "Vue d'ensemble exécutive",
            "body": "Chaque panneau ouvre sur les personnes derrière le chiffre, pour que vous puissiez agir dessus."
          },
          {
            "title": "KPI Monitor",
            "body": "Vérifie chaque chiffre du tableau de bord avec la base de données et signale un total qui ne correspond pas, au lieu de s'y fier."
          },
          {
            "title": "État du système",
            "body": "Une page d'état en direct indique si la plateforme et ses flux de données sont en bonne santé."
          },
          {
            "title": "Team Chat",
            "body": "Gardez votre équipe alignée sans quitter la plateforme."
          },
          {
            "title": "Performance et coaching des agents",
            "body": "Voyez comment va chaque agent et où un coaching serait utile."
          },
          {
            "title": "Recrutement assisté par IA",
            "body": "Des entretiens structurés avec des candidats menés par l'IA et l'intelligence d'entretien vous aident à trouver qui mérite une conversation humaine."
          }
        ]
      },
      {
        "name": "AVA, votre assistante",
        "tagline": "Personne dans votre équipe ne reste bloqué.",
        "items": [
          {
            "title": "Des réponses sur chaque écran",
            "body": "AVA répond à partir de votre centre d'aide approuvé et des notes ajoutées par votre équipe, et vous dit clairement quand elle ne sait pas."
          },
          {
            "title": "Elle vous montre le chemin",
            "body": "Demandez où se trouve quelque chose : elle ouvre la page, la désigne dans le menu ou vous guide dans toute une catégorie du menu, élément par élément."
          },
          {
            "title": "Elle trouve et compte vos leads",
            "body": "Recherchez des leads, vérifiez les relances, recevez un point quotidien et consultez des totaux par étape, source, état ou résultat de skip trace, selon votre rôle."
          },
          {
            "title": "Elle n'agit qu'avec votre accord",
            "body": "Elle peut préparer une relance ou un changement d'étape, mais rien ne change tant que vous n'approuvez pas, et elle ne signale l'action comme faite qu'une fois enregistrée."
          },
          {
            "title": "Elle parle et écoute",
            "body": "Activez les réponses vocales et discutez, ou dites « Hey AVA ». Les sous-titres et la saisie fonctionnent toujours."
          }
        ]
      }
    ],
    "ctaTitle": "Voyez-le sur votre propre marché",
    "ctaBody": "Dites-nous comment vous trouvez et intégrez des propriétaires aujourd'hui, et nous vous montrerons où AVYRO s'intègre.",
    "dualTitle": "Analyse en parcours dual : quatre réponses possibles",
    "dualIntro": "Chaque bien est comparé de deux façons, une vente et une location temporaire, l'éligibilité à la location étant vérifiée d'abord. Le parcours recommandé est l'un de ces quatre, et une personne le confirme.",
    "dualLink": "Lire la méthodologie et un exemple détaillé",
    "complianceTitle": "La conformité fait partie du produit, elle n'est pas ajoutée après coup",
    "complianceIntro": "Le produit applique lui-même ces règles : elles ne dépendent pas de la mémoire de quelqu'un.",
    "compliance": [
      "Les SMS ne partent qu'entre 9 h et 20 h, dans le fuseau horaire du propriétaire.",
      "STOP, la désinscription et « ne pas contacter » mettent fin à une séquence et annulent tout ce qui attendait d'être envoyé.",
      "Personne ne reçoit deux SMS dans la même fenêtre, et les lignes fixes et numéros invalides sont écartés d'abord.",
      "Les e-mails de lancement programmés portent un lien de désinscription fonctionnel, le pied de page obligatoire et une adresse postale. Un message qui enfreindrait une règle est bloqué, pas envoyé.",
      "Les SMS exigent un consentement enregistré, avec sa date, sa source et le texte exact présenté.",
      "Une personne approuve chaque message de lancement programmé, et l'envoi reste bloqué tant qu'une liste de conformité n'est pas complète."
    ],
    "rolesTitle": "Ce que voit chaque personne",
    "roles": [
      {
        "title": "Administrateurs et propriétaires du compte",
        "body": "Paramètres, approbations, la Vue d'ensemble exécutive, le KPI Monitor, l'état du système, et les files de revue et d'approbation."
      },
      {
        "title": "Agents",
        "body": "Leurs leads, le tableau de pipeline et la carte, les tâches de suivi et la prospection, avec AVA pour répondre aux questions et ouvrir des pages."
      },
      {
        "title": "Propriétaires des logements",
        "body": "Un portail avec l'avancement de l'intégration, les documents et les relevés."
      }
    ],
    "accessTitle": "Offres, accès et intégrations",
    "accessBody": "Les offres évoluent selon les utilisateurs, les portefeuilles, les leads mensuels et l'usage de l'IA. Enterprise ajoute la consolidation multi-marchés, des rôles personnalisés, des journaux d'audit, le SSO, l'accès à l'API et des intégrations personnalisées. La signature électronique passe par DocuSign.",
    "plansLink": "Comparer les offres",
    "salesLink": "Parler aux ventes d'Enterprise",
    "faqTitle": "Questions sur le produit"
  },
  how: {
    "kicker": "Fonctionnement",
    "h1": "Trouvez. Intégrez. Exploitez. Développez.",
    "sub": "Un seul système, de la première liste de logements à un portefeuille en activité, avec AVA, votre assistante intégrée, pour vous montrer le chemin.",
    "step": "Étape",
    "anywhere": "À tout moment",
    "steps": [
      {
        "name": "Trouver",
        "body": "AVYRO construit votre pipeline de propriétaires à partir de données de biens et d'annonces, puis enrichit et note chaque lead. Les données de propriétaire et de téléphone sont vérifiées, les mauvais numéros écartés, et les leads qui valent un appel remontent en tête.",
        "points": [
          "Notation et priorisation des leads",
          "Données propriétaire et téléphone vérifiées",
          "Analyse vente ou location temporaire, avec l'éligibilité vérifiée d'abord",
          "Mise en relation Co-Host à partir des registres publics de licences"
        ],
        "control": "Votre équipe décide quels leads poursuivre. La note et les vérifications l'aident seulement à commencer par les meilleurs."
      },
      {
        "name": "Intégrer",
        "body": "Une prospection conforme par SMS et e-mail ouvre la conversation, les réponses sont lues et acheminées, et les appels sont planifiés par SMS. Quand un propriétaire dit oui, listes, contrats et DocuSign le mènent jusqu'à la signature.",
        "points": [
          "Campagnes avec heures de silence, désinscriptions et fenêtre anti-répétition",
          "Planification des appels par SMS",
          "Listes d'intégration et signature électronique"
        ],
        "control": "Les désinscriptions sont respectées automatiquement, et votre équipe décide qui est contacté et ce qui est proposé."
      },
      {
        "name": "Exploiter",
        "body": "Une fois le bien en ligne, tâches, alertes et outils de coordination font avancer le travail, et les propriétaires suivent leur progression dans un portail.",
        "points": [
          "Tâches de suivi et alertes personnelles",
          "Coordination du ménage et des interventions",
          "Portail propriétaire pour la progression et les documents"
        ],
        "control": "Votre équipe et le propriétaire font le travail et prennent les décisions. Les outils font en sorte que rien n'attende qu'on s'en souvienne."
      },
      {
        "name": "Développer",
        "body": "Voyez ce qui convertit réellement : l'entonnoir d'acquisition, la performance des agents et les données de marché, chaque chiffre étant relié aux personnes qui sont derrière.",
        "points": [
          "Entonnoir d'acquisition et résultats des campagnes",
          "Résultats du parcours dual et éligibilité à la location sur votre tableau de bord",
          "Performance et coaching des agents",
          "Veille de marché et réglementaire"
        ],
        "control": "Chaque chiffre ouvre sur les personnes qui sont derrière, pour que vous puissiez agir plutôt que simplement lire."
      },
      {
        "name": "Demander à AVA",
        "body": "À chaque étape, AVA est là. C'est l'assistante intégrée à chaque écran : elle répond aux questions d'usage, ouvre la page voulue, vous guide dans le menu, trouve leads et relances, et peut parler et écouter. Quand quelque chose doit changer, elle vous demande d'abord, et ne le signale comme fait que lorsque c'est vraiment le cas.",
        "points": [
          "Réponses issues de votre centre d'aide et des notes de votre équipe",
          "Ouvre des pages, les désigne et lance des visites guidées",
          "Disponible pour les administrateurs, propriétaires et agents, selon leur rôle"
        ],
        "control": "AVA demande avant de modifier quoi que ce soit, et ne signale l'action comme faite qu'une fois enregistrée."
      }
    ],
    "ctaTitle": "Envie de voir le flux avec vos données ?",
    "demo": "Demander une démo",
    "explore": "Explorer le produit",
    "controlLabel": "Vous gardez la main",
    "journeyTitle": "Un bien, du début à la fin",
    "journeyIntro": "Un parcours illustratif pour un seul logement. Les étapes que vous utilisez, et leur ordre, dépendent de votre activité.",
    "journey": [
      {
        "title": "Un lead est noté",
        "body": "Le bien entre dans votre pipeline et reçoit une note issue de signaux sur le bien, le marché et l'engagement.",
        "who": "avyro"
      },
      {
        "title": "Le propriétaire et le téléphone sont vérifiés",
        "body": "Les données du propriétaire et du contact sont enrichies et vérifiées. Les lignes fixes et les mauvais numéros sont écartés avant tout SMS.",
        "who": "avyro"
      },
      {
        "title": "Vente et location sont comparées",
        "body": "L'éligibilité à la location courte durée est vérifiée d'abord, puis une estimation de vente et une estimation de location temporaire sont préparées. Une personne examine et confirme le parcours recommandé.",
        "who": "together"
      },
      {
        "title": "La prospection ouvre la conversation",
        "body": "Un SMS ou un e-mail part dans les heures autorisées, avec les désinscriptions respectées et sans répétition dans la fenêtre.",
        "who": "together"
      },
      {
        "title": "Les réponses sont lues et acheminées",
        "body": "Les réponses sont lues et envoyées à la bonne personne, et un appel peut être planifié par SMS.",
        "who": "together"
      },
      {
        "title": "Le propriétaire dit oui",
        "body": "Listes, modèles de contrat et DocuSign mènent le propriétaire du oui à la signature. Pour une vente, une agence partenaire titulaire d'une licence représente le propriétaire.",
        "who": "team"
      },
      {
        "title": "Le bien est en activité",
        "body": "Tâches, alertes et coordination du ménage font avancer le travail, et le propriétaire suit la progression, les documents et les relevés dans le portail.",
        "who": "owner"
      }
    ],
    "actors": {
      "avyro": "AVYRO",
      "team": "Votre équipe",
      "together": "AVYRO + votre équipe",
      "owner": "Le propriétaire"
    },
    "autoTitle": "Ce qu'AVYRO fait pour vous",
    "auto": [
      "Note et enrichit chaque lead",
      "Écarte les lignes fixes et les mauvais numéros avant tout SMS",
      "Applique heures de silence, désinscriptions et fenêtre anti-répétition à chaque campagne",
      "Vérifie les chiffres du tableau de bord avec la base de données grâce au KPI Monitor"
    ],
    "peopleTitle": "Ce qui reste aux personnes",
    "people": [
      "Confirmer chaque recommandation de parcours dual avant de la partager avec un propriétaire",
      "Approuver toute modification qu'AVA prépare, comme une relance ou un changement d'étape",
      "Décider qui contacter et que proposer",
      "Représenter le propriétaire lors d'une vente, ce que fait une agence partenaire titulaire d'une licence"
    ],
    "faqTitle": "Questions fréquentes sur le déroulement",
    "faq": [
      {
        "q": "AVYRO est-il un channel manager ?",
        "a": "Non. AVYRO est la couche de croissance, d'intelligence et d'exploitation des entreprises de location saisonnière : trouver, qualifier, intégrer et gérer des biens."
      },
      {
        "q": "Et si un logement ne peut pas être loué en courte durée ?",
        "a": "L'éligibilité est vérifiée d'abord. Si la location n'est pas autorisée, par exemple à cause d'une règle de HOA, aucun revenu locatif n'est projeté et la réponse est Vente seule."
      },
      {
        "q": "Qui confirme le parcours recommandé ?",
        "a": "Une personne de votre équipe examine et confirme chaque recommandation avant son utilisation auprès d'un propriétaire. Tous les chiffres sont des estimations illustratives, pas des offres, des évaluations ni des garanties."
      },
      {
        "q": "Puis-je voir le déroulement sur mon propre marché ?",
        "a": "Oui. Demandez une démo, dites-nous comment vous trouvez et intégrez des propriétaires aujourd'hui, et nous parcourrons le déroulement avec votre marché."
      }
    ]
  },
  about: {
    "kicker": "À propos",
    "h1": "Une technologie conçue par des opérateurs, pour des opérateurs.",
    "sub": "AVYRO alimente la location saisonnière moderne, à commencer par {stays} et {homes}, et s'adresse aux opérateurs qui veulent grandir.",
    "whatTitle": "Ce que nous faisons",
    "whatBody": "AVYRO AI est la plateforme technologique et opérationnelle derrière une entreprise de location saisonnière : les systèmes qui trouvent les propriétaires, les qualifient, les intègrent et gèrent leurs biens. Nous créons les outils pour qu'une équipe le fasse avec moins de tâches fastidieuses et de meilleures informations. AVA, l'assistante intégrée à la plateforme, répond aux questions, ouvre la bonne page et guide les nouveaux collègues dans le menu.",
    "pillarsTitle": "Quatre choses que fait la plateforme",
    "pillars": [
      {
        "title": "Acquérir",
        "body": "Des leads de propriétaires notés, avec propriétaires et téléphones vérifiés, des campagnes SMS et e-mail conformes, la mise en relation Co-Host via les registres publics de licences, et un tableau de pipeline et une carte en direct."
      },
      {
        "title": "Comprendre",
        "body": "Estimations de revenus, veille sur la réglementation de la location courte durée, rapports sur les biens, et une analyse en parcours dual qui compare une vente et une location temporaire, l'éligibilité étant vérifiée d'abord."
      },
      {
        "title": "Exploiter",
        "body": "Listes d'intégration, modèles de contrat et signature électronique, un portail propriétaire avec relevés, tâches de suivi, alertes et coordination du ménage."
      },
      {
        "title": "Guider",
        "body": "AVA répond aux questions d'usage, ouvre la page voulue, trouve et compte les leads selon votre rôle, et demande votre accord avant de modifier quoi que ce soit."
      }
    ],
    "stays": "Notre relation avec NAVEO Stays",
    "staysP1": "{stays} est la place de marché grand public où les voyageurs réservent des logements de qualité et où les propriétaires se manifestent pour publier. Elle fonctionne sur AVYRO, ce qui en fait notre premier grand client et notre terrain d'essai. Chaque fonctionnalité est façonnée par la gestion d'une activité réelle. {homes}, qui accompagne les propriétaires dans la vente de leur logement, fonctionne lui aussi sur AVYRO.",
    "staysP2": "Les deux sont distincts volontairement. NAVEO Stays est la vitrine pour les voyageurs et les propriétaires. AVYRO AI est la plateforme des opérateurs et gestionnaires qui sont derrière, et elle est aussi conçue pour servir d'autres opérateurs.",
    "dualTitle": "Notre façon d'aborder la décision vendre ou louer",
    "dualBody": "La plupart des propriétaires se voient présenter une seule option. Nous réalisons deux estimations distinctes d'un bien, une vente et une location temporaire, et nous les comparons côte à côte. Aucune ne suppose que l'autre est juste, et chaque estimation indique ses hypothèses.",
    "dualPoints": [
      "L'éligibilité est vérifiée selon les règles locales de permis, de zonage et de HOA avant toute projection de revenus locatifs.",
      "L'estimation de vente indique les frais habituels et le produit net ; celle de location indique les charges d'exploitation et une fourchette allant d'un scénario prudent à un scénario favorable.",
      "Une personne examine et confirme chaque parcours recommandé (Vente + Revenus temporaires, Louer pendant la préparation de la vente, Vente seule ou Sortie d'investisseur) avant son utilisation auprès d'un propriétaire.",
      "La vente est confiée à une agence partenaire titulaire d'une licence. Les estimations sont illustratives ; ce ne sont ni des offres, ni des évaluations, ni des garanties."
    ],
    "dualLink": "Lire la méthodologie et un exemple détaillé",
    "believeTitle": "Ce en quoi nous croyons",
    "beliefs": [
      {
        "title": "Une prospection respectueuse",
        "body": "L'acquisition de propriétaires doit être intelligente et respectueuse, pas un envoi massif à chaque numéro. Les audiences sont filtrées, propriétaires et téléphones vérifiés, et personne ne reçoit deux messages dans la même fenêtre."
      },
      {
        "title": "La conformité fait partie du produit",
        "body": "Consentement, heures de silence et désinscriptions sont intégrés, pas ajoutés après coup. Un message qui enfreindrait une règle est bloqué plutôt qu'envoyé."
      },
      {
        "title": "Les personnes gardent la main",
        "body": "L'IA prépare et suggère. Une personne approuve toute modification et confirme chaque analyse avant qu'elle soit partagée."
      },
      {
        "title": "Des chiffres traçables",
        "body": "Chaque chiffre du tableau de bord ouvre sur les personnes qui sont derrière, et un KPI Monitor vérifie chaque nombre avec la base de données pour qu'un mauvais total soit repéré plutôt que cru."
      },
      {
        "title": "Honnêtes sur ce qui est construit",
        "body": "Un logiciel doit gagner la confiance en faisant ce qu'il dit ; nous décrivons donc ce qui est construit et disons clairement ce qui arrive."
      }
    ],
    "statusTitle": "Ce qui est construit, et la suite",
    "statusIntro": "Nous préférons être précis qu'impressionnants. Voici où en sont les choses aujourd'hui.",
    "status": [
      {
        "label": "Disponible maintenant",
        "items": [
          "Notation des leads, propriétaires et téléphones vérifiés, et campagnes SMS et e-mail conformes",
          "Mise en relation Co-Host, tableau de pipeline et carte en direct, intégration et signature électronique",
          "Portail propriétaire, tâches, alertes, Vue d'ensemble exécutive et KPI Monitor",
          "AVA, l'assistante intégrée",
          "Analyse en parcours dual avec un écran de revue où une personne confirme le parcours de chaque lead, et vue des résultats et de l'éligibilité à la location sur le tableau de bord",
          "Séquences de lancement programmées par e-mail et SMS, avec une personne qui approuve chaque message et un envoi bloqué tant qu'une liste de conformité n'est pas complète"
        ]
      },
      {
        "label": "Prévu",
        "items": [
          "Envoyer les séquences de lancement sans qu'une personne approuve chaque message, une fois l'étape d'approbation éprouvée"
        ]
      },
      {
        "label": "À l'étude",
        "items": [
          "Une assistance robotisée pour les tâches sur place"
        ]
      }
    ],
    "whoTitle": "À qui s'adresse AVYRO",
    "who": [
      {
        "title": "Opérateurs de location saisonnière et gestionnaires de biens",
        "body": "Des équipes qui veulent trouver des propriétaires, les intégrer et gérer des biens depuis un seul système."
      },
      {
        "title": "Propriétaires qui hésitent entre vendre et louer",
        "body": "Avec NAVEO Homes et NAVEO Stays, les propriétaires voient les deux options avant de décider."
      },
      {
        "title": "Courtiers et agents titulaires d'une licence",
        "body": "Des partenaires qui veulent des clients qui comprennent déjà l'éligibilité, la réglementation et leurs options."
      },
      {
        "title": "Équipes multi-marchés",
        "body": "Les offres Enterprise ajoutent la consolidation multi-marchés, des rôles personnalisés, des journaux d'audit, le SSO et l'accès à l'API."
      }
    ],
    "ctaTitle": "Voyez comment AVYRO s'intègre à votre activité",
    "ctaBody": "Dites-nous comment vous trouvez et intégrez des propriétaires aujourd'hui, et nous vous montrerons où AVYRO s'intègre.",
    "demo": "Demander une démo",
    "sales": "Parler aux ventes d'Enterprise",
    "security": "Lire notre approche de la sécurité"
  },
  demo: { h1: 'Demander une démo', sub: "Parlez-nous un peu de votre activité et de la façon dont vous trouvez et intégrez des propriétaires aujourd'hui. Nous vous contacterons pour organiser une présentation sur votre propre marché." },
  sales: { badge: 'Accès complet à la plateforme', h1: "Parlez aux ventes d'Enterprise", sub: "Enterprise est la seule offre AVYRO AI qui donne un accès complet à toutes les fonctionnalités : consolidation multi-marchés, programme Co-Host complet, suite d'IA complète, accès à l'API, intégrations personnalisées, SSO, journaux d'audit et support dédié. Les quotas de leads et de Co-Host sont calibrés sur l'offre disponible dans vos marchés ; dites-nous donc où vous opérez." },
  form: {
    firstName: 'Prénom', lastName: 'Nom', workEmail: 'E-mail professionnel', company: 'Entreprise', website: "Site web de l'entreprise", properties: 'Nombre de biens gérés', team: "Nombre de membres de l'équipe",
    software: 'Logiciel / PMS de location saisonnière actuel', useCase: "Cas d'usage principal", volume: 'Volume estimé de leads (par mois) et marchés', volumePlaceholder: 'p. ex. 1 500 leads par mois sur 10 marchés', message: 'Message',
    submit: 'Envoyer', submitting: 'Envoi…', submitDemo: 'Demander une démo', submitEnterprise: "Demander l'accès Enterprise", required: 'Veuillez remplir tous les champs obligatoires', error: "Impossible d'envoyer votre demande. Veuillez réessayer.",
    thanks: 'Merci, nous avons bien reçu votre demande',
    thanksDemo: (e) => `Nous vous contacterons à ${e} très bientôt pour organiser votre présentation.`, thanksEnterprise: (e) => `Un membre de notre équipe commerciale vous contactera à ${e} très bientôt pour parler d'AVYRO AI Enterprise.`,
  },
};

const zh: PagesCopy = {
  product: {
    "kicker": "产品",
    "h1": "获取房东。运营管理。自信扩张。",
    "sub": "AVYRO AI 不是渠道管理器。它是度假租赁业务的增长、智能和运营层：帮助您发现、筛选、接入并运营房产的工具。",
    "demo": "预约演示",
    "how": "了解工作原理",
    "pillars": [
      {
        "name": "获客",
        "tagline": "找到值得联系的房东，并以正确的方式触达。",
        "items": [
          {
            "title": "线索评分",
            "body": "每条线索都会根据房产、市场和互动信号获得评分，让您的团队从最佳机会开始。"
          },
          {
            "title": "已验证的房东和电话",
            "body": "房东和联系人数据经过补全和核查，座机和无效号码会在发送短信之前被剔除。"
          },
          {
            "title": "合规的短信和邮件活动",
            "body": "受众规则、静默时段、退订处理和防重复窗口均已内置。回复会被阅读并分派，通话时间也可通过短信预约。"
          },
          {
            "title": "Co-Host 匹配",
            "body": "通过公开的许可证记录，把 Airbnb 和 Vrbo 房源匹配到背后的房东。"
          },
          {
            "title": "管道与地图视图",
            "body": "在看板和地图上查看每条线索在各阶段的流转，分配和跟进集中在一处。"
          },
          {
            "title": "高端线索分级",
            "body": "结合市场的高端分级和快捷视图，显示应优先跟进哪些高价值房屋，以及哪些现在就可以发短信。"
          },
          {
            "title": "Skip trace 与信息补全",
            "body": "房东姓名、电话和地址会根据您启用的数据源进行追踪和核查，结果记录在每条线索上。并非每条线索都能被追踪到，应用会如实说明。"
          }
        ]
      },
      {
        "name": "智能",
        "tagline": "每次沟通都有备而来。",
        "items": [
          {
            "title": "收入估算",
            "body": "按房产估算一套房屋作为托管度假租赁可能带来的收入，使用其所在区域的市场数据。"
          },
          {
            "title": "双路径分析",
            "body": "对同一房产比较出售与临时租赁，并优先核查短租资格。由人工确认推荐路径：出售 + 临时收入、准备出售期间出租、仅出售或投资者退出。您的仪表板会显示所有线索的结果和租赁资格。所有数字均为示意性估算，不是报价或保证。"
          },
          {
            "title": "法规研究",
            "body": "城市级别的短租规则，持续更新，让您在打电话之前就知道一套房子值不值得跟进。"
          },
          {
            "title": "房产报告",
            "body": "房源质量评分和房产报告，为与房东的沟通提供具体的切入点。"
          },
          {
            "title": "由人工确认的推荐",
            "body": "草稿分析由线索数据生成，每一条都由人工审核：检查输入、查看出售和租赁数字、可选获取 AI 的第二意见，然后确认，或附上书面理由改选其他路径。"
          }
        ]
      },
      {
        "name": "运营",
        "tagline": "接入房东，让业务持续运转。",
        "items": [
          {
            "title": "接入与协议",
            "body": "接入清单、合同模板和 DocuSign 流程，带房东从同意走到签约。"
          },
          {
            "title": "房东门户",
            "body": "房东可在一处查看接入进度、文件和账单。"
          },
          {
            "title": "任务、提醒与协调",
            "body": "跟进任务、个人提醒和保洁工作协调，让事情不必依赖某个人去记住。"
          },
          {
            "title": "托管房产与房东账单",
            "body": "房产记录和每月房东账单，为您托管的每处房产记账。"
          },
          {
            "title": "换客与保洁签到",
            "body": "换客排期和带照片的保洁签到，让每次入住都准备就绪。"
          }
        ]
      },
      {
        "name": "监督与团队",
        "tagline": "看清整个运营，信任每个数字。",
        "items": [
          {
            "title": "高管总览",
            "body": "每个面板都能点开数字背后的人，让数字成为可以据此行动的依据。"
          },
          {
            "title": "KPI Monitor",
            "body": "将每个仪表板数字与数据库核对，发现统计不一致就会标记，而不是轻信。"
          },
          {
            "title": "系统状态",
            "body": "实时状态页显示平台及其数据源是否运行正常。"
          },
          {
            "title": "Team Chat",
            "body": "无需离开平台，就能让团队成员保持同步。"
          },
          {
            "title": "经纪人表现与辅导",
            "body": "查看每位经纪人的表现，以及哪里需要辅导。"
          },
          {
            "title": "AI 辅助招聘",
            "body": "结构化的 AI 候选人面试和面试洞察，帮助您找出值得进行真人沟通的人选。"
          }
        ]
      },
      {
        "name": "AVA，您的助手",
        "tagline": "团队里没有人会卡住。",
        "items": [
          {
            "title": "解答每个页面的问题",
            "body": "AVA 根据您批准的帮助中心和团队添加的备注作答，不知道时会明确告诉您。"
          },
          {
            "title": "为您指路",
            "body": "问她某个功能在哪里，她会打开页面、在菜单中指出，或带您逐项浏览整个菜单分类。"
          },
          {
            "title": "查找并统计线索",
            "body": "按您的角色权限搜索线索、检查跟进、获取每日简报，并按阶段、来源、州或 skip trace 结果查看数量。"
          },
          {
            "title": "只在您批准后行动",
            "body": "她可以准备一次跟进或阶段变更，但在您批准之前不会有任何改动，且只有保存之后才会报告已完成。"
          },
          {
            "title": "能说也能听",
            "body": "开启语音回复即可对话，或说「Hey AVA」。字幕和键入始终可用。"
          }
        ]
      }
    ],
    "ctaTitle": "在您自己的市场上体验",
    "ctaBody": "告诉我们您目前如何寻找和接入房东，我们将向您展示 AVYRO 的用武之地。",
    "dualTitle": "双路径分析：四种可能的答案",
    "dualIntro": "每处房产都会以两种方式比较：出售与临时租赁，并优先核查租赁资格。推荐路径是这四种之一，并由人工确认。",
    "dualLink": "阅读方法说明和示例演算",
    "complianceTitle": "合规是产品的一部分，而不是事后补上",
    "complianceIntro": "这些规则由产品自身执行，不依赖于某个人记得去做。",
    "compliance": [
      "短信只会在房东所在时区的上午 9 点到晚上 8 点之间发出。",
      "STOP、退订和「请勿联系」会终止序列，并取消所有待发送的内容。",
      "同一时段内不会向同一个人发两次短信，座机和无效号码会先被剔除。",
      "定时的启动邮件带有可用的退订链接、必需的页脚和邮寄地址。会违反规则的消息会被拦截，而不是发出。",
      "短信需要有记录的同意，包括其日期、来源和所展示的确切文字。",
      "每条定时启动消息都由人工批准，在合规清单完成之前禁止发送。"
    ],
    "rolesTitle": "每个人看到什么",
    "roles": [
      {
        "title": "管理员和账户所有者",
        "body": "设置、审批、高管总览、KPI Monitor、系统状态，以及审核和审批队列。"
      },
      {
        "title": "经纪人",
        "body": "他们的线索、管道看板和地图、跟进任务和触达，并有 AVA 解答问题和打开页面。"
      },
      {
        "title": "房东",
        "body": "一个显示接入进度、文件和账单的门户。"
      }
    ],
    "accessTitle": "套餐、访问权限与集成",
    "accessBody": "套餐按用户数、房产组合数、每月线索量和 AI 使用量扩展。Enterprise 增加多市场汇总、自定义角色、审计日志、SSO、API 访问和定制集成。电子签名通过 DocuSign 完成。",
    "plansLink": "比较套餐",
    "salesLink": "就 Enterprise 联系销售",
    "faqTitle": "产品常见问题"
  },
  how: {
    "kicker": "工作原理",
    "h1": "发现。接入。运营。增长。",
    "sub": "从第一份房屋清单到运转中的房产组合，一个系统全程覆盖，内置助手 AVA 为您指路。",
    "step": "步骤",
    "anywhere": "随时",
    "steps": [
      {
        "name": "发现",
        "body": "AVYRO 根据房产和房源数据建立您的房东管道，然后补全并为每条线索评分。房东和电话数据经过验证，无效号码被剔除，值得一打的线索排在最前面。",
        "points": [
          "线索评分与优先级排序",
          "已验证的房东和电话数据",
          "出售与临时租赁分析，并优先核查租赁资格",
          "基于公开许可证记录的 Co-Host 匹配"
        ],
        "control": "由您的团队决定跟进哪些线索。评分和核查只是帮助从最好的线索开始。"
      },
      {
        "name": "接入",
        "body": "合规的短信和邮件触达开启对话，回复被阅读并分派，通话通过短信预约。房东同意后，清单、协议和 DocuSign 带他们走到签约。",
        "points": [
          "带静默时段、退订和防重复窗口的活动",
          "通过短信预约通话",
          "接入清单和电子签名"
        ],
        "control": "退订会被自动遵守，由您的团队决定联系谁、提供什么。"
      },
      {
        "name": "运营",
        "body": "房产上线后，任务、提醒和协调工具让工作持续推进，房东可在门户中查看进度。",
        "points": [
          "跟进任务和个人提醒",
          "保洁和工作协调",
          "用于进度和文件的房东门户"
        ],
        "control": "由您的团队和房东完成工作并做出决定。这些工具确保不会有事情因为谁忘了而被搁置。"
      },
      {
        "name": "增长",
        "body": "看清真正带来转化的是什么：获客漏斗、经纪人表现和市场数据，每个数字都能追溯到背后的人。",
        "points": [
          "获客漏斗和活动结果",
          "仪表板上的双路径结果和租赁资格",
          "经纪人表现与辅导",
          "市场和法规智能"
        ],
        "control": "每个数字都能点开背后的人，让您可以据此行动，而不只是阅读。"
      },
      {
        "name": "问问 AVA",
        "body": "每一步都有 AVA。她是内置在每个页面里的助手：解答操作问题、打开您需要的页面、带您浏览菜单、查找线索和跟进，还能说话和倾听。需要改动时她会先征求您的同意，只有真正完成才会报告已完成。",
        "points": [
          "依据您的帮助中心和团队备注作答",
          "打开页面、指出位置并进行引导式导览",
          "管理员、所有者和经纪人均可按其角色使用"
        ],
        "control": "AVA 在改动任何内容之前都会先询问，并且只有保存之后才会报告已完成。"
      }
    ],
    "ctaTitle": "想用您的数据看看整个流程吗？",
    "demo": "预约演示",
    "explore": "探索产品",
    "controlLabel": "由您掌控",
    "journeyTitle": "一处房产，从头到尾",
    "journeyIntro": "一套房屋的示意流程。您使用哪些步骤、按什么顺序，取决于您的业务。",
    "journey": [
      {
        "title": "线索获得评分",
        "body": "房产进入您的管道，并根据房产、市场和互动信号获得评分。",
        "who": "avyro"
      },
      {
        "title": "核查房东和电话",
        "body": "房东和联系人数据经过补全和验证。座机和无效号码会在发送短信之前被剔除。",
        "who": "avyro"
      },
      {
        "title": "比较出售与租赁",
        "body": "先核查短租资格，然后准备出售估算和临时租赁估算。由人工审核并确认推荐路径。",
        "who": "together"
      },
      {
        "title": "触达开启对话",
        "body": "短信或邮件在允许的时段内发出，遵守退订，并且在窗口期内不重复发送。",
        "who": "together"
      },
      {
        "title": "阅读并分派回复",
        "body": "回复会被阅读并发送给合适的人，通话可通过短信预约。",
        "who": "together"
      },
      {
        "title": "房东同意",
        "body": "清单、合同模板和 DocuSign 带房东从同意走到签约。如果是出售，由持牌合作经纪公司代表房东。",
        "who": "team"
      },
      {
        "title": "房产投入运营",
        "body": "任务、提醒和保洁协调让工作持续推进，房东可在门户中查看进度、文件和账单。",
        "who": "owner"
      }
    ],
    "actors": {
      "avyro": "AVYRO",
      "team": "您的团队",
      "together": "AVYRO + 您的团队",
      "owner": "房东"
    },
    "autoTitle": "AVYRO 为您做的事",
    "auto": [
      "为每条线索评分并补全信息",
      "在发送短信之前剔除座机和无效号码",
      "对每个活动应用静默时段、退订和防重复窗口",
      "通过 KPI Monitor 将仪表板数字与数据库核对"
    ],
    "peopleTitle": "仍由人来负责的事",
    "people": [
      "在与房东分享之前，确认每条双路径推荐",
      "批准 AVA 准备的任何改动，例如跟进或阶段变更",
      "决定联系谁、提供什么",
      "在出售中代表房东，这由持牌合作经纪公司负责"
    ],
    "faqTitle": "关于流程的常见问题",
    "faq": [
      {
        "q": "AVYRO 是渠道管理器吗？",
        "a": "不是。AVYRO 是度假租赁业务的增长、智能和运营层：发现、筛选、接入并运营房产。"
      },
      {
        "q": "如果房屋不能短租怎么办？",
        "a": "先核查资格。如果不允许出租，例如受 HOA 规定限制，就不会预测租赁收入，答案是仅出售。"
      },
      {
        "q": "谁来确认推荐路径？",
        "a": "您团队中的一位成员会审核并确认每条推荐，然后才用于房东。所有数字均为示意性估算，不是报价、评估或保证。"
      },
      {
        "q": "我能在自己的市场上看到这个流程吗？",
        "a": "可以。预约演示，告诉我们您目前如何寻找和接入房东，我们会结合您的市场演示整个流程。"
      }
    ]
  },
  about: {
    "kicker": "关于",
    "h1": "由运营者打造，为运营者服务的技术。",
    "sub": "AVYRO 驱动现代度假租赁运营，从 {stays} 和 {homes} 开始，专为想要成长的运营者打造。",
    "whatTitle": "我们做什么",
    "whatBody": "AVYRO AI 是度假租赁业务背后的技术与运营平台：负责寻找房东、筛选、接入并运营其房产的系统。我们打造这些工具，让团队用更少的琐事、更好的信息完成这些工作。平台内置的助手 AVA 可以回答问题、打开正确的页面，并带新同事熟悉菜单。",
    "pillarsTitle": "平台的四项能力",
    "pillars": [
      {
        "title": "获客",
        "body": "带评分的房东线索，房东和电话经过验证；合规的短信和邮件活动；基于公开许可证记录的 Co-Host 匹配；以及实时的管道看板和地图。"
      },
      {
        "title": "洞察",
        "body": "收入估算、短租法规研究、房产报告，以及比较出售与临时租赁的双路径分析，并优先核查资格。"
      },
      {
        "title": "运营",
        "body": "接入清单、合同模板和电子签名，带账单的房东门户，跟进任务、提醒和保洁协调。"
      },
      {
        "title": "指引",
        "body": "AVA 解答操作问题、打开您需要的页面、按您的角色权限查找并统计线索，并在改动任何内容之前征求您的同意。"
      }
    ],
    "stays": "我们与 NAVEO Stays 的关系",
    "staysP1": "{stays} 是面向消费者的市场，旅客在这里预订高品质房屋，房东在这里表达挂牌意愿。它运行在 AVYRO 上，因此是我们的第一个重要客户和试验场。每项功能都由真实运营塑造。{homes} 协助房东完成房屋出售，同样运行在 AVYRO 上。",
    "staysP2": "两者有意保持区分。NAVEO Stays 是面向旅客和房东的门面。AVYRO AI 是背后运营者和管理者使用的平台，也同样为其他运营者而打造。",
    "dualTitle": "我们如何看待「出售还是出租」的决定",
    "dualBody": "大多数房东只会看到一个选项。我们对一处房产分别做两项估算，一项出售、一项临时租赁，并排比较。两者都不假定对方正确，每项估算都会列出其假设。",
    "dualPoints": [
      "在预测任何租赁收入之前，先对照当地许可、分区和 HOA 规则核查资格。",
      "出售估算显示常规销售成本和净收益；租赁估算显示运营成本，以及从谨慎情景到乐观情景的区间。",
      "每条推荐路径（出售 + 临时收入、准备出售期间出租、仅出售或投资者退出）在用于房东之前，都由人工审核并确认。",
      "出售由持牌合作经纪公司负责。估算仅供示意，不是报价、评估或保证。"
    ],
    "dualLink": "阅读方法说明和示例演算",
    "believeTitle": "我们的信念",
    "beliefs": [
      {
        "title": "尊重对方的触达",
        "body": "获取房东应当智能而尊重对方，而不是向每个号码群发。受众会被筛选，房东和电话经过验证，同一时段内不会重复发送。"
      },
      {
        "title": "合规是产品的一部分",
        "body": "同意、静默时段和退订都是内置的，而不是事后补上的。会违反规则的消息会被拦截，而不是发出。"
      },
      {
        "title": "由人来把关",
        "body": "AI 负责准备和建议。任何改动都由人批准，每项分析在分享之前都由人确认。"
      },
      {
        "title": "数字可追溯",
        "body": "仪表板上的每个数字都能点开背后的人，KPI Monitor 还会将每个数字与数据库核对，让错误的统计被发现而不是被轻信。"
      },
      {
        "title": "如实说明已完成的内容",
        "body": "软件应当靠说到做到来赢得信任，所以我们如实描述已经完成的内容，并明确说明接下来的计划。"
      }
    ],
    "statusTitle": "已完成的内容和接下来的计划",
    "statusIntro": "我们宁愿说得具体，也不求显得出众。以下是目前的情况。",
    "status": [
      {
        "label": "现已可用",
        "items": [
          "线索评分、已验证的房东和电话，以及合规的短信和邮件活动",
          "Co-Host 匹配、实时管道看板和地图、接入和电子签名",
          "房东门户、任务、提醒、高管总览和 KPI Monitor",
          "内置助手 AVA",
          "双路径分析，配有由人工逐条确认线索路径的审核页面，以及仪表板上的结果和租赁资格视图",
          "定时的启动邮件和短信序列：每条消息由人工批准，且在合规清单完成之前禁止发送"
        ]
      },
      {
        "label": "计划中",
        "items": [
          "待审批环节证明可靠后，无需逐条人工批准即可发送启动序列"
        ]
      },
      {
        "label": "探索中",
        "items": [
          "用于现场任务的机器人辅助"
        ]
      }
    ],
    "whoTitle": "AVYRO 适合谁",
    "who": [
      {
        "title": "度假租赁运营者和物业管理者",
        "body": "希望在一个系统中寻找房东、接入并运营房产的团队。"
      },
      {
        "title": "在出售与出租之间权衡的房东",
        "body": "通过 NAVEO Homes 和 NAVEO Stays，房东在做决定之前能看到两种选择。"
      },
      {
        "title": "持牌经纪人和代理",
        "body": "希望客户已经了解资格、法规和自身选择的合作伙伴。"
      },
      {
        "title": "多市场团队",
        "body": "Enterprise 套餐增加多市场汇总、自定义角色、审计日志、SSO 和 API 访问。"
      }
    ],
    "ctaTitle": "看看它如何适配您的业务",
    "ctaBody": "告诉我们您目前如何寻找和接入房东，我们将向您展示 AVYRO 的用武之地。",
    "demo": "预约演示",
    "sales": "就 Enterprise 联系销售",
    "security": "了解安全"
  },
  demo: { h1: '预约演示', sub: '请简单介绍您的业务，以及您目前如何寻找和接入房东。我们会联系您，在您自己的市场上安排一次演示。' },
  sales: { badge: '完整平台访问权限', h1: '就 Enterprise 与销售团队沟通', sub: 'Enterprise 是 AVYRO AI 中唯一可使用全部功能的套餐：多市场汇总、完整的 Co-Host 计划、完整 AI 套件、API 访问、定制集成、SSO、审计日志和专属支持。线索和 Co-Host 额度按您所在市场的实际供给来确定，因此请告诉我们您在哪里运营。' },
  form: {
    firstName: '名', lastName: '姓', workEmail: '工作邮箱', company: '公司', website: '公司网站', properties: '管理的房产数量', team: '团队成员数量',
    software: '当前使用的度假租赁软件 / PMS', useCase: '主要使用场景', volume: '预计每月线索量及市场', volumePlaceholder: '例如：10 个市场每月 1,500 条线索', message: '留言',
    submit: '提交', submitting: '提交中…', submitDemo: '预约演示', submitEnterprise: '申请 Enterprise 访问', required: '请填写所有必填项', error: '无法提交您的请求，请重试。',
    thanks: '谢谢，我们已收到您的请求',
    thanksDemo: (e) => `我们会尽快联系 ${e}，安排您的演示。`, thanksEnterprise: (e) => `我们的销售团队成员会尽快联系 ${e}，讨论 AVYRO AI Enterprise。`,
  },
};

export const PAGES_COPY: Record<LangCode, PagesCopy> = { en, es, fr, zh };
