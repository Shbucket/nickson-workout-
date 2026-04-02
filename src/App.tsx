import { useState, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from "recharts";

// ── FONT ──────────────────────────────────────────────────────────────────────
const fontLink = document.createElement("link");
fontLink.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap";
fontLink.rel = "stylesheet";
document.head.appendChild(fontLink);

// ── DATA ──────────────────────────────────────────────────────────────────────
const WORKOUT_PLAN = [
  { day: "Mon", label: "Upper Body Burn", emoji: "🔥", color: "#f43f5e", focus: "Chest · Back · Shoulders",
    exercises: ["Barbell Bench Press 4×12","Cable Rows 4×12","DB Shoulder Press 3×15","Lat Pulldown 3×15","Incline DB Flyes 3×15","Battle Ropes 3×30s"],
    cardio: "20 min treadmill incline walk (level 8)", calories: "~480 kcal" },
  { day: "Tue", label: "Leg Day Shred", emoji: "🦵", color: "#f97316", focus: "Quads · Hamstrings · Glutes",
    exercises: ["Barbell Squats 4×12","Romanian Deadlift 4×12","Leg Press 3×15","Walking Lunges 3×20 steps","Leg Curl Machine 3×15","Box Jumps 3×10"],
    cardio: "15 min stair climber", calories: "~540 kcal" },
  { day: "Wed", label: "Active Recovery", emoji: "🧘", color: "#6366f1", focus: "Mobility · Low Impact",
    exercises: ["Light stretching 15 min","Foam rolling full body","Core: Plank 3×45s","Core: Dead Bug 3×12","30 min brisk walk or bike"],
    cardio: "30 min low-intensity cardio", calories: "~220 kcal", isRest: true },
  { day: "Thu", label: "HIIT & Core", emoji: "⚡", color: "#eab308", focus: "Full Body · Fat Burn",
    exercises: ["Burpees 4×15","Kettlebell Swings 4×20","Jump Squats 3×15","Mountain Climbers 3×30s","Cable Woodchops 3×12 each","Ab Wheel Rollout 3×10"],
    cardio: "25 min HIIT (40s on / 20s off)", calories: "~560 kcal" },
  { day: "Fri", label: "Push & Pull", emoji: "💥", color: "#ec4899", focus: "Arms · Shoulders · Back",
    exercises: ["Overhead Press 4×12","Pull-Ups 4×8","Lateral Raises 3×15","Face Pulls 3×20","Barbell Curls 3×12","Tricep Pushdown 3×12"],
    cardio: "20 min rowing machine", calories: "~450 kcal" },
  { day: "Sat", label: "Rest Day", emoji: "😴", color: "#64748b", focus: "Recovery · Nutrition",
    exercises: ["Sleep 8+ hours","Meal prep for the week","Light 20 min walk (optional)","Hydrate 3L of water"],
    cardio: null, calories: "~120 kcal", isRest: true },
  { day: "Sun", label: "Full Rest", emoji: "🌿", color: "#22c55e", focus: "Recovery · Mental Reset",
    exercises: ["Gentle yoga or stretch 20 min","No structured exercise","Prioritize sleep","Prep meals & mindset for the week"],
    cardio: null, calories: "~80 kcal", isRest: true },
];

const DAILY_GOALS = [
  { id: "water", label: "Drink 3L of water", emoji: "💧" },
  { id: "calories", label: "Stay in calorie deficit", emoji: "🥗" },
  { id: "protein", label: "Hit protein goal (140g+)", emoji: "🥩" },
  { id: "steps", label: "10,000 steps total", emoji: "👟" },
  { id: "sleep", label: "Sleep 8 hours tonight", emoji: "🌙" },
];

const QUOTES = [
  { text: "The body achieves what the mind believes.", author: "Napoleon Hill" },
  { text: "Success is the sum of small efforts repeated day in and day out.", author: "Robert Collier" },
  { text: "Take care of your body. It's the only place you have to live.", author: "Jim Rohn" },
  { text: "Push yourself because no one else is going to do it for you.", author: "" },
  { text: "Your only limit is your mind.", author: "" },
  { text: "It never gets easier, you just get stronger.", author: "" },
  { text: "Don't stop when you're tired. Stop when you're done.", author: "" },
  { text: "The pain you feel today will be the strength you feel tomorrow.", author: "" },
  { text: "Discipline is doing what needs to be done even when you don't want to.", author: "" },
  { text: "Results happen over time, not overnight. Work hard, stay consistent.", author: "" },
  { text: "Fall in love with taking care of yourself.", author: "" },
  { text: "Every workout is progress. Every rep counts.", author: "" },
  { text: "Small daily improvements lead to staggering long-term results.", author: "" },
  { text: "Be stronger than your excuses.", author: "" },
  { text: "Champions aren't born. They're built — one rep at a time.", author: "" },
  { text: "You don't have to be extreme, just consistent.", author: "" },
  { text: "Sweat is just fat crying.", author: "" },
  { text: "The harder you work, the better you feel.", author: "" },
  { text: "One more rep. One more set. One more reason to be proud.", author: "" },
  { text: "Your future self is watching. Make them proud.", author: "" },
  { text: "Fitness is not about being better than someone else — it's about being better than you used to be.", author: "" },
  { text: "You are one workout away from a good mood.", author: "" },
  { text: "Commitment means staying loyal to what you said you'd do.", author: "" },
  { text: "Don't wish for it. Work for it.", author: "" },
  { text: "Progress, not perfection.", author: "" },
  { text: "Great things never come from comfort zones.", author: "" },
  { text: "Train insane or remain the same.", author: "" },
  { text: "Your health is an investment, not an expense.", author: "" },
  { text: "Show up. Do the work. Trust the process.", author: "" },
  { text: "The secret to getting ahead is getting started.", author: "Mark Twain" },
  { text: "Energy and persistence conquer all things.", author: "Benjamin Franklin" },
];

const todayIdx = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1;
const dailyQuote = QUOTES[new Date().getDate() % QUOTES.length];

// ── STYLES ────────────────────────────────────────────────────────────────────
const F = "'Inter', system-ui, sans-serif";

const card = {
  background: "#141418",
  borderRadius: 16,
  border: "1px solid #222228",
  overflow: "hidden" as const,
  marginBottom: 16,
};

const label = {
  fontSize: 10,
  fontWeight: 600,
  letterSpacing: "0.1em",
  textTransform: "uppercase" as const,
  color: "#52525b",
  fontFamily: F,
};

// ── LINEAR REGRESSION ─────────────────────────────────────────────────────────
function linearRegression(pts: {x: number, y: number}[]) {
  const n = pts.length;
  if (n < 2) return null;
  const sumX = pts.reduce((s, p) => s + p.x, 0);
  const sumY = pts.reduce((s, p) => s + p.y, 0);
  const sumXY = pts.reduce((s, p) => s + p.x * p.y, 0);
  const sumX2 = pts.reduce((s, p) => s + p.x * p.x, 0);
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  return { slope, intercept };
}

// ── WEIGHT TRACKER ────────────────────────────────────────────────────────────
function WeightTracker() {
  const [entries, setEntries] = useState<any[]>(() => {
    try { return JSON.parse(localStorage.getItem("wt_entries") || "[]"); } catch { return []; }
  });
  const [inputWeight, setInputWeight] = useState("");
  const [inputDate, setInputDate] = useState(new Date().toISOString().split("T")[0]);
  const [unit, setUnit] = useState(() => localStorage.getItem("wt_unit") || "lbs");
  const [goalWeight, setGoalWeight] = useState(() => localStorage.getItem("wt_goal") || "");
  const [editGoal, setEditGoal] = useState(false);
  const [goalInput, setGoalInput] = useState("");
  const [deleteId, setDeleteId] = useState<any>(null);

  useEffect(() => { localStorage.setItem("wt_entries", JSON.stringify(entries)); }, [entries]);
  useEffect(() => { localStorage.setItem("wt_unit", unit); }, [unit]);
  useEffect(() => { if (goalWeight) localStorage.setItem("wt_goal", goalWeight); }, [goalWeight]);

  const addEntry = () => {
    const w = parseFloat(inputWeight);
    if (!w || w <= 0 || !inputDate) return;
    const existing = entries.find((e: any) => e.date === inputDate);
    if (existing) {
      setEntries((prev: any[]) => prev.map((e: any) => e.date === inputDate ? { ...e, weight: w } : e).sort((a: any, b: any) => a.date.localeCompare(b.date)));
    } else {
      setEntries((prev: any[]) => [...prev, { date: inputDate, weight: w, id: Date.now() }].sort((a: any, b: any) => a.date.localeCompare(b.date)));
    }
    setInputWeight("");
  };

  const removeEntry = (id: any) => { setEntries((prev: any[]) => prev.filter((e: any) => e.id !== id)); setDeleteId(null); };

  const sorted = [...entries].sort((a: any, b: any) => a.date.localeCompare(b.date));
  const pts = sorted.map((e: any, i: number) => ({ x: i, y: e.weight }));
  const reg = linearRegression(pts);

  const projectionCount = 8;
  const chartData: any[] = sorted.map((e: any, i: number) => ({
    label: e.date.slice(5),
    actual: e.weight,
    predicted: reg ? parseFloat((reg.intercept + reg.slope * i).toFixed(1)) : null,
  }));

  if (reg && sorted.length > 0) {
    const lastIdx = sorted.length - 1;
    for (let i = 1; i <= projectionCount; i++) {
      const futureDate = new Date(sorted[lastIdx].date);
      futureDate.setDate(futureDate.getDate() + i * 7);
      chartData.push({
        label: futureDate.toISOString().slice(5, 10),
        actual: null,
        predicted: parseFloat((reg.intercept + reg.slope * (lastIdx + i)).toFixed(1)),
      });
    }
  }

  const currentWeight = sorted.length > 0 ? sorted[sorted.length - 1].weight : null;
  const startWeight = sorted.length > 0 ? sorted[0].weight : null;
  const totalLost = currentWeight && startWeight ? (startWeight - currentWeight).toFixed(1) : null;
  const goal = parseFloat(goalWeight);
  const toGoal = currentWeight && goal ? (currentWeight - goal).toFixed(1) : null;

  let predictedGoalDate = null;
  if (reg && goal && reg.slope < 0) {
    const daysToGoal = (goal - reg.intercept) / reg.slope;
    if (daysToGoal > 0 && sorted.length > 0) {
      const base = new Date(sorted[0].date);
      base.setDate(base.getDate() + Math.round(daysToGoal) * 7);
      predictedGoalDate = base.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    }
  }

  const CustomTooltip = ({ active, payload, label: lbl }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: "#1c1c22", border: "1px solid #2a2a35", borderRadius: 10, padding: "10px 14px", fontFamily: F }}>
        <div style={{ fontSize: 11, color: "#71717a", marginBottom: 4 }}>{lbl}</div>
        {payload.map((p: any) => p.value != null && (
          <div key={p.name} style={{ fontSize: 13, color: p.color, fontWeight: 600 }}>
            {p.name}: {p.value} {unit}
          </div>
        ))}
      </div>
    );
  };

  const inputStyle = {
    background: "#0f0f13",
    border: "1px solid #27272a",
    borderRadius: 10,
    padding: "10px 12px",
    color: "#e4e4e7",
    fontSize: 13,
    outline: "none",
    fontFamily: F,
    width: "100%",
    boxSizing: "border-box" as const,
  };

  return (
    <div style={{ ...card }}>
      {/* Header */}
      <div style={{ padding: "20px 20px 16px", borderBottom: "1px solid #222228" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ ...label, marginBottom: 4 }}>Progress Tracker</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#f4f4f5", fontFamily: F }}>⚖️ Weight Chart</div>
          </div>
          <button onClick={() => setUnit(u => u === "lbs" ? "kg" : "lbs")} style={{
            background: "#1e1e28", border: "1px solid #2e2e3a", borderRadius: 8,
            padding: "6px 14px", cursor: "pointer", color: "#a78bfa", fontSize: 12,
            fontFamily: F, fontWeight: 600, letterSpacing: "0.05em",
          }}>{unit}</button>
        </div>

        {sorted.length > 0 && (
          <div style={{ display: "flex", gap: 24, marginTop: 16, flexWrap: "wrap" }}>
            {[
              { label: "Current", val: `${currentWeight} ${unit}`, color: "#f4f4f5" },
              { label: "Lost", val: totalLost !== null ? (parseFloat(totalLost) > 0 ? `-${totalLost} ${unit}` : parseFloat(totalLost) < 0 ? `+${Math.abs(parseFloat(totalLost))} ${unit}` : "–") : "–", color: totalLost !== null && parseFloat(totalLost) > 0 ? "#4ade80" : "#f87171" },
              { label: "To Goal", val: toGoal != null ? `${parseFloat(toGoal) > 0 ? toGoal : "✓ Done"} ${parseFloat(toGoal) > 0 ? unit : ""}` : "–", color: toGoal != null && parseFloat(toGoal) <= 0 ? "#4ade80" : "#fbbf24" },
              { label: "Est. Date", val: predictedGoalDate || "–", color: "#a78bfa" },
            ].map(s => (
              <div key={s.label}>
                <div style={{ fontSize: 15, fontWeight: 700, color: s.color, fontFamily: F }}>{s.val}</div>
                <div style={{ ...label, marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Chart */}
      <div style={{ padding: "16px 8px 8px" }}>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData} margin={{ top: 4, right: 16, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#222228" />
              <XAxis dataKey="label" tick={{ fill: "#52525b", fontSize: 10, fontFamily: F }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
              <YAxis tick={{ fill: "#52525b", fontSize: 10, fontFamily: F }} tickLine={false} axisLine={false} domain={["auto", "auto"]} />
              <Tooltip content={(props: any) => <CustomTooltip {...props} />} />
              <Legend wrapperStyle={{ fontSize: 11, fontFamily: F, color: "#71717a", paddingTop: 8 }} />
              {goal > 0 && <ReferenceLine y={goal} stroke="#4ade8066" strokeDasharray="4 4" label={{ value: "Goal", fill: "#4ade80", fontSize: 10 }} />}
              <Line type="monotone" dataKey="actual" name="Actual" stroke="#a78bfa" strokeWidth={2.5} dot={{ fill: "#a78bfa", r: 4, strokeWidth: 0 }} activeDot={{ r: 6 }} connectNulls={false} />
              <Line type="monotone" dataKey="predicted" name="Predicted" stroke="#f4375088" strokeWidth={2} strokeDasharray="5 4" dot={false} activeDot={{ r: 5 }} connectNulls={true} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div style={{ height: 180, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#3f3f46" }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>📉</div>
            <div style={{ fontSize: 13, fontFamily: F, color: "#52525b" }}>Log your first weigh-in below</div>
          </div>
        )}
      </div>

      {/* Input */}
      <div style={{ padding: "0 20px 20px" }}>
        <div style={{ ...label, marginBottom: 10 }}>Log Weight</div>
        <div style={{ display: "flex", gap: 8 }}>
          <input type="date" value={inputDate} onChange={e => setInputDate(e.target.value)}
            style={{ ...inputStyle, flex: 1 }} />
          <input type="number" placeholder={`Weight (${unit})`} value={inputWeight} onChange={e => setInputWeight(e.target.value)}
            onKeyDown={e => e.key === "Enter" && addEntry()}
            style={{ ...inputStyle, width: 120 }} />
          <button onClick={addEntry} style={{
            background: "linear-gradient(135deg, #8b5cf6, #6d28d9)", border: "none", borderRadius: 10,
            padding: "10px 18px", cursor: "pointer", color: "#fff", fontSize: 18, fontWeight: 700, flexShrink: 0,
          }}>+</button>
        </div>

        <div style={{ marginTop: 10 }}>
          {editGoal ? (
            <div style={{ display: "flex", gap: 8 }}>
              <input type="number" placeholder={`Goal weight (${unit})`} value={goalInput} onChange={e => setGoalInput(e.target.value)}
                style={{ ...inputStyle, border: "1px solid #4ade8044" }} />
              <button onClick={() => { setGoalWeight(goalInput); setEditGoal(false); }} style={{
                background: "#4ade8022", border: "1px solid #4ade8066", borderRadius: 10,
                padding: "10px 16px", cursor: "pointer", color: "#4ade80", fontSize: 13, fontWeight: 600, fontFamily: F, flexShrink: 0,
              }}>Set</button>
              <button onClick={() => setEditGoal(false)} style={{
                background: "#141418", border: "1px solid #27272a", borderRadius: 10,
                padding: "10px 12px", cursor: "pointer", color: "#52525b", fontSize: 13, flexShrink: 0,
              }}>✕</button>
            </div>
          ) : (
            <button onClick={() => { setGoalInput(goalWeight); setEditGoal(true); }} style={{
              background: goalWeight ? "#4ade8010" : "#0f0f13",
              border: `1px solid ${goalWeight ? "#4ade8033" : "#27272a"}`,
              borderRadius: 10, padding: "10px 14px", cursor: "pointer",
              color: goalWeight ? "#4ade80" : "#52525b",
              fontSize: 13, fontFamily: F, width: "100%", textAlign: "left",
            }}>
              {goalWeight ? `🎯 Goal: ${goalWeight} ${unit} — tap to change` : "🎯 Set a goal weight"}
            </button>
          )}
        </div>

        {sorted.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <div style={{ ...label, marginBottom: 8 }}>History</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 180, overflowY: "auto" }}>
              {[...sorted].reverse().map((e: any) => {
                const prev = sorted[sorted.findIndex((x: any) => x.id === e.id) - 1];
                const diff = prev ? (e.weight - prev.weight).toFixed(1) : null;
                return (
                  <div key={e.id} style={{ display: "flex", alignItems: "center", gap: 10, background: "#0f0f13", borderRadius: 10, padding: "10px 12px" }}>
                    <div style={{ fontSize: 12, color: "#52525b", fontFamily: F, flex: 1 }}>{e.date}</div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#e4e4e7", fontFamily: F }}>{e.weight} {unit}</div>
                    {diff !== null && (
                      <div style={{ fontSize: 12, color: parseFloat(diff) < 0 ? "#4ade80" : parseFloat(diff) > 0 ? "#f87171" : "#71717a", fontFamily: F, minWidth: 44, textAlign: "right" }}>
                        {parseFloat(diff) > 0 ? "+" : ""}{diff}
                      </div>
                    )}
                    {deleteId === e.id ? (
                      <div style={{ display: "flex", gap: 4 }}>
                        <button onClick={() => removeEntry(e.id)} style={{ background: "#f8717122", border: "1px solid #f87171", borderRadius: 6, padding: "3px 8px", cursor: "pointer", color: "#f87171", fontSize: 11, fontFamily: F }}>Del</button>
                        <button onClick={() => setDeleteId(null)} style={{ background: "#141418", border: "1px solid #27272a", borderRadius: 6, padding: "3px 8px", cursor: "pointer", color: "#52525b", fontSize: 11, fontFamily: F }}>No</button>
                      </div>
                    ) : (
                      <button onClick={() => setDeleteId(e.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#3f3f46", fontSize: 14, padding: "2px 4px" }}>✕</button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────────────────────
export default function WorkoutPlan() {
  const [tab, setTab] = useState("workout");
  const [selected, setSelected] = useState(todayIdx);
  const [worked, setWorked] = useState<any>(() => { try { return JSON.parse(localStorage.getItem("wk2_worked") || "{}"); } catch { return {}; } });
  const [skipped, setSkipped] = useState<any>(() => { try { return JSON.parse(localStorage.getItem("wk2_skipped") || "{}"); } catch { return {}; } });
  const [goals, setGoals] = useState<any>(() => { try { return JSON.parse(localStorage.getItem("wk2_goals") || "{}"); } catch { return {}; } });

  useEffect(() => { localStorage.setItem("wk2_worked", JSON.stringify(worked)); }, [worked]);
  useEffect(() => { localStorage.setItem("wk2_skipped", JSON.stringify(skipped)); }, [skipped]);
  useEffect(() => { localStorage.setItem("wk2_goals", JSON.stringify(goals)); }, [goals]);

  const day = WORKOUT_PLAN[selected];
  const todayKey = `${selected}`;
  const todayGoalKey = `g${selected}`;

  const markWorked = () => { setWorked((w: any) => ({ ...w, [todayKey]: true })); setSkipped((s: any) => { const n = { ...s }; delete n[todayKey]; return n; }); };
  const markSkipped = () => { setSkipped((s: any) => ({ ...s, [todayKey]: true })); setWorked((w: any) => { const n = { ...w }; delete n[todayKey]; return n; }); };
  const clearStatus = () => { setWorked((w: any) => { const n = { ...w }; delete n[todayKey]; return n; }); setSkipped((s: any) => { const n = { ...s }; delete n[todayKey]; return n; }); };
  const toggleGoal = (gid: string) => { const key = `${todayGoalKey}_${gid}`; setGoals((g: any) => ({ ...g, [key]: !g[key] })); };

  const completedGoals = DAILY_GOALS.filter(g => goals[`${todayGoalKey}_${g.id}`]).length;
  const totalWorkouts = Object.keys(worked).length;
  const totalSkipped = Object.keys(skipped).length;
  const streak = (() => { let s = 0; for (let i = todayIdx; i >= 0; i--) { if (worked[`${i}`]) s++; else break; } return s; })();

  return (
    <div style={{ minHeight: "100vh", background: "#09090b", fontFamily: F, color: "#e4e4e7", overflowX: "hidden" }}>

      {/* Header */}
      <div style={{ background: "#09090b", borderBottom: "1px solid #18181b", padding: "28px 20px 20px", textAlign: "center" }}>
        <div style={{ ...label, color: "#f43f5e", marginBottom: 6 }}>Weight Loss · 5 Day · Full Gym</div>
        <h1 style={{ margin: "0 0 4px", fontSize: 28, fontWeight: 800, letterSpacing: "-0.5px", color: "#f4f4f5", fontFamily: F }}>Fat Burn Plan 🔥</h1>

        <div style={{ display: "flex", justifyContent: "center", gap: 28, marginTop: 20 }}>
          {[
            { label: "Completed", val: totalWorkouts, color: "#4ade80" },
            { label: "Skipped", val: totalSkipped, color: "#f87171" },
            { label: "Streak", val: `${streak}🔥`, color: "#fbbf24" },
            { label: "Goals Today", val: `${completedGoals}/${DAILY_GOALS.length}`, color: "#a78bfa" },
          ].map(s => (
            <div key={s.label} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 22, fontWeight: 700, color: s.color, fontFamily: F }}>{s.val}</div>
              <div style={{ ...label, marginTop: 3 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tab nav */}
      <div style={{ display: "flex", borderBottom: "1px solid #18181b", background: "#09090b" }}>
        {[{ id: "workout", label: "🏋️  Workout" }, { id: "weight", label: "⚖️  Weight" }].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            flex: 1, background: "transparent",
            border: "none", borderBottom: tab === t.id ? "2px solid #f43f5e" : "2px solid transparent",
            padding: "14px", cursor: "pointer",
            color: tab === t.id ? "#f4f4f5" : "#52525b",
            fontSize: 14, fontWeight: tab === t.id ? 600 : 400, fontFamily: F,
            transition: "all 0.15s",
          }}>{t.label}</button>
        ))}
      </div>

      <div style={{ padding: "16px 14px", maxWidth: 520, margin: "0 auto" }}>

        {/* ── WEIGHT TAB ── */}
        {tab === "weight" && <WeightTracker />}

        {/* ── WORKOUT TAB ── */}
        {tab === "workout" && <>

          {/* Day selector */}
          <div style={{ display: "flex", gap: 6, marginBottom: 16, justifyContent: "center" }}>
            {WORKOUT_PLAN.map((d, i) => {
              const isActive = selected === i;
              const doneStatus = worked[`${i}`] ? "done" : skipped[`${i}`] ? "skip" : null;
              return (
                <button key={d.day} onClick={() => setSelected(i)} style={{
                  background: isActive ? d.color : "#141418",
                  border: todayIdx === i && !isActive ? `2px solid ${d.color}66` : `2px solid ${isActive ? d.color : "#222228"}`,
                  borderRadius: 12, padding: "8px 10px", cursor: "pointer",
                  position: "relative", minWidth: 44, transition: "all 0.15s",
                }}>
                  <div style={{ fontSize: 16 }}>{d.emoji}</div>
                  <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: "0.05em", color: isActive ? "#fff" : "#52525b", fontFamily: F, marginTop: 2 }}>{d.day}</div>
                  {doneStatus && (
                    <div style={{
                      position: "absolute", top: -5, right: -5, width: 16, height: 16,
                      borderRadius: "50%", background: doneStatus === "done" ? "#4ade80" : "#f87171",
                      fontSize: 9, display: "flex", alignItems: "center", justifyContent: "center",
                      fontWeight: 900, color: "#000",
                    }}>
                      {doneStatus === "done" ? "✓" : "✗"}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Day card */}
          <div style={{ ...card, border: `1px solid ${day.color}22` }}>
            <div style={{ background: `linear-gradient(135deg, ${day.color}18, transparent)`, borderBottom: `1px solid ${day.color}18`, padding: "18px 20px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 14,
                  background: `${day.color}18`, border: `1.5px solid ${day.color}33`,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0,
                }}>{day.emoji}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ ...label, color: day.color, marginBottom: 3 }}>{day.day}{todayIdx === selected ? " · Today" : ""}</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: "#f4f4f5", fontFamily: F }}>{day.label}</div>
                  <div style={{ fontSize: 12, color: "#71717a", fontFamily: F, marginTop: 1 }}>{day.focus}</div>
                </div>
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: day.color, fontFamily: F }}>{day.calories}</div>
                  <div style={{ ...label, marginTop: 2 }}>Est. Burn</div>
                </div>
              </div>
            </div>

            <div style={{ padding: "16px 20px" }}>
              <div style={{ ...label, marginBottom: 10 }}>{day.isRest ? "Recovery Activities" : "Resistance Training"}</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                {day.exercises.map((ex, i) => (
                  <div key={i} style={{
                    display: "flex", alignItems: "center", gap: 12,
                    background: "#0f0f13", borderRadius: 10, padding: "10px 14px",
                    borderLeft: `3px solid ${day.color}`,
                  }}>
                    <div style={{
                      width: 20, height: 20, borderRadius: "50%",
                      background: `${day.color}18`, color: day.color,
                      fontSize: 9, fontWeight: 700, fontFamily: F,
                      display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                    }}>{i + 1}</div>
                    <div style={{ fontSize: 13, color: "#a1a1aa", fontFamily: F }}>{ex}</div>
                  </div>
                ))}
              </div>

              {day.cardio && (
                <div style={{
                  marginTop: 12, background: `${day.color}0e`,
                  border: `1px dashed ${day.color}33`, borderRadius: 12,
                  padding: "12px 14px", display: "flex", gap: 12, alignItems: "center",
                }}>
                  <div style={{ fontSize: 22 }}>🏃</div>
                  <div>
                    <div style={{ ...label, color: day.color, marginBottom: 3 }}>Cardio Finisher</div>
                    <div style={{ fontSize: 13, color: "#a1a1aa", fontFamily: F }}>{day.cardio}</div>
                  </div>
                </div>
              )}
            </div>

            <div style={{ padding: "0 20px 20px" }}>
              <div style={{ ...label, marginBottom: 10 }}>Did you complete this session?</div>
              {worked[todayKey] ? (
                <div style={{ display: "flex", gap: 8 }}>
                  <div style={{ flex: 1, background: "#4ade8018", border: "1px solid #4ade8033", borderRadius: 12, padding: "13px", textAlign: "center", fontSize: 14, color: "#4ade80", fontWeight: 600, fontFamily: F }}>✓ Crushed it!</div>
                  <button onClick={clearStatus} style={{ background: "#141418", border: "1px solid #27272a", borderRadius: 12, padding: "13px 16px", cursor: "pointer", color: "#52525b", fontSize: 12, fontFamily: F }}>Undo</button>
                </div>
              ) : skipped[todayKey] ? (
                <div style={{ display: "flex", gap: 8 }}>
                  <div style={{ flex: 1, background: "#f8717118", border: "1px solid #f8717133", borderRadius: 12, padding: "13px", textAlign: "center", fontSize: 14, color: "#f87171", fontWeight: 600, fontFamily: F }}>✗ Skipped</div>
                  <button onClick={clearStatus} style={{ background: "#141418", border: "1px solid #27272a", borderRadius: 12, padding: "13px 16px", cursor: "pointer", color: "#52525b", fontSize: 12, fontFamily: F }}>Undo</button>
                </div>
              ) : (
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={markWorked} style={{ flex: 1, background: "linear-gradient(135deg, #22c55e, #16a34a)", border: "none", borderRadius: 12, padding: "14px", cursor: "pointer", fontSize: 14, fontWeight: 600, color: "#fff", fontFamily: F }}>✓ Worked Out!</button>
                  <button onClick={markSkipped} style={{ flex: 1, background: "#141418", border: "1px solid #f8717133", borderRadius: 12, padding: "14px", cursor: "pointer", fontSize: 14, fontWeight: 600, color: "#f87171", fontFamily: F }}>✗ Skipped</button>
                </div>
              )}
            </div>
          </div>

          {/* Daily Goals */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <div style={{ ...label }}>Daily Goals</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: completedGoals === DAILY_GOALS.length ? "#4ade80" : "#52525b", fontFamily: F }}>{completedGoals}/{DAILY_GOALS.length} done</div>
            </div>
            <div style={{ background: "#18181b", borderRadius: 99, height: 4, marginBottom: 12, overflow: "hidden" }}>
              <div style={{ height: "100%", borderRadius: 99, background: "linear-gradient(90deg, #f43f5e, #f97316, #4ade80)", width: `${(completedGoals / DAILY_GOALS.length) * 100}%`, transition: "width 0.4s ease" }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              {DAILY_GOALS.map(g => {
                const done = !!goals[`${todayGoalKey}_${g.id}`];
                return (
                  <button key={g.id} onClick={() => toggleGoal(g.id)} style={{
                    display: "flex", alignItems: "center", gap: 12,
                    background: done ? "#4ade8010" : "#141418",
                    border: done ? "1px solid #4ade8030" : "1px solid #222228",
                    borderRadius: 12, padding: "12px 14px", cursor: "pointer", textAlign: "left", transition: "all 0.15s",
                  }}>
                    <div style={{ fontSize: 20 }}>{g.emoji}</div>
                    <div style={{ flex: 1, fontSize: 13, color: done ? "#4ade80" : "#a1a1aa", fontFamily: F, fontWeight: done ? 500 : 400 }}>{g.label}</div>
                    <div style={{
                      width: 22, height: 22, borderRadius: "50%",
                      background: done ? "#4ade80" : "#0f0f13",
                      border: done ? "none" : "1.5px solid #27272a",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 11, fontWeight: 700, color: "#000", transition: "all 0.15s",
                    }}>{done ? "✓" : ""}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Week overview */}
          <div style={{ ...card, padding: 16, marginBottom: 16 }}>
            <div style={{ ...label, marginBottom: 12 }}>Week Overview</div>
            <div style={{ display: "flex", gap: 5 }}>
              {WORKOUT_PLAN.map((d, i) => {
                const done = worked[`${i}`]; const skip = skipped[`${i}`];
                return (
                  <div key={i} onClick={() => setSelected(i)} style={{
                    flex: 1, borderRadius: 10, padding: "9px 3px",
                    background: done ? "#4ade8012" : skip ? "#f8717112" : "#0f0f13",
                    border: `1px solid ${done ? "#4ade8033" : skip ? "#f8717133" : i === selected ? d.color + "44" : "#222228"}`,
                    textAlign: "center", cursor: "pointer", transition: "all 0.15s",
                  }}>
                    <div style={{ fontSize: 14 }}>{d.emoji}</div>
                    <div style={{ fontSize: 8, color: "#52525b", fontFamily: F, fontWeight: 600, marginTop: 2, letterSpacing: "0.05em" }}>{d.day}</div>
                    <div style={{ fontSize: 11, marginTop: 2, color: done ? "#4ade80" : skip ? "#f87171" : todayIdx === i ? d.color : "transparent" }}>
                      {done ? "✓" : skip ? "✗" : "•"}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Weight Loss Tip */}
          <div style={{ background: "#f43f5e0e", border: "1px solid #f43f5e22", borderRadius: 14, padding: "14px 16px", display: "flex", gap: 12, marginBottom: 12 }}>
            <div style={{ fontSize: 20 }}>💡</div>
            <div>
              <div style={{ ...label, color: "#f43f5e", marginBottom: 4 }}>Weight Loss Tip</div>
              <div style={{ fontSize: 13, color: "#71717a", fontFamily: F, lineHeight: 1.6 }}>Aim for a 300–500 kcal daily deficit. Track meals alongside workouts. Protein keeps you full and preserves muscle while losing fat!</div>
            </div>
          </div>

          {/* Daily Motivational Quote */}
          <div style={{ background: "#141418", border: "1px solid #222228", borderRadius: 14, padding: "20px", marginBottom: 8, textAlign: "center" }}>
            <div style={{ fontSize: 22, marginBottom: 12 }}>✨</div>
            <div style={{ fontSize: 15, color: "#e4e4e7", fontFamily: F, fontWeight: 500, lineHeight: 1.65, fontStyle: "italic" }}>
              "{dailyQuote.text}"
            </div>
            {dailyQuote.author && (
              <div style={{ ...label, marginTop: 12, color: "#3f3f46" }}>— {dailyQuote.author}</div>
            )}
            <div style={{ marginTop: 14, width: 32, height: 2, background: "linear-gradient(90deg, #f43f5e, #a78bfa)", borderRadius: 99, margin: "14px auto 0" }} />
          </div>

        </>}
      </div>
    </div>
  );
}
