// ============================================================
// AYURVEDIC WELLNESS ASSESSMENT — RECOMMENDATION DATABASE
// ============================================================
// Complete personalized recommendations for all 7 constitution
// types, plus Vikriti modifiers and Guna modifiers.
//
// This is the intellectual core of the app — the data that
// transforms a dosha label into a complete wellness plan.
//
// Structure:
//   1. Type definitions
//   2. Base recommendations for 7 Prakriti types
//   3. Vikriti modifiers (applied on top of base)
//   4. Guna modifiers (applied on top of base)
//   5. Seasonal recommendations
//   6. Daily routine templates
//   7. Main recommendation builder function
// ============================================================

import type { Dosha, Guna, AgniType, ScoringResult } from "./scoring";
import type { VikritiResult } from "./vikriti-detector";

// ============================================================
// TYPES
// ============================================================

export interface TasteAdvice {
  taste: string;
  action: "favour" | "reduce" | "moderate";
  examples: string;
  reason: string;
}

export interface FoodItem {
  category: string;
  items: string[];
}

export interface CleansingPractice {
  name: string;
  frequency: string;
  duration: string;
  instructions: string;
  benefit: string;
}

export interface FastingAdvice {
  recommended: string;
  frequency: string;
  instructions: string;
  breakWith: string;
  caution: string;
}

export interface MentalPractice {
  name: string;
  duration: string;
  when: string;
  instructions: string;
  whyForYou: string;
}

export interface AfflictionAdvice {
  affliction: string;
  risk: "high" | "moderate" | "low";
  remedy: string;
}

export interface RoutineItem {
  time: string;
  activity: string;
  details: string;
}

export interface SeasonAdvice {
  season: string;
  months: string;
  risk: "high" | "moderate" | "low";
  dietAdjustment: string;
  lifestyleAdjustment: string;
  keyFoods: string[];
}

export interface EatingSenseRule {
  rule: string;
  details: string;
  whyForYou: string;
}

export interface PanchaKarmaAdvice {
  primary: string;
  secondary: string;
  note: string;
}

export interface ConstitutionRecommendation {
  constitutionKey: string;
  priority: string;
  tastes: TasteAdvice[];
  foodsToEat: FoodItem[];
  foodsToAvoid: FoodItem[];
  eatingSense: EatingSenseRule[];
  cleansing: CleansingPractice[];
  fasting: FastingAdvice;
  mentalPractices: MentalPractice[];
  afflictions: AfflictionAdvice[];
  dailyRoutine: RoutineItem[];
  seasonal: SeasonAdvice[];
  panchaKarma: PanchaKarmaAdvice;
}

export interface FullRecommendation extends ConstitutionRecommendation {
  vikritiModifications: string[];
  gunaModifications: string[];
}

// ============================================================
// BASE RECOMMENDATIONS — ALL 7 CONSTITUTION TYPES
// ============================================================

const BASE_RECOMMENDATIONS: Record<string, ConstitutionRecommendation> = {

// ============================================
// VATA
// ============================================
"vata": {
  constitutionKey: "vata",
  priority: "Establish regularity in all aspects of life — routine is your medicine",
  tastes: [
    { taste: "Sweet", action: "favour", examples: "Whole grains, rice, ghee, milk, sweet fruits, dates, jaggery", reason: "Sweet taste is grounding and nourishing — it directly pacifies Vata's lightness and dryness" },
    { taste: "Sour", action: "favour", examples: "Lemon, amla, yogurt (daytime only), tamarind, fermented foods", reason: "Sour taste is warming and stimulates digestion — helps your variable Agni" },
    { taste: "Salty", action: "favour", examples: "Rock salt, sea salt in moderation, seaweed", reason: "Salt is grounding, warming, and aids digestion — counters Vata's dryness" },
    { taste: "Pungent", action: "reduce", examples: "Excess chilli, raw garlic, raw onion", reason: "Pungent taste increases air and dryness — aggravates Vata significantly" },
    { taste: "Bitter", action: "reduce", examples: "Excess bitter gourd, raw leafy greens, neem", reason: "Bitter is cold, light, and dry — all qualities that increase Vata" },
    { taste: "Astringent", action: "reduce", examples: "Raw banana, excess beans, pomegranate", reason: "Astringent is drying and gas-producing — directly aggravates Vata" },
  ],
  foodsToEat: [
    { category: "Grains", items: ["Basmati rice", "Wheat", "Oats (cooked)", "Quinoa"] },
    { category: "Lentils", items: ["Moong dal", "Masoor dal (red lentil)", "Toor dal — all well-cooked and soupy"] },
    { category: "Vegetables", items: ["Cooked carrots", "Beetroot", "Sweet potato", "Asparagus", "Zucchini", "Okra", "Pumpkin — all cooked, never raw"] },
    { category: "Fruits", items: ["Banana", "Mango", "Grapes", "Avocado", "Dates", "Figs", "Papaya — ripe and room temperature"] },
    { category: "Dairy", items: ["Warm milk", "Ghee (liberally)", "Fresh paneer", "Butter"] },
    { category: "Oils & Fats", items: ["Sesame oil", "Ghee", "Olive oil — your body needs healthy fats"] },
    { category: "Spices", items: ["Cumin", "Ginger", "Cinnamon", "Cardamom", "Fennel", "Turmeric", "Hing (asafoetida)"] },
    { category: "Drinks", items: ["Warm water", "Ginger tea", "Warm milk with turmeric", "Herbal teas"] },
  ],
  foodsToAvoid: [
    { category: "Cold foods", items: ["Ice cream", "Cold drinks", "Raw salads as main meals", "Cold smoothies"] },
    { category: "Dry foods", items: ["Crackers", "Dry cereals", "Popcorn", "Rice cakes"] },
    { category: "Raw vegetables", items: ["Raw cabbage", "Raw broccoli", "Raw cauliflower", "Sprouts in excess"] },
    { category: "Stimulants", items: ["Excess coffee", "Black tea", "Alcohol", "Carbonated drinks"] },
    { category: "Heavy beans", items: ["Rajma (kidney beans)", "Chickpeas", "Black beans — unless very well cooked with hing"] },
  ],
  eatingSense: [
    { rule: "Eat at fixed times every single day", details: "Breakfast by 8am, lunch by 1pm, dinner by 7pm — no exceptions", whyForYou: "Your Vishama Agni (irregular fire) needs rhythm. Fixed timing trains your digestive fire to be ready." },
    { rule: "Always eat warm, cooked, moist food", details: "Soups, stews, porridges, cooked grains with ghee", whyForYou: "Warm, moist food directly counters Vata's cold, dry nature. It calms your nervous system." },
    { rule: "Never skip meals", details: "Even if not hungry, eat something light and warm at your fixed time", whyForYou: "Skipping meals destabilizes Vata more than any other dosha. It increases anxiety and scatters focus." },
    { rule: "Eat in silence and calm", details: "No screens, no arguments, no rushing. Sit down. Breathe.", whyForYou: "Vata minds are already scattered. Eating while distracted worsens both digestion and mental restlessness." },
    { rule: "Add ghee to everything", details: "A teaspoon of ghee in rice, dal, rotis, and even warm milk", whyForYou: "Ghee is the single best substance for Vata — it lubricates, nourishes, and calms from the inside." },
  ],
  cleansing: [
    { name: "Warm oil self-massage (Abhyanga)", frequency: "Daily", duration: "10-15 minutes before bath", instructions: "Warm sesame oil, massage entire body from head to toe with long strokes on limbs and circular on joints. Wait 15 minutes, then warm bath.", benefit: "Directly calms Vata through the skin. Grounds the nervous system, improves sleep, reduces anxiety." },
    { name: "Sinus cleansing (Jala Neti)", frequency: "2-3 times per week", duration: "5 minutes", instructions: "Lukewarm saline water through a neti pot, alternate nostrils", benefit: "Clears congestion and improves breathing — especially helpful during seasonal transitions that aggravate Vata." },
    { name: "Gentle Pranayama (Nadi Shodhana)", frequency: "Daily", duration: "10 minutes", instructions: "Alternate nostril breathing — inhale left, exhale right, inhale right, exhale left. Slow, gentle rhythm.", benefit: "Balances the nervous system. This is the single best breathing practice for Vata — calming without being stimulating." },
  ],
  fasting: {
    recommended: "Fruit fast or light kitchari fast only",
    frequency: "Once every 2 weeks maximum",
    instructions: "Eat only warm fruits (stewed apples, baked banana) or simple moong dal kitchari throughout the day. Keep meals warm and regular.",
    breakWith: "Warm moong dal soup with ghee",
    caution: "Vata types should NEVER do water fasts or skip meals for fasting. Your light, airy constitution cannot handle food deprivation. Always keep some warm food in the stomach.",
  },
  mentalPractices: [
    { name: "Witness meditation", duration: "10-15 minutes", when: "Evening, before dinner", instructions: "Sit comfortably in a warm room. Close eyes. Watch your thoughts pass like clouds. Don't chase or fight them. When pulled in, gently return to observing.", whyForYou: "Your Vata mind is naturally restless with many thoughts. Witness meditation doesn't fight the thoughts — it changes your relationship with them. Over time, the mental chatter reduces naturally." },
    { name: "Guided visualization", duration: "5-10 minutes", when: "Before sleep", instructions: "Lie down. Visualize warm golden light filling your body from feet to head. See it calming each body part, dissolving tension.", whyForYou: "Vata anxiety is worst at night. Visualization gives your active mind something specific and calming to focus on, replacing worry with peace." },
    { name: "Mindfulness journal", duration: "5 minutes", when: "Before bed", instructions: "Write 3 things you're grateful for today. Write 1 thing that caused anxiety and how it actually turned out.", whyForYou: "Externalizing anxious thoughts onto paper removes their power. Gratitude directly strengthens Sattva." },
  ],
  afflictions: [
    { affliction: "Fear and anxiety", risk: "high", remedy: "Regularity is the antidote. Fixed routine, warm food, warm oil massage, and grounding practices. When anxiety rises, practice slow deep breathing — 4 counts in, 6 counts out." },
    { affliction: "Anger", risk: "low", remedy: "Not a primary risk for Vata. If it arises, it's usually from frustration at scattered energy. Simplify your commitments." },
    { affliction: "Jealousy", risk: "moderate", remedy: "Vata's insecurity can fuel comparison. Journal about it when it arises. Remind yourself that your creative, flexible nature is a unique gift." },
    { affliction: "Greed", risk: "low", remedy: "Vata types are naturally generous. Maintain this quality." },
    { affliction: "Hatred", risk: "low", remedy: "Not a primary risk. If resentment builds, talk to someone you trust — Vata benefits from verbal processing." },
  ],
  dailyRoutine: [
    { time: "6:00 AM", activity: "Wake up", details: "Wake at the same time every day. Drink a glass of warm water." },
    { time: "6:15 AM", activity: "Oil massage", details: "Warm sesame oil Abhyanga (10 min), then warm shower." },
    { time: "6:45 AM", activity: "Gentle movement", details: "Slow yoga, walking, or stretching (20 min). Nothing too vigorous." },
    { time: "7:15 AM", activity: "Pranayama", details: "Nadi Shodhana (alternate nostril breathing) for 10 minutes." },
    { time: "8:00 AM", activity: "Breakfast", details: "Warm oatmeal with ghee, or poha, or warm milk with soaked almonds." },
    { time: "1:00 PM", activity: "Lunch (largest meal)", details: "Rice, dal with ghee, cooked vegetables, warm water." },
    { time: "4:00 PM", activity: "Light snack", details: "Warm milk, dates, or a few soaked almonds." },
    { time: "6:30 PM", activity: "Meditation", details: "Witness meditation (10-15 min) in a quiet, warm space." },
    { time: "7:00 PM", activity: "Dinner", details: "Light, warm soup or kitchari. Nothing heavy or raw." },
    { time: "9:00 PM", activity: "Wind down", details: "Warm milk with nutmeg. Mindfulness journal. No screens." },
    { time: "10:00 PM", activity: "Sleep", details: "Same bedtime every night. Warm, comfortable room." },
  ],
  seasonal: [
    { season: "Late winter / Spring", months: "Feb - Apr", risk: "moderate", dietAdjustment: "Continue warm, nourishing foods. Slightly lighter than deep winter. Add more ginger and warming spices.", lifestyleAdjustment: "Gradually increase activity as weather warms. Spring clean your space and routine.", keyFoods: ["Ginger tea", "Warm soups", "Stewed fruits", "Kitchari"] },
    { season: "Summer", months: "May - Jul", risk: "moderate", dietAdjustment: "Add cooling but not cold foods. Sweet fruits, coconut water (room temp), cucumber. Reduce excess spices.", lifestyleAdjustment: "Avoid excessive sun. Stay hydrated. Keep routine stable despite longer days.", keyFoods: ["Sweet fruits", "Coconut water", "Mint", "Fennel tea"] },
    { season: "Monsoon", months: "Jul - Sep", risk: "high", dietAdjustment: "Strictly warm, cooked food. Add extra ghee and ginger. Avoid raw and cold completely.", lifestyleAdjustment: "Extra routine discipline. The variable weather destabilizes Vata. Daily oil massage is essential.", keyFoods: ["Ginger", "Ghee-rich food", "Hot soups", "Hing in cooking"] },
    { season: "Autumn / Early winter", months: "Oct - Jan", risk: "high", dietAdjustment: "Most nourishing, warm, oily food of the year. Heavy soups, ghee, warm milk, root vegetables.", lifestyleAdjustment: "Maximum routine discipline. Warm clothing. Extra sleep allowed. Daily Abhyanga is critical.", keyFoods: ["Sesame oil", "Root vegetables", "Warm milk", "Heavy soups", "Dates"] },
  ],
  panchaKarma: { primary: "Basti (medicated enema)", secondary: "Nasya (nasal therapy)", note: "Basti is THE primary Pancha-Karma for Vata — it directly treats the colon, which is Vata's seat. Should be done under professional guidance, ideally during autumn." },
},

// ============================================
// PITTA
// ============================================
"pitta": {
  constitutionKey: "pitta",
  priority: "Cool your internal fire — reduce heat in both body and mind",
  tastes: [
    { taste: "Sweet", action: "favour", examples: "Rice, wheat, milk, ghee, sweet fruits, dates, jaggery", reason: "Sweet taste is cooling and nourishing — directly pacifies Pitta's heat" },
    { taste: "Bitter", action: "favour", examples: "Turmeric, neem, methi, karela, leafy greens, aloe vera", reason: "Bitter is the coolest taste — it purifies blood, reduces inflammation, and detoxifies" },
    { taste: "Astringent", action: "favour", examples: "Pomegranate, green beans, raw banana, green tea, honey", reason: "Astringent is cooling and drying — it absorbs excess Pitta moisture and heat" },
    { taste: "Pungent", action: "reduce", examples: "Chilli, excess pepper, raw garlic, mustard", reason: "Pungent is fire + air — directly feeds Pitta's heat and causes inflammation" },
    { taste: "Sour", action: "reduce", examples: "Excess citrus, vinegar, pickles, fermented foods, alcohol", reason: "Sour increases heat and acidity — aggravates Pitta's digestive fire excessively" },
    { taste: "Salty", action: "reduce", examples: "Excess salt, chips, processed food, soy sauce", reason: "Salt retains water and heat — inflames Pitta and raises blood pressure" },
  ],
  foodsToEat: [
    { category: "Grains", items: ["Basmati rice", "Wheat", "Barley", "Oats", "Quinoa"] },
    { category: "Lentils", items: ["Moong dal", "Masoor dal", "Toor dal — not overly spiced"] },
    { category: "Vegetables", items: ["Cucumber", "Bottle gourd", "Ridge gourd", "Spinach", "Broccoli", "Cauliflower", "Peas", "Leafy greens", "Asparagus"] },
    { category: "Fruits", items: ["Sweet apple", "Pear", "Pomegranate", "Sweet grapes", "Watermelon", "Coconut", "Sweet mango", "Fig"] },
    { category: "Dairy", items: ["Milk (cool or room temp)", "Ghee", "Fresh paneer", "Butter (unsalted)"] },
    { category: "Oils & Fats", items: ["Ghee", "Coconut oil", "Sunflower oil — cooling oils preferred"] },
    { category: "Spices", items: ["Coriander", "Fennel", "Turmeric", "Cumin (moderate)", "Cardamom", "Mint", "Saffron"] },
    { category: "Drinks", items: ["Room temperature water", "Coconut water", "Mint tea", "Fennel tea", "Aloe vera juice"] },
  ],
  foodsToAvoid: [
    { category: "Hot spices", items: ["Excess chilli", "Cayenne", "Raw garlic", "Raw onion", "Mustard seeds in excess"] },
    { category: "Sour foods", items: ["Excess tomato", "Vinegar", "Pickles", "Yogurt at night", "Sour cream", "Alcohol"] },
    { category: "Fried/oily", items: ["Deep fried food", "Excess oil", "Fatty meats", "Processed snacks"] },
    { category: "Stimulants", items: ["Coffee (more than 1 cup)", "Alcohol", "Energy drinks", "Excess chocolate"] },
    { category: "Heating foods", items: ["Red meat", "Egg yolk in excess", "Fermented foods in excess", "Honey in excess (heating)"] },
  ],
  eatingSense: [
    { rule: "Never skip meals — especially lunch", details: "Eat three regular meals. Lunch should be largest, between 12-1pm.", whyForYou: "Your Tikshna Agni (sharp fire) burns hot. If you don't feed it on time, it burns your tissues — causing acidity, irritability, and headaches." },
    { rule: "Eat cooling foods, especially in summer", details: "Favour cucumber, coconut, mint, sweet fruits, and room-temperature water.", whyForYou: "Pitta's internal heat needs constant cooling. Without it, inflammation builds up silently." },
    { rule: "Stop eating before you feel completely full", details: "Three-quarters full. Leave space for digestion.", whyForYou: "Your strong Agni can handle large meals but it overproduces acid when overloaded — leading to heartburn and loose stools." },
    { rule: "Eat in a calm, non-competitive environment", details: "No work lunches, no arguing at dinner, no eating while rushing.", whyForYou: "Pitta's competitive mind stays 'on' during meals, keeping stress hormones high. Calm eating lets your body shift to digest mode." },
    { rule: "Avoid eating when angry or frustrated", details: "Wait until you've cooled down. Drink cool water first.", whyForYou: "Anger directly inflames Pitta. Eating while angry amplifies acidity and creates mental Ama." },
  ],
  cleansing: [
    { name: "Sinus cleansing (Jala Neti)", frequency: "Daily", duration: "5 minutes", instructions: "Lukewarm saline water through neti pot. Follow with gentle Pranayama.", benefit: "Cools the head region, clears Pitta-related sinus inflammation, improves clarity." },
    { name: "Cooling Pranayama (Sheetali)", frequency: "Daily", duration: "5-10 minutes", instructions: "Curl tongue into a tube, inhale through the mouth, exhale through the nose. If you can't curl tongue, inhale through teeth (Sheetkari).", benefit: "Directly cools the body and mind. The single best breathing practice for Pitta — reduces anger, acidity, and overheating." },
    { name: "Gentle Kapalabhati", frequency: "3 times per week", duration: "3-5 minutes only", instructions: "Gentle, not forceful. 30-40 exhalations per round, 2-3 rounds maximum.", benefit: "Clears respiratory tract but do NOT overdo — excess Kapalabhati generates heat and aggravates Pitta." },
  ],
  fasting: {
    recommended: "Fruit fast or juice fast",
    frequency: "Once every 2 weeks",
    instructions: "Sweet fruits (apple, pear, grapes, pomegranate) and fresh fruit juices throughout the day. Keep hydrated with coconut water.",
    breakWith: "Light kitchari with cooling spices (coriander, fennel)",
    caution: "Pitta types should avoid complete water fasts — your sharp Agni without food will burn your tissues, causing acidity and irritability. Always keep some sweet, cooling food available.",
  },
  mentalPractices: [
    { name: "Witness meditation", duration: "15-20 minutes", when: "Evening, after work", instructions: "Sit in a cool, quiet space. Close eyes. Observe thoughts — especially noticing when judgment, comparison, or frustration arise. Don't engage. Just watch them pass.", whyForYou: "Pitta minds are sharp but judgmental. Witness meditation softens the critical voice and creates space between stimulus and reaction — reducing anger significantly." },
    { name: "Cooling visualization", duration: "5 minutes", when: "Whenever anger or frustration arises", instructions: "Close eyes. Visualize cool moonlight pouring over your head, flowing down through your body, dissolving all heat and tension. See yourself calm, smiling, at peace.", whyForYou: "Pitta responds powerfully to cooling imagery. This can literally lower your heart rate and blood pressure in minutes." },
    { name: "Mindfulness journal", duration: "5-10 minutes", when: "Before bed", instructions: "Write about moments today when you felt angry, critical, or impatient. Note what triggered it. Note what happened when you reacted vs when you stayed calm.", whyForYou: "Self-observation is Pitta's superpower. Your sharp mind can analyze its own patterns — journaling channels that analytical ability toward self-improvement instead of self-criticism." },
  ],
  afflictions: [
    { affliction: "Anger", risk: "high", remedy: "Anger is your primary affliction. When it rises: pause, take 5 slow breaths, drink cool water. Walk away if possible. The first 90 seconds are the hardest — if you can witness without acting for 90 seconds, it passes." },
    { affliction: "Jealousy", risk: "moderate", remedy: "Pitta's competitive nature breeds comparison. Remind yourself that others' success doesn't diminish yours. Channel competitive energy into self-improvement, not comparison." },
    { affliction: "Hatred", risk: "moderate", remedy: "When anger becomes chronic toward someone, it becomes hatred. Address conflicts directly and early — don't let resentment build. Pitta benefits from honest, direct communication." },
    { affliction: "Fear", risk: "low", remedy: "Not a primary risk. If fear arises, it's usually fear of failure or losing control — address by accepting imperfection." },
    { affliction: "Greed", risk: "moderate", remedy: "Pitta's drive for achievement can become acquisitive. Practice generosity — give something away weekly. It cools Pitta's grasping nature." },
  ],
  dailyRoutine: [
    { time: "6:00 AM", activity: "Wake up", details: "Wake with the sun. Drink room temperature water with a squeeze of lime." },
    { time: "6:15 AM", activity: "Cooling Pranayama", details: "Sheetali or Sheetkari breathing for 10 minutes." },
    { time: "6:30 AM", activity: "Moderate exercise", details: "Swimming, walking, yoga, cycling — avoid intense competition and midday heat." },
    { time: "7:30 AM", activity: "Cool shower", details: "Not ice cold, but cooler than hot. Pitta benefits from cool water." },
    { time: "8:00 AM", activity: "Breakfast", details: "Oatmeal with sweet fruits, or rice flakes with milk, or toast with ghee." },
    { time: "12:30 PM", activity: "Lunch (largest meal)", details: "Rice, dal, cooling vegetables, salad, buttermilk. Your Agni peaks at midday." },
    { time: "4:00 PM", activity: "Light snack", details: "Sweet fruit, coconut water, or a handful of soaked almonds." },
    { time: "6:30 PM", activity: "Meditation", details: "Witness meditation (15-20 min). Focus on releasing the day's intensity." },
    { time: "7:00 PM", activity: "Dinner", details: "Light meal — soup, steamed vegetables, khichdi. No spicy food at night." },
    { time: "9:00 PM", activity: "Wind down", details: "Cool milk with cardamom. Mindfulness journal. Gentle walk if weather is cool." },
    { time: "10:00 PM", activity: "Sleep", details: "Cool, well-ventilated room. Pitta sleeps well — respect this gift." },
  ],
  seasonal: [
    { season: "Late winter / Spring", months: "Feb - Apr", risk: "low", dietAdjustment: "Cool weather pacifies Pitta. You can eat slightly more warming foods. Enjoy this season.", lifestyleAdjustment: "Your best season for intense work and exercise. Use this natural Pitta balance productively.", keyFoods: ["Warming grains", "Ginger (moderate)", "Root vegetables"] },
    { season: "Summer", months: "May - Jul", risk: "high", dietAdjustment: "Maximum cooling. Cucumber, coconut, watermelon, mint, sweet fruits. Eliminate chilli and excess spice.", lifestyleAdjustment: "Avoid midday sun. Exercise early morning only. Stay hydrated. Rest more. Wear loose, light clothing.", keyFoods: ["Coconut water", "Cucumber", "Watermelon", "Mint", "Fennel tea", "Aloe vera"] },
    { season: "Monsoon", months: "Jul - Sep", risk: "moderate", dietAdjustment: "Pitta accumulated in summer begins releasing. Continue cooling foods. Light, easily digestible meals.", lifestyleAdjustment: "Watch for skin issues and inflammation — signs of Pitta release. Stay cool emotionally.", keyFoods: ["Bitter greens", "Moong dal", "Pomegranate", "Light soups"] },
    { season: "Autumn / Early winter", months: "Oct - Jan", risk: "moderate", dietAdjustment: "Gradually shift to warming foods as cold sets in. Add ghee and sweet tastes. Reduce raw food.", lifestyleAdjustment: "Good season for Pitta. Balance work with rest. Don't overcommit just because you feel strong.", keyFoods: ["Ghee", "Sweet potato", "Milk", "Almonds", "Warm grains"] },
  ],
  panchaKarma: { primary: "Virechana (therapeutic purgation)", secondary: "Nasya (nasal therapy)", note: "Virechana cleanses excess Pitta from the small intestine and liver — Pitta's home sites. Best done under guidance in late summer or early autumn when Pitta is naturally releasing." },
},

// ============================================
// KAPHA
// ============================================
"kapha": {
  constitutionKey: "kapha",
  priority: "Break inertia — stimulate, lighten, and warm your body and mind",
  tastes: [
    { taste: "Pungent", action: "favour", examples: "Ginger, black pepper, turmeric, mustard, garlic, chilli (moderate)", reason: "Pungent is fire + air — generates heat, stimulates metabolism, and directly counters Kapha's heaviness" },
    { taste: "Bitter", action: "favour", examples: "Turmeric, methi, karela (bitter gourd), neem, leafy greens", reason: "Bitter is light, dry, and detoxifying — clears Kapha congestion and reduces fat" },
    { taste: "Astringent", action: "favour", examples: "Pomegranate, raw banana, lentils, green tea, honey", reason: "Astringent is drying and tightening — absorbs Kapha's excess moisture" },
    { taste: "Sweet", action: "reduce", examples: "Sugar, wheat, rice, sweets, excessive dairy, heavy desserts", reason: "Sweet is earth + water — directly increases Kapha's heaviness, congestion, and weight" },
    { taste: "Sour", action: "reduce", examples: "Pickles, yogurt at night, vinegar, excessive citrus", reason: "Sour increases moisture and congestion — aggravates Kapha" },
    { taste: "Salty", action: "reduce", examples: "Excess salt, processed food, chips, namkeen", reason: "Salt retains water — increases Kapha's tendency toward swelling and weight gain" },
  ],
  foodsToEat: [
    { category: "Grains", items: ["Barley", "Millet (bajra, jowar, ragi)", "Corn", "Buckwheat", "Old rice (aged >1 year)"] },
    { category: "Lentils", items: ["Moong dal", "Masoor dal", "Horse gram (kulthi)", "Toor dal — cooked light and dry"] },
    { category: "Vegetables", items: ["Bitter gourd", "Bottle gourd", "Ridge gourd", "Spinach", "Methi", "Drumstick", "Radish", "Cabbage", "Cauliflower", "Broccoli"] },
    { category: "Fruits", items: ["Apple", "Pear", "Pomegranate", "Berries", "Papaya", "Cranberry — lighter fruits, not overly sweet"] },
    { category: "Dairy", items: ["Buttermilk (takra) — the only dairy that reduces Kapha", "Goat milk (lighter)", "Small amount of ghee for cooking"] },
    { category: "Oils & Fats", items: ["Mustard oil", "Minimal ghee", "Sesame oil in small amounts — Kapha needs LESS oil than other types"] },
    { category: "Spices", items: ["Ginger", "Black pepper", "Turmeric", "Cumin", "Mustard seeds", "Fenugreek", "Hing", "Cinnamon", "Cloves — use liberally"] },
    { category: "Drinks", items: ["Warm water with honey", "Ginger tea", "Green tea", "Tulsi tea", "Warm water with lemon"] },
    { category: "Special", items: ["Honey (unheated) — the only sweetener that reduces Kapha. Take 1 tsp with warm water every morning."] },
  ],
  foodsToAvoid: [
    { category: "Heavy foods", items: ["Wheat (heavy for Kapha)", "White rice", "Maida", "Bread", "Pasta", "Noodles"] },
    { category: "Dairy", items: ["Cold milk", "Ice cream", "Cheese", "Cream", "Excess yogurt — all increase Kapha dramatically"] },
    { category: "Sweet foods", items: ["Sugar in all forms", "Jaggery in excess", "Heavy sweets", "Chocolates", "Cakes"] },
    { category: "Cold and fried", items: ["Cold drinks", "Ice water", "Deep fried food", "Oily snacks", "Refrigerated food"] },
    { category: "Stale food", items: ["Leftovers", "Reheated food", "Canned food", "Processed food — all tamasic and Kapha-increasing"] },
  ],
  eatingSense: [
    { rule: "Eat only two meals a day if possible", details: "A moderate lunch (12-1pm) and a light early dinner (6-7pm). Skip breakfast or have just warm water with honey.", whyForYou: "Kapha's slow Agni doesn't need three full meals. Less food = lighter body, sharper mind, stronger digestion." },
    { rule: "Never eat after 7 PM", details: "Digestive fire is weakest at night. Late eating directly converts to Ama and fat in Kapha types.", whyForYou: "This single rule can transform your weight and energy levels within weeks." },
    { rule: "Drink warm water throughout the day", details: "Sip warm water between meals. Add ginger or lemon for extra benefit.", whyForYou: "Warm water kindles your slow Agni, dissolves Ama, and reduces water retention — all critical for Kapha." },
    { rule: "Eat three-quarters full — never completely full", details: "Leave space. If you feel full, you've eaten too much.", whyForYou: "Your slow digestion becomes overwhelmed when overloaded. The washing machine analogy — overloaded, it washes but doesn't clean." },
    { rule: "Make lunch your main meal", details: "Eat the heaviest meal between 12-1pm when Pitta (digestive fire) is strongest.", whyForYou: "Your Manda Agni needs all the help it can get. Midday is when the sun and Agni are both at peak — work with nature, not against it." },
  ],
  cleansing: [
    { name: "Sinus cleansing (Jala Neti)", frequency: "Daily", duration: "5 minutes", instructions: "Lukewarm saline water through neti pot. Follow with Kapalabhati.", benefit: "Kapha accumulates heavily in sinuses. Daily Neti prevents congestion, colds, headaches, and mental fog." },
    { name: "Kapalabhati (skull-shining breath)", frequency: "Daily", duration: "5-10 minutes", instructions: "Sit straight. Forceful exhalations through the nose, passive inhalation. 60-80 per round. 3-5 rounds.", benefit: "THE most important practice for Kapha. Generates internal heat, clears lungs, boosts metabolism, breaks mental Tamas, energizes the entire system." },
    { name: "Oesophageal cleansing (Vamana Dhauti)", frequency: "Weekly or fortnightly", duration: "20 minutes", instructions: "Early morning, empty stomach. Drink 4-6 glasses of warm salted water quickly. Induce vomiting. Rest afterwards.", benefit: "Clears accumulated Kapha and Ama from stomach. Especially important during late winter and spring." },
    { name: "Dry brushing (Garshana)", frequency: "Daily before bath", duration: "5 minutes", instructions: "Using raw silk gloves or a dry brush, briskly brush skin in long strokes toward the heart.", benefit: "Stimulates circulation, breaks up stagnant Kapha in tissues, invigorates the skin and lymphatic system." },
  ],
  fasting: {
    recommended: "Water fast or complete fast",
    frequency: "Weekly — one full day",
    instructions: "Only warm water with honey and lemon throughout the day. If new to fasting, start with a fruit fast and work up to water fast within 2-3 weeks.",
    breakWith: "Warm moong dal soup with ginger and black pepper",
    caution: "Kapha types benefit MOST from fasting. Your body has abundant reserves and can easily handle a full day without food. Don't be afraid of hunger — it's your Agni waking up.",
  },
  mentalPractices: [
    { name: "Kapalabhati + meditation combo", duration: "15-20 minutes", when: "First thing in the morning, before anything else", instructions: "5 minutes of vigorous Kapalabhati, then immediately sit for 10-15 minutes of meditation while your mind is sharp and energized.", whyForYou: "Kapalabhati breaks the morning Tamas that Kapha types struggle with. Meditating right after catches your mind at its clearest — before heaviness sets back in." },
    { name: "Active visualization", duration: "5 minutes", when: "Morning, during meditation", instructions: "Visualize your digestive fire as a bright, powerful flame in your stomach. See it burning through Ama, dissolving fat, energizing every cell. See yourself light, strong, vibrant.", whyForYou: "Kapha responds to vivid, energizing imagery. This practice directly stimulates Agni through mental intention." },
    { name: "Action journal (not just mindfulness)", duration: "5 minutes", when: "Morning", instructions: "Write 3 specific things you WILL do today. Not goals — actions. 'I will walk for 30 minutes.' 'I will eat only two meals.' 'I will sleep by 10pm.' Check them off at night.", whyForYou: "Kapha's Tamas manifests as procrastination. Writing commitments creates accountability. Checking them off builds momentum and breaks the inertia cycle." },
  ],
  afflictions: [
    { affliction: "Lethargy and procrastination", risk: "high", remedy: "This is Kapha's #1 mental challenge. Don't try to think your way out of it — MOVE your body. Even 5 minutes of walking changes everything. Physical movement is the only reliable Tamas-breaker." },
    { affliction: "Attachment and possessiveness", risk: "high", remedy: "Kapha's stability becomes clingy when imbalanced. Practice letting go — give something away every week. Accept change as natural and necessary." },
    { affliction: "Greed", risk: "moderate", remedy: "Kapha accumulates — things, food, relationships. Practice conscious generosity. Share meals, share resources, share time." },
    { affliction: "Fear", risk: "moderate", remedy: "Kapha's fear is of change and loss — unlike Vata's fear of the unknown. Embrace small changes daily to build comfort with impermanence." },
    { affliction: "Anger", risk: "low", remedy: "Not a primary risk. Kapha is naturally patient. If anger arises, it's usually from prolonged provocation — address situations before they build up." },
  ],
  dailyRoutine: [
    { time: "5:30 AM", activity: "Wake up (before sunrise)", details: "This is non-negotiable for Kapha. Sleeping past sunrise deepens Tamas dramatically. Splash cold water on face." },
    { time: "5:45 AM", activity: "Warm water with honey", details: "1 glass warm water + 1 tsp raw honey + squeeze of lemon. Kickstarts Agni." },
    { time: "6:00 AM", activity: "Jala Neti + Kapalabhati", details: "Sinus cleansing followed by 5-10 minutes of vigorous Kapalabhati." },
    { time: "6:15 AM", activity: "Vigorous exercise", details: "Running, brisk walking, swimming, active yoga, or any sweat-inducing activity (30-45 min)." },
    { time: "7:00 AM", activity: "Dry brush + warm shower", details: "Garshana (dry brushing) for 5 min, then warm (not hot) shower." },
    { time: "7:30 AM", activity: "Light breakfast (optional)", details: "Only if truly hungry. Warm herbal tea, or stewed apple, or a small portion of upma." },
    { time: "12:30 PM", activity: "Lunch (main meal)", details: "Millet roti, dal with spices, vegetables, buttermilk. Moderate portion. No dessert." },
    { time: "6:00 PM", activity: "Meditation + action journal", details: "Kapalabhati-meditation combo (15 min), then review and plan tomorrow's actions." },
    { time: "6:30 PM", activity: "Dinner (very light)", details: "Vegetable soup, light khichdi, or steamed vegetables only. Small portion." },
    { time: "9:00 PM", activity: "Wind down", details: "Light reading. No heavy conversations. No screens. No snacking." },
    { time: "9:30 PM", activity: "Sleep", details: "Kapha types should sleep LESS than others — 7 hours maximum. More sleep increases Kapha." },
  ],
  seasonal: [
    { season: "Late winter / Spring", months: "Feb - Apr", risk: "high", dietAdjustment: "Maximum lightness. Bitter, pungent, astringent tastes dominate. Reduce all heavy, sweet, oily food. This is your most important fasting season.", lifestyleAdjustment: "Vigorous daily exercise. Extended Kapalabhati. Consider oesophageal cleansing. Wake extra early. This is the season to be most disciplined.", keyFoods: ["Barley", "Honey water", "Bitter gourd", "Ginger", "Green tea", "Light soups"] },
    { season: "Summer", months: "May - Jul", risk: "low", dietAdjustment: "Heat naturally dries and lightens Kapha. Your best season. You can relax dietary rules slightly. Some sweet, cooling foods are fine.", lifestyleAdjustment: "Enjoy outdoor activity. This is when Kapha types feel their best. Take advantage of natural lightness.", keyFoods: ["Fresh fruits", "Light grains", "Salads (you can handle raw food in summer)", "Coconut water"] },
    { season: "Monsoon", months: "Jul - Sep", risk: "moderate", dietAdjustment: "Dampness increases Kapha. Return to warm, spiced, light food. Avoid cold and raw. Add extra ginger and pepper.", lifestyleAdjustment: "Don't let the rainy weather become an excuse for inactivity. Indoor exercise is essential. Keep routine firm.", keyFoods: ["Ginger tea", "Pepper", "Warm soups", "Millet", "Honey water"] },
    { season: "Autumn / Early winter", months: "Oct - Jan", risk: "moderate", dietAdjustment: "Kapha starts accumulating as cold sets in. Keep food warm and spiced. Avoid heavy, cold, sweet food. Don't overeat at festivals.", lifestyleAdjustment: "Maintain exercise even as weather cools. Don't increase sleep duration. Morning Kapalabhati becomes even more important.", keyFoods: ["Warming spices", "Millet", "Hot soups", "Ginger", "Mustard oil cooking"] },
  ],
  panchaKarma: { primary: "Vamana (therapeutic emesis)", secondary: "Nasya (nasal therapy)", note: "Vamana directly expels excess Kapha from the stomach and respiratory tract — Kapha's home sites. Best done in spring under professional guidance. Nasya clears Kapha from the head and sinuses." },
},

// ============================================
// DUAL DOSHAS — VATA-PITTA
// ============================================
"vata-pitta": {
  constitutionKey: "vata-pitta",
  priority: "Balance warmth without overheating — nourish without aggravating fire",
  tastes: [
    { taste: "Sweet", action: "favour", examples: "Rice, wheat, ghee, milk, sweet fruits, dates", reason: "Sweet pacifies both Vata and Pitta simultaneously — your safest taste" },
    { taste: "Bitter", action: "moderate", examples: "Turmeric, leafy greens — moderate amounts", reason: "Bitter cools Pitta but can aggravate Vata if excessive. Use in moderation." },
    { taste: "Astringent", action: "moderate", examples: "Pomegranate, green beans, lentils", reason: "Good for Pitta but can dry out Vata. Balance with ghee and moisture." },
    { taste: "Sour", action: "moderate", examples: "Small amounts of lemon, amla — not excess vinegar or pickles", reason: "Sour helps Vata but aggravates Pitta. Small amounts only." },
    { taste: "Pungent", action: "reduce", examples: "Chilli, excess pepper, raw garlic, mustard", reason: "Aggravates Pitta strongly and dries Vata. Avoid except mild ginger and cumin." },
    { taste: "Salty", action: "moderate", examples: "Rock salt in moderate amounts", reason: "Salt helps Vata but can aggravate Pitta. Use sparingly." },
  ],
  foodsToEat: [
    { category: "Grains", items: ["Basmati rice", "Wheat", "Oats (cooked)", "Quinoa"] },
    { category: "Lentils", items: ["Moong dal", "Masoor dal", "Toor dal — well-cooked with mild spices"] },
    { category: "Vegetables", items: ["Cooked carrots", "Sweet potato", "Zucchini", "Asparagus", "Peas", "Leafy greens (cooked)", "Cucumber"] },
    { category: "Fruits", items: ["Sweet apple", "Pear", "Sweet grapes", "Mango", "Coconut", "Dates", "Figs"] },
    { category: "Dairy", items: ["Milk (warm)", "Ghee (liberally)", "Fresh paneer", "Butter"] },
    { category: "Spices", items: ["Cumin", "Coriander", "Fennel", "Turmeric", "Ginger (moderate)", "Cardamom", "Cinnamon (moderate)"] },
    { category: "Drinks", items: ["Warm water", "Fennel tea", "Warm milk", "Cumin-coriander-fennel tea"] },
  ],
  foodsToAvoid: [
    { category: "Extremes", items: ["Very spicy food", "Very cold food", "Raw salads as main meals", "Ice cream", "Excess coffee"] },
    { category: "Aggravators", items: ["Alcohol", "Fermented foods in excess", "Deep fried food", "Excess sour foods", "Carbonated drinks"] },
  ],
  eatingSense: [
    { rule: "Eat warm but not hot-spiced food", details: "Cooked, warm meals with mild spices. Nothing ice cold, nothing burning hot.", whyForYou: "Cold aggravates Vata, hot spice aggravates Pitta. Warm and mild is your sweet spot." },
    { rule: "Regular meal times with moderate portions", details: "Three meals at fixed times. Lunch largest. Never skip.", whyForYou: "Regularity calms Vata. Moderate portions prevent Pitta's acidity." },
    { rule: "Use ghee generously", details: "Add ghee to rice, dal, rotis, and even milk.", whyForYou: "Ghee is the rare food that calms both Vata and Pitta. It nourishes without heating." },
    { rule: "Follow Vata rules in cold seasons, Pitta rules in hot seasons", details: "Winter: warmer food, more oil, sweet-sour-salty. Summer: cooler food, less spice, sweet-bitter-astringent.", whyForYou: "Your dual constitution means seasonal adaptation is more important for you than for single-dosha types." },
    { rule: "Eat in calm, pleasant surroundings", details: "Quiet environment, no rushing, no conflict at meals.", whyForYou: "Both Vata and Pitta are disturbed by chaotic eating environments — Vata gets anxious, Pitta gets heated." },
  ],
  cleansing: [
    { name: "Warm oil self-massage (Abhyanga)", frequency: "Daily or every other day", duration: "10-15 minutes", instructions: "Use coconut oil in summer, sesame oil in winter. Massage before bath.", benefit: "Calms Vata's nervous system while cooling Pitta through the skin." },
    { name: "Nadi Shodhana (alternate nostril breathing)", frequency: "Daily", duration: "10 minutes", instructions: "Gentle alternate nostril breathing. Balancing, not stimulating.", benefit: "Balances both Vata and Pitta perfectly. Calms without heating." },
    { name: "Jala Neti", frequency: "3-4 times per week", duration: "5 minutes", instructions: "Lukewarm saline through neti pot.", benefit: "Clears sinuses without aggravating either dosha." },
  ],
  fasting: {
    recommended: "Fruit fast or light kitchari fast",
    frequency: "Once every 2 weeks",
    instructions: "Sweet fruits and warm kitchari throughout the day. Stay hydrated with warm water and herbal teas.",
    breakWith: "Warm kitchari with ghee",
    caution: "Don't do water fasts (aggravates Vata) or juice fasts with acidic fruits (aggravates Pitta). Keep it gentle and nourishing.",
  },
  mentalPractices: [
    { name: "Witness meditation", duration: "15 minutes", when: "Evening", instructions: "Observe thoughts without engaging. Notice both the anxious thoughts (Vata) and the critical/judgmental thoughts (Pitta). Let both pass.", whyForYou: "You need to address two mental patterns — Vata's anxiety and Pitta's judgment. Witness meditation handles both by creating distance from all thought types." },
    { name: "Gratitude journal", duration: "5 minutes", when: "Before bed", instructions: "Write 3 things you're grateful for. Write 1 thing you handled well today.", whyForYou: "Gratitude calms Vata's anxiety while the self-acknowledgment satisfies Pitta's need for achievement without feeding criticism." },
  ],
  afflictions: [
    { affliction: "Anxiety with anger", risk: "high", remedy: "Your unique pattern: anxiety (Vata) that flips into anger (Pitta) when pushed. The remedy is regularity (for Vata) and cooling (for Pitta). Fixed routine + cooling foods + witness meditation." },
    { affliction: "Fear of failure", risk: "moderate", remedy: "Vata's insecurity meets Pitta's perfectionism. Practice accepting good enough. Not everything needs to be perfect." },
    { affliction: "Jealousy", risk: "moderate", remedy: "Pitta's competition + Vata's insecurity creates painful comparison. Journal when it arises. Redirect energy to your own creative projects." },
  ],
  dailyRoutine: [
    { time: "6:00 AM", activity: "Wake up", details: "Warm water. Calm, unhurried morning." },
    { time: "6:15 AM", activity: "Oil massage (seasonal oil)", details: "Coconut in summer, sesame in winter. 10 minutes." },
    { time: "6:30 AM", activity: "Moderate exercise", details: "Yoga, walking, swimming. Not too intense (aggravates Pitta), not too erratic (aggravates Vata)." },
    { time: "7:15 AM", activity: "Nadi Shodhana", details: "10 minutes alternate nostril breathing." },
    { time: "8:00 AM", activity: "Warm breakfast", details: "Oatmeal with ghee and sweet fruits, or warm milk with almonds." },
    { time: "1:00 PM", activity: "Lunch", details: "Rice, dal, mild vegetables, ghee, room temp water." },
    { time: "6:30 PM", activity: "Meditation", details: "Witness meditation 15 minutes." },
    { time: "7:00 PM", activity: "Light dinner", details: "Warm soup, kitchari, or light cooked vegetables." },
    { time: "9:30 PM", activity: "Journal + wind down", details: "Gratitude journal. Warm milk with cardamom. No screens." },
    { time: "10:00 PM", activity: "Sleep", details: "Consistent bedtime. Comfortable temperature — not too hot, not too cold." },
  ],
  seasonal: [
    { season: "Late winter / Spring", months: "Feb - Apr", risk: "moderate", dietAdjustment: "Follow Vata-pacifying diet. Warm, nourishing, slightly oily. Sweet and mildly sour.", lifestyleAdjustment: "Keep warm. Regular routine. Moderate exercise.", keyFoods: ["Warm grains", "Ghee", "Ginger tea", "Stewed fruits"] },
    { season: "Summer", months: "May - Jul", risk: "high", dietAdjustment: "Switch to Pitta-pacifying diet. Cooling, sweet, bitter. Reduce spice and sour.", lifestyleAdjustment: "Avoid heat and intensity. Calm activities. Cool environments.", keyFoods: ["Coconut", "Cucumber", "Mint", "Sweet fruits", "Fennel tea"] },
    { season: "Monsoon", months: "Jul - Sep", risk: "high", dietAdjustment: "Back to Vata-pacifying. Warm, cooked, nourishing. Extra ginger and ghee.", lifestyleAdjustment: "Maximum routine discipline. Variable weather disturbs Vata.", keyFoods: ["Kitchari", "Ginger", "Ghee", "Warm soups"] },
    { season: "Autumn / Early winter", months: "Oct - Jan", risk: "high", dietAdjustment: "Strongly Vata-pacifying. Warm, oily, nourishing. Sweet, sour, salty.", lifestyleAdjustment: "Warm clothing. Oil massage. Extra sleep. Calm environment.", keyFoods: ["Sesame oil", "Root vegetables", "Warm milk", "Dates", "Heavy soups"] },
  ],
  panchaKarma: { primary: "Basti (for Vata)", secondary: "Virechana (for Pitta)", note: "Address whichever dosha is currently more aggravated. Basti in autumn/winter, Virechana in late summer. Always under guidance." },
},

// ============================================
// DUAL DOSHAS — PITTA-KAPHA
// ============================================
"pitta-kapha": {
  constitutionKey: "pitta-kapha",
  priority: "Keep the fire channeled productively — avoid both stagnation and overheating",
  tastes: [
    { taste: "Bitter", action: "favour", examples: "Turmeric, methi, karela, leafy greens, neem", reason: "Bitter pacifies BOTH Pitta and Kapha — your single best taste" },
    { taste: "Astringent", action: "favour", examples: "Pomegranate, green beans, lentils, green tea, honey", reason: "Astringent dries Kapha and cools Pitta — excellent for your constitution" },
    { taste: "Pungent", action: "moderate", examples: "Ginger, black pepper, turmeric — moderate amounts", reason: "Helps Kapha but aggravates Pitta. Use warming spices moderately, not hot chilli." },
    { taste: "Sweet", action: "reduce", examples: "Sugar, wheat, heavy desserts, excess dairy", reason: "Increases Kapha's heaviness. Small amounts of natural sweetness (honey, fruit) are fine." },
    { taste: "Sour", action: "reduce", examples: "Pickles, vinegar, excess yogurt, fermented foods", reason: "Aggravates Pitta and increases Kapha's moisture. Minimize." },
    { taste: "Salty", action: "reduce", examples: "Excess salt, processed food, chips", reason: "Aggravates both Pitta (heat) and Kapha (water retention). Double trouble." },
  ],
  foodsToEat: [
    { category: "Grains", items: ["Barley", "Millet", "Corn", "Buckwheat", "Quinoa", "Old rice"] },
    { category: "Lentils", items: ["Moong dal", "Masoor dal", "Horse gram — light preparations with bitter/pungent spices"] },
    { category: "Vegetables", items: ["Bitter gourd", "Leafy greens", "Broccoli", "Cauliflower", "Asparagus", "Celery", "Radish", "Bottle gourd"] },
    { category: "Fruits", items: ["Apple", "Pear", "Pomegranate", "Berries", "Papaya"] },
    { category: "Dairy", items: ["Buttermilk", "Small amount of ghee — minimize all other dairy"] },
    { category: "Spices", items: ["Turmeric", "Ginger (moderate)", "Coriander", "Fennel", "Cumin", "Black pepper (moderate)", "Mint"] },
    { category: "Drinks", items: ["Warm water", "Green tea", "Tulsi tea", "CCF tea (cumin-coriander-fennel)"] },
  ],
  foodsToAvoid: [
    { category: "Heavy and heating", items: ["Red meat", "Fried food", "Heavy sweets", "Excess cheese", "Cream", "Ice cream"] },
    { category: "Sour and salty", items: ["Pickles", "Excess salt", "Vinegar", "Alcohol", "Fermented foods in excess"] },
    { category: "Cold and heavy", items: ["Cold milk", "Cold water", "Heavy wheat products", "White sugar"] },
  ],
  eatingSense: [
    { rule: "Moderate, regular meals — not too much, not too heavy", details: "Two to three meals. Lunch largest. Dinner light and early.", whyForYou: "Kapha needs less food but Pitta needs it on time. Regular, moderate meals satisfy both." },
    { rule: "Favour bitter and astringent tastes at every meal", details: "Include leafy greens, turmeric, or bitter vegetables in every main meal.", whyForYou: "These are the only tastes that benefit both your doshas simultaneously." },
    { rule: "Use warming spices moderately, not hot chillies", details: "Ginger, turmeric, cumin, fennel — yes. Excess chilli, cayenne, mustard — no.", whyForYou: "Your Kapha needs warmth but your Pitta can't handle excess heat. Moderate warming is the key." },
    { rule: "No late-night eating", details: "Last meal by 7pm. Nothing after that except herbal tea.", whyForYou: "Late eating aggravates both Kapha (weight) and Pitta (acidity). Double impact." },
  ],
  cleansing: [
    { name: "Jala Neti", frequency: "Daily", duration: "5 minutes", instructions: "Lukewarm saline through neti pot.", benefit: "Clears Kapha from sinuses, cools Pitta in the nasal passages." },
    { name: "Moderate Kapalabhati", frequency: "Daily", duration: "5 minutes", instructions: "Moderate pace (not aggressive). 40-50 exhalations per round, 3 rounds.", benefit: "Clears Kapha without overheating Pitta. Keep it moderate." },
    { name: "Sheetali Pranayama", frequency: "Daily (especially summer)", duration: "5 minutes", instructions: "Curl tongue and inhale through mouth, exhale through nose.", benefit: "Cools Pitta after Kapalabhati. Good for balancing both doshas." },
  ],
  fasting: {
    recommended: "Juice fast with cooling juices or light kitchari fast",
    frequency: "Weekly",
    instructions: "Pomegranate juice, apple juice, or warm kitchari with bitter vegetables. Keep it light but not completely empty.",
    breakWith: "Light kitchari with turmeric and coriander",
    caution: "You can fast more than Pitta alone (thanks to Kapha reserves) but avoid complete water fasts that overheat Pitta. Keep some cooling, light food available.",
  },
  mentalPractices: [
    { name: "Witness meditation", duration: "15-20 minutes", when: "Evening", instructions: "Observe both the drive/judgment (Pitta mind) and the heaviness/avoidance (Kapha mind). Watch both without engaging.", whyForYou: "You swing between ambitious intensity and stubborn inertia. Witness meditation creates awareness of both patterns." },
    { name: "Physical movement as meditation", duration: "30 minutes", when: "Morning", instructions: "Mindful walking, swimming, or yoga — treating exercise itself as a meditative practice.", whyForYou: "Your body needs movement (Kapha) and your mind needs calm (Pitta). Moving meditation addresses both simultaneously." },
    { name: "Evening journal", duration: "5 minutes", when: "Before bed", instructions: "What drove me today? What held me back? What am I grateful for?", whyForYou: "Acknowledges both your Pitta drive and Kapha resistance honestly." },
  ],
  afflictions: [
    { affliction: "Anger + stubbornness", risk: "high", remedy: "Pitta's anger meets Kapha's stubbornness — you can hold grudges intensely. Practice letting go through the journal. Address conflicts early before they solidify." },
    { affliction: "Lethargy despite ambition", risk: "moderate", remedy: "You know what you want (Pitta) but can't get started (Kapha). The cure is physical movement — start your body first, the mind will follow." },
    { affliction: "Attachment", risk: "moderate", remedy: "Kapha's possessiveness combined with Pitta's desire for control. Practice sharing and delegating." },
  ],
  dailyRoutine: [
    { time: "5:45 AM", activity: "Wake up", details: "Before sunrise. Warm water with honey and lemon." },
    { time: "6:00 AM", activity: "Jala Neti + Kapalabhati + Sheetali", details: "Neti, then moderate Kapalabhati (5 min), then Sheetali (3 min) to cool." },
    { time: "6:15 AM", activity: "Vigorous but not aggressive exercise", details: "Brisk walking, swimming, moderate yoga. 30-40 minutes. Sweat but don't overheat." },
    { time: "7:00 AM", activity: "Cool shower", details: "Not freezing but cooler than hot." },
    { time: "8:00 AM", activity: "Light breakfast", details: "Only if hungry. Stewed apple, upma, or herbal tea." },
    { time: "12:30 PM", activity: "Lunch", details: "Millet or barley, dal with bitter vegetables, buttermilk, turmeric." },
    { time: "6:30 PM", activity: "Meditation", details: "Witness meditation 15-20 minutes." },
    { time: "7:00 PM", activity: "Light dinner", details: "Vegetable soup or light khichdi. Small portion." },
    { time: "9:00 PM", activity: "Journal + wind down", details: "Evening journal. Light reading. No screens." },
    { time: "9:30 PM", activity: "Sleep", details: "7-7.5 hours maximum. Don't oversleep." },
  ],
  seasonal: [
    { season: "Late winter / Spring", months: "Feb - Apr", risk: "high", dietAdjustment: "Kapha accumulates. Maximum lightness — bitter, pungent, astringent. Fast weekly. Reduce dairy and sweets completely.", lifestyleAdjustment: "Most vigorous exercise of the year. Extended Kapalabhati. Wake earliest.", keyFoods: ["Barley", "Bitter gourd", "Honey water", "Ginger", "Green tea"] },
    { season: "Summer", months: "May - Jul", risk: "high", dietAdjustment: "Pitta flares. Shift to cooling — reduce pungent, increase bitter and sweet. More coconut, cucumber, mint.", lifestyleAdjustment: "Reduce exercise intensity. Avoid midday heat. Cool environments. Sheetali breathing.", keyFoods: ["Coconut", "Cucumber", "Pomegranate", "Mint", "Fennel tea"] },
    { season: "Monsoon", months: "Jul - Sep", risk: "moderate", dietAdjustment: "Light, warm, well-spiced food. Not too heating. Ginger and turmeric are your friends.", lifestyleAdjustment: "Maintain exercise indoors. Watch for both congestion (Kapha) and skin issues (Pitta).", keyFoods: ["Turmeric", "Light soups", "Moong dal", "Warm water"] },
    { season: "Autumn / Early winter", months: "Oct - Jan", risk: "moderate", dietAdjustment: "Balance between warming (for Kapha) and cooling (for Pitta). Ghee is your friend. Avoid excess spice.", lifestyleAdjustment: "Good season for you. Moderate everything. Don't overindulge at festivals.", keyFoods: ["Ghee", "Mild spices", "Seasonal vegetables", "Barley", "Millet"] },
  ],
  panchaKarma: { primary: "Vamana (for Kapha)", secondary: "Virechana (for Pitta)", note: "Vamana in spring for Kapha clearance, Virechana in late summer for Pitta clearance. Both under professional guidance." },
},

// ============================================
// DUAL DOSHAS — VATA-KAPHA
// ============================================
"vata-kapha": {
  constitutionKey: "vata-kapha",
  priority: "Kindle the digestive fire — your biggest challenge is that both doshas dampen Agni",
  tastes: [
    { taste: "Pungent", action: "favour", examples: "Ginger, black pepper, turmeric, cinnamon, garlic (cooked)", reason: "Pungent is the one taste that benefits both — warms Vata and stimulates Kapha" },
    { taste: "Bitter", action: "moderate", examples: "Turmeric, leafy greens, methi — moderate amounts", reason: "Good for Kapha but can aggravate Vata if excessive. Use with ghee." },
    { taste: "Astringent", action: "moderate", examples: "Pomegranate, lentils, green tea", reason: "Helps Kapha but can dry Vata. Balance with moisture." },
    { taste: "Sweet", action: "moderate", examples: "Whole grains, warm milk with spices, honey (best sweetener for you)", reason: "Some sweetness nourishes Vata but excess increases Kapha. Choose warm, spiced sweet over cold, heavy sweet." },
    { taste: "Sour", action: "moderate", examples: "Small amounts of lemon, ginger, warm fermented foods", reason: "Warming sours help both doshas. Avoid cold sours like cold yogurt." },
    { taste: "Salty", action: "moderate", examples: "Rock salt in cooking — small amounts", reason: "Helps Vata but can increase Kapha if excessive." },
  ],
  foodsToEat: [
    { category: "Grains", items: ["Basmati rice (moderate)", "Barley", "Millet", "Corn", "Quinoa — cooked warm with spices"] },
    { category: "Lentils", items: ["Moong dal", "Masoor dal", "Toor dal — well-spiced with ginger, cumin, hing"] },
    { category: "Vegetables", items: ["Cooked carrots", "Asparagus", "Spinach (cooked)", "Beets", "Green beans", "Radish", "Squash"] },
    { category: "Fruits", items: ["Stewed apple", "Papaya", "Berries", "Pomegranate", "Warm fruits preferred"] },
    { category: "Dairy", items: ["Warm spiced milk", "Ghee (moderate)", "Buttermilk with spices"] },
    { category: "Spices", items: ["Ginger (your #1 spice)", "Black pepper", "Cumin", "Cinnamon", "Cardamom", "Turmeric", "Hing", "Cloves"] },
    { category: "Drinks", items: ["Hot ginger tea", "Warm water", "CCF tea", "Tulsi tea — always hot, never cold"] },
  ],
  foodsToAvoid: [
    { category: "Cold and heavy", items: ["Cold milk", "Ice cream", "Cold water", "Raw salads", "Heavy wheat bread", "Cheese"] },
    { category: "Excessively sweet", items: ["Sugar", "Heavy desserts", "Excess fruit juice", "Sweetened drinks"] },
    { category: "Damp and stale", items: ["Leftovers", "Refrigerated food", "Canned food", "Excess yogurt"] },
  ],
  eatingSense: [
    { rule: "Warm, spiced food at every meal — non-negotiable", details: "Every meal must be freshly cooked, warm, and well-spiced with ginger, pepper, and cumin.", whyForYou: "Both your doshas have cold qualities. Warmth and spice are the only way to keep your Agni alive." },
    { rule: "Regular timing but moderate portions", details: "Three meals at fixed times. Moderate portions. Lunch largest.", whyForYou: "Regularity for Vata, moderation for Kapha. This balances both simultaneously." },
    { rule: "Ginger before every meal", details: "A thin slice of fresh ginger with rock salt and lemon, 15 minutes before meals.", whyForYou: "This ancient practice directly kindles Agni — critical when both doshas tend to dampen it." },
    { rule: "Honey is your best sweetener", details: "Use raw honey (never heated) instead of sugar. Add to warm (not boiling) water or milk.", whyForYou: "Honey is the rare sweet substance that reduces Kapha while being acceptable for Vata. Sugar does the opposite." },
  ],
  cleansing: [
    { name: "Warm oil self-massage", frequency: "Daily", duration: "10 minutes", instructions: "Sesame oil, warm. Full body massage before warm bath.", benefit: "Calms Vata while the warmth stimulates Kapha. Best of both worlds." },
    { name: "Moderate Kapalabhati", frequency: "Daily", duration: "5 minutes", instructions: "Moderate pace. 40-50 per round, 3 rounds.", benefit: "Generates warmth for both doshas. Clears Kapha congestion. Energizes Vata." },
    { name: "Jala Neti", frequency: "Daily", duration: "5 minutes", instructions: "Warm saline through neti pot.", benefit: "Clears congestion from both Vata dryness and Kapha mucus in the sinuses." },
  ],
  fasting: {
    recommended: "Light kitchari fast with extra spices",
    frequency: "Once a week",
    instructions: "Warm kitchari with ginger, pepper, and ghee throughout the day. Not a water fast (too harsh for Vata) but lighter than normal eating (needed for Kapha).",
    breakWith: "Warm spiced moong dal soup",
    caution: "Don't do complete fasts (Vata can't handle it). Don't skip the spices (Kapha needs the stimulation). Kitchari fasting is your perfect middle ground.",
  },
  mentalPractices: [
    { name: "Kapalabhati + meditation combo", duration: "15 minutes", when: "Morning", instructions: "5 min Kapalabhati to break inertia, then 10 min meditation while mind is clear.", whyForYou: "Addresses both Kapha's morning heaviness and Vata's scattered mind in one session." },
    { name: "Witness meditation", duration: "10 minutes", when: "Evening", instructions: "Observe the oscillation between anxiety (Vata) and lethargy (Kapha). Just watch.", whyForYou: "Your mind swings between restlessness and heaviness. Witnessing both without engaging breaks the cycle." },
    { name: "Action + gratitude journal", duration: "5 minutes", when: "Night", instructions: "3 actions completed today (Kapha accountability). 3 things grateful for (Vata calming).", whyForYou: "Combines the action-orientation Kapha needs with the gratitude practice that calms Vata anxiety." },
  ],
  afflictions: [
    { affliction: "Anxiety + lethargy cycle", risk: "high", remedy: "Your unique pattern: Vata anxiety followed by Kapha shutdown. Movement breaks both — even 5 minutes of walking interrupts the cycle." },
    { affliction: "Fear of change + resistance to change", risk: "moderate", remedy: "Both doshas resist change differently — Vata fears the unknown, Kapha fears leaving comfort. Practice one small new thing daily." },
    { affliction: "Attachment with anxiety", risk: "moderate", remedy: "Kapha attachment + Vata worry about losing what you have. Practice faith and trust through meditation and surrender." },
  ],
  dailyRoutine: [
    { time: "6:00 AM", activity: "Wake up", details: "Warm water with ginger and honey. Splash warm water on face." },
    { time: "6:15 AM", activity: "Oil massage + Neti + Kapalabhati", details: "Quick sesame oil massage (5 min), Neti, then Kapalabhati (5 min)." },
    { time: "6:30 AM", activity: "Moderate exercise", details: "Brisk walking, yoga, or swimming. 30 minutes. Enough to sweat." },
    { time: "7:30 AM", activity: "Warm breakfast", details: "Warm porridge with spices, or upma, or warm milk with ginger." },
    { time: "12:30 PM", activity: "Lunch", details: "Well-spiced dal, rice/millet, cooked vegetables, ginger slice beforehand." },
    { time: "6:30 PM", activity: "Meditation", details: "Witness meditation 10 minutes." },
    { time: "7:00 PM", activity: "Light dinner", details: "Warm soup or light kitchari with extra ginger." },
    { time: "9:30 PM", activity: "Journal + warm milk", details: "Journal. Warm spiced milk. No screens." },
    { time: "10:00 PM", activity: "Sleep", details: "7.5 hours. Not more (Kapha), not less (Vata)." },
  ],
  seasonal: [
    { season: "Late winter / Spring", months: "Feb - Apr", risk: "high", dietAdjustment: "Kapha season. Lighter food, more pungent spices, reduce dairy and sweets. Weekly kitchari fasting.", lifestyleAdjustment: "Maximum exercise. Wake earliest. Most discipline needed.", keyFoods: ["Ginger", "Honey water", "Barley", "Pungent spices", "Light soups"] },
    { season: "Summer", months: "May - Jul", risk: "low", dietAdjustment: "Both doshas naturally calm. Some cooling food okay. Keep spices moderate.", lifestyleAdjustment: "Your easiest season. Maintain routine but enjoy flexibility.", keyFoods: ["Moderate spices", "Fresh fruits", "Light grains", "Coconut water (room temp)"] },
    { season: "Monsoon", months: "Jul - Sep", risk: "high", dietAdjustment: "Both doshas aggravated by damp, variable weather. Maximum warming food and spices.", lifestyleAdjustment: "Strictest routine of the year. Warm oil massage daily. Indoor exercise.", keyFoods: ["Ginger", "Pepper", "Hot soups", "Ghee", "Hing"] },
    { season: "Autumn / Early winter", months: "Oct - Jan", risk: "high", dietAdjustment: "Cold aggravates both doshas. Warm, nourishing, well-spiced food. More ghee. More warm milk with spices.", lifestyleAdjustment: "Warm clothing. Daily oil massage. Moderate exercise. Early bed.", keyFoods: ["Sesame oil", "Warm milk", "Root vegetables", "Ginger", "Cinnamon"] },
  ],
  panchaKarma: { primary: "Basti (for Vata)", secondary: "Vamana (for Kapha)", note: "Basti in autumn to address Vata, Vamana in spring to clear Kapha. Both under professional supervision." },
},

// ============================================
// KAPHA-PITTA (same as pitta-kapha, referenced)
// ============================================
"kapha-pitta": {
  constitutionKey: "kapha-pitta",
  priority: "Keep the fire channeled productively — avoid both stagnation and overheating",
  tastes: [
    { taste: "Bitter", action: "favour", examples: "Turmeric, methi, karela, leafy greens, neem", reason: "Bitter pacifies BOTH Pitta and Kapha — your single best taste" },
    { taste: "Astringent", action: "favour", examples: "Pomegranate, green beans, lentils, green tea, honey", reason: "Astringent dries Kapha and cools Pitta — excellent for your constitution" },
    { taste: "Pungent", action: "moderate", examples: "Ginger, black pepper, turmeric — moderate amounts, not excess chilli", reason: "Helps Kapha but aggravates Pitta. Moderate warming spices only." },
    { taste: "Sweet", action: "reduce", examples: "Sugar, wheat, heavy desserts, excess dairy", reason: "Increases Kapha's heaviness significantly" },
    { taste: "Sour", action: "reduce", examples: "Pickles, vinegar, excess yogurt, fermented foods", reason: "Aggravates Pitta and increases Kapha's moisture" },
    { taste: "Salty", action: "reduce", examples: "Excess salt, processed food, chips", reason: "Aggravates both Pitta and Kapha" },
  ],
  foodsToEat: [
    { category: "Grains", items: ["Barley", "Millet (bajra, jowar, ragi)", "Corn", "Buckwheat", "Quinoa", "Old rice"] },
    { category: "Lentils", items: ["Moong dal", "Masoor dal", "Horse gram", "Toor dal — light preparations"] },
    { category: "Vegetables", items: ["Bitter gourd", "Leafy greens", "Broccoli", "Cauliflower", "Asparagus", "Bottle gourd", "Radish", "Spinach", "Methi"] },
    { category: "Fruits", items: ["Apple", "Pear", "Pomegranate", "Berries", "Papaya — lighter, not overly sweet"] },
    { category: "Dairy", items: ["Buttermilk (the best dairy for you)", "Small amount of ghee"] },
    { category: "Spices", items: ["Turmeric", "Ginger (moderate)", "Coriander", "Fennel", "Cumin", "Black pepper (moderate)", "Mint"] },
    { category: "Drinks", items: ["Warm water", "Green tea", "Tulsi tea", "CCF tea", "Warm water with honey"] },
  ],
  foodsToAvoid: [
    { category: "Heavy and heating", items: ["Red meat", "Deep fried food", "Heavy sweets", "Cheese", "Cream", "Ice cream", "Cold milk"] },
    { category: "Sour and salty", items: ["Pickles", "Excess salt", "Vinegar", "Alcohol", "Excess fermented foods"] },
    { category: "Stale and processed", items: ["Leftovers", "Canned food", "Processed snacks", "White sugar", "Maida", "White bread"] },
  ],
  eatingSense: [
    { rule: "Two moderate meals are better than three heavy ones", details: "Light breakfast (optional), moderate lunch (main meal), light early dinner.", whyForYou: "Kapha needs less food, Pitta needs it on time. This satisfies both." },
    { rule: "Bitter and astringent tastes at every meal", details: "Leafy greens, turmeric, bitter gourd — include daily.", whyForYou: "The only two tastes that benefit both your doshas simultaneously." },
    { rule: "Moderate warming spices, never excess heat", details: "Ginger yes, chilli no. Turmeric yes, cayenne no.", whyForYou: "Kapha needs warmth but Pitta can't handle excess heat." },
    { rule: "No food after 7 PM", details: "Last meal by 7pm. Only herbal tea after that.", whyForYou: "Late eating aggravates both Kapha (weight) and Pitta (acidity)." },
    { rule: "Honey as primary sweetener", details: "Raw, unheated honey. Reduces Kapha while satisfying the sweet craving.", whyForYou: "The only sweet substance that doesn't increase Kapha. Use instead of sugar." },
  ],
  cleansing: [
    { name: "Jala Neti", frequency: "Daily", duration: "5 minutes", instructions: "Lukewarm saline through neti pot.", benefit: "Clears Kapha from sinuses, cools Pitta in nasal passages." },
    { name: "Moderate Kapalabhati", frequency: "Daily", duration: "5 minutes", instructions: "Moderate pace, 40-50 per round, 3 rounds. Not aggressive.", benefit: "Clears Kapha without overheating Pitta." },
    { name: "Sheetali after Kapalabhati", frequency: "Daily", duration: "3 minutes", instructions: "Curl tongue, inhale through mouth, exhale through nose.", benefit: "Cools the heat generated by Kapalabhati. Balances Pitta." },
    { name: "Dry brushing", frequency: "Daily before bath", duration: "5 minutes", instructions: "Dry brush toward the heart. Stimulating strokes.", benefit: "Breaks Kapha stagnation in tissues without heating Pitta." },
  ],
  fasting: {
    recommended: "Juice fast or light kitchari fast",
    frequency: "Weekly",
    instructions: "Pomegranate juice, apple juice, or warm kitchari with bitter vegetables throughout the day.",
    breakWith: "Light kitchari with turmeric and coriander",
    caution: "You can fast well thanks to Kapha reserves. Avoid complete water fasts that overheat Pitta.",
  },
  mentalPractices: [
    { name: "Witness meditation", duration: "15-20 minutes", when: "Evening", instructions: "Observe your mind's patterns — the drive (Pitta) and the resistance (Kapha). Watch both pass.", whyForYou: "Awareness of your dual mental pattern is the first step to managing it." },
    { name: "Mindful exercise", duration: "30 minutes", when: "Morning", instructions: "Walking, swimming, yoga — treating movement as meditation.", whyForYou: "Addresses Kapha's need for movement and Pitta's need for calm simultaneously." },
    { name: "Evening reflection journal", duration: "5 minutes", when: "Before bed", instructions: "What drove me? What held me back? What am I grateful for?", whyForYou: "Honest acknowledgment of both patterns creates self-awareness." },
  ],
  afflictions: [
    { affliction: "Anger + stubbornness", risk: "high", remedy: "Pitta's anger solidifies with Kapha's stubbornness into grudges. Address conflicts quickly. Don't let resentment harden." },
    { affliction: "Lethargy despite knowing better", risk: "moderate", remedy: "Physical movement is the cure. Start your body — the mind follows." },
    { affliction: "Attachment and control", risk: "moderate", remedy: "Kapha's possessiveness + Pitta's desire for control. Practice sharing, delegating, and letting go." },
    { affliction: "Jealousy", risk: "moderate", remedy: "Pitta's competition + Kapha's hoarding instinct. Channel into self-improvement, not comparison." },
  ],
  dailyRoutine: [
    { time: "5:45 AM", activity: "Wake up", details: "Before sunrise. Warm water with honey and lemon." },
    { time: "6:00 AM", activity: "Neti + Kapalabhati + Sheetali", details: "Sinus cleansing, moderate Kapalabhati (5 min), then Sheetali (3 min)." },
    { time: "6:15 AM", activity: "Exercise", details: "Vigorous but not aggressive. 30-40 min. Sweat but don't overheat." },
    { time: "7:00 AM", activity: "Cool shower + dry brushing", details: "Dry brush first, then cool (not cold) shower." },
    { time: "8:00 AM", activity: "Light breakfast (optional)", details: "Only if hungry. Stewed apple, upma, or herbal tea." },
    { time: "12:30 PM", activity: "Lunch (main meal)", details: "Millet/barley, dal with bitter vegetables, buttermilk, turmeric." },
    { time: "6:30 PM", activity: "Meditation", details: "Witness meditation 15-20 minutes." },
    { time: "7:00 PM", activity: "Light dinner", details: "Vegetable soup or very light khichdi." },
    { time: "9:00 PM", activity: "Journal", details: "Evening reflection. No screens." },
    { time: "9:30 PM", activity: "Sleep", details: "7 hours maximum. Don't oversleep." },
  ],
  seasonal: [
    { season: "Late winter / Spring", months: "Feb - Apr", risk: "high", dietAdjustment: "Kapha accumulates. Maximum lightness. Bitter, pungent, astringent. Fast weekly.", lifestyleAdjustment: "Most vigorous exercise. Extended Kapalabhati. Wake earliest.", keyFoods: ["Barley", "Bitter gourd", "Honey water", "Ginger", "Green tea"] },
    { season: "Summer", months: "May - Jul", risk: "high", dietAdjustment: "Pitta flares. Shift to cooling. More bitter, sweet. Less pungent.", lifestyleAdjustment: "Reduce intensity. Avoid midday heat. Cool environments.", keyFoods: ["Coconut", "Cucumber", "Pomegranate", "Mint", "Fennel tea"] },
    { season: "Monsoon", months: "Jul - Sep", risk: "moderate", dietAdjustment: "Warm, light, well-spiced. Not too heating.", lifestyleAdjustment: "Indoor exercise. Watch for congestion and skin issues.", keyFoods: ["Turmeric", "Light soups", "Moong dal", "Warm water"] },
    { season: "Autumn / Early winter", months: "Oct - Jan", risk: "moderate", dietAdjustment: "Warming without overheating. Ghee, mild spices.", lifestyleAdjustment: "Good season. Moderate everything.", keyFoods: ["Ghee", "Mild spices", "Seasonal vegetables", "Millet"] },
  ],
  panchaKarma: { primary: "Vamana (for Kapha)", secondary: "Virechana (for Pitta)", note: "Vamana in spring for Kapha clearance, Virechana in late summer for Pitta. Both under professional guidance." },
},

// ============================================
// TRIDOSHIC (Vata-Pitta-Kapha)
// ============================================
"vata-pitta-kapha": {
  constitutionKey: "vata-pitta-kapha",
  priority: "Maintain your rare natural balance through seasonal awareness — any dosha can tip",
  tastes: [
    { taste: "Sweet", action: "moderate", examples: "Whole grains, ghee, milk, natural sweetness", reason: "Nourishing and grounding. Moderate amounts to not aggravate Kapha." },
    { taste: "Sour", action: "moderate", examples: "Small amounts of lemon, amla, light fermented foods", reason: "Warming and digestive. Small amounts only." },
    { taste: "Salty", action: "moderate", examples: "Rock salt in cooking", reason: "Small amounts for taste and digestion." },
    { taste: "Pungent", action: "moderate", examples: "Ginger, pepper, turmeric, cumin — moderate amounts", reason: "Stimulates digestion. Don't overdo." },
    { taste: "Bitter", action: "moderate", examples: "Leafy greens, turmeric, methi", reason: "Detoxifying and cooling. Include regularly." },
    { taste: "Astringent", action: "moderate", examples: "Pomegranate, lentils, green tea", reason: "Drying and toning. Include regularly." },
  ],
  foodsToEat: [
    { category: "All food groups in moderation", items: ["The key for tridoshic types is VARIETY and MODERATION. Include all six tastes in every meal. Eat seasonally — follow the season's dominant dosha guidelines."] },
    { category: "Foundation foods", items: ["Basmati rice", "Moong dal", "Ghee", "Seasonal vegetables", "Fresh fruits", "Warm water", "Ginger", "Turmeric", "Cumin"] },
    { category: "Seasonal adjustments", items: ["Winter: warmer, heavier, more ghee", "Summer: cooler, lighter, more salads", "Monsoon: warm, well-spiced, light", "Spring: lightest, most pungent and bitter"] },
  ],
  foodsToAvoid: [
    { category: "Extremes of any kind", items: ["Very spicy", "Very cold", "Very heavy", "Very dry — your balance is maintained by avoiding extremes"] },
    { category: "Universal avoids", items: ["Processed food", "Canned food", "Refined sugar", "Excess alcohol", "Stale/leftover food"] },
  ],
  eatingSense: [
    { rule: "Include all six tastes in every meal", details: "Sweet, sour, salty, pungent, bitter, astringent — even small amounts of each.", whyForYou: "Your balanced constitution thrives on completeness. Missing tastes can tip any dosha." },
    { rule: "Eat seasonally — this is your most important rule", details: "Follow Vata rules in cold/windy weather, Pitta rules in heat, Kapha rules in cold/damp.", whyForYou: "With all three doshas nearly equal, seasonal changes affect you more than single-dosha types." },
    { rule: "Moderate everything", details: "Not too much, not too little. Not too hot, not too cold. Not too spicy, not too bland.", whyForYou: "Your constitution is about balance. Extremes in any direction tip the scales." },
    { rule: "Regular meal times, moderate portions", details: "Three meals at consistent times. Three-quarters full.", whyForYou: "Consistency and moderation are the pillars that keep all three doshas happy simultaneously." },
  ],
  cleansing: [
    { name: "Jala Neti", frequency: "Daily", duration: "5 minutes", instructions: "Lukewarm saline through neti pot.", benefit: "Universally beneficial for all constitutions." },
    { name: "Nadi Shodhana", frequency: "Daily", duration: "10 minutes", instructions: "Alternate nostril breathing at a gentle pace.", benefit: "The most balancing pranayama — harmonizes all three doshas." },
    { name: "Seasonal cleansing rotation", frequency: "Seasonally", duration: "Varies", instructions: "Spring: Kapalabhati emphasis. Summer: Sheetali emphasis. Autumn: Abhyanga emphasis. Winter: Warm oil + gentle movement.", benefit: "Matches your cleansing to the season's dominant dosha challenge." },
  ],
  fasting: {
    recommended: "Light kitchari fast",
    frequency: "Once every 2 weeks",
    instructions: "Warm kitchari with seasonal spices throughout the day. Gentle and nourishing.",
    breakWith: "Warm moong dal soup with seasonal vegetables",
    caution: "Moderate fasting suits your balanced constitution. Don't overdo it — you don't need aggressive cleansing like single-dosha types.",
  },
  mentalPractices: [
    { name: "Witness meditation", duration: "15 minutes", when: "Evening", instructions: "Observe all three patterns — the restlessness (Vata), the drive (Pitta), and the heaviness (Kapha). Watch all without preference.", whyForYou: "With all three doshas present, your mental landscape is rich and varied. Witness meditation creates equanimity with all patterns." },
    { name: "Seasonal mental focus", duration: "5 minutes", when: "Morning", instructions: "In cold seasons: grounding visualization. In hot seasons: cooling visualization. In damp seasons: energizing visualization.", whyForYou: "Match your mental practice to seasonal needs, just as you match your diet." },
    { name: "Gratitude journal", duration: "5 minutes", when: "Before bed", instructions: "3 things grateful for. 1 thing you'd do differently tomorrow.", whyForYou: "Universal practice that strengthens Sattva regardless of dosha balance." },
  ],
  afflictions: [
    { affliction: "Seasonal mood shifts", risk: "moderate", remedy: "You may notice your dominant emotion shifts with seasons — anxiety in autumn, anger in summer, lethargy in spring. This is normal for tridoshic types. Adapt your practices seasonally." },
    { affliction: "Difficulty knowing what's 'wrong'", risk: "moderate", remedy: "With all three doshas present, imbalances can feel vague. Pay close attention to the season and which emotion/symptom dominates, then address that specific dosha." },
    { affliction: "Jack of all trades pattern", risk: "low", remedy: "Your adaptability is a strength. Don't see it as a weakness. You can thrive in more environments than single-dosha types." },
  ],
  dailyRoutine: [
    { time: "6:00 AM", activity: "Wake up", details: "With the sun. Warm water." },
    { time: "6:15 AM", activity: "Seasonal practice", details: "Neti + seasonal pranayama (Kapalabhati in spring/winter, Sheetali in summer, Nadi Shodhana always)." },
    { time: "6:30 AM", activity: "Moderate exercise", details: "Yoga, walking, swimming — moderate intensity, consistent." },
    { time: "7:30 AM", activity: "Self-care", details: "Seasonal oil massage (sesame in cold, coconut in heat). Warm shower." },
    { time: "8:00 AM", activity: "Breakfast", details: "Seasonal and moderate. Warm in winter, lighter in summer." },
    { time: "12:30 PM", activity: "Lunch (main meal)", details: "All six tastes represented. Seasonal vegetables. Moderate portion." },
    { time: "6:30 PM", activity: "Meditation", details: "Witness meditation 15 minutes." },
    { time: "7:00 PM", activity: "Dinner", details: "Light, warm, seasonal. Small portion." },
    { time: "9:30 PM", activity: "Journal + wind down", details: "Gratitude journal. Warm milk. No screens." },
    { time: "10:00 PM", activity: "Sleep", details: "7.5-8 hours. Consistent timing." },
  ],
  seasonal: [
    { season: "Late winter / Spring", months: "Feb - Apr", risk: "moderate", dietAdjustment: "Follow Kapha guidelines. Lighter, drier, more pungent and bitter.", lifestyleAdjustment: "More vigorous exercise. Kapalabhati daily. Wake earlier.", keyFoods: ["Barley", "Honey", "Ginger", "Leafy greens", "Light soups"] },
    { season: "Summer", months: "May - Jul", risk: "moderate", dietAdjustment: "Follow Pitta guidelines. Cooler, sweeter, more bitter. Less spice.", lifestyleAdjustment: "Moderate activity. Avoid heat. Cool environments. Sheetali breathing.", keyFoods: ["Coconut", "Cucumber", "Sweet fruits", "Mint", "Fennel"] },
    { season: "Monsoon", months: "Jul - Sep", risk: "moderate", dietAdjustment: "Follow Vata guidelines. Warm, cooked, nourishing, well-spiced.", lifestyleAdjustment: "Maximum routine discipline. Daily oil massage. Indoor exercise.", keyFoods: ["Ginger", "Ghee", "Warm soups", "Kitchari", "Cumin"] },
    { season: "Autumn / Early winter", months: "Oct - Jan", risk: "moderate", dietAdjustment: "Follow Vata guidelines. Warm, oily, nourishing. Sweet, sour, salty.", lifestyleAdjustment: "Warm clothing. Oil massage. Calm environment. Regular sleep.", keyFoods: ["Sesame oil", "Root vegetables", "Warm milk", "Dates", "Ghee"] },
  ],
  panchaKarma: { primary: "Seasonal rotation", secondary: "Based on current imbalance", note: "Follow whichever dosha is currently most aggravated. Ideally, do a mild seasonal cleanse at each major season change under professional guidance." },
},

}; // End of BASE_RECOMMENDATIONS

// ============================================================
// REVERSE MAPPINGS (pitta-vata → vata-pitta, etc.)
// ============================================================
// When Prakriti is classified as "Pitta-Vata" (Pitta primary),
// we still use the "vata-pitta" recommendation set but note
// that Pitta should be given slightly more attention.

const CONSTITUTION_ALIASES: Record<string, string> = {
  "pitta-vata": "vata-pitta",
  "kapha-vata": "vata-kapha",
  // kapha-pitta and pitta-kapha already have their own entries
};

// ============================================================
// GUNA MODIFIERS
// ============================================================

export interface GunaModifier {
  guna: Guna;
  additions: string[];
}

const GUNA_MODIFIERS: Record<string, GunaModifier> = {
  tamas: {
    guna: "tamas",
    additions: [
      "CRITICAL: Wake before 6 AM every day — sleeping past sunrise deepens Tamas dramatically",
      "Add 5-10 minutes of Kapalabhati breathing every morning — the #1 Tamas-breaker",
      "Get vigorous physical exercise daily — movement is the only reliable way to break Tamas",
      "Eliminate leftovers, processed food, and stale food completely — these are Tamasic foods that feed Tamas",
      "Reduce screen time, especially before bed — screens strengthen Tamas",
      "Replace heavy, fried, processed food with fresh, warm, lightly cooked meals",
      "Start an action journal — write 3 things you WILL do each day, check them off at night",
      "Don't try to think your way out of procrastination — just move your body first",
    ],
  },
  rajas: {
    guna: "rajas",
    additions: [
      "Reduce stimulating food — less chilli, less coffee, less restaurant/street food",
      "Replace rajasic food cravings with sattvic alternatives — herbal tea instead of coffee, home-cooked instead of takeout",
      "Practice eating in silence at least once a day — no screens, no phone, no conversations",
      "When comparison or jealousy arise, journal about it immediately — externalizing dissolves the charge",
      "Add 5 minutes of slow, deep breathing (not Kapalabhati) after any emotional reaction",
      "Reduce multitasking — do one thing at a time with full attention",
      "Practice being content with what you have today, even while working toward more",
    ],
  },
  sattva: {
    guna: "sattva",
    additions: [
      "Your mental state is already moving in the right direction — maintain your practices",
      "Deepen your meditation practice gradually — add 5 minutes per week",
      "Share your wellness knowledge with others — teaching strengthens Sattva",
      "Continue choosing fresh, sattvic food and maintaining your routine",
    ],
  },
};

// ============================================================
// VIKRITI MODIFIERS
// ============================================================

export interface VikritiModifier {
  dosha: Dosha;
  additions: string[];
}

const VIKRITI_MODIFIERS: Record<Dosha, VikritiModifier> = {
  vata: {
    dosha: "vata",
    additions: [
      "PRIORITY: Establish a fixed daily routine immediately — same wake time, same meals, same bedtime",
      "Add warm oil self-massage (Abhyanga) with sesame oil before your bath",
      "Switch to warm food and warm water exclusively — no cold drinks, no cold food",
      "Add Nadi Shodhana (alternate nostril breathing) for 10 minutes daily to calm the nervous system",
      "Reduce travel, excessive change, and over-stimulation until Vata settles",
      "Add extra ghee to your meals — it directly calms disturbed Vata",
      "If anxiety is present, practice slow breathing (4 counts in, 6 counts out) whenever it arises",
    ],
  },
  pitta: {
    dosha: "pitta",
    additions: [
      "PRIORITY: Reduce all sources of heat — spicy food, alcohol, competitive intensity, direct sun",
      "Add Sheetali Pranayama (cooling breath) for 5 minutes daily",
      "Favour bitter and astringent tastes more strongly until Pitta settles",
      "Avoid eating when angry or frustrated — wait until you've cooled down",
      "Add coconut oil to your self-massage routine (cooling) instead of sesame (warming)",
      "Take moonlit walks when possible — moonlight cools Pitta",
      "If anger is frequent, practice the 90-second rule — witness without acting for 90 seconds",
    ],
  },
  kapha: {
    dosha: "kapha",
    additions: [
      "PRIORITY: Increase physical activity immediately — vigorous exercise daily until Kapha lifts",
      "Add Kapalabhati breathing (5-10 min) every morning — generates heat and breaks Kapha",
      "Reduce all dairy, sweets, and heavy food until Kapha settles",
      "Skip breakfast or eat only a light, warm meal — your Kapha doesn't need three full meals",
      "Do dry brushing (Garshana) before bath to stimulate circulation",
      "Reduce sleep to 7 hours maximum — extra sleep deepens Kapha",
      "If lethargy is present, don't think about it — just start moving. 5 minutes of walking changes everything",
    ],
  },
};

// ============================================================
// MAIN RECOMMENDATION BUILDER
// ============================================================

export function getRecommendations(
  scoring: ScoringResult,
  vikriti: VikritiResult
): FullRecommendation {
  // 1. Get the constitution key
  const rawKey = scoring.prakriti.label.toLowerCase().replace(" ", "-");
  const constitutionKey = CONSTITUTION_ALIASES[rawKey] || rawKey;

  // 2. Get base recommendations
  const base = BASE_RECOMMENDATIONS[constitutionKey];
  if (!base) {
    // Fallback to tridoshic if key not found
    const fallback = BASE_RECOMMENDATIONS["vata-pitta-kapha"];
    return {
      ...fallback,
      vikritiModifications: [],
      gunaModifications: [],
    };
  }

  // 3. Get Vikriti modifications
  const vikritiMods: string[] = [];
  if (vikriti.hasDisturbance && vikriti.disturbedDosha) {
    const modifier = VIKRITI_MODIFIERS[vikriti.disturbedDosha];
    if (modifier) {
      vikritiMods.push(...modifier.additions);
    }
  }

  // 4. Get Guna modifications
  const gunaMods: string[] = [];
  const dominantGuna = scoring.mentalConstitution.dominant;
  const gunaModifier = GUNA_MODIFIERS[dominantGuna];
  if (gunaModifier) {
    gunaMods.push(...gunaModifier.additions);
  }

  // Also add secondary guna modifications if Tamas is secondary
  if (
    scoring.mentalConstitution.secondary === "tamas" &&
    dominantGuna !== "tamas"
  ) {
    gunaMods.push(
      "Watch for Tamasic tendencies creeping in — procrastination, oversleeping, heavy food cravings. Catch them early."
    );
  }

  // 5. Adjust priority if Vikriti disturbance exists
  let priority = base.priority;
  if (vikriti.hasDisturbance && vikriti.disturbedDosha) {
    const doshaName =
      vikriti.disturbedDosha.charAt(0).toUpperCase() +
      vikriti.disturbedDosha.slice(1);
    priority = `First: Address your ${doshaName} disturbance through ${vikriti.immediateAction.split(".")[0].toLowerCase()}. Then: ${base.priority}`;
  }

  return {
    ...base,
    priority,
    vikritiModifications: vikritiMods,
    gunaModifications: gunaMods,
  };
}

// ============================================================
// UTILITY: Get current season based on month
// ============================================================

export function getCurrentSeason(): string {
  const month = new Date().getMonth() + 1; // 1-12
  if (month >= 2 && month <= 4) return "Late winter / Spring";
  if (month >= 5 && month <= 7) return "Summer";
  if (month >= 7 && month <= 9) return "Monsoon";
  return "Autumn / Early winter";
}

// ============================================================
// UTILITY: Get current season's recommendation for a constitution
// ============================================================

export function getCurrentSeasonAdvice(
  recommendation: ConstitutionRecommendation
): SeasonAdvice | undefined {
  const currentSeason = getCurrentSeason();
  return recommendation.seasonal.find((s) => s.season === currentSeason);
}
