import { useState, useEffect, useCallback } from "react";

// ─── Plan Data ────────────────────────────────────────────────────────────────
const PLAN_START = new Date(2026, 4, 27);
const PHASES = [
  { id:1, name:"Base Build",         cycle:1, color:"#BBF7D0", accent:"#16A34A", weekRange:[1,8]   },
  { id:2, name:"Threshold Dev.",     cycle:1, color:"#BAE6FD", accent:"#0284C7", weekRange:[9,18]  },
  { id:3, name:"Race Specific",      cycle:1, color:"#FECACA", accent:"#DC2626", weekRange:[19,25] },
  { id:4, name:"Taper → HM1",        cycle:1, color:"#FEF08A", accent:"#CA8A04", weekRange:[26,28] },
  { id:5, name:"Recovery + Rebuild", cycle:2, color:"#E9D5FF", accent:"#7C3AED", weekRange:[29,34] },
  { id:6, name:"Speed Dev.",         cycle:2, color:"#FECACA", accent:"#DC2626", weekRange:[35,44] },
  { id:7, name:"Race Specific",      cycle:2, color:"#BBF7D0", accent:"#16A34A", weekRange:[45,50] },
  { id:8, name:"Taper → HM2",        cycle:2, color:"#FEF08A", accent:"#CA8A04", weekRange:[51,52] },
];

const TYPE_META = {
  interval:    { label:"INTERVALS",   color:"#DC2626", bg:"#FEF2F2" },
  fartlek:     { label:"FARTLEK",     color:"#EA580C", bg:"#FFF7ED" },
  tempo:       { label:"TEMPO",       color:"#0284C7", bg:"#EFF6FF" },
  progressive: { label:"PROGRESSIVE", color:"#0284C7", bg:"#EFF6FF" },
  long:        { label:"LONG RUN",    color:"#16A34A", bg:"#F0FDF4" },
  easy:        { label:"EASY",        color:"#16A34A", bg:"#F0FDF4" },
  shake:       { label:"SHAKEOUT",    color:"#16A34A", bg:"#F0FDF4" },
  rest:        { label:"REST",        color:"#64748B", bg:"#F8FAFC" },
  race:        { label:"RACE DAY",    color:"#DC2626", bg:"#FEE2E2" },
};

function getPhase(w) { return PHASES.find(p => w >= p.weekRange[0] && w <= p.weekRange[1]); }

function isRecovery(w) {
  const p = getPhase(w);
  if (!p || p.id === 4 || p.id === 8) return false;
  if (p.id === 5) return w <= 30;
  return (w - p.weekRange[0] + 1) % 4 === 0;
}

function isFartlek(w) {
  const p = getPhase(w);
  if (!p || [4,5,8].includes(p.id) || isRecovery(w)) return false;
  let count = 0;
  for (let x = 1; x <= w; x++) {
    const ph = getPhase(x);
    if (!ph || [4,5,8].includes(ph.id) || isRecovery(x)) continue;
    count++;
  }
  return count % 3 === 0;
}

function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate()+n); return x; }
function fmtShort(d) { return d.toLocaleDateString("en-GB",{day:"numeric",month:"short"}); }
function fmtFull(d)  { return d.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",year:"numeric"}); }
function fmtMonth(d) { return d.toLocaleDateString("en-GB",{month:"long",year:"numeric"}); }

function buildWorkouts(wn) {
  const p = getPhase(wn); if (!p) return null;
  const rec = isRecovery(wn), fart = isFartlek(wn);
  const r1 = wn===28, r2 = wn===52;
  if (r1||r2) return {
    wed:{type:"rest", label:"Complete Rest",   detail:"No running. Legs up, hydrate, sleep."},
    fri:{type:"shake",label:"Shakeout Run",    detail:"15 min very easy @ 7:00+/km.\n4×15s strides. That's it."},
    sun:{type:"race", label:r1?"🏁 HM1 RACE":"🏁 HM2 RACE",
         detail:r1?"Target 1:58 · 5:35/km\nStart conservative first 5 km":"Target 1:50 · 5:13/km\nNegative split strategy"},
  };
  const defs = {
    1:{
      wed: fart
        ?{type:"fartlek",label:"Kenyan Fartlek",detail:rec?"Warm up 10 min easy.\n15×(1 min hard @ ~4:40/km + 1 min easy @ 6:30/km).\nCool down 10 min.\nTotal: ~40 min.":"Warm up 10 min easy.\n20×(1 min hard @ ~4:40/km + 1 min easy @ 6:30/km).\nCool down 10 min.\nTotal: ~50 min."}
        :{type:"interval",label:rec?"Intervals (Recovery)":"Aerobic Intervals",detail:rec?"Warm up 10 min easy.\n4×800m @ 4:50/km.\nRest: 90s standing/walking between each.\nCool down 10 min.\nTotal: ~35 min.":"Warm up 10 min easy.\n6×800m @ 4:42/km.\nRest: 90s standing/walking between each.\nCool down 10 min.\nTotal: ~42 min.\n(Build to 8×800m by wk 8)"},
      fri:{type:"tempo",label:rec?"Easy Run":"Steady Tempo",detail:rec?"30 min continuous @ 6:30–7:00/km.\nFully conversational. No effort.":"10 min warm-up @ 6:30/km.\n20 min @ 5:40/km (comfortably hard).\n5 min cool-down.\nTotal: 35 min.\n(Build to 30 min tempo by wk 8)"},
      sun:{type:"long",label:rec?"Short Long Run":"Long Run",detail:rec?"8 km @ 6:30–7:00/km. Easy, flat route.":"10–14 km @ 6:30–7:00/km.\nFully aerobic, conversational.\nAdd 1–2 km every 2 weeks."},
    },
    2:{
      wed: fart
        ?{type:"fartlek",label:"Kenyan Fartlek",detail:rec?"Warm up 10 min.\n18×(1 min hard + 1 min easy @ 6:20/km).\nCool down 10 min.\nTotal: ~46 min.":"Warm up 10 min easy.\n25×(1 min hard @ ~4:35/km + 1 min easy @ 6:20/km).\nCool down 10 min.\nTotal: ~60 min."}
        :{type:"interval",label:rec?"Cruise Intervals (Recovery)":"Cruise Intervals",detail:rec?"Warm up 10 min easy.\n3×1 km @ 5:35/km.\nRest: 75s slow jog between each.\nCool down 10 min.\nTotal: ~38 min.":"Warm up 10 min easy.\n5×1 km @ 5:35/km (HM1 target pace).\nRest: 75s slow jog between each.\nCool down 10 min.\nTotal: ~48 min.\n(Build to 6×1.5 km by wk 18)"},
      fri:{type:"progressive",label:rec?"Easy Run":"Progressive Run",detail:rec?"35 min @ 6:30/km. Flat. No effort.":"15 min @ 6:20/km (warm-up effort).\n15 min @ 5:55/km (moderate).\n15 min @ 5:35/km (HM1 pace).\nTotal: 45 min."},
      sun:{type:"long",label:rec?"Short Long Run":"Long Run",detail:rec?"12 km @ 6:20–6:40/km. No surges.":"14–20 km @ 6:10–6:30/km.\nLast 3 km can drift to 5:55/km if feeling good.\nPeaks at 20 km wk 17–18."},
    },
    3:{
      wed: fart
        ?{type:"fartlek",label:"Kenyan Fartlek",detail:rec?"Warm up 10 min.\n20×(1 min hard + 1 min easy).\nCool down 10 min.\nTotal: ~50 min.":"Warm up 10 min easy.\n28×(1 min hard @ ~4:30/km + 1 min easy @ 6:10/km).\nCool down 10 min.\nTotal: ~66 min."}
        :{type:"interval",label:rec?"HM Intervals (Recovery)":"HM-Pace Intervals",detail:rec?"Warm up 10 min easy.\n2×3 km @ 5:35/km.\nRest: 2 min slow jog between.\nCool down 10 min.\nTotal: ~46 min.":"Warm up 10 min easy.\n3×3 km @ 5:35/km (HM1 race pace).\nRest: 2 min slow jog between each.\nCool down 10 min.\nTotal: ~58 min.\n(Progress to 2×5 km by wk 24)"},
      fri:{type:"tempo",label:rec?"Easy Run":"Race-Pace Tempo",detail:rec?"25 min @ 6:20/km. Recovery only.":"10 min warm-up.\n30–35 min continuous @ 5:35/km.\n5 min cool-down.\nTotal: ~50 min."},
      sun:{type:"long",label:rec?"Moderate Long Run":"Long Run w/ Pace Finish",detail:rec?"14 km @ 6:20/km. Steady, no effort.":"18–20 km total.\nFirst 10–12 km @ 6:20/km.\nFinal 6–8 km @ 5:35/km (race pace).\nKey race-simulation session."},
    },
    4:{
      wed:{type:"interval",label:"Sharpener",detail:"Warm up 10 min easy.\n5×400m @ 4:30/km.\nFull 2 min standing rest between each.\nCool down 10 min.\nTotal: ~35 min."},
      fri:{type:"tempo",label:"Short Race-Pace Tempo",detail:"10 min warm-up.\n20 min @ 5:35/km.\n5 min cool-down.\nTotal: 35 min."},
      sun:{type:"long",label:"Reduced Long Run",detail:wn===26?"14 km @ 6:20/km. Easy effort.":wn===27?"10 km @ 6:20/km. Last long effort before race.":"Rest or 20 min very easy jog."},
    },
    5:{
      wed:{type:wn<=30?"easy":"interval",label:wn<=30?"Easy Jog":"Aerobic Intervals",detail:wn<=30?"20–25 min very easy @ 7:00+/km.\nNo watch pressure. Just move.":"Warm up 10 min easy.\n5×800m @ 4:50/km.\nRest: 90s walking between each.\nCool down 10 min.\nTotal: ~40 min."},
      fri:{type:"easy",label:wn<=30?"Strides + Easy":"Tempo Reintro",detail:wn<=30?"25 min easy @ 6:45/km.\n4×20s strides (relaxed) with 40s walk.\nTotal: ~30 min.":"10 min warm-up.\n20 min @ 5:45/km (gentle tempo).\n5 min cool-down.\nTotal: 35 min."},
      sun:{type:"long",label:"Easy Long Run",detail:wn<=30?"10–12 km @ 6:30–7:00/km.\nChatty pace. Feel-good only.":"14–16 km @ 6:20/km. Building back up."},
    },
    6:{
      wed: fart
        ?{type:"fartlek",label:"Kenyan Fartlek",detail:rec?"Warm up 10 min.\n20×(1 min hard + 1 min easy).\nCool down 10 min.\nTotal: ~50 min.":"Warm up 10 min easy.\n28–30×(1 min hard @ ~4:25/km + 1 min easy @ 6:00/km).\nCool down 10 min.\nTotal: ~70 min."}
        :{type:"interval",label:rec?"VO2max Intervals (Recovery)":"VO2max Intervals",detail:rec?"Warm up 10 min easy.\n4×1 km @ 4:42/km.\nRest: 90s slow jog between each.\nCool down 10 min.\nTotal: ~42 min.":"Warm up 10 min easy.\n6×1 km @ 4:42/km.\nRest: 90s slow jog between each.\nCool down 10 min.\nTotal: ~52 min.\n(Build to 8×1 km by wk 42)"},
      fri:{type:rec?"easy":"tempo",label:rec?"Easy Run":"Threshold Run",detail:rec?"30 min @ 6:20/km. Pure recovery.":"10 min warm-up.\n35–45 min @ 5:13–5:20/km (HM2 target pace range).\n5 min cool-down.\nTotal: ~55 min."},
      sun:{type:"long",label:rec?"Short Long Run":"Long Run",detail:rec?"14 km @ 6:10–6:30/km. No effort.":"16–20 km @ 6:00–6:20/km.\nLast 4 km can push to 5:30/km if legs feel good."},
    },
    7:{
      wed: fart
        ?{type:"fartlek",label:"Kenyan Fartlek",detail:rec?"Warm up 10 min.\n22×(1 min hard + 1 min easy).\nCool down 10 min.\nTotal: ~54 min.":"Warm up 10 min easy.\n30×(1 min hard @ ~4:20/km + 1 min easy @ 6:00/km).\nCool down 10 min.\nTotal: ~70 min."}
        :{type:"interval",label:rec?"HM2 Intervals (Recovery)":"HM2-Pace Intervals",detail:rec?"Warm up 10 min easy.\n2×3 km @ 5:13/km.\nRest: 2 min slow jog between.\nCool down 10 min.\nTotal: ~46 min.":"Warm up 10 min easy.\n3×4 km @ 5:13/km (HM2 race pace).\nRest: 90s slow jog between each.\nCool down 10 min.\nTotal: ~65 min."},
      fri:{type:rec?"easy":"tempo",label:rec?"Easy Run":"Race-Pace Tempo",detail:rec?"25 min @ 6:10/km. Recovery.":"10 min warm-up.\n35–40 min continuous @ 5:13/km.\n5 min cool-down.\nTotal: ~55 min."},
      sun:{type:"long",label:rec?"Moderate Long Run":"Long Run w/ Pace Finish",detail:rec?"14 km @ 6:10/km. No surges.":"18–20 km total.\nFirst 10 km @ 6:10/km.\nFinal 8–10 km @ 5:13/km.\nKey race simulation."},
    },
    8:{
      wed:{type:"interval",label:"Sharpener",detail:"Warm up 10 min easy.\n5×400m @ 4:20/km.\nFull 2 min standing rest between each.\nCool down 10 min.\nTotal: ~35 min."},
      fri:{type:"tempo",label:"Short Race-Pace Tempo",detail:"10 min warm-up.\n20 min @ 5:13/km. Should feel controlled.\n5 min cool-down.\nTotal: 35 min."},
      sun:{type:"long",label:wn===51?"Last Long Run":"Easy Jog / Rest",detail:wn===51?"12 km @ 6:10/km. Last meaningful run.":"Rest or 20 min very easy jog."},
    },
  };
  return defs[p.id] || null;
}

const ALL_WEEKS = Array.from({length:52},(_,i)=>{
  const wn=i+1, wed=addDays(PLAN_START,i*7), fri=addDays(wed,2), sun=addDays(wed,4);
  return {wn, phase:getPhase(wn), rec:isRecovery(wn), fart:isFartlek(wn),
          dates:{wed,fri,sun}, workouts:buildWorkouts(wn)};
});

// ─── Storage helpers (localStorage — works in any browser) ───────────────────
const STORAGE_KEY = "hm-plan-completions";

async function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

async function saveData(data) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
}

// ─── RPE labels ───────────────────────────────────────────────────────────────
const RPE = [
  {v:1,label:"1 – Very easy"},
  {v:2,label:"2 – Easy"},
  {v:3,label:"3 – Moderate"},
  {v:4,label:"4 – Comfortably hard"},
  {v:5,label:"5 – Hard"},
  {v:6,label:"6 – Very hard"},
  {v:7,label:"7 – Extremely hard"},
];

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [completions, setCompletions] = useState({});   // { "wn-day": {done,date,rpe,note} }
  const [loaded, setLoaded]     = useState(false);
  const [expandedWeek, setExpandedWeek] = useState(null);
  const [activeModal, setActiveModal]   = useState(null); // {wn,day,wo}
  const [filterCycle, setFilterCycle]   = useState(null);
  const [showDoneOnly, setShowDoneOnly] = useState(false);
  const [jumpTo, setJumpTo]             = useState(false);

  useEffect(()=>{
    loadData().then(d=>{ setCompletions(d); setLoaded(true); });
  },[]);

  // Auto-open current week on first load
  useEffect(()=>{
    if (!loaded || jumpTo) return;
    const today = new Date();
    const diff  = Math.floor((today - PLAN_START)/(1000*60*60*24*7));
    const cur   = Math.min(Math.max(diff+1,1),52);
    setExpandedWeek(cur);
    setJumpTo(true);
  },[loaded]);

  const key = (wn,day) => `${wn}-${day}`;

  const isDone = (wn,day) => !!completions[key(wn,day)]?.done;

  const weekDone = (wn) => {
    const w = ALL_WEEKS[wn-1];
    if (!w?.workouts) return {done:0,total:0};
    const days = Object.keys(w.workouts);
    const done = days.filter(d=>isDone(wn,d)).length;
    return {done, total:days.length};
  };

  const toggleDone = useCallback(async (wn,day,wo)=>{
    const k = key(wn,day);
    const was = completions[k]?.done;
    if (was) {
      // If marked done, open modal to edit; if just toggling off, remove
      const updated = {...completions};
      delete updated[k];
      setCompletions(updated);
      await saveData(updated);
    } else {
      setActiveModal({wn,day,wo,mode:"complete"});
    }
  },[completions]);

  const saveModal = useCallback(async (wn,day,data)=>{
    const k = key(wn,day);
    const updated = {...completions, [k]:{done:true, ...data}};
    setCompletions(updated);
    await saveData(updated);
    setActiveModal(null);
  },[completions]);

  const openLog = (wn,day,wo) => setActiveModal({wn,day,wo,mode:"view"});

  // Progress stats
  const totalSessions = ALL_WEEKS.reduce((a,w)=>a+(w.workouts?Object.keys(w.workouts).length:0),0);
  const doneSessions  = Object.values(completions).filter(v=>v.done).length;
  const pct = Math.round((doneSessions/totalSessions)*100);

  const filtered = ALL_WEEKS
    .filter(w => !filterCycle || w.phase?.cycle === filterCycle)
    .filter(w => !showDoneOnly || weekDone(w.wn).done > 0);

  const months = filtered.reduce((acc,w)=>{
    const m = fmtMonth(w.dates.wed);
    if (!acc[m]) acc[m]=[];
    acc[m].push(w);
    return acc;
  },{});

  if (!loaded) return (
    <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100vh",background:"#0F1117",color:"#94A3B8",fontFamily:"monospace"}}>
      Loading your plan…
    </div>
  );

  return (
    <div style={{background:"#0F1117",minHeight:"100vh",color:"#F1F5F9",fontFamily:"'Georgia','Times New Roman',serif"}}>
      <style>{`
        * { box-sizing:border-box; margin:0; padding:0; }
        ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-track{background:#1E293B} ::-webkit-scrollbar-thumb{background:#334155;border-radius:2px}
        button{cursor:pointer;border:none;background:none;font-family:inherit}
        .wo-card:hover{transform:translateY(-1px);transition:transform .15s}
        .check-btn{transition:all .2s}
        .check-btn:hover{transform:scale(1.08)}
        .week-row:hover{background:#1E293B!important}
        @keyframes pop{0%{transform:scale(.8);opacity:0}60%{transform:scale(1.1)}100%{transform:scale(1);opacity:1}}
        .done-pop{animation:pop .25s ease}
        @keyframes slideUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        .slide-up{animation:slideUp .2s ease}
        @media print{.no-print{display:none!important}.print-break{page-break-before:always}}
      `}</style>

      {/* Header */}
      <div style={{background:"#0F1117",borderBottom:"1px solid #1E293B",padding:"20px 20px 16px",position:"sticky",top:0,zIndex:50}}>
        <div style={{maxWidth:740,margin:"0 auto"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:12}}>
            <div>
              <div style={{fontSize:10,letterSpacing:"0.2em",color:"#475569",textTransform:"uppercase",fontFamily:"monospace",marginBottom:4}}>
                52 Weeks · Wed / Fri / Sun
              </div>
              <h1 style={{fontSize:"clamp(18px,4vw,26px)",fontWeight:400,letterSpacing:"-0.02em",lineHeight:1.1}}>
                Dual Half Marathon Tracker
              </h1>
              <div style={{fontSize:11,color:"#64748B",marginTop:3,fontFamily:"monospace"}}>
                🏁 HM1 Dec 13 · 1:58 &nbsp;→&nbsp; HM2 May 17 · 1:50
              </div>
            </div>
            {/* Progress ring + stats */}
            <div style={{display:"flex",alignItems:"center",gap:16}}>
              <div style={{textAlign:"right"}}>
                <div style={{fontSize:24,fontWeight:700,color:"#F1F5F9",lineHeight:1}}>{pct}%</div>
                <div style={{fontSize:10,color:"#64748B",fontFamily:"monospace"}}>{doneSessions}/{totalSessions} sessions</div>
              </div>
              <svg width={52} height={52} style={{transform:"rotate(-90deg)"}}>
                <circle cx={26} cy={26} r={22} fill="none" stroke="#1E293B" strokeWidth={5}/>
                <circle cx={26} cy={26} r={22} fill="none" stroke="#16A34A" strokeWidth={5}
                  strokeDasharray={`${2*Math.PI*22}`}
                  strokeDashoffset={`${2*Math.PI*22*(1-pct/100)}`}
                  strokeLinecap="round" style={{transition:"stroke-dashoffset 0.6s ease"}}/>
              </svg>
            </div>
          </div>

          {/* Filters */}
          <div className="no-print" style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:14}}>
            {[null,1,2].map(c=>(
              <button key={c??"all"} onClick={()=>setFilterCycle(c===filterCycle?null:c)} style={{
                padding:"5px 12px",borderRadius:16,fontSize:11,fontFamily:"monospace",
                border:`1.5px solid ${c===1?"#16A34A":c===2?"#7C3AED":"#475569"}`,
                background:filterCycle===c?(c===1?"#16A34A":c===2?"#7C3AED":"#334155"):"transparent",
                color:filterCycle===c?"white":(c===1?"#16A34A":c===2?"#7C3AED":"#94A3B8"),
              }}>{c===null?"All weeks":c===1?"Cycle 1 → 1:58":"Cycle 2 → 1:50"}</button>
            ))}
            <button onClick={()=>setShowDoneOnly(!showDoneOnly)} style={{
              padding:"5px 12px",borderRadius:16,fontSize:11,fontFamily:"monospace",
              border:"1.5px solid #CA8A04",
              background:showDoneOnly?"#CA8A04":"transparent",
              color:showDoneOnly?"white":"#CA8A04",
            }}>✓ Completed only</button>
          </div>
        </div>
      </div>

      {/* Calendar */}
      <div style={{maxWidth:740,margin:"0 auto",padding:"20px 16px 60px"}}>
        {Object.entries(months).map(([month,mWeeks])=>(
          <div key={month} style={{marginBottom:32}}>
            <div style={{fontSize:11,fontFamily:"monospace",letterSpacing:"0.15em",textTransform:"uppercase",color:"#475569",borderBottom:"1px solid #1E293B",paddingBottom:8,marginBottom:10}}>
              {month}
            </div>
            {mWeeks.map(w=>{
              const {wn,phase:p,rec,fart,dates,workouts} = w;
              const isOpen = expandedWeek===wn;
              const {done,total} = weekDone(wn);
              const isR1=wn===28, isR2=wn===52;
              const acc = isR2?"#7C3AED":isR1?"#DC2626":(p?.accent??"#475569");
              const allDone = done===total && total>0;

              return (
                <div key={wn} style={{marginBottom:6}}>
                  {/* Week header row */}
                  <div className="week-row" onClick={()=>setExpandedWeek(isOpen?null:wn)}
                    style={{display:"grid",gridTemplateColumns:"48px 1fr auto auto",alignItems:"center",gap:10,
                            padding:"10px 14px",borderRadius:10,background:"#0F1117",
                            border:`1.5px solid ${isOpen?acc:"#1E293B"}`,cursor:"pointer",transition:"border-color .15s"}}>

                    {/* Week badge */}
                    <div style={{width:38,height:38,borderRadius:9,
                                 background:isR1||isR2?acc:(p?.color??"#1E293B"),
                                 display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column"}}>
                      <div style={{fontSize:8,color:isR1||isR2?"white":p?.accent,fontFamily:"monospace",lineHeight:1}}>WK</div>
                      <div style={{fontSize:15,fontWeight:700,color:isR1||isR2?"white":p?.accent,lineHeight:1}}>{wn}</div>
                    </div>

                    {/* Info */}
                    <div>
                      <div style={{display:"flex",gap:5,flexWrap:"wrap",alignItems:"center",marginBottom:3}}>
                        {p&&<span style={{fontSize:10,background:p.color+"44",color:p.accent,padding:"1px 7px",borderRadius:7,fontFamily:"monospace"}}>P{p.id} {p.name}</span>}
                        {rec&&<span style={{fontSize:10,background:"#FEF9C322",color:"#CA8A04",padding:"1px 7px",borderRadius:7,fontFamily:"monospace"}}>↓ Recovery</span>}
                        {fart&&<span style={{fontSize:10,background:"#FFEDD522",color:"#EA580C",padding:"1px 7px",borderRadius:7,fontFamily:"monospace"}}>🇰🇪 Fartlek</span>}
                        {isR1&&<span style={{fontSize:10,background:"#FEE2E222",color:"#DC2626",padding:"1px 7px",borderRadius:7,fontFamily:"monospace",fontWeight:700}}>🏁 HM1</span>}
                        {isR2&&<span style={{fontSize:10,background:"#EDE9FE22",color:"#7C3AED",padding:"1px 7px",borderRadius:7,fontFamily:"monospace",fontWeight:700}}>🏁 HM2</span>}
                      </div>
                      <div style={{fontSize:11,color:"#475569",fontFamily:"monospace"}}>
                        Wed {fmtShort(dates.wed)} · Fri {fmtShort(dates.fri)} · Sun {fmtShort(dates.sun)}
                      </div>
                    </div>

                    {/* Progress dots */}
                    <div style={{display:"flex",gap:4}}>
                      {["wed","fri","sun"].map(d=>(
                        <div key={d} style={{width:10,height:10,borderRadius:"50%",
                          background:isDone(wn,d)?"#16A34A":"#1E293B",
                          border:`1.5px solid ${isDone(wn,d)?"#16A34A":"#334155"}`}}/>
                      ))}
                    </div>

                    {/* Chevron */}
                    <div style={{color:"#475569",fontSize:12,transition:"transform .2s",transform:isOpen?"rotate(180deg)":"none"}}>▾</div>
                  </div>

                  {/* Expanded workouts */}
                  {isOpen && workouts && (
                    <div className="slide-up" style={{padding:"10px 0 4px"}}>
                      {["wed","fri","sun"].map(day=>{
                        const wo = workouts[day];
                        if (!wo) return null;
                        const done = isDone(wn,day);
                        const log  = completions[key(wn,day)];
                        const tm   = TYPE_META[wo.type]??TYPE_META.rest;
                        const dayDate = dates[day];
                        return (
                          <div key={day} className="wo-card" style={{
                            marginBottom:8,marginLeft:8,
                            background:"#111827",border:`1.5px solid ${done?"#16A34A":"#1E293B"}`,
                            borderRadius:10,padding:"12px 14px",
                            borderLeft:`3px solid ${done?"#16A34A":tm.color}`,
                            opacity:done?0.85:1,
                          }}>
                            {/* Day header */}
                            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                              <div style={{display:"flex",alignItems:"center",gap:8}}>
                                <span style={{fontSize:14}}>{day==="wed"?"⚡":day==="fri"?"🔥":"🌿"}</span>
                                <span style={{fontSize:11,color:"#64748B",fontFamily:"monospace",textTransform:"uppercase",letterSpacing:"0.1em"}}>
                                  {day==="wed"?"Wednesday":day==="fri"?"Friday":"Sunday"} · {fmtShort(dayDate)}
                                </span>
                                <span style={{fontSize:10,background:tm.bg+"22",color:tm.color,padding:"1px 8px",borderRadius:8,fontFamily:"monospace",fontWeight:700}}>
                                  {tm.label}
                                </span>
                              </div>
                              {/* Check button */}
                              <button className="check-btn" onClick={e=>{e.stopPropagation();toggleDone(wn,day,wo);}}
                                style={{width:32,height:32,borderRadius:"50%",
                                        background:done?"#16A34A":"#1E293B",
                                        border:`2px solid ${done?"#16A34A":"#334155"}`,
                                        display:"flex",alignItems:"center",justifyContent:"center",
                                        fontSize:15,color:"white"}}>
                                {done?"✓":""}
                              </button>
                            </div>

                            {/* Workout name */}
                            <div style={{fontSize:14,fontWeight:600,color:done?"#86EFAC":tm.color,marginBottom:6,lineHeight:1.3}}>
                              {wo.label}
                            </div>

                            {/* Detail lines */}
                            <div style={{display:"flex",flexDirection:"column",gap:3,marginBottom:done&&log?10:0}}>
                              {wo.detail.split("\n").map((line,i)=>(
                                <div key={i} style={{fontSize:12,color:"#94A3B8",lineHeight:1.5,fontFamily:line.match(/[@×]/)?"monospace":"inherit"}}>
                                  {line}
                                </div>
                              ))}
                            </div>

                            {/* Completion log */}
                            {done && log && (
                              <div style={{marginTop:10,padding:"8px 10px",background:"#0F1117",borderRadius:8,border:"1px solid #1E293B"}}>
                                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                                  <div>
                                    {log.date&&<span style={{fontSize:11,color:"#64748B",fontFamily:"monospace"}}>✓ Done {log.date}</span>}
                                    {log.rpe&&<span style={{fontSize:11,color:"#CA8A04",fontFamily:"monospace",marginLeft:10}}>RPE {log.rpe}/7</span>}
                                  </div>
                                  <button onClick={e=>{e.stopPropagation();openLog(wn,day,wo);}}
                                    style={{fontSize:11,color:"#475569",fontFamily:"monospace",textDecoration:"underline"}}>edit</button>
                                </div>
                                {log.note&&<div style={{fontSize:11,color:"#94A3B8",marginTop:4,fontStyle:"italic"}}>"{log.note}"</div>}
                              </div>
                            )}

                            {/* Log button if not done */}
                            {!done && (
                              <button onClick={e=>{e.stopPropagation();setActiveModal({wn,day,wo,mode:"complete"});}}
                                style={{marginTop:8,fontSize:11,color:"#475569",fontFamily:"monospace",textDecoration:"underline"}}>
                                + Log this session
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Modal */}
      {activeModal && (
        <Modal
          modal={activeModal}
          existing={completions[key(activeModal.wn,activeModal.day)]}
          onSave={saveModal}
          onClose={()=>setActiveModal(null)}
        />
      )}
    </div>
  );
}

// ─── Completion Modal ─────────────────────────────────────────────────────────
function Modal({modal,existing,onSave,onClose}) {
  const {wn,day,wo} = modal;
  const today = new Date().toISOString().split("T")[0];
  const [dateVal,setDateVal] = useState(existing?.date ?? today);
  const [rpe,setRpe]         = useState(existing?.rpe ?? "");
  const [note,setNote]       = useState(existing?.note ?? "");

  const dayLabel = day==="wed"?"Wednesday":day==="fri"?"Friday":"Sunday";
  const w = ALL_WEEKS[wn-1];
  const dayDate = w?.dates[day];
  const tm = TYPE_META[wo.type]??TYPE_META.rest;

  return (
    <div onClick={onClose} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.75)",zIndex:100,display:"flex",alignItems:"flex-end",justifyContent:"center",padding:"0 0 0 0"}}>
      <div className="slide-up" onClick={e=>e.stopPropagation()} style={{
        background:"#111827",borderRadius:"20px 20px 0 0",padding:"24px 20px 36px",
        width:"100%",maxWidth:500,border:"1px solid #1E293B",borderBottom:"none",
      }}>
        {/* Handle */}
        <div style={{width:36,height:4,background:"#334155",borderRadius:2,margin:"0 auto 20px"}}/>

        {/* Title */}
        <div style={{marginBottom:16}}>
          <div style={{fontSize:10,color:"#64748B",fontFamily:"monospace",textTransform:"uppercase",letterSpacing:"0.1em",marginBottom:4}}>
            Week {wn} · {dayLabel} {dayDate?`· ${fmtShort(dayDate)}`:""}
          </div>
          <div style={{fontSize:16,fontWeight:600,color:tm.color}}>{wo.label}</div>
        </div>

        {/* Date */}
        <div style={{marginBottom:14}}>
          <label style={{fontSize:11,color:"#94A3B8",fontFamily:"monospace",display:"block",marginBottom:5}}>DATE COMPLETED</label>
          <input type="date" value={dateVal} onChange={e=>setDateVal(e.target.value)}
            style={{width:"100%",background:"#1E293B",border:"1.5px solid #334155",borderRadius:8,padding:"8px 12px",color:"#F1F5F9",fontSize:14,fontFamily:"monospace"}}/>
        </div>

        {/* RPE */}
        <div style={{marginBottom:14}}>
          <label style={{fontSize:11,color:"#94A3B8",fontFamily:"monospace",display:"block",marginBottom:5}}>EFFORT (RPE 1–7)</label>
          <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
            {RPE.map(r=>(
              <button key={r.v} onClick={()=>setRpe(rpe===r.v?""  :r.v)} style={{
                padding:"6px 12px",borderRadius:8,fontSize:11,fontFamily:"monospace",
                background:rpe===r.v?"#CA8A04":"#1E293B",
                color:rpe===r.v?"white":"#94A3B8",
                border:`1.5px solid ${rpe===r.v?"#CA8A04":"#334155"}`,
              }}>{r.v}</button>
            ))}
          </div>
          {rpe&&<div style={{fontSize:11,color:"#CA8A04",fontFamily:"monospace",marginTop:4}}>{RPE.find(r=>r.v===rpe)?.label}</div>}
        </div>

        {/* Note */}
        <div style={{marginBottom:20}}>
          <label style={{fontSize:11,color:"#94A3B8",fontFamily:"monospace",display:"block",marginBottom:5}}>SESSION NOTES (optional)</label>
          <textarea value={note} onChange={e=>setNote(e.target.value)} rows={3} placeholder="How did it feel? Any adjustments?"
            style={{width:"100%",background:"#1E293B",border:"1.5px solid #334155",borderRadius:8,padding:"8px 12px",color:"#F1F5F9",fontSize:13,fontFamily:"inherit",resize:"vertical"}}/>
        </div>

        {/* Buttons */}
        <div style={{display:"flex",gap:10}}>
          <button onClick={onClose} style={{flex:1,padding:"12px",borderRadius:10,background:"#1E293B",color:"#94A3B8",fontSize:14,border:"1.5px solid #334155"}}>
            Cancel
          </button>
          <button onClick={()=>onSave(wn,day,{date:dateVal,rpe,note})} style={{flex:2,padding:"12px",borderRadius:10,background:"#16A34A",color:"white",fontSize:14,fontWeight:700,border:"none"}}>
            ✓ Mark Complete
          </button>
        </div>
      </div>
    </div>
  );
}
