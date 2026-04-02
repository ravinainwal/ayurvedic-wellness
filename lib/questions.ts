// ============================================================
// AYURVEDIC WELLNESS ASSESSMENT — COMPLETE QUESTION BANK
// ============================================================
// 18 questions organized into 6 steps of 3 questions each
// Steps 1-5: Physical constitution (dosha scoring)
// Step 6: Mental constitution (guna scoring)
// Each option carries weighted scores for V/P/K or S/R/T
// Questions tagged as 'prakriti' (lifetime) or 'vikriti' (current state)
// ============================================================

export interface QuestionOption {
  id: string;
  text: string;
  description: string; // Short explanation shown below the option text
  scores: {
    vata?: number;
    pitta?: number;
    kapha?: number;
    sattva?: number;
    rajas?: number;
    tamas?: number;
  };
}

export interface Question {
  id: string;
  category: "physical" | "mental";
  subcategory: string;
  constitutionType: "prakriti" | "vikriti"; // Lifetime trait or current state?
  question: string;
  helpText?: string; // Optional guidance for the user
  step: number; // Which step (1-6) this belongs to
  options: QuestionOption[];
}

export interface StepInfo {
  step: number;
  title: string;
  description: string;
}

// ============================================================
// STEP METADATA — shown in progress bar and step headers
// ============================================================

export const STEPS: StepInfo[] = [
  {
    step: 1,
    title: "Body basics",
    description: "Your frame, joints, and skin",
  },
  {
    step: 2,
    title: "Hair, eyes & temperature",
    description: "Your external traits and preferences",
  },
  {
    step: 3,
    title: "Digestion & voice",
    description: "How your body processes food",
  },
  {
    step: 4,
    title: "Sleep, sweat & weight",
    description: "Your body's daily patterns",
  },
  {
    step: 5,
    title: "Mind & emotions",
    description: "How your mind works under pressure",
  },
  {
    step: 6,
    title: "Mental constitution",
    description: "Your current mental patterns",
  },
];

// ============================================================
// COMPLETE QUESTION BANK — 18 QUESTIONS
// ============================================================

export const QUESTIONS: Question[] = [
  // --------------------------------------------------------
  // STEP 1: Body basics (Physical — Prakriti)
  // --------------------------------------------------------
  {
    id: "body_frame",
    category: "physical",
    subcategory: "body_frame",
    constitutionType: "prakriti",
    question: "What best describes your body frame?",
    helpText: "Think about your natural build throughout your life, not just now.",
    step: 1,
    options: [
      {
        id: "body_frame_v",
        text: "Thin and slender",
        description: "Narrow shoulders, light build, hard to gain weight",
        scores: { vata: 2 },
      },
      {
        id: "body_frame_p",
        text: "Medium and athletic",
        description: "Proportionate build, moderate weight, well-defined muscles",
        scores: { pitta: 2 },
      },
      {
        id: "body_frame_k",
        text: "Large and stocky",
        description: "Broad shoulders, solid build, gain weight easily",
        scores: { kapha: 2 },
      },
    ],
  },
  {
    id: "joints",
    category: "physical",
    subcategory: "joints",
    constitutionType: "prakriti",
    question: "How are your joints?",
    helpText: "Consider how your joints have always been.",
    step: 1,
    options: [
      {
        id: "joints_v",
        text: "Prominent and bony",
        description: "Visible, may crack or pop, not well cushioned",
        scores: { vata: 2 },
      },
      {
        id: "joints_p",
        text: "Medium and strong",
        description: "Flexible, well-proportioned, rarely cause issues",
        scores: { pitta: 2 },
      },
      {
        id: "joints_k",
        text: "Large and well-padded",
        description: "Sturdy, well-cushioned, strong and thick",
        scores: { kapha: 2 },
      },
    ],
  },
  {
    id: "skin",
    category: "physical",
    subcategory: "skin",
    constitutionType: "prakriti",
    question: "What best describes your skin?",
    helpText: "Think about your skin's natural tendency, not effects of products.",
    step: 1,
    options: [
      {
        id: "skin_v",
        text: "Dry and rough",
        description: "Tends to crack, needs moisturizer, thin with visible veins",
        scores: { vata: 2 },
      },
      {
        id: "skin_p",
        text: "Soft and warm",
        description: "Prone to rashes, sunburn, freckles, or redness",
        scores: { pitta: 2 },
      },
      {
        id: "skin_k",
        text: "Thick and oily",
        description: "Smooth, cool to touch, rarely dry, may be prone to acne",
        scores: { kapha: 2 },
      },
    ],
  },

  // --------------------------------------------------------
  // STEP 2: Hair, eyes, temperature (Physical — Prakriti)
  // --------------------------------------------------------
  {
    id: "hair",
    category: "physical",
    subcategory: "hair",
    constitutionType: "prakriti",
    question: "What best describes your hair?",
    helpText: "Consider your hair's natural texture and tendency.",
    step: 2,
    options: [
      {
        id: "hair_v",
        text: "Dry and brittle",
        description: "Thin, frizzy, rough texture, prone to split ends",
        scores: { vata: 2 },
      },
      {
        id: "hair_p",
        text: "Fine and soft",
        description: "Tends to thin or grey early, straight, silky",
        scores: { pitta: 2 },
      },
      {
        id: "hair_k",
        text: "Thick and lustrous",
        description: "Oily, abundant, wavy, strong, dark and shiny",
        scores: { kapha: 2 },
      },
    ],
  },
  {
    id: "eyes",
    category: "physical",
    subcategory: "eyes",
    constitutionType: "prakriti",
    question: "What best describes your eyes?",
    helpText: "Think about your eyes' natural appearance and behavior.",
    step: 2,
    options: [
      {
        id: "eyes_v",
        text: "Small and active",
        description: "Dry, blink frequently, small or slightly sunken",
        scores: { vata: 2 },
      },
      {
        id: "eyes_p",
        text: "Sharp and penetrating",
        description: "Sensitive to light, intense gaze, reddish tinge possible",
        scores: { pitta: 2 },
      },
      {
        id: "eyes_k",
        text: "Large and calm",
        description: "Whites very prominent, steady gaze, thick lashes",
        scores: { kapha: 2 },
      },
    ],
  },
  {
    id: "temperature",
    category: "physical",
    subcategory: "temperature",
    constitutionType: "prakriti",
    question: "What is your temperature preference?",
    helpText: "Which climate makes you feel most comfortable and energetic?",
    step: 2,
    options: [
      {
        id: "temperature_v",
        text: "I love warmth",
        description: "Hate cold weather, cold hands and feet, seek warmth always",
        scores: { vata: 2 },
      },
      {
        id: "temperature_p",
        text: "I love cool weather",
        description: "Hate heat, feel drained in summer, body runs warm",
        scores: { pitta: 2 },
      },
      {
        id: "temperature_k",
        text: "I'm adaptable",
        description: "Comfortable most of the year, dislike cold and damp weather",
        scores: { kapha: 2 },
      },
    ],
  },

  // --------------------------------------------------------
  // STEP 3: Digestion and voice (Physical — mixed Prakriti/Vikriti)
  // --------------------------------------------------------
  {
    id: "appetite",
    category: "physical",
    subcategory: "appetite",
    constitutionType: "vikriti", // Current state indicator
    question: "How is your appetite?",
    helpText: "Think about your hunger patterns in recent months.",
    step: 3,
    options: [
      {
        id: "appetite_v",
        text: "Irregular",
        description: "Sometimes very hungry, sometimes no appetite at all",
        scores: { vata: 2 },
      },
      {
        id: "appetite_p",
        text: "Strong and sharp",
        description: "Get very hungry on time, irritable if I miss a meal",
        scores: { pitta: 2 },
      },
      {
        id: "appetite_k",
        text: "Slow and steady",
        description: "Can easily skip meals, not bothered by missing food",
        scores: { kapha: 2 },
      },
    ],
  },
  {
    id: "digestion",
    category: "physical",
    subcategory: "digestion",
    constitutionType: "vikriti", // Current state indicator
    question: "How is your digestion?",
    helpText: "How does your stomach typically behave after meals?",
    step: 3,
    options: [
      {
        id: "digestion_v",
        text: "Variable and gassy",
        description: "Sometimes good, sometimes bloating, gas, or constipation",
        scores: { vata: 2 },
      },
      {
        id: "digestion_p",
        text: "Fast and strong",
        description: "Digest quickly, prone to acidity, heartburn, loose stools",
        scores: { pitta: 2 },
      },
      {
        id: "digestion_k",
        text: "Slow and heavy",
        description: "Takes long to digest, feel heavy or lethargic after eating",
        scores: { kapha: 2 },
      },
    ],
  },
  {
    id: "voice",
    category: "physical",
    subcategory: "voice",
    constitutionType: "prakriti",
    question: "What best describes your voice?",
    step: 3,
    options: [
      {
        id: "voice_v",
        text: "Soft and low",
        description: "Sometimes hoarse or weak, may trail off while speaking",
        scores: { vata: 2 },
      },
      {
        id: "voice_p",
        text: "Strong and sharp",
        description: "Clear, commanding, can be loud, convincing tone",
        scores: { pitta: 2 },
      },
      {
        id: "voice_k",
        text: "Deep and pleasant",
        description: "Melodious, soothing, resonant, people enjoy listening",
        scores: { kapha: 2 },
      },
    ],
  },

  // --------------------------------------------------------
  // STEP 4: Sleep, sweat, weight (Physical — mixed)
  // --------------------------------------------------------
  {
    id: "sleep",
    category: "physical",
    subcategory: "sleep",
    constitutionType: "vikriti", // Current state indicator
    question: "How is your sleep?",
    helpText: "Think about your recent sleep patterns.",
    step: 4,
    options: [
      {
        id: "sleep_v",
        text: "Light and disturbed",
        description: "Hard to fall asleep, wake easily, mind races at night",
        scores: { vata: 2 },
      },
      {
        id: "sleep_p",
        text: "Moderate and sufficient",
        description: "Fall asleep easily, 6-7 hours enough, wake feeling clear",
        scores: { pitta: 2 },
      },
      {
        id: "sleep_k",
        text: "Deep and heavy",
        description: "Love sleeping, hard to wake up, need 8+ hours, feel groggy",
        scores: { kapha: 2 },
      },
    ],
  },
  {
    id: "perspiration",
    category: "physical",
    subcategory: "perspiration",
    constitutionType: "prakriti",
    question: "How much do you perspire?",
    step: 4,
    options: [
      {
        id: "perspiration_v",
        text: "Rarely sweat",
        description: "Even during exercise, very little perspiration",
        scores: { vata: 2 },
      },
      {
        id: "perspiration_p",
        text: "Sweat easily and a lot",
        description: "Even in mild heat, perspire heavily, may have strong odor",
        scores: { pitta: 2 },
      },
      {
        id: "perspiration_k",
        text: "Moderate perspiration",
        description: "Sweat during exercise but not excessively, pleasant odor",
        scores: { kapha: 2 },
      },
    ],
  },
  {
    id: "weight",
    category: "physical",
    subcategory: "weight",
    constitutionType: "prakriti",
    question: "What is your weight tendency?",
    helpText: "Think about your lifelong pattern, not recent changes.",
    step: 4,
    options: [
      {
        id: "weight_v",
        text: "Hard to gain weight",
        description: "Naturally thin, lose weight easily, struggle to put on mass",
        scores: { vata: 2 },
      },
      {
        id: "weight_p",
        text: "Gain and lose easily",
        description: "Moderate weight, body responds quickly to diet and exercise",
        scores: { pitta: 2 },
      },
      {
        id: "weight_k",
        text: "Gain easily, hard to lose",
        description: "Put on weight quickly, very hard to lose, tendency to be heavy",
        scores: { kapha: 2 },
      },
    ],
  },

  // --------------------------------------------------------
  // STEP 5: Mind and emotions (Physical Prakriti mental attributes + Vikriti)
  // --------------------------------------------------------
  {
    id: "mind",
    category: "physical",
    subcategory: "mind",
    constitutionType: "prakriti",
    question: "How does your mind work?",
    helpText: "Think about your natural mental tendencies throughout life.",
    step: 5,
    options: [
      {
        id: "mind_v",
        text: "Quick and creative",
        description: "Learn fast but forget fast, restless, many ideas at once",
        scores: { vata: 2 },
      },
      {
        id: "mind_p",
        text: "Sharp and focused",
        description: "Logical, competitive, analytical, get angry when challenged",
        scores: { pitta: 2 },
      },
      {
        id: "mind_k",
        text: "Calm and steady",
        description: "Slow to learn but never forget, loyal, patient, methodical",
        scores: { kapha: 2 },
      },
    ],
  },
  {
    id: "stress_response",
    category: "physical",
    subcategory: "stress_response",
    constitutionType: "vikriti", // Current state indicator
    question: "Under stress, what emotion dominates you?",
    helpText: "Think about your most common reaction in recent stressful situations.",
    step: 5,
    options: [
      {
        id: "stress_v",
        text: "Anxiety and worry",
        description: "Fear, nervousness, racing thoughts, panic, can't sit still",
        scores: { vata: 2 },
      },
      {
        id: "stress_p",
        text: "Anger and frustration",
        description: "Irritation, impatience, blame others, need to control",
        scores: { pitta: 2 },
      },
      {
        id: "stress_k",
        text: "Withdrawal and heaviness",
        description: "Shut down, avoid confrontation, feel stuck, comfort eating",
        scores: { kapha: 2 },
      },
    ],
  },
  {
    id: "spending",
    category: "physical",
    subcategory: "spending",
    constitutionType: "vikriti", // Current state indicator
    question: "What is your relationship with money?",
    helpText: "Think about your natural spending pattern.",
    step: 5,
    options: [
      {
        id: "spending_v",
        text: "Spend impulsively",
        description: "Buy on impulse, money comes and goes, hard to save",
        scores: { vata: 2 },
      },
      {
        id: "spending_p",
        text: "Spend purposefully",
        description: "Buy quality items, planned purchases, invest in goals",
        scores: { pitta: 2 },
      },
      {
        id: "spending_k",
        text: "Save naturally",
        description: "Don't like spending, accumulate wealth, very careful with money",
        scores: { kapha: 2 },
      },
    ],
  },

  // --------------------------------------------------------
  // STEP 6: Mental constitution (Guna assessment — current state)
  // All questions are 'vikriti' type as gunas always fluctuate
  // --------------------------------------------------------
  {
    id: "daily_mindset",
    category: "mental",
    subcategory: "daily_mindset",
    constitutionType: "vikriti",
    question: "What is your dominant state of mind on most days?",
    helpText: "Be honest about how you feel most of the time recently.",
    step: 6,
    options: [
      {
        id: "mindset_s",
        text: "Calm and content",
        description: "Grateful, peaceful, clear-headed, at ease with life",
        scores: { sattva: 2 },
      },
      {
        id: "mindset_r",
        text: "Driven and restless",
        description: "Ambitious, always chasing the next goal, hard to relax",
        scores: { rajas: 2 },
      },
      {
        id: "mindset_t",
        text: "Heavy and unmotivated",
        description: "Procrastinating, hard to get started, foggy, low energy",
        scores: { tamas: 2 },
      },
    ],
  },
  {
    id: "food_preference",
    category: "mental",
    subcategory: "food_preference",
    constitutionType: "vikriti",
    question: "What type of food are you naturally drawn to?",
    helpText: "Think about what you crave and enjoy most often.",
    step: 6,
    options: [
      {
        id: "food_s",
        text: "Fresh and home-cooked",
        description: "Natural, light meals, fruits, vegetables, simple cooking",
        scores: { sattva: 2 },
      },
      {
        id: "food_r",
        text: "Spicy and stimulating",
        description: "Restaurant food, street food, strong flavors, exciting tastes",
        scores: { rajas: 2 },
      },
      {
        id: "food_t",
        text: "Heavy and processed",
        description: "Fried food, leftovers, overeating, eating late at night",
        scores: { tamas: 2 },
      },
    ],
  },
  {
    id: "daily_routine",
    category: "mental",
    subcategory: "daily_routine",
    constitutionType: "vikriti",
    question: "What is your daily routine like?",
    helpText: "Think about your actual routine, not what you wish it was.",
    step: 6,
    options: [
      {
        id: "routine_s",
        text: "Regular and disciplined",
        description: "Wake early, eat on time, consistent sleep, structured day",
        scores: { sattva: 2 },
      },
      {
        id: "routine_r",
        text: "Somewhat irregular",
        description: "Try to maintain routine but get distracted by work or desires",
        scores: { rajas: 2 },
      },
      {
        id: "routine_t",
        text: "Very irregular",
        description: "No fixed routine, sleep late, eat randomly, no structure",
        scores: { tamas: 2 },
      },
    ],
  },
];

// ============================================================
// HELPER FUNCTIONS
// ============================================================

/**
 * Get all questions for a specific step
 */
export function getQuestionsForStep(step: number): Question[] {
  return QUESTIONS.filter((q) => q.step === step);
}

/**
 * Get step info by step number
 */
export function getStepInfo(step: number): StepInfo | undefined {
  return STEPS.find((s) => s.step === step);
}

/**
 * Get all physical questions (Steps 1-5, used for dosha scoring)
 */
export function getPhysicalQuestions(): Question[] {
  return QUESTIONS.filter((q) => q.category === "physical");
}

/**
 * Get all mental questions (Step 6, used for guna scoring)
 */
export function getMentalQuestions(): Question[] {
  return QUESTIONS.filter((q) => q.category === "mental");
}

/**
 * Get all vikriti indicator questions
 * These are the questions whose answers are compared against
 * Prakriti to detect current imbalances
 */
export function getVikritiIndicatorQuestions(): Question[] {
  return QUESTIONS.filter((q) => q.constitutionType === "vikriti");
}

/**
 * Get vikriti indicator questions that are physical (dosha-scored)
 * These are specifically used for Vikriti detection algorithm
 * (appetite, digestion, sleep, stress_response, spending)
 */
export function getPhysicalVikritiQuestions(): Question[] {
  return QUESTIONS.filter(
    (q) => q.constitutionType === "vikriti" && q.category === "physical"
  );
}

/**
 * Total number of steps
 */
export const TOTAL_STEPS = STEPS.length;

/**
 * Total number of questions
 */
export const TOTAL_QUESTIONS = QUESTIONS.length;
