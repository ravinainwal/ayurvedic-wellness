"use client";

import { useState, useEffect, useRef } from "react";
import { QUESTIONS, STEPS, TOTAL_STEPS, getQuestionsForStep, type QuestionOption } from "@/lib/questions";
import { calculateScores, validateAnswers, type AssessmentAnswers, type ScoringResult, type Dosha, type Guna } from "@/lib/scoring";
import { detectVikriti, type VikritiResult } from "@/lib/vikriti-detector";
import { getRecommendations, getCurrentSeason, type FullRecommendation } from "@/lib/recommendations";

type Screen = "landing" | "assess" | "calculating" | "results";

function cap(s: string) { return s.charAt(0).toUpperCase() + s.slice(1); }

const DOSHA_HEX: Record<string, string> = { vata: "#3b7dd8", pitta: "#d85a30", kapha: "#1d9e75" };
const GUNA_HEX: Record<string, string> = { sattva: "#639922", rajas: "#ba7517", tamas: "#888780" };
const TASTE_BG: Record<string, string> = { favour: "#e8f0e8", reduce: "#fceaea", moderate: "#faf2e4" };
const TASTE_BD: Record<string, string> = { favour: "#c0d8c0", reduce: "#e8c0c0", moderate: "#e0d0a8" };
const TASTE_TX: Record<string, string> = { favour: "#2c5f3f", reduce: "#8b3a3a", moderate: "#7a6030" };
const RISK_BG: Record<string, string> = { high: "#fceaea", moderate: "#faf2e4", low: "#e8f0e8" };
const RISK_TX: Record<string, string> = { high: "#c04040", moderate: "#9a7020", low: "#2c5f3f" };

function AnimBar({ label, pct, color, delay }: { label: string; pct: number; color: string; delay: number }) {
  const [w, setW] = useState(0);
  useEffect(() => { const t = setTimeout(() => setW(pct), 80 + delay); return () => clearTimeout(t); }, [pct, delay]);
  return (
    <div style={{ marginBottom: 12 }}>
      <div className="sans" style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ fontSize: 13, fontWeight: 500 }}>{label}</span>
        <span style={{ fontSize: 13, fontWeight: 600, color }}>{pct}%</span>
      </div>
      <div style={{ height: 10, borderRadius: 5, background: "#eae6de", overflow: "hidden" }}>
        <div style={{ height: "100%", borderRadius: 5, background: color, width: `${w}%`, transition: "width 1s cubic-bezier(0.22, 1, 0.36, 1)" }} />
      </div>
    </div>
  );
}

function Section({ title, tag, children, open: def = true }: { title: string; tag?: string; children: React.ReactNode; open?: boolean }) {
  const [open, setOpen] = useState(def);
  return (
    <div className="plan-section">
      <button onClick={() => setOpen(!open)} className="sans" style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", background: "transparent", border: "none", cursor: "pointer" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: "#2c5f3f", textTransform: "uppercase", letterSpacing: "0.05em" }}>{title}</span>
          {tag && <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 20, background: "#e8f0e8", color: "#2c5f3f", fontWeight: 500 }}>{tag}</span>}
        </div>
        <span style={{ fontSize: 18, color: "#8a8479", transform: open ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>▾</span>
      </button>
      {open && <div style={{ padding: "0 20px 20px" }}>{children}</div>}
    </div>
  );
}

export default function Home() {
  const [screen, setScreen] = useState<Screen>("landing");
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<AssessmentAnswers>({});
  const [animKey, setAnimKey] = useState(0);
  const [scoring, setScoring] = useState<ScoringResult | null>(null);
  const [vikriti, setVikriti] = useState<VikritiResult | null>(null);
  const [recs, setRecs] = useState<FullRecommendation | null>(null);
  const [pdfState, setPdfState] = useState("idle");
  const [copyState, setCopyState] = useState("idle");
  const planRef = useRef<HTMLDivElement>(null);

  const stepQs = screen === "assess" ? getQuestionsForStep(step) : [];
  const allDone = stepQs.every(q => answers[q.id]);
  const totalAns = Object.keys(answers).length;

  function start() { setScreen("assess"); setStep(1); setAnswers({}); }
  function retake() { setScreen("landing"); setStep(1); setAnswers({}); setScoring(null); setVikriti(null); setRecs(null); if (typeof window !== "undefined") window.history.replaceState({}, "", window.location.pathname); }

  function next() {
    if (step < TOTAL_STEPS) { setStep(s => s + 1); setAnimKey(k => k + 1); }
    else { setScreen("calculating"); setTimeout(() => { const s = calculateScores(answers); const v = detectVikriti(answers, s.prakriti); const r = getRecommendations(s, v); setScoring(s); setVikriti(v); setRecs(r); setScreen("results"); }, 2200); }
  }
  function prev() { if (step > 1) { setStep(s => s - 1); setAnimKey(k => k + 1); } }

  function select(qId: string, optId: string, scores: QuestionOption["scores"]) {
    setAnswers(p => ({ ...p, [qId]: { selectedOptionId: optId, scores } }));
  }

  function shareURL() {
    if (!scoring) return "";
    const b = typeof window !== "undefined" ? window.location.origin + window.location.pathname : "";
    const p = new URLSearchParams({ label: scoring.prakriti.label, v: String(scoring.doshaPercent.vata), p: String(scoring.doshaPercent.pitta), k: String(scoring.doshaPercent.kapha), sa: String(scoring.gunaPercent.sattva), ra: String(scoring.gunaPercent.rajas), ta: String(scoring.gunaPercent.tamas), pri: scoring.prakriti.primary, sec: scoring.prakriti.secondary || "", gd: scoring.mentalConstitution.dominant, shared: "1" });
    return `${b}?${p}`;
  }

  async function copyLink() { try { await navigator.clipboard.writeText(shareURL()); setCopyState("copied"); setTimeout(() => setCopyState("idle"), 2500); } catch {} }

  async function downloadPDF() {
    setPdfState("gen");
    try {
      if (!(window as any).html2pdf) { await new Promise<void>((res, rej) => { const s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"; s.onload = () => res(); s.onerror = () => rej(); document.head.appendChild(s); }); }
      await (window as any).html2pdf().set({ margin: [8,8,8,8], filename: `wellness-plan-${scoring?.prakriti.label.toLowerCase().replace(/\s/g,"-")}.pdf`, html2canvas: { scale: 2, backgroundColor: "#faf8f4" }, jsPDF: { unit: "mm", format: "a4" } }).from(planRef.current).save();
      setPdfState("done"); setTimeout(() => setPdfState("idle"), 3000);
    } catch { setPdfState("idle"); }
  }

  // ===================== LANDING =====================
  if (screen === "landing") return (
    <main>
      <section style={{ minHeight: "90vh", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden", padding: "60px 24px" }}>
        <div style={{ position: "absolute", width: 500, height: 500, borderRadius: "50%", filter: "blur(120px)", opacity: 0.12, top: -100, left: -100, background: "#5a9a6e", pointerEvents: "none" }} />
        <div style={{ position: "absolute", width: 500, height: 500, borderRadius: "50%", filter: "blur(120px)", opacity: 0.08, bottom: -100, right: -100, background: "#c4955a", pointerEvents: "none" }} />
        <div style={{ textAlign: "center", maxWidth: 640, position: "relative", zIndex: 1 }}>
          <div className="sans fade-in" style={{ display: "inline-block", padding: "6px 16px", borderRadius: 40, background: "#e8f0e8", color: "#2c5f3f", fontSize: 12, fontWeight: 500, marginBottom: 24 }}>Based on 5,000 years of Ayurvedic wisdom</div>
          <h1 className="fade-in delay-1" style={{ fontSize: "clamp(34px,6vw,54px)", fontWeight: 400, lineHeight: 1.12, letterSpacing: "-0.02em", marginBottom: 20 }}>Discover your <em style={{ color: "#2c5f3f" }}>unique</em> Ayurvedic constitution</h1>
          <p className="sans fade-in delay-2" style={{ fontSize: "clamp(15px,2.2vw,18px)", lineHeight: 1.6, color: "#6b665c", maxWidth: 520, margin: "0 auto 32px" }}>Answer 18 simple questions. Get your Prakriti, detect current imbalances, and receive a complete personalized wellness plan.</p>
          <div className="fade-in delay-3">
            <button onClick={start} className="sans" style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "16px 36px", borderRadius: 60, background: "#2c5f3f", color: "#faf8f4", fontSize: 16, fontWeight: 500, border: "none", cursor: "pointer", boxShadow: "0 2px 12px rgba(44,95,63,0.2)" }}>Start free assessment <span style={{ fontSize: 18 }}>→</span></button>
          </div>
          <p className="sans fade-in delay-3" style={{ marginTop: 16, fontSize: 12, color: "#9a9589" }}>Takes 5 minutes · Completely free · No signup required</p>
        </div>
      </section>
      <section className="sans" style={{ background: "#f0ebe1", padding: "18px 24px", textAlign: "center", fontSize: 13, color: "#6b665c", borderTop: "1px solid #e0d8c8", borderBottom: "1px solid #e0d8c8" }}>
        <div style={{ display: "flex", justifyContent: "center", gap: "clamp(20px,5vw,48px)", flexWrap: "wrap" }}>
          <span><b style={{ color: "#2c5f3f", fontSize: 18 }}>18</b> assessment questions</span>
          <span><b style={{ color: "#2c5f3f", fontSize: 18 }}>7</b> constitution types</span>
          <span><b style={{ color: "#2c5f3f", fontSize: 18 }}>10</b> plan sections</span>
        </div>
      </section>
      <section style={{ padding: "72px 24px" }}>
        <div style={{ maxWidth: 780, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 44 }}>
            <p className="sans" style={{ fontSize: 12, fontWeight: 500, color: "#2c5f3f", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>How it works</p>
            <h2 style={{ fontSize: "clamp(26px,4vw,36px)", fontWeight: 400 }}>Three steps to your wellness plan</h2>
          </div>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            {[{ n: "01", t: "Answer questions", d: "18 questions about your body, mind, and habits." }, { n: "02", t: "Get your profile", d: "We calculate Prakriti, detect Vikriti, and assess your mental state." }, { n: "03", t: "Follow your plan", d: "Food, cleansing, mental practices, daily routine, seasonal guide." }].map((f, i) => (
              <div key={i} style={{ flex: "1 1 220px", padding: "28px 24px", borderRadius: 16, background: "#fff", border: "1px solid #e8e4dc" }}>
                <div className="sans" style={{ width: 36, height: 36, borderRadius: 10, background: "#e8f0e8", color: "#2c5f3f", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 13, marginBottom: 16 }}>{f.n}</div>
                <h3 style={{ fontSize: 18, fontWeight: 500, marginBottom: 8 }}>{f.t}</h3>
                <p className="sans" style={{ fontSize: 13, lineHeight: 1.6, color: "#6b665c" }}>{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section style={{ padding: "64px 24px", textAlign: "center", position: "relative" }}>
        <h2 style={{ fontSize: "clamp(28px,5vw,42px)", fontWeight: 400, marginBottom: 16 }}>Your wellness journey <em style={{ color: "#2c5f3f" }}>starts with knowing yourself</em></h2>
        <p className="sans" style={{ fontSize: 15, color: "#6b665c", marginBottom: 28 }}>5 minutes. 18 questions. A complete personalized plan.</p>
        <button onClick={start} className="sans" style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "18px 44px", borderRadius: 60, background: "#2c5f3f", color: "#faf8f4", fontSize: 17, fontWeight: 500, border: "none", cursor: "pointer" }}>Begin your free assessment <span style={{ fontSize: 20 }}>→</span></button>
      </section>
      <footer className="sans" style={{ padding: "28px 24px", borderTop: "1px solid #e0d8c8", textAlign: "center", fontSize: 11, color: "#9a9589", lineHeight: 1.8 }}>
        <p>Based on Ayurvedic principles from &ldquo;The Wellness Sense&rdquo; by Om Swami</p>
        <p>This is not medical advice. Consult a qualified practitioner for health concerns.</p>
      </footer>
    </main>
  );

  // ===================== ASSESS =====================
  if (screen === "assess") return (
    <main style={{ minHeight: "100vh" }}>
      <div style={{ maxWidth: 600, margin: "0 auto", padding: "32px 20px", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        <div style={{ marginBottom: 28 }}>
          <div className="sans" style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#8a8479", marginBottom: 10 }}><span>Step {step} of {TOTAL_STEPS}</span><span>{totalAns}/18</span></div>
          <div style={{ height: 4, borderRadius: 2, background: "#e8e4dc", overflow: "hidden" }}><div style={{ height: "100%", borderRadius: 2, background: "#2c5f3f", width: `${(totalAns / 18) * 100}%`, transition: "width 0.5s" }} /></div>
          <div style={{ display: "flex", gap: 5, justifyContent: "center", marginTop: 10 }}>{STEPS.map((_, i) => <div key={i} style={{ height: 8, borderRadius: 4, transition: "all 0.3s", ...(i + 1 === step ? { width: 22, background: "#2c5f3f" } : i + 1 < step ? { width: 8, background: "#2c5f3f" } : { width: 8, background: "#d8d2c6" }) }} />)}</div>
        </div>
        <div style={{ marginBottom: 24 }}>
          <p className="sans" style={{ fontSize: 11, fontWeight: 500, color: "#2c5f3f", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>{STEPS[step - 1].title}</p>
          <p style={{ fontSize: 13, color: "#8a8479" }}>{STEPS[step - 1].description}</p>
        </div>
        <div key={animKey} className="slide-in" style={{ flex: 1 }}>
          {stepQs.map((q, qi) => (
            <div key={q.id} style={{ marginBottom: 24 }}>
              <div style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 6 }}>
                {answers[q.id] ? <span className="sans" style={{ width: 20, height: 20, borderRadius: "50%", background: "#2c5f3f", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, flexShrink: 0 }}>✓</span> : <span className="sans" style={{ width: 20, height: 20, borderRadius: "50%", border: "1.5px solid #c8c2b6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: "#8a8479", flexShrink: 0 }}>{(step - 1) * 3 + qi + 1}</span>}
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 500, lineHeight: 1.35 }}>{q.question}</h3>
                  {q.helpText && <p className="sans" style={{ fontSize: 11, color: "#9a9589", marginTop: 2 }}>{q.helpText}</p>}
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 7, marginTop: 8, paddingLeft: 28 }}>
                {q.options.map(opt => (
                  <button key={opt.id} className={`opt-card${answers[q.id]?.selectedOptionId === opt.id ? " selected" : ""}`} onClick={() => select(q.id, opt.id, opt.scores)}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 18, height: 18, borderRadius: "50%", flexShrink: 0, transition: "all 0.2s", border: answers[q.id]?.selectedOptionId === opt.id ? "5px solid #2c5f3f" : "1.5px solid #c8c2b6" }} />
                      <div><div className="sans" style={{ fontSize: 13, fontWeight: 500 }}>{opt.text}</div><div className="sans" style={{ fontSize: 11, color: "#8a8479", marginTop: 1 }}>{opt.description}</div></div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 16, borderTop: "1px solid #e8e4dc", marginTop: "auto" }}>
          {step > 1 ? <button onClick={prev} className="sans" style={{ padding: "10px 22px", borderRadius: 50, background: "transparent", color: "#6b665c", border: "1px solid #d8d2c6", cursor: "pointer", fontSize: 13, fontWeight: 500 }}>← Back</button> : <div />}
          <button onClick={next} disabled={!allDone} className="sans" style={{ padding: "10px 24px", borderRadius: 50, background: "#2c5f3f", color: "#faf8f4", border: "none", cursor: allDone ? "pointer" : "not-allowed", fontSize: 13, fontWeight: 500, opacity: allDone ? 1 : 0.4, display: "inline-flex", alignItems: "center", gap: 5 }}>{step === TOTAL_STEPS ? "See my results" : "Next"} →</button>
        </div>
      </div>
    </main>
  );

  // ===================== CALCULATING =====================
  if (screen === "calculating") return (
    <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap: 20, padding: 24 }}>
      <div style={{ width: 48, height: 48, border: "3px solid #e0d8c8", borderTopColor: "#2c5f3f", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <div><h2 style={{ fontSize: 22, fontWeight: 400, marginBottom: 6 }}>Analyzing your constitution</h2><p className="sans" style={{ fontSize: 13, color: "#8a8479", animation: "pulse 1.5s ease-in-out infinite" }}>Calculating Prakriti, detecting Vikriti, building your plan...</p></div>
    </main>
  );

  // ===================== RESULTS =====================
  if (screen === "results" && scoring && recs) {
    const dp = scoring.doshaPercent, gp = scoring.gunaPercent, cs = getCurrentSeason();
    return (
      <main style={{ minHeight: "100vh", paddingBottom: 80 }}>
        <div ref={planRef} style={{ maxWidth: 600, margin: "0 auto", padding: "32px 20px" }}>
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <div className="sans" style={{ display: "inline-block", padding: "4px 14px", borderRadius: 30, background: "#e8f0e8", color: "#2c5f3f", fontSize: 11, fontWeight: 500, marginBottom: 14 }}>Your personalized wellness plan</div>
            <h1 style={{ fontSize: "clamp(26px,5vw,38px)", fontWeight: 400, lineHeight: 1.2, marginBottom: 6 }}>You are <em style={{ color: "#2c5f3f" }}>{scoring.prakriti.label}</em></h1>
            <p className="sans" style={{ fontSize: 12, color: "#8a8479" }}>V{dp.vata}% · P{dp.pitta}% · K{dp.kapha}% · {cap(scoring.mentalConstitution.dominant)} mind</p>
          </div>

          {/* Dosha bars */}
          <div className="plan-section"><div style={{ padding: 20 }}>
            <h3 className="sans" style={{ fontSize: 11, fontWeight: 600, color: "#2c5f3f", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 14 }}>Physical constitution (Prakriti)</h3>
            <AnimBar label="Vata" pct={dp.vata} color={DOSHA_HEX.vata} delay={0} />
            <AnimBar label="Pitta" pct={dp.pitta} color={DOSHA_HEX.pitta} delay={150} />
            <AnimBar label="Kapha" pct={dp.kapha} color={DOSHA_HEX.kapha} delay={300} />
            <div className="sans" style={{ marginTop: 12, padding: "10px 12px", borderRadius: 8, background: "#f0f5ed", border: "1px solid #d0e0c8", fontSize: 12, color: "#2c5f3f" }}><b>Primary: {cap(scoring.prakriti.primary)}</b>{scoring.prakriti.secondary && <span> · Secondary: {cap(scoring.prakriti.secondary)}</span>}</div>
            {scoring.prakriti.description && <p className="sans" style={{ fontSize: 11, color: "#6b665c", marginTop: 8, lineHeight: 1.6 }}>{scoring.prakriti.description}</p>}
          </div></div>

          {/* Vikriti */}
          {vikriti?.hasDisturbance && vikriti.disturbedDosha && (
            <div style={{ borderRadius: 12, border: "1.5px solid #e8a060", background: "#fef8f0", padding: 18, marginBottom: 12 }}>
              <div className="sans" style={{ fontSize: 11, fontWeight: 600, color: "#b06820", textTransform: "uppercase", marginBottom: 6 }}>⚠ {cap(vikriti.disturbedDosha)} disturbance detected {vikriti.severity && `(${vikriti.severity})`}</div>
              <p className="sans" style={{ fontSize: 11, color: "#806030", lineHeight: 1.6, marginBottom: 8 }}>{vikriti.summary}</p>
              {vikriti.evidence.map((e, i) => <div key={i} className="sans" style={{ fontSize: 11, color: "#907040", display: "flex", gap: 6, marginBottom: 4 }}><span style={{ color: "#c08030", fontWeight: 600 }}>•</span><span>{e.explanation}</span></div>)}
              {vikriti.immediateAction && <div className="sans" style={{ marginTop: 8, padding: "8px 10px", borderRadius: 8, background: "#fff", border: "1px solid #e8d8c0", fontSize: 11, color: "#705020", lineHeight: 1.5 }}><b style={{ color: "#905020" }}>Immediate action:</b> {vikriti.immediateAction}</div>}
            </div>
          )}

          {/* Guna bars */}
          <div className="plan-section"><div style={{ padding: 20 }}>
            <h3 className="sans" style={{ fontSize: 11, fontWeight: 600, color: "#2c5f3f", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 14 }}>Mental constitution (Gunas)</h3>
            <AnimBar label="Sattva (clarity)" pct={gp.sattva} color={GUNA_HEX.sattva} delay={400} />
            <AnimBar label="Rajas (activity)" pct={gp.rajas} color={GUNA_HEX.rajas} delay={550} />
            <AnimBar label="Tamas (inertia)" pct={gp.tamas} color={GUNA_HEX.tamas} delay={700} />
            <div className="sans" style={{ marginTop: 12, padding: "10px 12px", borderRadius: 8, background: "#f0ebe1", border: "1px solid #e0d8c8", fontSize: 11, color: "#6b665c", lineHeight: 1.5 }}><b style={{ color: "#2c2a25" }}>{cap(scoring.mentalConstitution.dominant)} dominant</b> {scoring.mentalConstitution.description && `— ${scoring.mentalConstitution.description}`}</div>
          </div></div>

          {/* Priority */}
          <div style={{ borderRadius: 12, background: "#f0f5ed", border: "1.5px solid #c0d8c0", padding: 16, marginBottom: 12, textAlign: "center" }}>
            <div className="sans" style={{ fontSize: 10, fontWeight: 600, color: "#2c5f3f", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 3 }}>Your #1 priority</div>
            <div className="sans" style={{ fontSize: 13, fontWeight: 500, color: "#2c5f3f", lineHeight: 1.5 }}>{recs.priority}</div>
          </div>

          {/* Guna mods */}
          {recs.gunaModifications.length > 0 && <Section title={`${cap(scoring.mentalConstitution.dominant)} mind — modifications`} tag="important">
            <div className="sans" style={{ fontSize: 11, lineHeight: 1.6, color: "#6b665c" }}>{recs.gunaModifications.map((m, i) => <div key={i} style={{ display: "flex", gap: 6, padding: "5px 0", borderBottom: i < recs.gunaModifications.length - 1 ? "1px solid #f0ebe1" : "none" }}><span style={{ color: "#2c5f3f", fontWeight: 600 }}>•</span><span>{m}</span></div>)}</div>
          </Section>}

          {/* Vikriti mods */}
          {recs.vikritiModifications.length > 0 && <Section title={`${cap(vikriti?.disturbedDosha || "")} disturbance — corrections`} tag="urgent">
            <div className="sans" style={{ fontSize: 11, lineHeight: 1.6, color: "#6b665c" }}>{recs.vikritiModifications.map((m, i) => <div key={i} style={{ display: "flex", gap: 6, padding: "5px 0", borderBottom: i < recs.vikritiModifications.length - 1 ? "1px solid #f0ebe1" : "none" }}><span style={{ color: "#c08030", fontWeight: 600 }}>•</span><span>{m}</span></div>)}</div>
          </Section>}

          {/* Tastes */}
          <Section title="Six tastes guide" tag="food">
            {recs.tastes.map((t, i) => <div key={i} style={{ padding: "10px 12px", borderRadius: 8, background: TASTE_BG[t.action] || TASTE_BG.moderate, border: `1px solid ${TASTE_BD[t.action] || TASTE_BD.moderate}`, marginBottom: 5 }}>
              <div className="sans" style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}><span style={{ fontSize: 12, fontWeight: 600, color: TASTE_TX[t.action] }}>{t.taste}</span><span style={{ fontSize: 9, fontWeight: 600, textTransform: "uppercase", color: TASTE_TX[t.action], opacity: 0.7 }}>{t.action}</span></div>
              <div className="sans" style={{ fontSize: 11, color: "#6b665c" }}>{t.examples}</div>
              <div className="sans" style={{ fontSize: 10, color: "#8a8479", marginTop: 2, fontStyle: "italic" }}>{t.reason}</div>
            </div>)}
          </Section>

          {/* Foods eat */}
          <Section title="Foods to eat" tag="food">{recs.foodsToEat.map((f, i) => <div key={i} style={{ marginBottom: 8 }}><div className="sans" style={{ fontSize: 11, fontWeight: 600, color: "#2c5f3f", marginBottom: 2 }}>{f.category}</div><div className="sans" style={{ fontSize: 11, color: "#6b665c", paddingLeft: 10, lineHeight: 1.5 }}>{f.items.join(", ")}</div></div>)}</Section>

          {/* Foods avoid */}
          <Section title="Foods to avoid" tag="food">{recs.foodsToAvoid.map((f, i) => <div key={i} style={{ marginBottom: 8 }}><div className="sans" style={{ fontSize: 11, fontWeight: 600, color: "#8b3a3a", marginBottom: 2 }}>{f.category}</div><div className="sans" style={{ fontSize: 11, color: "#6b665c", paddingLeft: 10, lineHeight: 1.5 }}>{f.items.join(", ")}</div></div>)}</Section>

          {/* Eating sense */}
          <Section title="Your eating sense" tag="how to eat">{recs.eatingSense.map((e, i) => <div key={i} style={{ padding: "10px 12px", borderRadius: 8, background: "#faf8f4", border: "1px solid #e8e4dc", marginBottom: 6 }}>
            <div className="sans" style={{ fontSize: 12, fontWeight: 600, marginBottom: 2 }}>{e.rule}</div>
            <div className="sans" style={{ fontSize: 11, color: "#6b665c", marginBottom: 3 }}>{e.details}</div>
            <div className="sans" style={{ fontSize: 10, color: "#2c5f3f", fontStyle: "italic" }}>Why for you: {e.whyForYou}</div>
          </div>)}</Section>

          {/* Cleansing */}
          <Section title="Cleansing protocol" tag="body">
            {recs.cleansing.map((c, i) => <div key={i} style={{ padding: "10px 12px", borderRadius: 8, background: "#faf8f4", border: "1px solid #e8e4dc", marginBottom: 6 }}>
              <div className="sans" style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}><span style={{ fontSize: 12, fontWeight: 600 }}>{c.name}</span><span style={{ fontSize: 9, padding: "2px 8px", borderRadius: 12, background: "#e8f0e8", color: "#2c5f3f" }}>{c.frequency}</span></div>
              <div className="sans" style={{ fontSize: 10, color: "#8a8479", marginBottom: 3 }}>Duration: {c.duration}</div>
              <div className="sans" style={{ fontSize: 11, color: "#6b665c", marginBottom: 3 }}>{c.instructions}</div>
              <div className="sans" style={{ fontSize: 10, color: "#2c5f3f", fontStyle: "italic" }}>{c.benefit}</div>
            </div>)}
            <div style={{ padding: "10px 12px", borderRadius: 8, background: "#f0f5ed", border: "1px solid #c0d8c0", marginTop: 4 }}>
              <div className="sans" style={{ fontSize: 11, fontWeight: 600, color: "#2c5f3f", marginBottom: 3 }}>Fasting — {recs.fasting.recommended}</div>
              <div className="sans" style={{ fontSize: 11, color: "#6b665c" }}>Frequency: {recs.fasting.frequency}</div>
              <div className="sans" style={{ fontSize: 11, color: "#6b665c", marginTop: 2 }}>{recs.fasting.instructions}</div>
            </div>
          </Section>

          {/* Mental */}
          <Section title="Mental detoxification" tag="mind">{recs.mentalPractices.map((m, i) => <div key={i} style={{ padding: "10px 12px", borderRadius: 8, background: "#faf8f4", border: "1px solid #e8e4dc", marginBottom: 6 }}>
            <div className="sans" style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}><span style={{ fontSize: 12, fontWeight: 600 }}>{m.name}</span><span style={{ fontSize: 9, color: "#8a8479" }}>{m.duration} · {m.when}</span></div>
            <div className="sans" style={{ fontSize: 11, color: "#6b665c", marginBottom: 3 }}>{m.instructions}</div>
            <div className="sans" style={{ fontSize: 10, color: "#2c5f3f", fontStyle: "italic" }}>Why for you: {m.whyForYou}</div>
          </div>)}</Section>

          {/* Afflictions */}
          <Section title="Mental affliction risks" tag="awareness">{recs.afflictions.map((a, i) => <div key={i} style={{ display: "flex", gap: 8, padding: "8px 0", borderBottom: i < recs.afflictions.length - 1 ? "1px solid #f0ebe1" : "none" }}>
            <span className="sans" style={{ fontSize: 9, fontWeight: 600, padding: "2px 8px", borderRadius: 10, height: "fit-content", flexShrink: 0, background: RISK_BG[a.risk], color: RISK_TX[a.risk] }}>{a.risk}</span>
            <div><div className="sans" style={{ fontSize: 12, fontWeight: 600, marginBottom: 2 }}>{a.affliction}</div><div className="sans" style={{ fontSize: 11, color: "#6b665c", lineHeight: 1.5 }}>{a.remedy}</div></div>
          </div>)}</Section>

          {/* Routine */}
          <Section title="Daily routine (Dinacharya)" tag="schedule">
            <div style={{ position: "relative", paddingLeft: 18 }}>
              <div style={{ position: "absolute", left: 5, top: 4, bottom: 4, width: 1.5, background: "#e0d8c8" }} />
              {recs.dailyRoutine.map((r, i) => <div key={i} style={{ display: "flex", gap: 10, padding: "6px 0", position: "relative" }}>
                <div style={{ position: "absolute", left: -15, top: 10, width: 7, height: 7, borderRadius: "50%", background: i === 0 ? "#2c5f3f" : "#d0cac0", border: "2px solid #faf8f4" }} />
                <div className="sans" style={{ fontSize: 10, fontWeight: 600, color: "#2c5f3f", minWidth: 52, flexShrink: 0 }}>{r.time}</div>
                <div><div className="sans" style={{ fontSize: 12, fontWeight: 500 }}>{r.activity}</div><div className="sans" style={{ fontSize: 11, color: "#6b665c" }}>{r.details}</div></div>
              </div>)}
            </div>
          </Section>

          {/* Seasonal */}
          <Section title="Seasonal adjustments" tag="year-round">{recs.seasonal.map((s, i) => {
            const cur = s.season === cs;
            return <div key={i} style={{ padding: "12px 14px", borderRadius: 10, border: cur ? "1.5px solid #2c5f3f" : "1px solid #e8e4dc", background: cur ? "#f0f5ed" : "#faf8f4", marginBottom: 6 }}>
              <div className="sans" style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 12, fontWeight: 600 }}>{s.season}{cur && <span style={{ marginLeft: 6, fontSize: 9, padding: "2px 8px", borderRadius: 10, background: "#2c5f3f", color: "#fff" }}>now</span>}</span>
                <div style={{ display: "flex", gap: 4, alignItems: "center" }}><span style={{ fontSize: 9, color: "#8a8479" }}>{s.months}</span><span className="sans" style={{ fontSize: 9, fontWeight: 600, padding: "2px 8px", borderRadius: 10, background: RISK_BG[s.risk], color: RISK_TX[s.risk] }}>{s.risk}</span></div>
              </div>
              <div className="sans" style={{ fontSize: 11, color: "#6b665c", lineHeight: 1.5, marginBottom: 2 }}><b>Diet:</b> {s.dietAdjustment}</div>
              <div className="sans" style={{ fontSize: 11, color: "#6b665c", lineHeight: 1.5 }}><b>Lifestyle:</b> {s.lifestyleAdjustment}</div>
            </div>;
          })}</Section>

          {/* Pancha-Karma */}
          <Section title="Pancha-Karma" tag="deep cleansing" open={false}>
            <div className="sans" style={{ fontSize: 11, color: "#6b665c", lineHeight: 1.7 }}>
              <p style={{ marginBottom: 6 }}><b style={{ color: "#2c5f3f" }}>Primary:</b> {recs.panchaKarma.primary}</p>
              <p style={{ marginBottom: 6 }}><b style={{ color: "#2c5f3f" }}>Secondary:</b> {recs.panchaKarma.secondary}</p>
              <p style={{ fontStyle: "italic", opacity: 0.75 }}>{recs.panchaKarma.note}</p>
            </div>
          </Section>

          <div className="sans" style={{ textAlign: "center", marginTop: 20, paddingTop: 14, borderTop: "1px solid #e8e4dc", fontSize: 10, color: "#9a9589", lineHeight: 1.7 }}>
            <p>Based on Ayurvedic principles from &ldquo;The Wellness Sense&rdquo; by Om Swami</p>
            <p>This is not medical advice. Consult a qualified practitioner.</p>
          </div>
          <div style={{ textAlign: "center", marginTop: 10 }}><button onClick={retake} className="sans" style={{ background: "none", border: "none", color: "#8a8479", fontSize: 11, cursor: "pointer", textDecoration: "underline" }}>Retake assessment</button></div>
        </div>

        {/* Share bar */}
        <div style={{ position: "fixed", bottom: 14, left: 0, right: 0, display: "flex", justifyContent: "center", padding: "0 20px", zIndex: 50, pointerEvents: "none" }}>
          <div style={{ display: "flex", gap: 6, padding: "8px 14px", borderRadius: 50, background: "#2c2a25", boxShadow: "0 4px 24px rgba(0,0,0,0.25)", pointerEvents: "all", alignItems: "center" }}>
            <button onClick={downloadPDF} disabled={pdfState === "gen"} className="sans" style={{ display: "flex", alignItems: "center", gap: 4, padding: "7px 14px", borderRadius: 30, background: pdfState === "done" ? "#2c5f3f" : "rgba(255,255,255,0.1)", color: "#faf8f4", fontSize: 12, fontWeight: 500, border: "none", cursor: pdfState === "gen" ? "wait" : "pointer", opacity: pdfState === "gen" ? 0.5 : 1 }}>
              {pdfState === "idle" ? "↓ PDF" : pdfState === "gen" ? "⟳ ..." : "✓ Done"}
            </button>
            <div style={{ width: 1, height: 18, background: "rgba(255,255,255,0.15)" }} />
            <button onClick={copyLink} className="sans" style={{ display: "flex", alignItems: "center", gap: 4, padding: "7px 14px", borderRadius: 30, background: copyState === "copied" ? "#2c5f3f" : "rgba(255,255,255,0.1)", color: "#faf8f4", fontSize: 12, fontWeight: 500, border: "none", cursor: "pointer" }}>
              {copyState === "idle" ? "🔗 Share" : "✓ Copied!"}
            </button>
          </div>
        </div>
      </main>
    );
  }
  return null;
}
