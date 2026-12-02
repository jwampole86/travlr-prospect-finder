import type { LangCode } from './languages';
import type { DualPath } from '@/lib/dualAnalysis/pathRecommendation';

/**
 * Marketing copy for the dual-path analysis in English and Spanish. One terminology list is used on every page: "ruta dual", "análisis dual",
 * "alquiler temporal" for the flexible window, "alquiler a corto plazo" only for traditional short-term-rental eligibility.
 * French and Chinese fall back to English until they are translated. A native Spanish reviewer should do a final pass.
 */
export type DualLang = 'en' | 'es';
export const dualLang = (lang: LangCode): DualLang => (lang === 'es' ? 'es' : 'en');

export const PATH_NAMES: Record<DualLang, Record<DualPath, string>> = {
  en: { sell_only: 'Sell only', sell_earn: 'Sell + Earn', rent_then_list: 'Rent while preparing to list', investor_exit: 'Investor exit' },
  es: { sell_only: 'Venta únicamente', sell_earn: 'Venta + Ingresos temporales', rent_then_list: 'Alquilar mientras se prepara la venta', investor_exit: 'Salida de inversor' },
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

export const DUAL_SECTION_COPY: Record<DualLang, DualSectionCopy> = { en, es };
