// ============================================================
// AYURVEDIC WELLNESS ASSESSMENT — SCORING ENGINE
// ============================================================
// Takes all 18 answers and produces:
// 1. Dosha scores and percentages (Vata / Pitta / Kapha)
// 2. Guna scores and percentages (Sattva / Rajas / Tamas)
// 3. Prakriti classification (primary + secondary dosha)
// 4. Agni type (digestive fire)
// 5. Eater type (sattvic / rajasic / tamasic)
// 6. Vulnerable season
// 7. Primary killer risk
// 8. Disease stage estimate
// ============================================================

import { QUESTIONS, type Question, type QuestionOption } from "./questions";

// ============================================================
// TYPES
// ============================================================

export type Dosha = "vata" | "pitta" | "kapha";
export type Guna = "sattva" | "rajas" | "tamas";
export type AgniType = "vishama" | "tikshna" | "manda" | "sama";
export type EaterType = "sattvic" | "rajasic" | "tamasic";

export interface DoshaScores {
  [key: string]: number;
  vata: number;
  pitta: number;
  kapha: number;
}

export interface GunaScores {
  [key: string]: number;
  sattva: number;
  rajas: number;
  tamas: number;
}

export interface PrakritiResult {
  primary: Dosha;
  secondary: Dosha | null;
  label: string; // e.g., "Kapha-Pitta" or "Vata"
  description: string; // Human-readable description
}

export interface AgniResult {
  type: AgniType;
  label: string;
  description: string;
}

export interface EaterResult {
  type: EaterType;
  label: string;
  description: string;
}

export interface SeasonVulnerability {
  mostVulnerable: string;
  reason: string;
  allSeasons: {
    season: string;
    risk: "high" | "moderate" | "low";
    note: string;
  }[];
}

export interface KillerRisk {
  primary: string;
  secondary: string;
  description: string;
}

export interface ScoringResult {
  // Raw scores
  doshaScores: DoshaScores;
  gunaScores: GunaScores;

  // Percentages (rounded to whole numbers, sum to 100)
  doshaPercent: DoshaScores;
  gunaPercent: GunaScores;

  // Classifications
  prakriti: PrakritiResult;
  agni: AgniResult;
  eater: EaterResult;
  seasonVulnerability: SeasonVulnerability;
  killerRisk: KillerRisk;
  diseaseStageEstimate: string;

  // Mental constitution summary
  mentalConstitution: {
    dominant: Guna;
    secondary: Guna;
    description: string;
  };
}

// ============================================================
// ANSWER STORAGE TYPE
// ============================================================

export interface AssessmentAnswers {
  [questionId: string]: {
    selectedOptionId: string;
    scores: QuestionOption["scores"];
  };
}

// ============================================================
// DOSHA DESCRIPTIONS
// ============================================================

const DOSHA_DESCRIPTIONS: Record<string, string> = {
  vata: "You are naturally creative, energetic, and quick-thinking. Your body is light and agile. You thrive with warmth, routine, and grounding practices.",
  pitta: "You are naturally sharp, focused, and driven. Your body runs warm with strong digestion. You thrive with cooling foods, moderation, and calm environments.",
  kapha: "You are naturally calm, steady, and strong. Your body is solid with great endurance. You thrive with stimulation, light foods, and vigorous activity.",
  "vata-pitta":
    "You combine Vata's creativity and lightness with Pitta's sharpness and drive. You're quick-minded and ambitious but need to watch for both anxiety and burnout.",
  "pitta-vata":
    "You combine Pitta's intensity and focus with Vata's creativity and movement. You're driven and innovative but need balance between fire and air.",
  "pitta-kapha":
    "You combine Pitta's drive and intelligence with Kapha's stability and endurance. You're powerful and steady but need to watch for both inflammation and stagnation.",
  "kapha-pitta":
    "You combine Kapha's strength and stability with Pitta's sharpness and ambition. You have great stamina and focus but need to watch for both heaviness and overheating.",
  "vata-kapha":
    "You combine Vata's creativity and movement with Kapha's calmness and endurance. You're adaptable and resilient but need to watch for both anxiety and lethargy.",
  "kapha-vata":
    "You combine Kapha's steadiness and strength with Vata's lightness and creativity. You're grounded yet flexible but need both stimulation and routine.",
  "vata-pitta-kapha":
    "You have a rare balanced constitution with all three doshas in relatively equal proportion. This gives you great adaptability but means any dosha can go out of balance.",
};

// ============================================================
// AGNI TYPE DESCRIPTIONS
// ============================================================

const AGNI_DESCRIPTIONS: Record<
  AgniType,
  { label: string; description: string }
> = {
  vishama: {
    label: "Vishama Agni (Irregular fire)",
    description:
      "Your digestive fire is unpredictable — sometimes strong, sometimes weak. This is associated with Vata. You may experience alternating appetite, gas, bloating, and irregular bowel movements. Establishing regular meal times is essential for you.",
  },
  tikshna: {
    label: "Tikshna Agni (Sharp fire)",
    description:
      "Your digestive fire is very strong and intense. This is associated with Pitta. You digest food quickly, feel hungry frequently, and get irritable if you miss meals. You may be prone to acidity and heartburn. Cooling, moderate meals are key for you.",
  },
  manda: {
    label: "Manda Agni (Slow fire)",
    description:
      "Your digestive fire is sluggish and slow. This is associated with Kapha. Food takes a long time to digest, you feel heavy after meals, and you can skip meals without discomfort. Light food, warm spices, and periodic fasting will strengthen your Agni.",
  },
  sama: {
    label: "Sama Agni (Balanced fire)",
    description:
      "Your digestive fire is balanced and efficient. This is the ideal state. You digest food well, have a regular appetite, and rarely experience digestive discomfort. Maintain this through consistent eating habits and a balanced diet.",
  },
};

// ============================================================
// EATER TYPE DESCRIPTIONS
// ============================================================

const EATER_DESCRIPTIONS: Record<
  EaterType,
  { label: string; description: string }
> = {
  sattvic: {
    label: "Sattvic eater",
    description:
      "You naturally gravitate toward fresh, wholesome, home-cooked food. You eat mindfully, at regular times, and with gratitude. This eating pattern strengthens Sattva and supports both physical and mental health. Maintain this excellent foundation.",
  },
  rajasic: {
    label: "Rajasic eater",
    description:
      "You are drawn to stimulating, spicy, and flavourful foods. You may eat quickly, while distracted, or driven by cravings rather than true hunger. This pattern feeds Rajas — restlessness, desire, and emotional reactivity. Shifting toward simpler, home-cooked meals will bring more calm and clarity.",
  },
  tamasic: {
    label: "Tamasic eater",
    description:
      "You tend toward heavy, processed, leftover, or fried foods, often eating at irregular times or late at night. This pattern strengthens Tamas — dullness, lethargy, and mental fog. Moving toward fresh, warm, lightly cooked meals will dramatically improve your energy and motivation.",
  },
};

// ============================================================
// MAIN SCORING FUNCTION
// ============================================================

export function calculateScores(answers: AssessmentAnswers): ScoringResult {
  // ----------------------------------------------------------
  // 1. Sum all dosha scores (from physical questions, Steps 1-5)
  // ----------------------------------------------------------
  const doshaScores: DoshaScores = { vata: 0, pitta: 0, kapha: 0 };
  const gunaScores: GunaScores = { sattva: 0, rajas: 0, tamas: 0 };

  for (const [questionId, answer] of Object.entries(answers)) {
    const question = QUESTIONS.find((q) => q.id === questionId);
    if (!question) continue;

    const { scores } = answer;

    if (question.category === "physical") {
      doshaScores.vata += scores.vata || 0;
      doshaScores.pitta += scores.pitta || 0;
      doshaScores.kapha += scores.kapha || 0;
    } else if (question.category === "mental") {
      gunaScores.sattva += scores.sattva || 0;
      gunaScores.rajas += scores.rajas || 0;
      gunaScores.tamas += scores.tamas || 0;
    }
  }

  // ----------------------------------------------------------
  // 2. Calculate percentages
  // ----------------------------------------------------------
  const doshaTotal = doshaScores.vata + doshaScores.pitta + doshaScores.kapha;
  const gunaTotal = gunaScores.sattva + gunaScores.rajas + gunaScores.tamas;

  const doshaPercent = calculatePercentages(doshaScores, doshaTotal);
  const gunaPercent = calculatePercentages(gunaScores, gunaTotal);

  // ----------------------------------------------------------
  // 3. Determine Prakriti
  // ----------------------------------------------------------
  const prakriti = determinePrakriti(doshaPercent);

  // ----------------------------------------------------------
  // 4. Determine Agni type
  // ----------------------------------------------------------
  const agni = determineAgni(answers, prakriti.primary);

  // ----------------------------------------------------------
  // 5. Determine eater type
  // ----------------------------------------------------------
  const eater = determineEaterType(gunaPercent);

  // ----------------------------------------------------------
  // 6. Determine mental constitution
  // ----------------------------------------------------------
  const mentalConstitution = determineMentalConstitution(gunaPercent);

  // ----------------------------------------------------------
  // 7. Determine season vulnerability
  // ----------------------------------------------------------
  const seasonVulnerability = determineSeasonVulnerability(prakriti);

  // ----------------------------------------------------------
  // 8. Determine primary killer risk
  // ----------------------------------------------------------
  const killerRisk = determineKillerRisk(prakriti, agni, mentalConstitution);

  // ----------------------------------------------------------
  // 9. Estimate disease stage
  // ----------------------------------------------------------
  const diseaseStageEstimate = estimateDiseaseStage(answers, agni, mentalConstitution);

  return {
    doshaScores,
    gunaScores,
    doshaPercent: doshaPercent as DoshaScores,
    gunaPercent: gunaPercent as GunaScores,
    prakriti,
    agni,
    eater,
    mentalConstitution,
    seasonVulnerability,
    killerRisk,
    diseaseStageEstimate,
  };
}

// ============================================================
// HELPER: Calculate percentages that sum to 100
// ============================================================

function calculatePercentages(
  scores: Record<string, number>,
  total: number
): Record<string, number> {
  if (total === 0) {
    const keys = Object.keys(scores);
    const equalShare = Math.floor(100 / keys.length);
    const result: Record<string, number> = {};
    keys.forEach((key, i) => {
      result[key] = i === 0 ? 100 - equalShare * (keys.length - 1) : equalShare;
    });
    return result;
  }

  const result: Record<string, number> = {};
  const keys = Object.keys(scores);
  let sum = 0;

  // Calculate raw percentages and floor them
  keys.forEach((key) => {
    result[key] = Math.floor((scores[key] / total) * 100);
    sum += result[key];
  });

  // Distribute remainder to the largest value to ensure sum = 100
  const remainder = 100 - sum;
  if (remainder > 0) {
    const maxKey = keys.reduce((a, b) =>
      scores[a] >= scores[b] ? a : b
    );
    result[maxKey] += remainder;
  }

  return result;
}

// ============================================================
// HELPER: Determine Prakriti
// ============================================================

function determinePrakriti(doshaPercent: Record<string, number>): PrakritiResult {
  // Sort doshas by percentage (highest first)
  const sorted = Object.entries(doshaPercent).sort(([, a], [, b]) => b - a);

  const primaryDosha = sorted[0][0] as Dosha;
  const primaryPercent = sorted[0][1];
  const secondaryDosha = sorted[1][0] as Dosha;
  const secondaryPercent = sorted[1][1];
  const tertiaryPercent = sorted[2][1];

  // Determine if single, dual, or tridoshic
  // Tridoshic: all three within 10% of each other
  if (Math.abs(primaryPercent - tertiaryPercent) <= 10) {
    return {
      primary: primaryDosha,
      secondary: secondaryDosha,
      label: "Vata-Pitta-Kapha",
      description: DOSHA_DESCRIPTIONS["vata-pitta-kapha"],
    };
  }

  // Dual dosha: secondary is within 15% of primary (and > 25%)
  if (secondaryPercent >= 25 && primaryPercent - secondaryPercent <= 15) {
    const label = `${capitalize(primaryDosha)}-${capitalize(secondaryDosha)}`;
    const key = `${primaryDosha}-${secondaryDosha}`;
    return {
      primary: primaryDosha,
      secondary: secondaryDosha,
      label,
      description: DOSHA_DESCRIPTIONS[key] || DOSHA_DESCRIPTIONS[primaryDosha],
    };
  }

  // Single dominant dosha
  return {
    primary: primaryDosha,
    secondary: null,
    label: capitalize(primaryDosha),
    description: DOSHA_DESCRIPTIONS[primaryDosha],
  };
}

// ============================================================
// HELPER: Determine Agni type
// ============================================================

function determineAgni(
  answers: AssessmentAnswers,
  primaryDosha: Dosha
): AgniResult {
  // Check the digestion answer directly (most reliable indicator)
  const digestionAnswer = answers["digestion"];
  const appetiteAnswer = answers["appetite"];

  let agniType: AgniType;

  if (digestionAnswer) {
    const digestionDosha = getDominantDoshaFromScores(digestionAnswer.scores);

    if (digestionDosha === "vata") {
      agniType = "vishama"; // Irregular
    } else if (digestionDosha === "pitta") {
      agniType = "tikshna"; // Sharp
    } else if (digestionDosha === "kapha") {
      agniType = "manda"; // Slow
    } else {
      agniType = "sama"; // Balanced (fallback)
    }
  } else {
    // Fallback: derive from primary dosha
    switch (primaryDosha) {
      case "vata":
        agniType = "vishama";
        break;
      case "pitta":
        agniType = "tikshna";
        break;
      case "kapha":
        agniType = "manda";
        break;
      default:
        agniType = "sama";
    }
  }

  // Special case: if appetite is irregular but digestion is slow,
  // there's a mixed pattern (Vishama influence on Manda)
  if (
    appetiteAnswer &&
    getDominantDoshaFromScores(appetiteAnswer.scores) === "vata" &&
    agniType === "manda"
  ) {
    // Keep manda but note the irregular influence in description
    return {
      type: agniType,
      label: AGNI_DESCRIPTIONS[agniType].label + " (with irregular tendency)",
      description:
        AGNI_DESCRIPTIONS[agniType].description +
        " Your irregular appetite also suggests some Vata influence on your digestive fire, making it unpredictably slow. Establishing fixed meal times is doubly important for you.",
    };
  }

  return {
    type: agniType,
    ...AGNI_DESCRIPTIONS[agniType],
  };
}

// ============================================================
// HELPER: Determine eater type
// ============================================================

function determineEaterType(gunaPercent: Record<string, number>): EaterResult {
  const sorted = Object.entries(gunaPercent).sort(([, a], [, b]) => b - a);
  const dominant = sorted[0][0] as Guna;

  let eaterType: EaterType;
  switch (dominant) {
    case "sattva":
      eaterType = "sattvic";
      break;
    case "rajas":
      eaterType = "rajasic";
      break;
    case "tamas":
      eaterType = "tamasic";
      break;
    default:
      eaterType = "rajasic";
  }

  return {
    type: eaterType,
    ...EATER_DESCRIPTIONS[eaterType],
  };
}

// ============================================================
// HELPER: Determine mental constitution
// ============================================================

function determineMentalConstitution(gunaPercent: Record<string, number>): {
  dominant: Guna;
  secondary: Guna;
  description: string;
} {
  const sorted = Object.entries(gunaPercent).sort(([, a], [, b]) => b - a);
  const dominant = sorted[0][0] as Guna;
  const secondary = sorted[1][0] as Guna;

  const descriptions: Record<string, string> = {
    "sattva-rajas":
      "Your mind is predominantly clear and peaceful, with some drive and ambition. You're in a good mental space — maintain it through continued mindful practices and sattvic food.",
    "sattva-tamas":
      "Your mind has clarity and peace, but there's an undercurrent of inertia. You may have periods of great insight followed by low motivation. Gentle, consistent routine will help stabilize your energy.",
    "rajas-sattva":
      "Your mind is primarily driven and active, with some underlying clarity. You're ambitious and capable, but need to consciously create space for stillness and peace to avoid burnout.",
    "rajas-tamas":
      "Your mind oscillates between restless activity and heavy inertia. You push hard, then crash. This pattern exhausts both body and mind. Regular meditation, fixed routine, and sattvic food are your medicine.",
    "tamas-rajas":
      "Your mind is predominantly heavy and unmotivated, with bursts of restless activity driven by cravings or urgency. Breaking Tamas through physical movement and early rising is your top priority.",
    "tamas-sattva":
      "Your mind leans toward heaviness and inertia, but there's a seed of clarity within. You may feel stuck despite knowing what you should do. Physical exercise and Kapalabhati breathing are the fastest Tamas-breakers for you.",
  };

  const key = `${dominant}-${secondary}`;

  return {
    dominant,
    secondary,
    description:
      descriptions[key] ||
      "Your mental constitution shows a unique pattern. Focus on strengthening Sattva through meditation, sattvic food, and a regular daily routine.",
  };
}

// ============================================================
// HELPER: Determine season vulnerability
// ============================================================

function determineSeasonVulnerability(
  prakriti: PrakritiResult
): SeasonVulnerability {
  const primary = prakriti.primary;
  const secondary = prakriti.secondary;

  // Base vulnerability by primary dosha
  const seasonData: Record<
    Dosha,
    {
      mostVulnerable: string;
      reason: string;
      seasons: { season: string; risk: "high" | "moderate" | "low"; note: string }[];
    }
  > = {
    vata: {
      mostVulnerable: "Autumn and early winter",
      reason: "Vata naturally accumulates when the weather turns cold, dry, and windy.",
      seasons: [
        { season: "Late winter / Spring", risk: "low", note: "Kapha season — your Vata calms naturally" },
        { season: "Summer", risk: "moderate", note: "Heat can dry you out further if not hydrated" },
        { season: "Monsoon", risk: "high", note: "Variable weather aggravates Vata significantly" },
        { season: "Autumn / Early winter", risk: "high", note: "Cold and dry — peak Vata aggravation" },
      ],
    },
    pitta: {
      mostVulnerable: "Summer and early autumn",
      reason: "Pitta flares when external heat combines with your internal fire.",
      seasons: [
        { season: "Late winter / Spring", risk: "low", note: "Cool weather pacifies Pitta" },
        { season: "Summer", risk: "high", note: "Peak Pitta aggravation — heat, acidity, inflammation" },
        { season: "Monsoon", risk: "moderate", note: "Humidity can trap heat inside" },
        { season: "Autumn / Early winter", risk: "moderate", note: "Accumulated summer Pitta releases" },
      ],
    },
    kapha: {
      mostVulnerable: "Late winter and spring",
      reason: "Kapha accumulates in winter and liquefies in spring, causing congestion and heaviness.",
      seasons: [
        { season: "Late winter / Spring", risk: "high", note: "Peak Kapha — congestion, weight gain, lethargy" },
        { season: "Summer", risk: "low", note: "Heat naturally dries and lightens Kapha" },
        { season: "Monsoon", risk: "moderate", note: "Dampness can increase Kapha" },
        { season: "Autumn / Early winter", risk: "moderate", note: "Kapha starts accumulating as cold sets in" },
      ],
    },
  };

  const baseData = seasonData[primary];

  // If dual dosha, note the secondary vulnerability
  let reason = baseData.reason;
  if (secondary) {
    const secondaryData = seasonData[secondary];
    reason += ` Additionally, your ${capitalize(secondary)} component makes you somewhat vulnerable during ${secondaryData.mostVulnerable.toLowerCase()} as well.`;
  }

  return {
    mostVulnerable: baseData.mostVulnerable,
    reason,
    allSeasons: baseData.seasons,
  };
}

// ============================================================
// HELPER: Determine primary killer risk
// ============================================================

function determineKillerRisk(
  prakriti: PrakritiResult,
  agni: AgniResult,
  mental: { dominant: Guna; secondary: Guna }
): KillerRisk {
  const risks: string[] = [];

  // Ama risk — from slow or irregular digestion
  if (agni.type === "manda" || agni.type === "vishama") {
    risks.push("Ama (toxin buildup from incomplete digestion)");
  }

  // Indigestion risk — from all non-sama agni types
  if (agni.type !== "sama") {
    risks.push("Indigestion (your digestive fire is not balanced)");
  }

  // Sugar risk — Kapha and Tamas both increase sugar cravings
  if (prakriti.primary === "kapha" || mental.dominant === "tamas") {
    risks.push("Sugar (Kapha body and Tamasic mind both crave sweetness)");
  }

  // Stress risk — Rajas and Vata both amplify stress
  if (mental.dominant === "rajas" || prakriti.primary === "vata") {
    risks.push("Stress (restless mind amplifies physical tension)");
  }

  // Pitta-specific: inflammation
  if (prakriti.primary === "pitta" || prakriti.secondary === "pitta") {
    risks.push("Inflammation (Pitta's internal heat creates chronic low-grade inflammation)");
  }

  return {
    primary: risks[0] || "No major risk detected",
    secondary: risks[1] || "No secondary risk detected",
    description:
      risks.length > 0
        ? `Based on your constitution and current state, your primary threats are: ${risks.slice(0, 2).join(" and ")}. Addressing these will have the biggest impact on your health.`
        : "Your constitution appears well-balanced. Maintain your health through consistent sattvic practices.",
  };
}

// ============================================================
// HELPER: Estimate disease stage
// ============================================================

function estimateDiseaseStage(
  answers: AssessmentAnswers,
  agni: AgniResult,
  mental: { dominant: Guna; secondary: Guna }
): string {
  let riskScore = 0;

  // Non-balanced Agni adds risk
  if (agni.type !== "sama") riskScore += 1;

  // Tamas dominant adds risk
  if (mental.dominant === "tamas") riskScore += 2;
  else if (mental.secondary === "tamas") riskScore += 1;

  // Rajas dominant adds moderate risk
  if (mental.dominant === "rajas") riskScore += 1;

  // Check for irregular routine (strong tamas indicator)
  const routineAnswer = answers["daily_routine"];
  if (routineAnswer) {
    const tamas = routineAnswer.scores.tamas || 0;
    if (tamas > 0) riskScore += 1;
  }

  // Check digestion issues
  const digestionAnswer = answers["digestion"];
  if (digestionAnswer) {
    const vata = digestionAnswer.scores.vata || 0;
    const kapha = digestionAnswer.scores.kapha || 0;
    if (vata > 0 || kapha > 0) riskScore += 1;
  }

  if (riskScore <= 1) {
    return "Healthy / Pre-Stage 1 — Your body and mind appear to be in good balance. Continue your current practices and focus on prevention through seasonal awareness.";
  } else if (riskScore <= 3) {
    return "Stage 1-2 (Accumulation / Aggravation) — Imbalances are beginning to build but have not yet manifested as disease. This is the ideal time to intervene. Diet corrections, routine changes, and the recommended practices can reverse this completely.";
  } else if (riskScore <= 5) {
    return "Stage 2-3 (Aggravation / Early spread) — Imbalances are more established and may be starting to spread. You may already be noticing symptoms like irregular digestion, low energy, mood changes, or sleep issues. More active intervention is recommended — including the cleansing practices and mental detox techniques in your plan.";
  } else {
    return "Stage 3+ (Spread) — Multiple imbalances suggest the disease process may be advancing. Along with following your personalized plan, consider consulting a qualified Ayurvedic practitioner for a thorough assessment including pulse diagnosis (Nadi Pariksha).";
  }
}

// ============================================================
// UTILITY FUNCTIONS
// ============================================================

/**
 * Get the dominant dosha from a score object
 */
function getDominantDoshaFromScores(
  scores: QuestionOption["scores"]
): Dosha | null {
  const doshaScores: [Dosha, number][] = [
    ["vata", scores.vata || 0],
    ["pitta", scores.pitta || 0],
    ["kapha", scores.kapha || 0],
  ];

  const max = doshaScores.reduce((a, b) => (a[1] >= b[1] ? a : b));
  return max[1] > 0 ? max[0] : null;
}

/**
 * Capitalize first letter
 */
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Validate that all questions have been answered
 */
export function validateAnswers(answers: AssessmentAnswers): {
  isComplete: boolean;
  missingQuestions: string[];
} {
  const missingQuestions: string[] = [];

  for (const question of QUESTIONS) {
    if (!answers[question.id]) {
      missingQuestions.push(question.id);
    }
  }

  return {
    isComplete: missingQuestions.length === 0,
    missingQuestions,
  };
}

/**
 * Get a human-readable summary of dosha balance
 */
export function getDoshaBalanceSummary(doshaPercent: DoshaScores): string {
  const sorted = Object.entries(doshaPercent).sort(([, a], [, b]) => b - a);

  if (sorted[0][1] - sorted[2][1] <= 10) {
    return "Your doshas are remarkably well-balanced — a rare and fortunate constitution.";
  }

  if (sorted[0][1] >= 50) {
    return `${capitalize(sorted[0][0])} is strongly dominant in your constitution at ${sorted[0][1]}%. This means ${capitalize(sorted[0][0])}-related imbalances are your primary concern, but also that ${capitalize(sorted[0][0])}'s strengths are your greatest assets.`;
  }

  return `${capitalize(sorted[0][0])} leads at ${sorted[0][1]}% with ${capitalize(sorted[1][0])} close behind at ${sorted[1][1]}%. You carry the traits of both, and balancing these two doshas will be your ongoing focus.`;
}

/**
 * Get the dosha color for UI rendering
 * Returns a color identifier that can be mapped to your design system
 */
export function getDoshaColor(dosha: Dosha): string {
  switch (dosha) {
    case "vata":
      return "blue";
    case "pitta":
      return "coral";
    case "kapha":
      return "teal";
  }
}

/**
 * Get the guna color for UI rendering
 */
export function getGunaColor(guna: Guna): string {
  switch (guna) {
    case "sattva":
      return "green";
    case "rajas":
      return "amber";
    case "tamas":
      return "gray";
  }
}
