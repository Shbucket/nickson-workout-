import { useState, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from "recharts";

// ── DATA ──────────────────────────────────────────────────────────────────────
const WORKOUT_PLAN = [
  { day: "Mon", label: "Upper Body Burn", emoji: "🔥", color: "#ff4757", focus: "Chest · Back · Shoulders",
    exercises: ["Barbell Bench Press 4×12","Cable Rows 4×12","DB Shoulder Press 3×15","Lat Pulldown 3×15","Incline DB Flyes 3×15","Battle Ropes 3×30s"],
    cardio: "20 min treadmill incline walk (level 8)", calories: "~480 kcal" },
  { day: "Tue", label: "Leg Day Shred", emoji: "🦵", color: "#ffa502", focus: "Quads · Hamstrings · Glutes",
    exercises: ["Barbell Squats 4×12","Romanian Deadlift 4×12","Leg Press 3×15","Walking Lunges 3×20 steps","Leg Curl Machine 3×15","Box Jumps 3×10"],
    cardio: "15 min stair climber", calories: "~540 kcal" },
  { day: "Wed", label: "Active Recovery", emoji: "🧘", color: "#70a1ff", focus: "Mobility · Low Impact",
    exercises: ["Light stretching 15 min","Foam rolling full body","Core: Plank 3×45s","Core: Dead Bug 3×12","30 min brisk walk or bike"],
    cardio: "30 min low-intensity cardio", calories: "~220 kcal", isRest: true },
  { day: "Thu", label: "HIIT & Core", emoji: "⚡", color: "#eccc68", focus: "Full Body · Fat Burn",
    exercises: ["Burpees 4×15","Kettlebell Swings 4×20","Jump Squats 3×15","Mountain Climbers 3×30s","Cable Woodchops 3×12 each","Ab Wheel Rollout 3×10"],
    cardio: "25 min HIIT (40s on / 20s off)", calories: "~560 kcal" },
  { day: "Fri", label: "Push & Pull", emoji: "💥", color: "#ff6b81", focus: "Arms · Shoulders · Back",
    exercises: ["Overhead Press 4×12","Pull-Ups 4×8","Lateral Raises 3×15","Face Pulls 3×20","Barbell Curls 3×12","Tricep Pushdown 3×12"],
    cardio: "20 min rowing machine", calories: "~450 kcal" },
  { day: "Sat", label: "Rest Day", emoji: "😴", color: "#57606f", focus: "Recovery · Nutrition",
    exercises: ["Sleep 8+ hours","Meal prep for the week","Light 20 min walk (optional)","Hydrate 3L of water"],
    cardio: null, calories: "~120 kcal", isRest: true },
  { day: "Sun", label: "Full Rest", emoji: "🌿", color: "#2ed573", focus: "Recovery · Mental Reset",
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

const todayIdx = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1;

// ── LINEAR REGRESSION ─────────────────────────────────────────────────────────
function linearRegression(pts) {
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

// ── WEIGHT CHART COMPONENT ────────────────────────────────────────────────────
function WeightTracker() {
  const [entries, setEntries] = useState(() => {
    try { return JSON.parse(localStorage.getItem("wt_entries") || "[]"); } catch { return []; }
  });
  const [inputWeight, setInputWeight] = useState("");
  const [inputDate, setInputDate] = useState(new Date().toISOString().split("T")[0]);
  const [unit, setUnit] = useState(() => localStorage.getItem("wt_unit") || "lbs");
  const [goalWeight, setGoalWeight] = useState(() => localStorage.getItem("wt_goal") || "");
  const [editGoal, setEditGoal] = useState(false);
  const [goalInput, setGoalInput] = useState("");
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => { localStorage.setItem("wt_entries", JSON.stringify(entries)); }, [entries]);
  useEffect(() => { localStorage.setItem("wt_unit", unit); }, [unit]);
  useEffect(() => { if (goalWeight) localStorage.setItem("wt_goal", goalWeight); }, [goalWeight]);

  const addEntry = () => {
    const w = parseFloat(inputWeight);
    if (!w || w <= 0 || !inputDate) return;
    const existing = entries.find(e => e.date === inputDate);
    if (existing) {
      setEntries(prev => prev.map(e => e.date === inputDate ? { ...e, weight: w } : e).sort((a, b) => a.date.localeCompare(b.date)));
    } else {
      setEntries(prev => [...prev, { date: inputDate, weight: w, id: Date.now() }].sort((a, b) => a.date.localeCompare(b.date)));
    }
    setInputWeight("");
  };

  const removeEntry = (id) => { setEntries(prev => prev.filter(e => e.id !== id)); setDeleteId(null); };

  // Build chart data
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
  const pts = sorted.map((e, i) => ({ x: i, y: e.weight }));
  const reg = linearRegression(pts);

  // Project 8 weeks ahead
  const projectionCount = 8;
  const chartData = sorted.map((e, i) => ({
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

  // Predicted date to reach goal
  let predictedGoalDate = null;
  if (reg && goal && reg.slope < 0) {
    const daysToGoal = (goal - reg.intercept) / reg.slope;
    if (daysToGoal > 0 && sorted.length > 0) {
      const base = new Date(sorted[0].date);
      base.setDate(base.getDate() + Math.round(daysToGoal) * 7);
      predictedGoalDate = base.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    }
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: "#1a1a20", border: "1px solid #2a2a30", borderRadius: 10, padding: "10px 14px" }}>
        <div style={{ fontSize: 11, color: "#888", fontFamily: "monospace", marginBottom: 4 }}>{label}</div>
        {payload.map(p => p.value != null && (
          <div key={p.name} style={{ fontSize: 13, color: p.color, fontWeight: 600 }}>
            {p.name}: {p.value} {unit}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div style={{ background: "#131318", borderRadius: 20, overflow: "hidden", border: "1px solid #1e1e28", marginBottom: 18 }}>
      {/* Header */}
      <div style={{ background: "linear-gradient(135deg, #1a1028, #131318)", borderBottom: "1px solid #1e1e28", padding: "18px 18px 14px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 10, color: "#a855f7", letterSpacing: 3, textTransform: "uppercase", fontFamily: "monospace" }}>Progress Tracker</div>
            <div style={{ fontSize: 20, fontWeight: 700, marginTop: 2 }}>⚖️ Weight Chart</div>
          </div>
          <button onClick={() => setUnit(u => u === "lbs" ? "kg" : "lbs")} style={{
            background: "#1e1e28", border: "1px solid #2e2e3a", borderRadius: 8,
            padding: "6px 12px", cursor: "pointer", color: "#a855f7", fontSize: 12, fontFamily: "monospace", fontWeight: 700,
          }}>{unit}</button>
        </div>

        {/* Stats row */}
        {sorted.length > 0 && (
          <div style={{ display: "flex", gap: 14, marginTop: 14, flexWrap: "wrap" }}>
            {[
              { label: "Current", val: `${currentWeight} ${unit}`, color: "#f0ece4" },
              { label: "Lost", val: totalLost !== null ? (parseFloat(totalLost) > 0 ? `-${totalLost} ${unit}` : parseFloat(totalLost) < 0 ? `+${Math.abs(parseFloat(totalLost))} ${unit}` : "–") : "–", color: totalLost !== null && parseFloat(totalLost) > 0 ? "#2ed573" : "#ff4757" },
              { label: "To Goal", val: toGoal != null ? `${parseFloat(toGoal) > 0 ? toGoal : "✓ Reached!"} ${parseFloat(toGoal) > 0 ? unit : ""}` : "–", color: toGoal != null && parseFloat(toGoal) <= 0 ? "#2ed573" : "#eccc68" },
              { label: "Est. Date", val: predictedGoalDate || "–", color: "#a855f7" },
            ].map(s => (
              <div key={s.label}>
                <div style={{ fontSize: 14, fontWeight: 700, color: s.color }}>{s.val}</div>
                <div style={{ fontSize: 9, color: "#555", letterSpacing: 2, textTransform: "uppercase", fontFamily: "monospace" }}>{s.label}</div>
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
              <CartesianGrid strokeDasharray="3 3" stroke="#1e1e28" />
              <XAxis dataKey="label" tick={{ fill: "#555", fontSize: 10, fontFamily: "monospace" }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
              <YAxis tick={{ fill: "#555", fontSize: 10, fontFamily: "monospace" }} tickLine={false} axisLine={false} domain={["auto", "auto"]} />
              <Tooltip content={(props: any) => <CustomTooltip {...props} />} />
              <Legend wrapperStyle={{ fontSize: 11, fontFamily: "monospace", color: "#888", paddingTop: 8 }} />
              {goal > 0 && <ReferenceLine y={goal} stroke="#2ed57366" strokeDasharray="4 4" label={{ value: `Goal`, fill: "#2ed573", fontSize: 10 }} />}
              <Line type="monotone" dataKey="actual" name="Actual" stroke="#a855f7" strokeWidth={2.5} dot={{ fill: "#a855f7", r: 4, strokeWidth: 0 }} activeDot={{ r: 6 }} connectNulls={false} />
              <Line type="monotone" dataKey="predicted" name="Predicted" stroke="#ff475788" strokeWidth={2} strokeDasharray="5 4" dot={false} activeDot={{ r: 5 }} connectNulls={true} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div style={{ height: 180, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#444" }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>📉</div>
            <div style={{ fontSize: 13, fontFamily: "monospace" }}>Log your first weigh-in below</div>
          </div>
        )}
      </div>

      {/* Input */}
      <div style={{ padding: "0 18px 18px" }}>
        <div style={{ fontSize: 10, color: "#444", letterSpacing: 3, textTransform: "uppercase", fontFamily: "monospace", marginBottom: 10 }}>Log Weight</div>
        <div style={{ display: "flex", gap: 8 }}>
          <input type="date" value={inputDate} onChange={e => setInputDate(e.target.value)}
            style={{ background: "#0d0d10", border: "1px solid #2a2a30", borderRadius: 10, padding: "10px 10px", color: "#f0ece4", fontSize: 13, flex: 1, outline: "none", fontFamily: "monospace" }} />
          <input type="number" placeholder={`Weight (${unit})`} value={inputWeight} onChange={e => setInputWeight(e.target.value)}
            onKeyDown={e => e.key === "Enter" && addEntry()}
            style={{ background: "#0d0d10", border: "1px solid #2a2a30", borderRadius: 10, padding: "10px 12px", color: "#f0ece4", fontSize: 13, width: 110, outline: "none", fontFamily: "monospace" }} />
          <button onClick={addEntry} style={{
            background: "linear-gradient(135deg, #a855f7, #7c3aed)", border: "none", borderRadius: 10,
            padding: "10px 16px", cursor: "pointer", color: "#fff", fontSize: 15, fontWeight: 700,
          }}>+</button>
        </div>

        {/* Goal input */}
        <div style={{ marginTop: 10 }}>
          {editGoal ? (
            <div style={{ display: "flex", gap: 8 }}>
              <input type="number" placeholder={`Goal weight (${unit})`} value={goalInput} onChange={e => setGoalInput(e.target.value)}
                style={{ background: "#0d0d10", border: "1px solid #2ed57344", borderRadius: 10, padding: "10px 12px", color: "#f0ece4", fontSize: 13, flex: 1, outline: "none", fontFamily: "monospace" }} />
              <button onClick={() => { setGoalWeight(goalInput); setEditGoal(false); }} style={{
                background: "#2ed57322", border: "1px solid #2ed57366", borderRadius: 10, padding: "10px 14px", cursor: "pointer", color: "#2ed573", fontSize: 12, fontWeight: 700,
              }}>Set</button>
              <button onClick={() => setEditGoal(false)} style={{ background: "#1a1a1f", border: "1px solid #2a2a30", borderRadius: 10, padding: "10px 12px", cursor: "pointer", color: "#555", fontSize: 12 }}>✕</button>
            </div>
          ) : (
            <button onClick={() => { setGoalInput(goalWeight); setEditGoal(true); }} style={{
              background: goalWeight ? "#2ed57312" : "#1a1a1f", border: `1px solid ${goalWeight ? "#2ed57344" : "#2a2a30"}`,
              borderRadius: 10, padding: "10px 14px", cursor: "pointer", color: goalWeight ? "#2ed573" : "#666",
              fontSize: 12, fontFamily: "monospace", width: "100%", textAlign: "left",
            }}>
              {goalWeight ? `🎯 Goal: ${goalWeight} ${unit} — tap to change` : "🎯 Set a goal weight"}
            </button>
          )}
        </div>

        {/* History */}
        {sorted.length > 0 && (
          <div style={{ marginTop: 14 }}>
            <div style={{ fontSize: 10, color: "#444", letterSpacing: 3, textTransform: "uppercase", fontFamily: "monospace", marginBottom: 8 }}>History</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 180, overflowY: "auto" }}>
              {[...sorted].reverse().map((e) => {
                const prev = sorted[sorted.findIndex(x => x.id === e.id) - 1];
                const diff = prev ? (e.weight - prev.weight).toFixed(1) : null;
                return (
                  <div key={e.id} style={{ display: "flex", alignItems: "center", gap: 10, background: "#0d0d10", borderRadius: 10, padding: "9px 12px" }}>
                    <div style={{ fontSize: 11, color: "#777", fontFamily: "monospace", flex: 1 }}>{e.date}</div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#f0ece4" }}>{e.weight} {unit}</div>
                    {diff !== null && (
                      <div style={{ fontSize: 11, color: parseFloat(diff) < 0 ? "#2ed573" : parseFloat(diff) > 0 ? "#ff4757" : "#888", fontFamily: "monospace", minWidth: 44, textAlign: "right" }}>
                        {parseFloat(diff) > 0 ? "+" : ""}{diff}
                      </div>
                    )}
                    {deleteId === e.id ? (
                      <div style={{ display: "flex", gap: 4 }}>
                        <button onClick={() => removeEntry(e.id)} style={{ background: "#ff475722", border: "1px solid #ff4757", borderRadius: 6, padding: "3px 8px", cursor: "pointer", color: "#ff4757", fontSize: 11 }}>Del</button>
                        <button onClick={() => setDeleteId(null)} style={{ background: "#1a1a1f", border: "1px solid #333", borderRadius: 6, padding: "3px 8px", cursor: "pointer", color: "#666", fontSize: 11 }}>No</button>
                      </div>
                    ) : (
                      <button onClick={() => setDeleteId(e.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#333", fontSize: 14, padding: "2px 4px" }}>✕</button>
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
  const [worked, setWorked] = useState(() => { try { return JSON.parse(localStorage.getItem("wk2_worked") || "{}"); } catch { return {}; } });
  const [skipped, setSkipped] = useState(() => { try { return JSON.parse(localStorage.getItem("wk2_skipped") || "{}"); } catch { return {}; } });
  const [goals, setGoals] = useState(() => { try { return JSON.parse(localStorage.getItem("wk2_goals") || "{}"); } catch { return {}; } });

  useEffect(() => { localStorage.setItem("wk2_worked", JSON.stringify(worked)); }, [worked]);
  useEffect(() => { localStorage.setItem("wk2_skipped", JSON.stringify(skipped)); }, [skipped]);
  useEffect(() => { localStorage.setItem("wk2_goals", JSON.stringify(goals)); }, [goals]);

  const day = WORKOUT_PLAN[selected];
  const todayKey = `${selected}`;
  const todayGoalKey = `g${selected}`;

  const markWorked = () => { setWorked(w => ({ ...w, [todayKey]: true })); setSkipped(s => { const n = { ...s }; delete n[todayKey]; return n; }); };
  const markSkipped = () => { setSkipped(s => ({ ...s, [todayKey]: true })); setWorked(w => { const n = { ...w }; delete n[todayKey]; return n; }); };
  const clearStatus = () => { setWorked(w => { const n = { ...w }; delete n[todayKey]; return n; }); setSkipped(s => { const n = { ...s }; delete n[todayKey]; return n; }); };
  const toggleGoal = (gid) => { const key = `${todayGoalKey}_${gid}`; setGoals(g => ({ ...g, [key]: !g[key] })); };

  const completedGoals = DAILY_GOALS.filter(g => goals[`${todayGoalKey}_${g.id}`]).length;
  const totalWorkouts = Object.keys(worked).length;
  const totalSkipped = Object.keys(skipped).length;
  const streak = (() => { let s = 0; for (let i = todayIdx; i >= 0; i--) { if (worked[`${i}`]) s++; else break; } return s; })();

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0c", fontFamily: "'Georgia', serif", color: "#f0ece4", overflowX: "hidden" }}>

      {/* Header */}
      <div style={{ background: "linear-gradient(160deg, #1a0a0a 0%, #0a0a0c 100%)", borderBottom: "1px solid #1e1e22", padding: "24px 20px 18px", textAlign: "center" }}>
        <div style={{ fontSize: 10, letterSpacing: 6, color: "#ff4757", textTransform: "uppercase", fontFamily: "monospace", marginBottom: 4 }}>
          Weight Loss · 5 Day · Full Gym
        </div>
        <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 700, letterSpacing: -0.5 }}>Fat Burn Plan 🔥</h1>
        <div style={{ display: "flex", justifyContent: "center", gap: 20, marginTop: 14 }}>
          {[
            { label: "Completed", val: totalWorkouts, color: "#2ed573" },
            { label: "Skipped", val: totalSkipped, color: "#ff4757" },
            { label: "Streak", val: `${streak}🔥`, color: "#ffa502" },
            { label: "Goals Today", val: `${completedGoals}/${DAILY_GOALS.length}`, color: "#eccc68" },
          ].map(s => (
            <div key={s.label} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 19, fontWeight: 700, color: s.color }}>{s.val}</div>
              <div style={{ fontSize: 9, color: "#555", letterSpacing: 2, textTransform: "uppercase", fontFamily: "monospace" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tab nav */}
      <div style={{ display: "flex", gap: 0, borderBottom: "1px solid #1e1e22" }}>
        {[{ id: "workout", label: "🏋️ Workout" }, { id: "weight", label: "⚖️ Weight" }].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            flex: 1, background: tab === t.id ? "#131318" : "transparent",
            border: "none", borderBottom: tab === t.id ? "2px solid #ff4757" : "2px solid transparent",
            padding: "13px", cursor: "pointer", color: tab === t.id ? "#f0ece4" : "#555",
            fontSize: 14, fontWeight: tab === t.id ? 700 : 400, fontFamily: "'Georgia', serif",
            transition: "all 0.18s",
          }}>{t.label}</button>
        ))}
      </div>

      <div style={{ padding: "16px 14px" }}>

        {/* ── WEIGHT TAB ── */}
        {tab === "weight" && <WeightTracker />}

        {/* ── WORKOUT TAB ── */}
        {tab === "workout" && <>
          {/* Day tabs */}
          <div style={{ display: "flex", gap: 5, marginBottom: 16, justifyContent: "center", flexWrap: "wrap" }}>
            {WORKOUT_PLAN.map((d, i) => {
              const isActive = selected === i;
              const doneStatus = worked[`${i}`] ? "done" : skipped[`${i}`] ? "skip" : null;
              return (
                <button key={d.day} onClick={() => setSelected(i)} style={{
                  background: isActive ? d.color : "#131318",
                  border: todayIdx === i && !isActive ? `2px solid ${d.color}88` : "2px solid transparent",
                  borderRadius: 12, padding: "8px 12px", cursor: "pointer", position: "relative", minWidth: 50, transition: "all 0.18s",
                }}>
                  <div style={{ fontSize: 15 }}>{d.emoji}</div>
                  <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1, color: isActive ? "#fff" : "#777", fontFamily: "monospace" }}>{d.day}</div>
                  {doneStatus && (
                    <div style={{ position: "absolute", top: -5, right: -5, width: 16, height: 16, borderRadius: "50%", background: doneStatus === "done" ? "#2ed573" : "#ff4757", fontSize: 9, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, color: "#000" }}>
                      {doneStatus === "done" ? "✓" : "✗"}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Day card */}
          <div style={{ background: "#131318", borderRadius: 20, overflow: "hidden", border: `1px solid ${day.color}22`, boxShadow: `0 0 50px ${day.color}10`, marginBottom: 18 }}>
            <div style={{ background: `linear-gradient(135deg, ${day.color}20, ${day.color}06)`, borderBottom: `1px solid ${day.color}22`, padding: "18px 18px 14px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 50, height: 50, borderRadius: 14, background: `${day.color}20`, border: `2px solid ${day.color}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>{day.emoji}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 10, color: day.color, letterSpacing: 3, textTransform: "uppercase", fontFamily: "monospace" }}>{day.day}{todayIdx === selected ? " · Today" : ""}</div>
                  <div style={{ fontSize: 20, fontWeight: 700 }}>{day.label}</div>
                  <div style={{ fontSize: 12, color: "#777", marginTop: 1 }}>{day.focus}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: day.color }}>{day.calories}</div>
                  <div style={{ fontSize: 9, color: "#555", fontFamily: "monospace", letterSpacing: 1 }}>EST. BURN</div>
                </div>
              </div>
            </div>

            <div style={{ padding: "14px 18px" }}>
              <div style={{ fontSize: 10, color: "#444", letterSpacing: 3, textTransform: "uppercase", fontFamily: "monospace", marginBottom: 10 }}>
                {day.isRest ? "Recovery Activities" : "Resistance Training"}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                {day.exercises.map((ex, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, background: "#0d0d10", borderRadius: 10, padding: "10px 12px", borderLeft: `3px solid ${day.color}` }}>
                    <div style={{ width: 20, height: 20, borderRadius: "50%", background: `${day.color}18`, color: day.color, fontSize: 9, fontWeight: 700, fontFamily: "monospace", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</div>
                    <div style={{ fontSize: 13, color: "#ccc" }}>{ex}</div>
                  </div>
                ))}
              </div>
              {day.cardio && (
                <div style={{ marginTop: 12, background: `${day.color}12`, border: `1px dashed ${day.color}44`, borderRadius: 12, padding: "12px 14px", display: "flex", gap: 10, alignItems: "center" }}>
                  <div style={{ fontSize: 22 }}>🏃</div>
                  <div>
                    <div style={{ fontSize: 10, color: day.color, letterSpacing: 2, textTransform: "uppercase", fontFamily: "monospace" }}>Cardio Finisher</div>
                    <div style={{ fontSize: 13, color: "#d4cfc7", marginTop: 2 }}>{day.cardio}</div>
                  </div>
                </div>
              )}
            </div>

            <div style={{ padding: "4px 18px 18px" }}>
              <div style={{ fontSize: 10, color: "#444", letterSpacing: 3, textTransform: "uppercase", fontFamily: "monospace", marginBottom: 10 }}>Did you complete this session?</div>
              {worked[todayKey] ? (
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <div style={{ flex: 1, background: "#2ed57322", border: "1px solid #2ed573", borderRadius: 12, padding: "13px", textAlign: "center", fontSize: 15, color: "#2ed573", fontWeight: 700 }}>✓ Crushed it!</div>
                  <button onClick={clearStatus} style={{ background: "#131318", border: "1px solid #2a2a30", borderRadius: 12, padding: "13px 14px", cursor: "pointer", color: "#555", fontSize: 11, fontFamily: "monospace" }}>Undo</button>
                </div>
              ) : skipped[todayKey] ? (
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <div style={{ flex: 1, background: "#ff475722", border: "1px solid #ff4757", borderRadius: 12, padding: "13px", textAlign: "center", fontSize: 15, color: "#ff4757", fontWeight: 700 }}>✗ Skipped</div>
                  <button onClick={clearStatus} style={{ background: "#131318", border: "1px solid #2a2a30", borderRadius: 12, padding: "13px 14px", cursor: "pointer", color: "#555", fontSize: 11, fontFamily: "monospace" }}>Undo</button>
                </div>
              ) : (
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={markWorked} style={{ flex: 1, background: "linear-gradient(135deg, #2ed573, #1e9e52)", border: "none", borderRadius: 12, padding: "14px", cursor: "pointer", fontSize: 15, fontWeight: 700, color: "#000", fontFamily: "'Georgia', serif" }}>✓ Worked Out!</button>
                  <button onClick={markSkipped} style={{ flex: 1, background: "#131318", border: "1px solid #ff475566", borderRadius: 12, padding: "14px", cursor: "pointer", fontSize: 15, fontWeight: 700, color: "#ff4757", fontFamily: "'Georgia', serif" }}>✗ Skipped</button>
                </div>
              )}
            </div>
          </div>

          {/* Daily Goals */}
          <div style={{ marginBottom: 18 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <div style={{ fontSize: 10, color: "#444", letterSpacing: 3, textTransform: "uppercase", fontFamily: "monospace" }}>Daily Goals</div>
              <div style={{ fontSize: 12, color: completedGoals === DAILY_GOALS.length ? "#2ed573" : "#777" }}>{completedGoals}/{DAILY_GOALS.length} done</div>
            </div>
            <div style={{ background: "#131318", borderRadius: 8, height: 5, marginBottom: 12, overflow: "hidden" }}>
              <div style={{ height: "100%", borderRadius: 8, background: "linear-gradient(90deg, #ff4757, #ffa502, #2ed573)", width: `${(completedGoals / DAILY_GOALS.length) * 100}%`, transition: "width 0.4s ease" }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {DAILY_GOALS.map(goal => {
                const done = !!goals[`${todayGoalKey}_${goal.id}`];
                return (
                  <button key={goal.id} onClick={() => toggleGoal(goal.id)} style={{
                    display: "flex", alignItems: "center", gap: 12,
                    background: done ? "#2ed57310" : "#131318", border: done ? "1px solid #2ed57344" : "1px solid #1e1e22",
                    borderRadius: 13, padding: "13px 15px", cursor: "pointer", textAlign: "left", transition: "all 0.18s",
                  }}>
                    <div style={{ fontSize: 20 }}>{goal.emoji}</div>
                    <div style={{ flex: 1, fontSize: 13, color: done ? "#2ed573" : "#ccc" }}>{goal.label}</div>
                    <div style={{ width: 22, height: 22, borderRadius: "50%", background: done ? "#2ed573" : "#0d0d10", border: done ? "none" : "2px solid #2a2a30", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 900, color: "#000", transition: "all 0.18s" }}>
                      {done ? "✓" : ""}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Week overview */}
          <div style={{ background: "#131318", borderRadius: 16, padding: "14px", marginBottom: 14 }}>
            <div style={{ fontSize: 10, color: "#444", letterSpacing: 3, textTransform: "uppercase", fontFamily: "monospace", marginBottom: 10 }}>Week Overview</div>
            <div style={{ display: "flex", gap: 5 }}>
              {WORKOUT_PLAN.map((d, i) => {
                const done = worked[`${i}`]; const skip = skipped[`${i}`];
                return (
                  <div key={i} onClick={() => setSelected(i)} style={{
                    flex: 1, borderRadius: 10, padding: "9px 3px",
                    background: done ? "#2ed57315" : skip ? "#ff475715" : "#0d0d10",
                    border: `1px solid ${done ? "#2ed57355" : skip ? "#ff475755" : i === selected ? d.color + "55" : "#1a1a1e"}`,
                    textAlign: "center", cursor: "pointer",
                  }}>
                    <div style={{ fontSize: 13 }}>{d.emoji}</div>
                    <div style={{ fontSize: 8, color: "#444", fontFamily: "monospace", marginTop: 2 }}>{d.day}</div>
                    <div style={{ fontSize: 11, marginTop: 2, color: done ? "#2ed573" : skip ? "#ff4757" : todayIdx === i ? d.color : "transparent" }}>
                      {done ? "✓" : skip ? "✗" : "•"}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ background: "#ff475710", border: "1px solid #ff475730", borderRadius: 14, padding: "13px 15px", display: "flex", gap: 10 }}>
            <div style={{ fontSize: 20 }}>💡</div>
            <div>
              <div style={{ fontSize: 11, color: "#ff4757", letterSpacing: 2, textTransform: "uppercase", fontFamily: "monospace" }}>Weight Loss Tip</div>
              <div style={{ fontSize: 12, color: "#aaa", marginTop: 4, lineHeight: 1.6 }}>Aim for a 300–500 kcal daily deficit. Track meals alongside workouts. Protein keeps you full and preserves muscle while losing fat!</div>
            </div>
          </div>
        </>}
      </div>
    </div>
  );
}
