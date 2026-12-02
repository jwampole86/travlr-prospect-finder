import type { LangCode } from './languages';
import type { DualPath } from '@/lib/dualAnalysis/pathRecommendation';

/**
 * Marketing copy for the dual-path analysis in English and Spanish. One terminology list is used on every page: "ruta dual", "análisis dual",
 * "alquiler temporal" for the flexible window, "alquiler a corto plazo" only for traditional short-term-rental eligibility.
 * French and Chinese fall back to English until they are translated. A native Spanish reviewer should do a final pass.
 */
export type DualLang = LangCode;
export const dualLang = (lang: LangCode): DualLang => lang;

export const PATH_NAMES: Record<DualLang, Record<DualPath, string>> = {
  en: { sell_only: 'Sell only', sell_earn: 'Sell + Earn', rent_then_list: 'Rent while preparing to list', investor_exit: 'Investor exit' },
  es: { sell_only: 'Venta únicamente', sell_earn: 'Venta + Ingresos temporales', rent_then_list: 'Alquilar mientras se prepara la venta', investor_exit: 'Salida de inversor' },
  fr: { sell_only: 'Vente seule', sell_earn: 'Vente + Revenus temporaires', rent_then_list: 'Louer pendant la préparation de la vente', investor_exit: "Sortie d'investisseur" },
  zh: { sell_only: '仅出售', sell_earn: '出售 + 临时收入', rent_then_list: '准备出售期间出租', investor_exit: '投资者退出' },
};

export const HERO_COPY: Record<DualLang, { headline: [string, string]; sub: string; dual: string; methodology: string; plans: string; how: string }> = {
  en: {
    headline: ['The Operating System for', 'Property Acquisition and Management.'],
    sub: 'AVYRO AI helps you find high-value homeowners, match them to the right outcome (management, sale, or both), and run the workflows that follow, all in one system of record.',
    dual: 'A sale analysis and a temporary rental analysis, run separately and compared side by side, so you see both paths clearly before deciding.',
    methodology: 'See the methodology', plans: 'View Plans', how: 'See how it works',
  },
  es: {
    headline: ['El sistema operativo para', 'la adquisición y gestión de propiedades.'],
    sub: 'AVYRO AI te ayuda a encontrar propietarios de alto valor, asignarlos al resultado adecuado (gestión, venta o ambos) y ejecutar los flujos de trabajo que siguen, todo en un solo sistema de registro.',
    dual: 'Un análisis de venta y un análisis de alquiler temporal, ejecutados por separado y comparados lado a lado, para que veas ambas rutas con claridad antes de decidir.',
    methodology: 'Ver la metodología', plans: 'Ver planes', how: 'Descubre cómo funciona',
  },
  fr: {
    headline: ["Le système d'exploitation pour", "l'acquisition et la gestion de biens immobiliers."],
    sub: "AVYRO AI vous aide à trouver des propriétaires à forte valeur, à les associer au bon résultat (gestion, vente ou les deux) et à exécuter les flux de travail qui suivent, le tout dans un seul système de référence.",
    dual: "Une analyse de vente et une analyse de location temporaire, menées séparément et comparées côte à côte, pour voir clairement les deux parcours avant de décider.",
    methodology: 'Voir la méthodologie', plans: 'Voir les offres', how: 'Découvrir le fonctionnement',
  },
  zh: {
    headline: ['房产获取与管理的', '操作系统。'],
    sub: 'AVYRO AI 帮助您找到高价值房东，将他们匹配到合适的结果（管理、出售或两者兼顾），并在同一个记录系统中完成后续的全部工作流程。',
    dual: '销售分析与临时租赁分析分别独立进行，并排比较，让您在做决定之前清楚看到两条路径。',
    methodology: '查看方法说明', plans: '查看套餐', how: '了解工作原理',
  },
};

export interface DualSectionCopy {
  kicker: string; title: string; intro: string;
  saleTitle: string; rentalTitle: string; inputs: string; outputs: string;
  saleInputs: string[]; saleOutputs: string[]; rentalInputs: string[]; rentalOutputs: string[];
  pathTitle: string; pathCol: string; whenCol: string; pathWhen: Record<DualPath, string>; reviewed: string;
  examplesTitle: string; examplesNote: (rate: number, months: number, nights: number) => string;
  ex1Title: string; ex1Sub: string; ex2Title: string; ex2Sub: string;
  value: string; sellingCosts: string; netProceeds: string; rentalGross: (occ: number, adr: number) => string; opCosts: string; netTemporary: string;
  eligibility: string; notEligibleHoa: string; netTemporaryIncome: string; recommendation: string; sellEarnWord: string; sellOnlyWord: string;
  sensTitle: string; sensIntro: (be: number) => string; sensCols: string[]; scenarios: Record<string, string>; sensNote: string;
  disclaimer: string;
}

const en: DualSectionCopy = {
  kicker: 'Transparent Dual Analysis', title: 'See both paths before you decide.',
  intro: "AVYRO AI runs a sales analysis and a temporary rental analysis independently, then recommends the path that fits the property, local rules, and the owner's timeline. Neither analysis assumes the other is correct, and every estimate lists its key assumptions.",
  saleTitle: 'Sales analysis', rentalTitle: 'Temporary rental / management analysis', inputs: 'Inputs', outputs: 'Outputs',
  saleInputs: ['Property attributes and condition indicators', 'Recent comparable sales and active listings', 'Local market velocity and days-on-market trends', 'Typical selling costs'],
  saleOutputs: ['Estimated market value range and comps summary', 'Estimated time-to-offer range', 'Projected net proceeds after typical selling costs'],
  rentalInputs: ['Property attributes and short-term rental suitability', 'Market occupancy and average daily rate ranges for similar properties', 'Local regulatory status: permit, zoning and HOA', 'Operating costs: management, cleaning, utilities, supplies, reserves', 'Sale-timeline constraints, including showings and handover'],
  rentalOutputs: ['Eligibility: eligible, not eligible, or conditional', 'Projected gross revenue range and estimated operating costs', 'Projected net temporary income for the relevant window', 'Key assumptions and major sensitivities'],
  pathTitle: 'How the path is recommended', pathCol: 'Path', whenCol: 'When it is recommended',
  pathWhen: {
    sell_only: 'Rental is not eligible, or the owner needs an unencumbered sale.',
    sell_earn: 'Eligible, operationally ready, and projected net income is positive during the sale window.',
    rent_then_list: 'A longer timeline allows bookings before active showings begin.',
    investor_exit: 'The property suits buyers seeking an income-producing asset (full disclosure provided).',
  },
  reviewed: 'Recommendations are generated by AVYRO AI and reviewed before any partner introduction.',
  examplesTitle: 'Worked examples', examplesNote: (rate, months, nights) => `Illustrative only. Sale costs are assumed at ${rate}% of value, and rental figures cover a ${months}-month (${nights}-night) window.`,
  ex1Title: 'Example 1: Eligible, "Sell + Earn"', ex1Sub: '3-bedroom home, 4-month expected sale window', ex2Title: 'Example 2: Not eligible, "Sell only"', ex2Sub: 'Condo with an HOA short-term rental prohibition',
  value: 'Estimated value (midpoint)', sellingCosts: 'Typical selling costs', netProceeds: 'Estimated net proceeds',
  rentalGross: (occ, adr) => `Rental gross (${occ}% occupancy × $${adr} ADR)`, opCosts: 'Operating costs (management, cleaning, utilities, reserves)', netTemporary: 'Estimated net temporary income',
  eligibility: 'Rental eligibility', notEligibleHoa: 'Not eligible (HOA rules)', netTemporaryIncome: 'Net temporary income', recommendation: 'Recommendation:', sellEarnWord: 'Sell + Earn', sellOnlyWord: 'Sell only',
  sensTitle: 'Sensitivity: how the rental number moves', sensIntro: (be) => `Sale estimates are anchored by comps and typical costs. Temporary rental income is more variable, so Example 1 is re-run with the key assumptions moved. Break-even occupancy at the base ADR and costs is about ${be}%.`,
  sensCols: ['Scenario', 'Occupancy', 'ADR', 'Operating costs', 'Net income', 'vs. base'],
  scenarios: { Base: 'Base', 'Lower occupancy': 'Lower occupancy', 'Lower ADR': 'Lower ADR', 'Higher expenses': 'Higher expenses', 'Combined downside': 'Combined downside', Upside: 'Upside' },
  sensNote: 'Operating costs are held at the stated amount in each scenario. A property that is positive in the base case but turns negative under a modest decline is a higher-risk "Sell + Earn" candidate.',
  disclaimer: 'Estimates are illustrative and based on market data and stated assumptions. They are not offers to rent, appraisals, or guarantees of income or sale price. Actual results depend on demand, pricing, local regulations, operating costs, and the sale timeline. AVYRO AI does not provide brokerage, legal, tax, or investment advice. Representation is handled by licensed partner brokerages.',
};

const es: DualSectionCopy = {
  kicker: 'Análisis dual transparente', title: 'Conoce tus opciones antes de decidir.',
  intro: 'AVYRO AI ejecuta un análisis de venta y un análisis de alquiler temporal de forma independiente y luego recomienda la ruta que se ajusta a la propiedad, a las reglas locales y al calendario del propietario. Ningún análisis da por correcto al otro, y cada estimación indica sus supuestos clave.',
  saleTitle: 'Análisis de venta', rentalTitle: 'Análisis de alquiler temporal / gestión', inputs: 'Datos de entrada', outputs: 'Resultados',
  saleInputs: ['Características de la propiedad e indicadores de su estado', 'Ventas comparables recientes y anuncios activos', 'Velocidad del mercado local y tendencias de días en el mercado', 'Costos de venta típicos'],
  saleOutputs: ['Rango estimado de valor de mercado y resumen de comparables', 'Rango estimado de tiempo hasta recibir una oferta', 'Ingresos netos proyectados después de los costos de venta típicos'],
  rentalInputs: ['Características de la propiedad y su idoneidad para alquiler a corto plazo', 'Rangos de ocupación y tarifa diaria promedio de propiedades similares', 'Situación regulatoria local: permiso, zonificación y HOA', 'Costos operativos: administración, limpieza, servicios, suministros y reservas', 'Restricciones del calendario de venta, incluidas las visitas y la entrega'],
  rentalOutputs: ['Elegibilidad: elegible, no elegible o condicional', 'Rango proyectado de ingresos brutos y costos operativos estimados', 'Ingreso neto temporal proyectado para el periodo correspondiente', 'Supuestos clave y principales sensibilidades'],
  pathTitle: 'Cómo se recomienda la ruta', pathCol: 'Ruta', whenCol: 'Cuándo se recomienda',
  pathWhen: {
    sell_only: 'El alquiler no es elegible, o el propietario necesita una venta sin gravámenes.',
    sell_earn: 'Es elegible, está lista para operar y el ingreso neto proyectado es positivo durante el periodo de venta.',
    rent_then_list: 'Un plazo más largo permite reservas antes de que empiecen las visitas.',
    investor_exit: 'La propiedad conviene a compradores que buscan un activo que genere ingresos (con divulgación completa).',
  },
  reviewed: 'Las recomendaciones las genera AVYRO AI y se revisan antes de cualquier presentación a un socio.',
  examplesTitle: 'Ejemplos resueltos', examplesNote: (rate, months, nights) => `Solo ilustrativo. Los costos de venta se suponen en ${rate}% del valor, y las cifras de alquiler cubren un periodo de ${months} meses (${nights} noches).`,
  ex1Title: 'Ejemplo 1: Elegible, "Venta + Ingresos temporales"', ex1Sub: 'Casa de 3 habitaciones, periodo de venta esperado de 4 meses', ex2Title: 'Ejemplo 2: No elegible, "Venta únicamente"', ex2Sub: 'Condominio con prohibición de alquiler a corto plazo por la HOA',
  value: 'Valor estimado (punto medio)', sellingCosts: 'Costos de venta típicos', netProceeds: 'Ingresos netos estimados',
  rentalGross: (occ, adr) => `Ingresos brutos por alquiler (${occ}% de ocupación × $${adr} de tarifa diaria)`, opCosts: 'Costos operativos (administración, limpieza, servicios, reservas)', netTemporary: 'Ingreso neto temporal estimado',
  eligibility: 'Elegibilidad para alquiler', notEligibleHoa: 'No elegible (reglas de la HOA)', netTemporaryIncome: 'Ingreso neto temporal', recommendation: 'Recomendación:', sellEarnWord: 'Venta + Ingresos temporales', sellOnlyWord: 'Venta únicamente',
  sensTitle: 'Sensibilidad: cómo se mueve la cifra del alquiler', sensIntro: (be) => `Las estimaciones de venta se apoyan en comparables y costos típicos. El ingreso por alquiler temporal varía más, por eso el Ejemplo 1 se recalcula moviendo los supuestos clave. La ocupación de equilibrio con la tarifa diaria y los costos base es de aproximadamente ${be}%.`,
  sensCols: ['Escenario', 'Ocupación', 'Tarifa diaria', 'Costos operativos', 'Ingreso neto', 'vs. base'],
  scenarios: { Base: 'Base', 'Lower occupancy': 'Menor ocupación', 'Lower ADR': 'Menor tarifa diaria', 'Higher expenses': 'Mayores gastos', 'Combined downside': 'Escenario adverso combinado', Upside: 'Optimista' },
  sensNote: 'Los costos operativos se mantienen en el monto indicado en cada escenario. Una propiedad positiva en el caso base que se vuelve negativa ante una caída moderada es una candidata de mayor riesgo para "Venta + Ingresos temporales".',
  disclaimer: 'Las estimaciones son ilustrativas y se basan en datos de mercado y en los supuestos indicados. No son ofertas de alquiler, tasaciones ni garantías de ingresos o de precio de venta. Los resultados reales dependen de la demanda, los precios, las regulaciones locales, los costos operativos y el calendario de venta. AVYRO AI no ofrece asesoría de corretaje, legal, fiscal ni de inversión. La representación está a cargo de corredurías asociadas con licencia.',
};

const fr: DualSectionCopy = {
  kicker: 'Analyse duale transparente', title: 'Voyez les deux parcours avant de décider.',
  intro: "AVYRO AI réalise une analyse de vente et une analyse de location temporaire de façon indépendante, puis recommande le parcours adapté au bien, aux règles locales et au calendrier du propriétaire. Aucune analyse ne suppose que l'autre est correcte, et chaque estimation indique ses hypothèses clés.",
  saleTitle: 'Analyse de vente', rentalTitle: 'Analyse de location temporaire / gestion', inputs: 'Données', outputs: 'Résultats',
  saleInputs: ["Caractéristiques du bien et indicateurs d'état", 'Ventes comparables récentes et annonces actives', 'Dynamique du marché local et tendances de durée de mise en vente', 'Frais de vente habituels'],
  saleOutputs: ['Fourchette de valeur marchande estimée et synthèse des comparables', "Fourchette estimée du délai avant une offre", 'Produit net projeté après les frais de vente habituels'],
  rentalInputs: ['Caractéristiques du bien et adéquation à la location courte durée', "Fourchettes de taux d'occupation et de tarif quotidien moyen de biens similaires", 'Situation réglementaire locale : permis, zonage et copropriété (HOA)', "Charges d'exploitation : gestion, ménage, services, fournitures, réserves", 'Contraintes du calendrier de vente, dont les visites et la remise des clés'],
  rentalOutputs: ['Éligibilité : éligible, non éligible ou conditionnelle', "Fourchette de revenus bruts projetés et charges d'exploitation estimées", 'Revenu net temporaire projeté pour la période concernée', 'Hypothèses clés et principales sensibilités'],
  pathTitle: 'Comment le parcours est recommandé', pathCol: 'Parcours', whenCol: 'Quand il est recommandé',
  pathWhen: {
    sell_only: "La location n'est pas éligible, ou le propriétaire a besoin d'une vente libre de toute charge.",
    sell_earn: "Éligible, prêt à l'exploitation, et revenu net projeté positif pendant la période de vente.",
    rent_then_list: "Un délai plus long permet des réservations avant le début des visites.",
    investor_exit: "Le bien convient à des acheteurs qui recherchent un actif générateur de revenus (avec divulgation complète).",
  },
  reviewed: "Les recommandations sont générées par AVYRO AI et examinées avant toute mise en relation avec un partenaire.",
  examplesTitle: 'Exemples détaillés', examplesNote: (rate, months, nights) => `À titre illustratif uniquement. Les frais de vente sont supposés à ${rate} % de la valeur, et les chiffres de location couvrent une période de ${months} mois (${nights} nuits).`,
  ex1Title: 'Exemple 1 : éligible, « Vente + Revenus temporaires »', ex1Sub: 'Maison de 3 chambres, période de vente prévue de 4 mois', ex2Title: 'Exemple 2 : non éligible, « Vente seule »', ex2Sub: 'Appartement dont la HOA interdit la location courte durée',
  value: 'Valeur estimée (point médian)', sellingCosts: 'Frais de vente habituels', netProceeds: 'Produit net estimé',
  rentalGross: (occ, adr) => `Revenus bruts de location (${occ} % d'occupation × ${adr} $ de tarif quotidien)`, opCosts: "Charges d'exploitation (gestion, ménage, services, réserves)", netTemporary: 'Revenu net temporaire estimé',
  eligibility: 'Éligibilité à la location', notEligibleHoa: 'Non éligible (règles de la HOA)', netTemporaryIncome: 'Revenu net temporaire', recommendation: 'Recommandation :', sellEarnWord: 'Vente + Revenus temporaires', sellOnlyWord: 'Vente seule',
  sensTitle: 'Sensibilité : comment évolue le chiffre de la location', sensIntro: (be) => `Les estimations de vente s'appuient sur des comparables et des coûts habituels. Le revenu de location temporaire varie davantage ; l'exemple 1 est donc recalculé en modifiant les hypothèses clés. Le taux d'occupation d'équilibre, avec le tarif quotidien et les charges de base, est d'environ ${be} %.`,
  sensCols: ['Scénario', 'Occupation', 'Tarif quotidien', "Charges d'exploitation", 'Revenu net', 'vs base'],
  scenarios: { Base: 'Base', 'Lower occupancy': "Occupation plus faible", 'Lower ADR': 'Tarif quotidien plus bas', 'Higher expenses': 'Charges plus élevées', 'Combined downside': 'Scénario défavorable combiné', Upside: 'Scénario favorable' },
  sensNote: "Les charges d'exploitation restent au montant indiqué dans chaque scénario. Un bien positif dans le scénario de base mais négatif en cas de baisse modérée est un candidat plus risqué pour « Vente + Revenus temporaires ».",
  disclaimer: "Les estimations sont illustratives et fondées sur des données de marché et les hypothèses indiquées. Ce ne sont ni des offres de location, ni des évaluations, ni des garanties de revenu ou de prix de vente. Les résultats réels dépendent de la demande, des prix, des réglementations locales, des charges d'exploitation et du calendrier de vente. AVYRO AI ne fournit pas de conseil en courtage, juridique, fiscal ou en investissement. La représentation est assurée par des courtiers partenaires agréés.",
};

const zh: DualSectionCopy = {
  kicker: '透明的双重分析', title: '决定之前，先看清两条路径。',
  intro: 'AVYRO AI 独立进行销售分析和临时租赁分析，然后推荐最符合房产情况、当地规则和房东时间安排的路径。两项分析互不假定对方正确，每个估算都会列出其关键假设。',
  saleTitle: '销售分析', rentalTitle: '临时租赁 / 管理分析', inputs: '输入', outputs: '输出',
  saleInputs: ['房产属性和状况指标', '近期可比成交和在售房源', '当地市场速度和挂牌天数趋势', '常规销售成本'],
  saleOutputs: ['估计的市场价值区间和可比房源摘要', '估计的获得报价时间区间', '扣除常规销售成本后的预计净收益'],
  rentalInputs: ['房产属性及短租适合度', '类似房产的入住率和日均房价区间', '当地监管状况：许可、分区和业主协会（HOA）', '运营成本：管理、清洁、水电、耗材、储备金', '出售时间表的限制，包括看房和交接'],
  rentalOutputs: ['资格：符合、不符合或有条件', '预计总收入区间和估计运营成本', '相关期间的预计临时净收入', '关键假设和主要敏感因素'],
  pathTitle: '路径如何推荐', pathCol: '路径', whenCol: '何时推荐',
  pathWhen: {
    sell_only: '租赁不符合资格，或房东需要无附带条件的出售。',
    sell_earn: '符合资格、可投入运营，且出售期间预计净收入为正。',
    rent_then_list: '时间较长，可以在正式看房开始前接受预订。',
    investor_exit: '房产适合寻求创收资产的买家（并充分披露信息）。',
  },
  reviewed: '推荐由 AVYRO AI 生成，并在任何合作伙伴引荐之前经过审核。',
  examplesTitle: '示例演算', examplesNote: (rate, months, nights) => `仅供示意。销售成本按价值的 ${rate}% 假设，租赁数字覆盖 ${months} 个月（${nights} 晚）的期间。`,
  ex1Title: '示例 1：符合资格，「出售 + 临时收入」', ex1Sub: '3 卧室住宅，预计出售期 4 个月', ex2Title: '示例 2：不符合资格，「仅出售」', ex2Sub: 'HOA 禁止短租的公寓',
  value: '估计价值（中间值）', sellingCosts: '常规销售成本', netProceeds: '估计净收益',
  rentalGross: (occ, adr) => `租赁总收入（入住率 ${occ}% × 日均房价 $${adr}）`, opCosts: '运营成本（管理、清洁、水电、储备金）', netTemporary: '估计临时净收入',
  eligibility: '租赁资格', notEligibleHoa: '不符合资格（HOA 规定）', netTemporaryIncome: '临时净收入', recommendation: '建议：', sellEarnWord: '出售 + 临时收入', sellOnlyWord: '仅出售',
  sensTitle: '敏感性：租赁数字如何变化', sensIntro: (be) => `销售估算以可比房源和常规成本为基础。临时租赁收入波动更大，因此示例 1 会在调整关键假设后重新计算。在基础日均房价和成本下，盈亏平衡入住率约为 ${be}%。`,
  sensCols: ['情景', '入住率', '日均房价', '运营成本', '净收入', '相对基础'],
  scenarios: { Base: '基础', 'Lower occupancy': '入住率较低', 'Lower ADR': '日均房价较低', 'Higher expenses': '支出较高', 'Combined downside': '综合不利情景', Upside: '乐观情景' },
  sensNote: '各情景中运营成本均保持所述金额。基础情景为正、但在适度下滑时转为负数的房产，是「出售 + 临时收入」风险较高的候选。',
  disclaimer: '估算仅供示意，基于市场数据和所述假设。它们不是租赁报价、评估，也不是对收入或售价的保证。实际结果取决于需求、价格、当地法规、运营成本和出售时间表。AVYRO AI 不提供经纪、法律、税务或投资建议。代理事务由持牌合作经纪公司负责。',
};

export const DUAL_SECTION_COPY: Record<DualLang, DualSectionCopy> = { en, es, fr, zh };
