import type { LangCode } from '@/lib/i18n/languages';
import type { DualPath } from '@/lib/dualAnalysis/pathRecommendation';

/** UI strings for the interactive Dual Path simulation. The English rationale comes from the engine; other languages use the short per-path line below. */
export interface SimCopy {
  tryExample: string; reset: string; examplesAria: string;
  presets: Record<string, string>;
  move: string; rules: string; rulesAria: string; eligible: string; conditional: string; notAllowed: string;
  value: string; window: string; occupancy: string; adr: string; costs: string; costsFmt: (n: number) => string; setup: string;
  ready: string; fast: string; investor: string; history: string;
  suggested: string; confidence: Record<string, string>; closeSecond: string;
  flags: Record<string, string>;
  rationale: Record<DualPath, string>;
  sale: string; valueRange: string; to: string; sellingCosts: string; netProceeds: string;
  rental: string; month: (n: number) => string; notEligibleNote: string; gross: string; opCosts: string; netTemp: string;
  moves: string; cases: Record<string, string>;
  footnote: string;
  confirm: string; confirmReview: string; confirmed: string; queueTitle: string; queueEmpty: string; clear: string; queueNote: string;
}

const en: SimCopy = {
  tryExample: 'Try an example', reset: 'Reset', examplesAria: 'Example properties',
  presets: { 'sell-earn': 'Eligible home', hoa: 'HOA bans rentals', thin: 'Thin margin', long: 'Long timeline', operating: 'Already operating' },
  move: 'Move the assumptions', rules: 'Short-term rental rules', rulesAria: 'Short-term rental eligibility', eligible: 'Eligible', conditional: 'Conditional', notAllowed: 'Not allowed',
  value: 'Estimated value', window: 'Expected sale window', occupancy: 'Occupancy', adr: 'Average daily rate', costs: 'Operating costs', costsFmt: (n) => `${n}% of revenue`, setup: 'Furnishing and setup',
  ready: 'Ready to rent', fast: 'Owner needs the fastest sale', investor: 'Open to an investor buyer', history: '12 months of income history',
  suggested: 'Suggested path', confidence: { high: 'High confidence', medium: 'Medium confidence', needs_review: 'Needs review' }, closeSecond: 'Close second:',
  flags: {
    fragile_downside: 'The rental turns negative under a modest downside, so a person reviews it before it is sent.',
    weak_upside: 'Even the upside case earns very little, so this leans toward selling.',
    short_window_haircut: 'The window is under 60 days, so occupancy is cut by 5 points automatically.',
    rental_analysis_missing: 'The rental analysis is incomplete.',
    conditional_note_required: 'Conditional eligibility needs a note before the path can be confirmed.',
  },
  rationale: { sell_only: '', sell_earn: '', rent_then_list: '', investor_exit: '' },
  sale: 'Sale', valueRange: 'Value range', to: 'to', sellingCosts: 'Typical selling costs', netProceeds: 'Net proceeds',
  rental: 'Temporary rental', month: (n) => `${n} ${n === 1 ? 'month' : 'months'}`, notEligibleNote: 'Not eligible, so no rental income is projected. The answer is to sell.', gross: 'Projected gross', opCosts: 'Operating costs', netTemp: 'Net temporary income',
  moves: 'How much the rental number moves',
  cases: { base: 'Base case', conservative: 'Lower bookings and rate', expenseStress: 'Higher costs', shortWindow: 'A month shorter', upside: 'Upside' },
  footnote: 'A live simulation on made-up numbers. Estimates are illustrative, not offers, appraisals or guarantees. A person confirms every real recommendation.',
  confirm: 'Confirm this path as the reviewer', confirmReview: 'Review and confirm this path', confirmed: 'Confirmed', queueTitle: 'Your confirmed paths', queueEmpty: 'Nothing confirmed yet. Confirm a path to see how the dashboard strip counts it.', clear: 'Clear', queueNote: 'This is how the dashboard strip fills in as a reviewer confirms each recommendation.',
};

const es: SimCopy = {
  tryExample: 'Prueba un ejemplo', reset: 'Restablecer', examplesAria: 'Propiedades de ejemplo',
  presets: { 'sell-earn': 'Casa elegible', hoa: 'La HOA prohíbe alquilar', thin: 'Margen estrecho', long: 'Plazo largo', operating: 'Ya en operación' },
  move: 'Mueve los supuestos', rules: 'Reglas de alquiler de corta estancia', rulesAria: 'Elegibilidad para alquiler de corta estancia', eligible: 'Elegible', conditional: 'Condicional', notAllowed: 'No permitido',
  value: 'Valor estimado', window: 'Plazo de venta previsto', occupancy: 'Ocupación', adr: 'Tarifa diaria promedio', costs: 'Costos operativos', costsFmt: (n) => `${n} % de los ingresos`, setup: 'Mobiliario y puesta en marcha',
  ready: 'Listo para alquilar', fast: 'El propietario necesita la venta más rápida', investor: 'Abierto a un comprador inversor', history: '12 meses de historial de ingresos',
  suggested: 'Ruta sugerida', confidence: { high: 'Confianza alta', medium: 'Confianza media', needs_review: 'Requiere revisión' }, closeSecond: 'Segunda opción cercana:',
  flags: {
    fragile_downside: 'El alquiler se vuelve negativo con una caída moderada, por lo que una persona lo revisa antes de enviarlo.',
    weak_upside: 'Incluso el mejor caso genera muy poco, así que se inclina hacia la venta.',
    short_window_haircut: 'El plazo es menor de 60 días, así que la ocupación se reduce 5 puntos automáticamente.',
    rental_analysis_missing: 'El análisis de alquiler está incompleto.',
    conditional_note_required: 'La elegibilidad condicional necesita una nota antes de confirmar la ruta.',
  },
  rationale: {
    sell_only: 'Venta únicamente: el alquiler no es elegible o no compensa frente a vender.',
    sell_earn: 'Venta + Ingresos temporales: es elegible, está listo y el ingreso neto es positivo durante el plazo de venta.',
    rent_then_list: 'Alquilar mientras se prepara la venta: el plazo largo permite reservas antes de publicar.',
    investor_exit: 'Salida de inversor: el historial de ingresos respalda vender como propiedad que genera ingresos.',
  },
  sale: 'Venta', valueRange: 'Rango de valor', to: 'a', sellingCosts: 'Costos habituales de venta', netProceeds: 'Ingreso neto',
  rental: 'Alquiler temporal', month: (n) => `${n} ${n === 1 ? 'mes' : 'meses'}`, notEligibleNote: 'No es elegible, así que no se proyectan ingresos de alquiler. La respuesta es vender.', gross: 'Ingreso bruto proyectado', opCosts: 'Costos operativos', netTemp: 'Ingreso neto temporal',
  moves: 'Cuánto se mueve la cifra del alquiler',
  cases: { base: 'Caso base', conservative: 'Menos reservas y tarifa', expenseStress: 'Costos más altos', shortWindow: 'Un mes menos', upside: 'Caso favorable' },
  footnote: 'Una simulación en vivo con cifras inventadas. Las estimaciones son ilustrativas, no son ofertas, tasaciones ni garantías. Una persona confirma cada recomendación real.',
  confirm: 'Confirmar esta ruta como revisor', confirmReview: 'Revisar y confirmar esta ruta', confirmed: 'Confirmada', queueTitle: 'Tus rutas confirmadas', queueEmpty: 'Aún no hay nada confirmado. Confirma una ruta para ver cómo la cuenta la franja del panel.', clear: 'Borrar', queueNote: 'Así se va llenando la franja del panel a medida que un revisor confirma cada recomendación.',
};

const fr: SimCopy = {
  tryExample: 'Essayez un exemple', reset: 'Réinitialiser', examplesAria: 'Biens exemples',
  presets: { 'sell-earn': 'Maison éligible', hoa: 'La HOA interdit la location', thin: 'Marge faible', long: 'Long délai', operating: 'Déjà en exploitation' },
  move: 'Modifiez les hypothèses', rules: 'Règles de location courte durée', rulesAria: 'Éligibilité à la location courte durée', eligible: 'Éligible', conditional: 'Conditionnel', notAllowed: 'Interdit',
  value: 'Valeur estimée', window: 'Délai de vente prévu', occupancy: "Taux d'occupation", adr: 'Tarif quotidien moyen', costs: "Charges d'exploitation", costsFmt: (n) => `${n} % des revenus`, setup: 'Ameublement et mise en route',
  ready: 'Prêt à louer', fast: 'Le propriétaire veut la vente la plus rapide', investor: 'Ouvert à un acheteur investisseur', history: "12 mois d'historique de revenus",
  suggested: 'Parcours suggéré', confidence: { high: 'Confiance élevée', medium: 'Confiance moyenne', needs_review: 'À examiner' }, closeSecond: 'Deuxième choix proche :',
  flags: {
    fragile_downside: "La location devient négative en cas de baisse modérée ; une personne l'examine donc avant l'envoi.",
    weak_upside: "Même le scénario favorable rapporte très peu ; on penche donc vers la vente.",
    short_window_haircut: "Le délai est inférieur à 60 jours ; l'occupation est donc réduite automatiquement de 5 points.",
    rental_analysis_missing: "L'analyse de location est incomplète.",
    conditional_note_required: "L'éligibilité conditionnelle exige une note avant de confirmer le parcours.",
  },
  rationale: {
    sell_only: "Vente seule : la location n'est pas éligible ou ne vaut pas la peine par rapport à la vente.",
    sell_earn: 'Vente + Revenus temporaires : éligible, prêt, et revenu net positif pendant la période de vente.',
    rent_then_list: "Louer pendant la préparation : le long délai permet des réservations avant la mise en vente.",
    investor_exit: "Sortie d'investisseur : l'historique de revenus justifie une vente comme bien générateur de revenus.",
  },
  sale: 'Vente', valueRange: 'Fourchette de valeur', to: 'à', sellingCosts: 'Frais de vente habituels', netProceeds: 'Produit net',
  rental: 'Location temporaire', month: (n) => `${n} mois`, notEligibleNote: "Non éligible : aucun revenu de location n'est projeté. La réponse est de vendre.", gross: 'Revenu brut projeté', opCosts: "Charges d'exploitation", netTemp: 'Revenu net temporaire',
  moves: 'De combien le chiffre de la location varie',
  cases: { base: 'Scénario de base', conservative: 'Moins de réservations et de tarif', expenseStress: 'Charges plus élevées', shortWindow: 'Un mois de moins', upside: 'Scénario favorable' },
  footnote: "Une simulation en direct sur des chiffres fictifs. Les estimations sont illustratives ; ce ne sont ni des offres, ni des évaluations, ni des garanties. Une personne confirme chaque recommandation réelle.",
  confirm: 'Confirmer ce parcours en tant que réviseur', confirmReview: 'Examiner et confirmer ce parcours', confirmed: 'Confirmé', queueTitle: 'Vos parcours confirmés', queueEmpty: "Rien n'est encore confirmé. Confirmez un parcours pour voir comment la bande du tableau de bord le compte.", clear: 'Effacer', queueNote: "Voici comment la bande du tableau de bord se remplit à mesure qu'un réviseur confirme chaque recommandation.",
};

const zh: SimCopy = {
  tryExample: '试一个示例', reset: '重置', examplesAria: '示例房产',
  presets: { 'sell-earn': '符合资格的房屋', hoa: 'HOA 禁止出租', thin: '利润微薄', long: '时间较长', operating: '已在运营' },
  move: '调整假设', rules: '短租规则', rulesAria: '短租资格', eligible: '符合', conditional: '有条件', notAllowed: '不允许',
  value: '估计价值', window: '预计出售期', occupancy: '入住率', adr: '日均房价', costs: '运营成本', costsFmt: (n) => `占收入的 ${n}%`, setup: '家具与开办费用',
  ready: '可立即出租', fast: '房东需要最快出售', investor: '接受投资者买家', history: '12 个月收入历史',
  suggested: '建议路径', confidence: { high: '高置信度', medium: '中等置信度', needs_review: '需要审核' }, closeSecond: '相近的第二选择：',
  flags: {
    fragile_downside: '在适度下滑时租赁收入会转为负数，因此发送前会由人工审核。',
    weak_upside: '即使在乐观情景下收益也很少，因此更倾向于出售。',
    short_window_haircut: '出售期不足 60 天，因此入住率自动下调 5 个百分点。',
    rental_analysis_missing: '租赁分析不完整。',
    conditional_note_required: '有条件的资格需要先添加说明，才能确认路径。',
  },
  rationale: {
    sell_only: '仅出售：租赁不符合资格，或相比出售不划算。',
    sell_earn: '出售 + 临时收入：符合资格、可投入运营，且出售期间净收入为正。',
    rent_then_list: '准备出售期间出租：较长的时间允许在挂牌前接受预订。',
    investor_exit: '投资者退出：收入历史支持作为创收资产出售。',
  },
  sale: '出售', valueRange: '价值区间', to: '至', sellingCosts: '常规销售成本', netProceeds: '净收益',
  rental: '临时租赁', month: (n) => `${n} 个月`, notEligibleNote: '不符合资格，因此不预测租赁收入。答案是出售。', gross: '预计总收入', opCosts: '运营成本', netTemp: '临时净收入',
  moves: '租赁数字的变化幅度',
  cases: { base: '基础情景', conservative: '预订和房价较低', expenseStress: '成本较高', shortWindow: '缩短一个月', upside: '乐观情景' },
  footnote: '基于虚构数字的实时模拟。估算仅供示意，不是报价、评估或保证。每项真实推荐都由人工确认。',
  confirm: '以审核人身份确认此路径', confirmReview: '审核并确认此路径', confirmed: '已确认', queueTitle: '您已确认的路径', queueEmpty: '尚未确认任何内容。确认一条路径，看看仪表板顶部如何统计。', clear: '清除', queueNote: '审核人每确认一条推荐，仪表板顶部的统计就会这样逐步更新。',
};

export const SIM_COPY: Record<LangCode, SimCopy> = { en, es, fr, zh };
