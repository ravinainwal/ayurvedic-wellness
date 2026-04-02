// ============================================================
// AYURVEDIC WELLNESS ASSESSMENT — VIKRITI DETECTION ENGINE
// ============================================================
// Vikriti = your current state of dosha imbalance
// Prakriti = your birth constitution (fixed)
//
// When Vikriti ≠ Prakriti, something is off.
//
// This engine compares answers to "current state" questions
// (appetite, digestion, sleep, stress response, spending)
// against the Prakriti pattern and flags contradictions.
//
// Example: If your Prakriti is Kapha-Pitta but you answered:
//   - Irregular appetite (Vata pattern)
//   - Anxiety under stress (Vata pattern)
//   - Impulsive spending (Vata pattern)
// → The engine flags "Vata disturbance" with evidence.
//
// This is what makes this app smarter than a simple dosha quiz.
// Most quizzes just tell you your dosha. This one tells you
// what's CURRENTLY wrong and what caused it.
// ============================================================

import {
  QUESTIONS,
  getPhysicalVikritiQuestions,
  type Question,
  type QuestionOption,
} from "./questions";
import type { Dosha, PrakritiResult, AssessmentAnswers } from "./scoring";

// ============================================================
// TYPES
// ============================================================

export interface VikritiEvidence {
  questionId: string;
  questionText: string;
  selectedAnswer: string;
  expectedDosha: string; // What Prakriti would predict
  actualDosha: Dosha; // What the answer points to
  explanation: string; // Human-readable explanation
}

export interface VikritiResult {
  hasDisturbance: boolean;
  disturbedDosha: Dosha | null;
  severity: "mild" | "moderate" | "significant" | null;
  evidence: VikritiEvidence[];
  summary: string; // Human-readable summary
  causes: string[]; // Likely causes of the disturbance
  immediateAction: string; // What to do first
}

// ============================================================
// QUESTION-SPECIFIC CONTRADICTION EXPLANATIONS
// ============================================================
// For each vikriti question, we define what it means when the
// answer contradicts the Prakriti. This makes the output feel
// personal and insightful rather than generic.
// ============================================================

interface ContradictionTemplate {
  questionId: string;
  explanations: {
    // Key format: "prakriti_expected → actual_answer"
    // e.g., "kapha → vata" means Prakriti predicts Kapha but answer was Vata
    [key: string]: string;
  };
}

const CONTRADICTION_EXPLANATIONS: ContradictionTemplate[] = [
  {
    questionId: "appetite",
    explanations: {
      "kapha→vata":
        "Your Kapha constitution should give you a slow but steady appetite. Irregular appetite suggests Vata has disturbed your system — likely from an irregular daily routine or excess mental stress.",
      "kapha→pitta":
        "Your Kapha constitution normally means a gentle appetite. Sharp, demanding hunger suggests Pitta is aggravated — possibly from spicy food, competitive stress, or excess heat.",
      "pitta→vata":
        "Your Pitta constitution should give you a strong, regular appetite. Irregular appetite indicates Vata disturbance — likely from irregular meals, travel, or anxiety.",
      "pitta→kapha":
        "Your Pitta constitution normally drives strong hunger. A slow appetite suggests Kapha has accumulated — possibly from heavy food, lack of exercise, or oversleeping.",
      "vata→pitta":
        "Your Vata constitution typically has variable appetite. Intensely sharp hunger suggests Pitta is aggravated — possibly from spicy food, anger, or overwork.",
      "vata→kapha":
        "Your Vata constitution usually has irregular appetite. Being able to easily skip meals suggests Kapha has increased — possibly from heavy food, sedentary lifestyle, or emotional eating.",
    },
  },
  {
    questionId: "digestion",
    explanations: {
      "kapha→vata":
        "Your Kapha body should digest slowly but steadily. Variable digestion with gas and bloating points to Vata disturbance — your digestive fire is becoming erratic.",
      "kapha→pitta":
        "Your Kapha constitution normally has slow digestion. Fast digestion with acidity suggests Pitta is flaring — possibly from spicy food, stress, or anger.",
      "pitta→vata":
        "Your Pitta constitution should have strong, efficient digestion. Variable digestion with gas indicates Vata is disturbing your digestive fire.",
      "pitta→kapha":
        "Your Pitta constitution normally digests quickly. Slow, heavy digestion suggests Kapha accumulation — likely from heavy food, dairy, or lack of physical activity.",
      "vata→pitta":
        "Your Vata constitution typically has variable digestion. Intense, fast digestion with acidity suggests Pitta aggravation from spicy food or emotional intensity.",
      "vata→kapha":
        "Your Vata constitution usually has light, variable digestion. Slow, heavy digestion indicates Kapha buildup — possibly from heavy food or a sedentary period.",
    },
  },
  {
    questionId: "sleep",
    explanations: {
      "kapha→vata":
        "Your Kapha constitution should give you deep, easy sleep. Light, disturbed sleep is a clear sign of Vata aggravation — racing thoughts, anxiety, or an irregular schedule are likely causes.",
      "kapha→pitta":
        "Your Kapha constitution normally means deep sleep. Moderate, efficient sleep with early waking can indicate Pitta influence — possibly from work intensity or unresolved frustration.",
      "pitta→vata":
        "Your Pitta constitution should give you moderate, sound sleep. Difficulty falling asleep and light sleep indicate Vata disturbance — anxiety, overthinking, or irregular routine may be the cause.",
      "pitta→kapha":
        "Your Pitta constitution normally needs only 6-7 hours. Heavy, excessive sleep suggests Kapha has increased — possibly from heavy food, lack of stimulation, or emotional withdrawal.",
      "vata→pitta":
        "Your Vata constitution typically has light sleep. If you're sleeping moderately well with no issues, Pitta may be providing stability — this could actually be positive.",
      "vata→kapha":
        "Your Vata constitution usually means light sleep. Deep, heavy sleep that's hard to wake from suggests Kapha accumulation — possibly from heavy food, oversleeping, or depression.",
    },
  },
  {
    questionId: "stress_response",
    explanations: {
      "kapha→vata":
        "Under stress, your Kapha constitution would normally make you withdraw or feel heavy. Anxiety and worry indicate Vata has invaded your mental space — this is often caused by an irregular lifestyle, lack of grounding, or too much stimulation.",
      "kapha→pitta":
        "Under stress, Kapha types normally shut down or comfort-eat. Anger and frustration suggest Pitta is aggravated — competition, unmet expectations, or suppressed emotions may be the trigger.",
      "pitta→vata":
        "Under stress, your Pitta constitution would normally make you angry or frustrated. Anxiety and fear suggest Vata is disturbed — uncertainty, change, or lack of control may be driving this.",
      "pitta→kapha":
        "Under stress, Pitta types normally fight back with anger. Withdrawal and heaviness suggest Kapha has overtaken your response — emotional exhaustion, giving up, or depression may be factors.",
      "vata→pitta":
        "Under stress, your Vata constitution would normally trigger worry and anxiety. Anger and frustration suggest Pitta is aggravated — you're overheating emotionally instead of your usual scattered response.",
      "vata→kapha":
        "Under stress, Vata types normally become anxious and restless. Withdrawal and heaviness suggest Kapha dominance — emotional shutdown or chronic exhaustion may be involved.",
    },
  },
  {
    questionId: "spending",
    explanations: {
      "kapha→vata":
        "Kapha types are natural savers — careful, accumulative, and resistant to spending. Impulsive spending indicates Vata restlessness has crept in — likely connected to the same instability affecting your appetite and stress response.",
      "kapha→pitta":
        "Kapha types normally save carefully. Purposeful, goal-oriented spending suggests Pitta's drive is influencing your financial behavior — ambition and desire for quality are driving purchases.",
      "pitta→vata":
        "Pitta types normally spend purposefully on quality and goals. Impulsive, scattered spending suggests Vata instability — restlessness and lack of focus may be factors.",
      "pitta→kapha":
        "Pitta types spend with intention. Excessive saving or reluctance to spend suggests Kapha's fear of loss has taken hold — possibly connected to emotional insecurity.",
      "vata→pitta":
        "Vata types are naturally impulsive with money. If you're spending purposefully and strategically, Pitta's focus is providing beneficial structure to your financial behavior.",
      "vata→kapha":
        "Vata types normally spend freely. Strong saving tendency suggests Kapha influence — either positive stability or fear-based hoarding.",
    },
  },
];

// ============================================================
// LIKELY CAUSES OF DOSHA DISTURBANCE
// ============================================================

const DISTURBANCE_CAUSES: Record<Dosha, string[]> = {
  vata: [
    "Irregular daily routine (no fixed wake, meal, or sleep times)",
    "Excessive mental stimulation (screens, social media, overthinking)",
    "Lack of grounding activities (no exercise routine, no time in nature)",
    "Cold, dry, or windy environment without warmth",
    "Excessive travel or constant change",
    "Skipping meals or eating at irregular times",
    "Suppressing natural urges (holding in emotions, delaying bathroom, ignoring hunger)",
    "Anxiety, fear, or a period of uncertainty in life",
    "Too much raw, cold, or dry food",
    "Lack of warm, nourishing, oily food",
  ],
  pitta: [
    "Excess spicy, sour, or salty food",
    "Competitive or high-pressure environment",
    "Suppressed anger or frustration",
    "Working in extreme heat or spending too much time in sun",
    "Excess alcohol, coffee, or stimulants",
    "Perfectionism and inability to relax",
    "Skipping meals leading to intense hunger and acidity",
    "Over-exercising, especially in hot conditions",
    "Eating too much fried or oily food",
    "Unresolved conflicts in relationships or work",
  ],
  kapha: [
    "Excessive sleep, especially sleeping past sunrise",
    "Sedentary lifestyle with little physical movement",
    "Heavy, oily, sweet, or cold food in excess",
    "Emotional eating or eating out of boredom",
    "Cold, damp, cloudy weather for extended periods",
    "Avoiding challenges and staying in comfort zone",
    "Excess dairy products (milk, cheese, ice cream)",
    "Lack of mental stimulation or new experiences",
    "Unprocessed grief or sadness leading to withdrawal",
    "Overeating or eating large meals late at night",
  ],
};

// ============================================================
// IMMEDIATE ACTIONS BY DISTURBED DOSHA
// ============================================================

const IMMEDIATE_ACTIONS: Record<Dosha, string> = {
  vata:
    "Your most important first step is establishing a fixed daily routine — same wake time, same meal times, same bedtime. Vata is pacified by regularity. Also, switch to warm food and warm water immediately, and do a gentle self-oil massage (Abhyanga) before your bath to ground the nervous system.",
  pitta:
    "Your most important first step is reducing sources of heat — both physical (spicy food, alcohol, excess sun) and emotional (competition, arguments, perfectionism). Favour cooling foods (cucumber, coconut, mint), take walks in nature, and practice 5 minutes of slow breathing before bed to release the day's accumulated heat.",
  kapha:
    "Your most important first step is breaking inertia through physical movement. Wake before 6 AM (non-negotiable for Kapha), do 5 minutes of Kapalabhati breathing, and get vigorous exercise daily. Reduce heavy, sweet, and cold food. These changes will start lifting the heaviness within days.",
};

// ============================================================
// MAIN VIKRITI DETECTION FUNCTION
// ============================================================

export function detectVikriti(
  answers: AssessmentAnswers,
  prakriti: PrakritiResult
): VikritiResult {
  const physicalVikritiQuestions = getPhysicalVikritiQuestions();
  const evidence: VikritiEvidence[] = [];
  const contradictionCounts: Record<Dosha, number> = {
    vata: 0,
    pitta: 0,
    kapha: 0,
  };

  // --------------------------------------------------------
  // Check each vikriti indicator question for contradictions
  // --------------------------------------------------------
  for (const question of physicalVikritiQuestions) {
    const answer = answers[question.id];
    if (!answer) continue;

    // What dosha does this answer point to?
    const answerDosha = getDominantDoshaFromAnswer(answer.scores);
    if (!answerDosha) continue;

    // Does this match the Prakriti?
    const matchesPrakriti =
      answerDosha === prakriti.primary || answerDosha === prakriti.secondary;

    if (!matchesPrakriti) {
      // This is a contradiction — the current state doesn't match the constitution
      contradictionCounts[answerDosha]++;

      // Find the selected option text
      const selectedOption = question.options.find(
        (opt) => opt.id === answer.selectedOptionId
      );

      // Get the specific explanation for this contradiction
      const explanation = getContradictionExplanation(
        question.id,
        prakriti.primary,
        answerDosha
      );

      evidence.push({
        questionId: question.id,
        questionText: question.question,
        selectedAnswer: selectedOption?.text || "Unknown",
        expectedDosha: getExpectedPattern(question.id, prakriti.primary),
        actualDosha: answerDosha,
        explanation,
      });
    }
  }

  // --------------------------------------------------------
  // Determine if there's a significant disturbance
  // --------------------------------------------------------
  // A disturbance is significant if 2+ vikriti indicators
  // point to the same foreign dosha
  const sortedContradictions = Object.entries(contradictionCounts)
    .filter(([dosha]) => dosha !== prakriti.primary && dosha !== prakriti.secondary)
    .sort(([, a], [, b]) => b - a);

  const topContradiction = sortedContradictions[0];
  const hasDisturbance = topContradiction ? topContradiction[1] >= 2 : false;
  const disturbedDosha = hasDisturbance
    ? (topContradiction[0] as Dosha)
    : null;

  // Even a single contradiction is worth noting (mild disturbance)
  const hasMildDisturbance = evidence.length >= 1 && !hasDisturbance;

  // Determine severity
  let severity: VikritiResult["severity"] = null;
  if (hasDisturbance) {
    const count = topContradiction[1];
    if (count >= 4) severity = "significant";
    else if (count >= 3) severity = "moderate";
    else severity = "mild";
  } else if (hasMildDisturbance) {
    severity = "mild";
  }

  // --------------------------------------------------------
  // Build the result
  // --------------------------------------------------------
  if (hasDisturbance && disturbedDosha) {
    return {
      hasDisturbance: true,
      disturbedDosha,
      severity,
      evidence,
      summary: buildDisturbanceSummary(prakriti, disturbedDosha, severity!, evidence),
      causes: selectLikelyCauses(disturbedDosha, answers),
      immediateAction: IMMEDIATE_ACTIONS[disturbedDosha],
    };
  }

  if (hasMildDisturbance && evidence.length > 0) {
    // Single contradiction — note it but don't alarm
    const mildDosha = evidence[0].actualDosha;
    return {
      hasDisturbance: false,
      disturbedDosha: mildDosha,
      severity: "mild",
      evidence,
      summary: `Your constitution is mostly aligned, but there's a slight ${capitalize(mildDosha)} influence in your current state. This is not a significant imbalance — just something to be aware of. ${evidence[0].explanation}`,
      causes: selectLikelyCauses(mildDosha, answers).slice(0, 3),
      immediateAction: `No urgent action needed. Simply be mindful of ${capitalize(mildDosha)}-aggravating habits and follow the general recommendations for your ${prakriti.label} constitution.`,
    };
  }

  // No disturbance — Prakriti and Vikriti are aligned
  return {
    hasDisturbance: false,
    disturbedDosha: null,
    severity: null,
    evidence: [],
    summary:
      "Your current state is well-aligned with your birth constitution. Your Prakriti and Vikriti match, which means your body is in its natural balance. Focus on maintaining this through seasonal awareness and consistent sattvic practices.",
    causes: [],
    immediateAction:
      "No corrective action needed. Continue your current lifestyle and follow the preventive recommendations for your constitution to maintain this healthy balance.",
  };
}

// ============================================================
// HELPER: Build disturbance summary
// ============================================================

function buildDisturbanceSummary(
  prakriti: PrakritiResult,
  disturbedDosha: Dosha,
  severity: "mild" | "moderate" | "significant",
  evidence: VikritiEvidence[]
): string {
  const severityWord =
    severity === "significant"
      ? "significant"
      : severity === "moderate"
      ? "noticeable"
      : "mild";

  const evidenceCount = evidence.filter(
    (e) => e.actualDosha === disturbedDosha
  ).length;

  const evidenceAreas = evidence
    .filter((e) => e.actualDosha === disturbedDosha)
    .map((e) => questionIdToHumanArea(e.questionId))
    .join(", ");

  return `Your birth constitution is ${prakriti.label}, but there is a ${severityWord} ${capitalize(disturbedDosha)} disturbance in your current state. ${evidenceCount} of your current-state answers (${evidenceAreas}) show ${capitalize(disturbedDosha)} patterns instead of the ${prakriti.label} patterns your body naturally tends toward. This mismatch between your Prakriti and Vikriti is exactly what Ayurveda aims to correct — and the good news is that since this is a current imbalance (not your fixed nature), it can be reversed through the right diet, routine, and practices.`;
}

// ============================================================
// HELPER: Get contradiction explanation
// ============================================================

function getContradictionExplanation(
  questionId: string,
  prakritiPrimary: Dosha,
  actualDosha: Dosha
): string {
  const template = CONTRADICTION_EXPLANATIONS.find(
    (t) => t.questionId === questionId
  );
  if (!template) {
    return `Your ${questionIdToHumanArea(questionId)} pattern currently shows ${capitalize(actualDosha)} characteristics instead of the ${capitalize(prakritiPrimary)} pattern expected from your constitution.`;
  }

  const key = `${prakritiPrimary}→${actualDosha}`;
  return (
    template.explanations[key] ||
    `Your ${questionIdToHumanArea(questionId)} pattern currently shows ${capitalize(actualDosha)} characteristics, which differs from your ${capitalize(prakritiPrimary)} constitution.`
  );
}

// ============================================================
// HELPER: Get expected pattern description
// ============================================================

function getExpectedPattern(questionId: string, primaryDosha: Dosha): string {
  const expectations: Record<string, Record<Dosha, string>> = {
    appetite: {
      vata: "Irregular appetite (Vata pattern)",
      pitta: "Strong, sharp appetite (Pitta pattern)",
      kapha: "Slow, steady appetite (Kapha pattern)",
    },
    digestion: {
      vata: "Variable digestion with gas (Vata pattern)",
      pitta: "Fast, strong digestion with acidity (Pitta pattern)",
      kapha: "Slow, heavy digestion (Kapha pattern)",
    },
    sleep: {
      vata: "Light, disturbed sleep (Vata pattern)",
      pitta: "Moderate, efficient sleep (Pitta pattern)",
      kapha: "Deep, heavy sleep (Kapha pattern)",
    },
    stress_response: {
      vata: "Anxiety and worry (Vata pattern)",
      pitta: "Anger and frustration (Pitta pattern)",
      kapha: "Withdrawal and heaviness (Kapha pattern)",
    },
    spending: {
      vata: "Impulsive spending (Vata pattern)",
      pitta: "Purposeful, planned spending (Pitta pattern)",
      kapha: "Natural saving tendency (Kapha pattern)",
    },
  };

  return expectations[questionId]?.[primaryDosha] || `${capitalize(primaryDosha)} pattern`;
}

// ============================================================
// HELPER: Select likely causes based on disturbed dosha + answers
// ============================================================

function selectLikelyCauses(
  disturbedDosha: Dosha,
  answers: AssessmentAnswers
): string[] {
  const allCauses = DISTURBANCE_CAUSES[disturbedDosha];
  const selectedCauses: string[] = [];

  // Always include the top 2 most common causes for this dosha
  selectedCauses.push(allCauses[0], allCauses[1]);

  // Add context-specific causes based on answers

  // If routine is irregular (tamas), add routine-related causes
  const routineAnswer = answers["daily_routine"];
  if (routineAnswer && (routineAnswer.scores.tamas || 0) > 0) {
    if (disturbedDosha === "vata") {
      selectedCauses.push("Irregular daily routine (no fixed wake, meal, or sleep times)");
    } else if (disturbedDosha === "kapha") {
      selectedCauses.push("Excessive sleep, especially sleeping past sunrise");
    }
  }

  // If food preference is rajasic, add food-related causes
  const foodAnswer = answers["food_preference"];
  if (foodAnswer && (foodAnswer.scores.rajas || 0) > 0) {
    if (disturbedDosha === "pitta") {
      selectedCauses.push("Excess spicy, sour, or salty food from restaurant/street food habits");
    } else if (disturbedDosha === "vata") {
      selectedCauses.push("Too much stimulating food without enough warm, grounding meals");
    }
  }

  // If stress response is anxiety (vata), add mental causes
  const stressAnswer = answers["stress_response"];
  if (stressAnswer && (stressAnswer.scores.vata || 0) > 0) {
    selectedCauses.push("Anxiety, fear, or a period of uncertainty in life");
  }

  // If food preference is tamasic, add heaviness causes
  if (foodAnswer && (foodAnswer.scores.tamas || 0) > 0) {
    if (disturbedDosha === "kapha") {
      selectedCauses.push("Heavy, oily, sweet, or cold food in excess");
    }
  }

  // Deduplicate and limit to 5
  const unique = [...new Set(selectedCauses)];
  return unique.slice(0, 5);
}

// ============================================================
// UTILITY FUNCTIONS
// ============================================================

/**
 * Get the dominant dosha from a single answer's scores
 */
function getDominantDoshaFromAnswer(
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
 * Convert question ID to human-readable area name
 */
function questionIdToHumanArea(questionId: string): string {
  const mapping: Record<string, string> = {
    appetite: "appetite",
    digestion: "digestion",
    sleep: "sleep patterns",
    stress_response: "stress response",
    spending: "spending habits",
  };
  return mapping[questionId] || questionId;
}

/**
 * Capitalize first letter
 */
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
