import { useState } from "react";

// ─── Palette ──────────────────────────────────────────────────────────────────
const OP_COLORS = {
  braces:    { bg:"#2d1a4a", border:"#7c3aed", text:"#e9d5ff", label:"Braces"     },
  implant:   { bg:"#4a1a1a", border:"#dc2626", text:"#fecaca", label:"Implant"    },
  checkup:   { bg:"#1a2e4a", border:"#2563eb", text:"#bfdbfe", label:"Check-up"   },
  cleaning:  { bg:"#1a3a2e", border:"#16a34a", text:"#bbf7d0", label:"Cleaning"   },
  filling:   { bg:"#4a2e1a", border:"#d97706", text:"#fed7aa", label:"Filling"    },
  extraction:{ bg:"#3a1a3a", border:"#9333ea", text:"#f5d0fe", label:"Extraction" },
  whitening: { bg:"#1a3a3a", border:"#0891b2", text:"#a5f3fc", label:"Whitening"  },
  bridge:    { bg:"#2e2e1a", border:"#ca8a04", text:"#fef08a", label:"Bridge"     },
  other:     { bg:"#1e2a1e", border:"#4d7c4d", text:"#bbf7d0", label:"Other"      },
};
const getOpColor = (op) => {
  if (!op) return OP_COLORS.other;
  const o = op.toLowerCase();
  if (o.includes("brace"))   return OP_COLORS.braces;
  if (o.includes("implant")) return OP_COLORS.implant;
  if (o.includes("check"))   return OP_COLORS.checkup;
  if (o.includes("clean"))   return OP_COLORS.cleaning;
  if (o.includes("fill"))    return OP_COLORS.filling;
  if (o.includes("extract")) return OP_COLORS.extraction;
  if (o.includes("whiten"))  return OP_COLORS.whitening;
  if (o.includes("bridge"))  return OP_COLORS.bridge;
  return OP_COLORS.other;
};

// ─── Constants ────────────────────────────────────────────────────────────────
const TODAY      = new Date();
const fmt        = (d) => d.toISOString().split("T")[0];
const addDay     = (d,n) => { const x=new Date(d); x.setDate(x.getDate()+n); return x; };
const DAY_NAMES  = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const MONTH_NAMES= ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const WEEKDAYS   = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const ROLES      = ["Admin","Doctor","Receptionist","Assistant"];
const ROLE_BADGE = { Admin:"#7c3aed", Doctor:"#2563eb", Receptionist:"#16a34a", Assistant:"#d97706" };
const ROLE_PERMS = {
  Admin:        { addAppt:true,  editAppt:true,  deleteAppt:true,  manageOps:true,  manageSettings:true,  manageRoles:true  },
  Doctor:       { addAppt:true,  editAppt:true,  deleteAppt:false, manageOps:false, manageSettings:false, manageRoles:false },
  Receptionist: { addAppt:true,  editAppt:true,  deleteAppt:false, manageOps:false, manageSettings:false, manageRoles:false },
  Assistant:    { addAppt:false, editAppt:false, deleteAppt:false, manageOps:false, manageSettings:false, manageRoles:false },
};
const OP_SPECS  = ["General","Orthodontics","Implantology","Oral Surgery","Cosmetic","Endodontics","Pediatric"];
const MED_CONDS = ["Diabetes","Hypertension","Blood thinners","Penicillin allergy","Latex allergy","Heart condition","Liver disease","Kidney disease","Pregnancy","Bisphosphonates","Immunosuppressants"];

// ─── Mock data ─────────────────────────────────────────────────────────────────
const INIT_OPS = [
  { name:"Braces",                      toothSpecific:false, price:15000 },
  { name:"Implant",                     toothSpecific:true,  price:8000  },
  { name:"Check-up",                    toothSpecific:false, price:200   },
  { name:"Cleaning",                    toothSpecific:false, price:500   },
  { name:"Whitening",                   toothSpecific:false, price:2000  },
  { name:"Incisor/Premolar Extraction", toothSpecific:true,  price:800   },
  { name:"Molar Extraction",            toothSpecific:true,  price:1200  },
  { name:"Incisor/Premolar Filling",    toothSpecific:true,  price:600   },
  { name:"Molar Filling",               toothSpecific:true,  price:900   },
  { name:"Bridge",                      toothSpecific:true,  price:5000  },
];
const INIT_APPTS = [
  { id:1, name:"Sara Ahmed",    phone:"010-1234-5678", firstVisit:true,  followup:false, gender:"Female", age:28, operations:[{name:"Braces",toothCount:null}],            time:"18:00", duration:60, date:fmt(TODAY), doctor:"Dr. Nour", notes:"",        conditions:[] },
  { id:2, name:"Karim Mansour", phone:"011-8765-4321", firstVisit:false, followup:true,  gender:"Male",   age:42, operations:[{name:"Implant",toothCount:1}],               time:"18:45", duration:90, date:fmt(TODAY), doctor:"Dr. Hana", notes:"Nervous", conditions:["Hypertension"] },
  { id:3, name:"Lina Saad",     phone:"012-5555-1234", firstVisit:false, followup:false, gender:"Female", age:35, operations:[{name:"Cleaning",toothCount:null}],           time:"20:00", duration:45, date:fmt(TODAY), doctor:"Dr. Nour", notes:"",        conditions:[] },
  { id:4, name:"Omar Farouk",   phone:"010-9999-3333", firstVisit:true,  followup:false, gender:"Male",   age:19, operations:[{name:"Molar Filling",toothCount:2}],         time:"20:30", duration:60, date:fmt(TODAY), doctor:"Dr. Hana", notes:"",        conditions:[] },
  { id:5, name:"Rania Khalil",  phone:"011-2222-8888", firstVisit:false, followup:true,  gender:"Female", age:55, operations:[{name:"Molar Extraction",toothCount:1}],     time:"21:15", duration:45, date:fmt(TODAY), doctor:"Dr. Nour", notes:"",        conditions:["Blood thinners"] },
];
const INIT_DOCTORS = [
  { id:1, name:"Dr. Nour", specializations:["General","Orthodontics"]     },
  { id:2, name:"Dr. Hana", specializations:["Implantology","Oral Surgery"] },
];
const INIT_CLINIC = {
  name:"My Dental Clinic", location:"",
  workingHours:{ start:"18:00", end:"22:00" },
  rules:[
    { id:1, label:"Implant Mondays",  type:"opDays",  days:["Monday"],   operations:["Implant"] },
    { id:2, label:"Braces Thursdays", type:"opDays",  days:["Thursday"], operations:["Braces"]  },
    { id:3, label:"Friday Off",       type:"daysOff", days:["Friday"],   operations:[] },
  ],
};
const INIT_USERS = [
  { id:1, name:"Dr. Nour",  email:"nour@clinic.com", role:"Admin",        avatar:"N" },
  { id:2, name:"Dr. Hana",  email:"hana@clinic.com", role:"Doctor",       avatar:"H" },
  { id:3, name:"Reem Tarek",email:"reem@clinic.com", role:"Receptionist", avatar:"R" },
];
const INIT_JOIN_REQS = [
  { id:1, name:"Ahmed Samy", email:"ahmed@mail.com", avatar:"A" },
];

// ─── Global CSS ───────────────────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&family=Syne:wght@700;800&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
::-webkit-scrollbar{width:4px;height:4px}
::-webkit-scrollbar-track{background:#0b0d11}
::-webkit-scrollbar-thumb{background:#1e2530;border-radius:2px}
.nb{background:none;border:1px solid #1e2530;color:#64748b;padding:6px 13px;border-radius:8px;cursor:pointer;font-size:12px;font-family:inherit;transition:all .15s;white-space:nowrap}
.nb:hover{border-color:#7c3aed;color:#e2e8f0}
.nb.on{background:#1a1230;border-color:#7c3aed;color:#c4b5fd}
.pb{width:46px;height:46px;border-radius:50%;background:linear-gradient(135deg,#7c3aed,#be185d);border:none;color:#fff;font-size:24px;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 18px rgba(124,58,237,.4);transition:transform .18s,box-shadow .18s;flex-shrink:0}
.pb:hover{transform:scale(1.09);box-shadow:0 8px 28px rgba(124,58,237,.6)}
.chip{border:1px solid #1e2530;background:none;color:#64748b;padding:3px 11px;border-radius:20px;cursor:pointer;font-size:11px;font-family:inherit;transition:all .12s;white-space:nowrap}
.chip.on{background:#1a1230;border-color:#7c3aed;color:#c4b5fd}
.fi{width:100%;background:#0b0d11;border:1px solid #1e2530;color:#e2e8f0;border-radius:9px;padding:9px 13px;font-size:13px;outline:none;font-family:inherit;transition:border-color .12s}
.fi:focus{border-color:#7c3aed}
.fi:disabled{opacity:.35;cursor:not-allowed}
.mo{position:fixed;inset:0;background:rgba(0,0,0,.78);backdrop-filter:blur(5px);z-index:200;display:flex;align-items:center;justify-content:center;padding:14px}
.md{background:#0f1117;border:1px solid #1e2530;border-radius:16px;padding:24px;width:100%;max-width:540px;max-height:92vh;overflow-y:auto}
.tb{flex:1;padding:8px;border-radius:8px;border:1px solid #1e2530;background:none;color:#64748b;cursor:pointer;font-size:13px;font-family:inherit;transition:all .15s}
.tb.on{background:#1a1230;border-color:#7c3aed;color:#c4b5fd}
.sb{width:100%;padding:11px;background:linear-gradient(135deg,#7c3aed,#be185d);border:none;border-radius:10px;color:#fff;font-size:14px;font-weight:600;cursor:pointer;font-family:inherit;transition:opacity .15s}
.sb:hover{opacity:.88}
.cb{display:flex;align-items:center;gap:8px;cursor:pointer;padding:3px 0}
.cb input{accent-color:#7c3aed;width:14px;height:14px}
.tc{display:flex;align-items:center;gap:8px;margin-top:4px;padding-left:22px}
.tcb{width:26px;height:26px;border-radius:6px;border:1px solid #1e2530;background:#0b0d11;color:#e2e8f0;cursor:pointer;font-size:15px;display:flex;align-items:center;justify-content:center;transition:background .12s;font-family:inherit}
.tcb:hover{background:#1e2530}
.card{background:#11141b;border:1px solid #1a1f2b;border-radius:12px;padding:14px 16px;margin-bottom:10px}
.shd{font-size:11px;color:#374151;font-weight:700;letter-spacing:.07em;text-transform:uppercase;margin-bottom:10px}
.pill{display:inline-flex;align-items:center;padding:2px 8px;border-radius:20px;font-size:11px;font-weight:600;border:1px solid transparent}
.appt{cursor:grab;transition:transform .12s,box-shadow .12s}
.appt:hover{transform:translateY(-2px);box-shadow:0 6px 20px rgba(0,0,0,.5)}
.appt:active{cursor:grabbing}
.drop{background:rgba(124,58,237,.07)!important}
.pi{background:#0b0d11;border:1px solid #1e2530;color:#e2e8f0;border-radius:6px;padding:5px 9px;font-size:12px;outline:none;font-family:inherit;transition:border-color .12s}
.pi:focus{border-color:#7c3aed}
.av{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;flex-shrink:0}
.auth-wrap{min-height:100vh;display:flex;align-items:center;justify-content:center;background:#090b0f;padding:20px}
.auth-card{background:#0f1117;border:1px solid #1e2530;border-radius:18px;padding:32px;width:100%;max-width:400px}
`;

// ═════════════════════════════════════════════════════════════════════════════
// ROOT
// ═════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [authUser, setAuthUser] = useState(null);
  const [authView, setAuthView] = useState("login");
  return (
    <>
      <style>{CSS}</style>
      {authUser
        ? <DentFlow currentUser={authUser} onLogout={() => setAuthUser(null)} />
        : <AuthScreen view={authView} setView={setAuthView} onAuth={setAuthUser} />
      }
    </>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// AUTH SCREEN
// ═════════════════════════════════════════════════════════════════════════════
function AuthScreen({ view, setView, onAuth }) {
  const [name,  setName]  = useState("");
  const [email, setEmail] = useState("");
  const [pass,  setPass]  = useState("");

  const submit = () => {
    if (!email) return;
    if (view === "login") {
      const found = INIT_USERS.find(u => u.email === email) || INIT_USERS[0];
      onAuth({ ...found });
    } else {
      if (!name) return;
      onAuth({ id:Date.now(), name, email, role:"Receptionist", avatar:name[0].toUpperCase() });
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div style={{ textAlign:"center", marginBottom:28 }}>
          <div style={{ fontFamily:"'Syne',sans-serif", fontSize:26, fontWeight:800, background:"linear-gradient(135deg,#c4b5fd,#f9a8d4)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>🦷 DentFlow</div>
          <div style={{ fontSize:12, color:"#374151", marginTop:4 }}>Clinic management, simplified</div>
        </div>

        <div style={{ display:"flex", gap:6, marginBottom:22 }}>
          {["login","signup"].map(v=>(
            <button key={v} className={`tb ${view===v?"on":""}`} onClick={()=>setView(v)}>
              {v==="login"?"Sign In":"Create Account"}
            </button>
          ))}
        </div>

        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          {view==="signup" && <Fl label="Full Name"><input className="fi" placeholder="Dr. Your Name" value={name} onChange={e=>setName(e.target.value)}/></Fl>}
          <Fl label="Email"><input className="fi" type="email" placeholder="you@clinic.com" value={email} onChange={e=>setEmail(e.target.value)}/></Fl>
          <Fl label="Password"><input className="fi" type="password" placeholder="••••••••" value={pass} onChange={e=>setPass(e.target.value)}/></Fl>

          {view==="login" && (
            <div style={{ fontSize:11, color:"#374151", background:"#0b0d11", border:"1px solid #1e2530", borderRadius:8, padding:"8px 12px" }}>
              💡 Demo logins:<br/>
              <b style={{color:"#c4b5fd"}}>nour@clinic.com</b> → Admin &nbsp;|&nbsp;
              <b style={{color:"#93c5fd"}}>hana@clinic.com</b> → Doctor &nbsp;|&nbsp;
              <b style={{color:"#86efac"}}>reem@clinic.com</b> → Receptionist
            </div>
          )}

          <button className="sb" onClick={submit}>{view==="login"?"Sign In →":"Create Account →"}</button>
        </div>

        {view==="signup" && (
          <div style={{ marginTop:14, fontSize:11, color:"#374151", textAlign:"center" }}>
            After signing up, create a new workspace or join one with a workspace code.
          </div>
        )}
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// MAIN APP
// ═════════════════════════════════════════════════════════════════════════════
function DentFlow({ currentUser, onLogout }) {
  const [appointments, setAppointments] = useState(INIT_APPTS);
  const [operations,   setOperations]   = useState(INIT_OPS);
  const [doctors,      setDoctors]      = useState(INIT_DOCTORS);
  const [clinic,       setClinic]       = useState(INIT_CLINIC);
  const [users,        setUsers]        = useState(INIT_USERS);
  const [joinReqs,     setJoinReqs]     = useState(INIT_JOIN_REQS);
  const [view,         setView]         = useState("calendar");
  const [startDate,    setStartDate]    = useState(new Date(TODAY));
  const [filterOp,     setFilterOp]     = useState("All");
  const [showForm,     setShowForm]     = useState(false);
  const [detailAppt,   setDetailAppt]   = useState(null);
  const [editAppt,     setEditAppt]     = useState(null);
  const [dragId,       setDragId]       = useState(null);
  const [dragOver,     setDragOver]     = useState(null);

  const perms = ROLE_PERMS[currentUser.role] || ROLE_PERMS.Assistant;
  const days  = [0,1,2].map(n => addDay(startDate, n));

  const parseH = (t) => parseInt(t.split(":")[0]);
  const startH = parseH(clinic.workingHours.start);
  const endH   = parseH(clinic.workingHours.end);
  const HOURS  = Array.from({ length: Math.max(endH - startH + 1, 1) }, (_, i) => startH + i);

  const visibleAppts = appointments.filter(a => {
    const inWindow = days.some(d => fmt(d) === a.date);
    if (!inWindow) return false;
    if (filterOp === "All") return true;
    return a.operations.some(o => o.name === filterOp);
  });

  const handleDrop = (e, date, hour) => {
    e.preventDefault();
    if (!dragId) return;
    setAppointments(p => p.map(a => a.id===dragId ? {...a, date, time:`${String(hour).padStart(2,"0")}:00`} : a));
    setDragId(null); setDragOver(null);
  };

  const saveAppt = (appt) => {
    if (appt.id && appointments.find(a => a.id===appt.id)) {
      setAppointments(p => p.map(a => a.id===appt.id ? appt : a));
    } else {
      setAppointments(p => [...p, { ...appt, id:Date.now() }]);
    }
    setShowForm(false); setEditAppt(null);
  };

  const openEdit = (appt) => { setDetailAppt(null); setEditAppt(appt); };

  const NAV = [
    { key:"calendar", icon:"📅", label:"Calendar",  show:true                 },
    { key:"prices",   icon:"💰", label:"Pricing",   show:perms.manageOps      },
    { key:"team",     icon:"👥", label:"Team",      show:perms.manageRoles    },
    { key:"settings", icon:"⚙️", label:"Settings",  show:perms.manageSettings },
  ];

  return (
    <div style={{ fontFamily:"'DM Sans',sans-serif", background:"#090b0f", color:"#e2e8f0", minHeight:"100vh", display:"flex", flexDirection:"column" }}>

      {/* Header */}
      <header style={{ padding:"10px 18px", borderBottom:"1px solid #1a1f2b", display:"flex", alignItems:"center", gap:10, flexWrap:"wrap" }}>
        <span style={{ fontFamily:"'Syne',sans-serif", fontSize:20, fontWeight:800, background:"linear-gradient(135deg,#c4b5fd,#f9a8d4)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", whiteSpace:"nowrap" }}>
          🦷 DentFlow
        </span>
        <span style={{ fontSize:11, color:"#374151", padding:"2px 8px", background:"#11141b", border:"1px solid #1a1f2b", borderRadius:6, whiteSpace:"nowrap" }}>{clinic.name}</span>
        <div style={{ display:"flex", gap:6, marginLeft:"auto", flexWrap:"wrap", alignItems:"center" }}>
          {NAV.filter(n=>n.show).map(n=>(
            <button key={n.key} className={`nb ${view===n.key?"on":""}`} onClick={()=>setView(n.key)}>{n.icon} {n.label}</button>
          ))}
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:7, padding:"4px 10px", background:"#11141b", border:"1px solid #1a1f2b", borderRadius:20 }}>
          <div className="av" style={{ width:24, height:24, fontSize:11, background:ROLE_BADGE[currentUser.role]+"33", color:ROLE_BADGE[currentUser.role] }}>{currentUser.avatar}</div>
          <span style={{ fontSize:12, color:"#94a3b8" }}>{currentUser.name}</span>
          <span style={{ fontSize:10, padding:"1px 7px", borderRadius:20, background:ROLE_BADGE[currentUser.role]+"22", color:ROLE_BADGE[currentUser.role], border:`1px solid ${ROLE_BADGE[currentUser.role]}44` }}>{currentUser.role}</span>
        </div>
        <button className="nb" onClick={onLogout} style={{ fontSize:11 }}>Sign out</button>
        {perms.addAppt && <button className="pb" onClick={()=>setShowForm(true)} title="Add appointment">+</button>}
      </header>

      {view==="calendar" && (
        <CalendarView
          days={days} hours={HOURS} visibleAppts={visibleAppts}
          filterOp={filterOp} setFilterOp={setFilterOp}
          startDate={startDate} setStartDate={setStartDate}
          dragOver={dragOver} setDragOver={setDragOver}
          setDragId={setDragId} handleDrop={handleDrop}
          setDetailAppt={setDetailAppt}
        />
      )}
      {view==="prices"   && <PricingPage  operations={operations} setOperations={setOperations} perms={perms}/>}
      {view==="team"     && <TeamPage     users={users} setUsers={setUsers} joinReqs={joinReqs} setJoinReqs={setJoinReqs} currentUser={currentUser}/>}
      {view==="settings" && <SettingsPage clinic={clinic} setClinic={setClinic} doctors={doctors} setDoctors={setDoctors} operations={operations} perms={perms}/>}

      {(showForm || editAppt) && (
        <ApptForm
          operations={operations} doctors={doctors}
          initial={editAppt || null}
          onClose={()=>{ setShowForm(false); setEditAppt(null); }}
          onSave={saveAppt}
        />
      )}
      {detailAppt && (
        <DetailModal
          appt={detailAppt} perms={perms}
          onClose={()=>setDetailAppt(null)}
          onEdit={()=>openEdit(detailAppt)}
          onDelete={id=>{ setAppointments(p=>p.filter(a=>a.id!==id)); setDetailAppt(null); }}
        />
      )}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// CALENDAR VIEW
// ═════════════════════════════════════════════════════════════════════════════
function CalendarView({ days, hours, visibleAppts, filterOp, setFilterOp, startDate, setStartDate, dragOver, setDragOver, setDragId, handleDrop, setDetailAppt }) {
  return (
    <>
      <div style={{ padding:"10px 18px", borderBottom:"1px solid #1a1f2b", display:"flex", alignItems:"center", gap:10, flexWrap:"wrap" }}>
        <button className="nb" onClick={()=>setStartDate(d=>addDay(d,-3))}>← Prev</button>
        <span style={{ fontSize:13, fontWeight:600, color:"#64748b" }}>
          {DAY_NAMES[days[0].getDay()]} {days[0].getDate()} {MONTH_NAMES[days[0].getMonth()]} — {DAY_NAMES[days[2].getDay()]} {days[2].getDate()} {MONTH_NAMES[days[2].getMonth()]} {days[0].getFullYear()}
        </span>
        <button className="nb" onClick={()=>setStartDate(new Date(TODAY))}>Today</button>
        <button className="nb" onClick={()=>setStartDate(d=>addDay(d,3))}>Next →</button>
        <div style={{ marginLeft:"auto", display:"flex", gap:5, flexWrap:"wrap" }}>
          <button className={`chip ${filterOp==="All"?"on":""}`} onClick={()=>setFilterOp("All")}>All</button>
          {Object.entries(OP_COLORS).map(([k,v])=>(
            <button key={k} className={`chip ${filterOp===v.label?"on":""}`}
              onClick={()=>setFilterOp(f=>f===v.label?"All":v.label)}
              style={filterOp===v.label?{background:v.bg+"55",borderColor:v.border,color:v.text}:{}}>
              <span style={{display:"inline-block",width:7,height:7,borderRadius:"50%",background:v.border,marginRight:5}}/>{v.label}
            </button>
          ))}
        </div>
      </div>
      <div style={{ flex:1, overflowY:"auto", overflowX:"auto" }}>
        <div style={{ display:"grid", gridTemplateColumns:"52px repeat(3,1fr)", minWidth:380 }}>
          <div style={{ background:"#090b0f", position:"sticky", top:0, zIndex:3 }}/>
          {days.map(d=>{
            const isToday = fmt(d)===fmt(TODAY);
            return (
              <div key={fmt(d)} style={{ padding:"10px 6px", textAlign:"center", borderBottom:"1px solid #1a1f2b", borderLeft:"1px solid #1a1f2b", position:"sticky", top:0, background:"#090b0f", zIndex:3 }}>
                <div style={{ fontSize:10, color:"#374151", textTransform:"uppercase", letterSpacing:".08em" }}>{DAY_NAMES[d.getDay()]}</div>
                <div style={{ fontSize:20, fontWeight:700, color:isToday?"#c4b5fd":"#e2e8f0", lineHeight:1.2 }}>{d.getDate()}</div>
                {isToday&&<div style={{ width:5, height:5, borderRadius:"50%", background:"#c4b5fd", margin:"2px auto 0" }}/>}
              </div>
            );
          })}
          {hours.map(hour=>(
            <>
              <div key={`lbl${hour}`} style={{ padding:"5px 7px 0", fontSize:10, color:"#374151", textAlign:"right", borderBottom:"1px solid #1a1f2b", paddingTop:9 }}>
                {hour===12?"12 PM":hour<12?`${hour} AM`:`${hour-12} PM`}
              </div>
              {days.map(d=>{
                const ds=fmt(d);
                const slotAppts=visibleAppts.filter(a=>a.date===ds&&parseInt(a.time)===hour);
                const isOver=dragOver?.date===ds&&dragOver?.hour===hour;
                return (
                  <div key={`${ds}${hour}`} className={isOver?"drop":""}
                    onDragOver={e=>{e.preventDefault();setDragOver({date:ds,hour});}}
                    onDrop={e=>handleDrop(e,ds,hour)}
                    style={{ borderLeft:"1px solid #1a1f2b", borderBottom:"1px solid #1a1f2b", minHeight:64, padding:"3px 5px", display:"flex", flexDirection:"column", gap:3 }}>
                    {slotAppts.map(a=>{
                      const col=getOpColor(a.operations[0]?.name);
                      return (
                        <div key={a.id} className="appt"
                          draggable onDragStart={()=>setDragId(a.id)} onDragEnd={()=>{setDragId(null);setDragOver(null);}}
                          onClick={()=>setDetailAppt(a)}
                          style={{ background:col.bg, border:`1px solid ${col.border}`, borderRadius:8, padding:"6px 8px" }}>
                          <div style={{ fontSize:12, fontWeight:600, color:col.text, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{a.name}</div>
                          <div style={{ fontSize:10, color:col.text+"aa" }}>{a.time} · {a.operations[0]?.name}{a.operations[0]?.toothCount?` ×${a.operations[0].toothCount}`:""}</div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </>
          ))}
        </div>
      </div>
    </>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// APPOINTMENT FORM (add + edit)
// ═════════════════════════════════════════════════════════════════════════════
function ApptForm({ operations, doctors, initial, onClose, onSave }) {
  const isEdit = !!initial;
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(isEdit
    ? { ...initial, selectedOps:initial.operations }
    : { name:"", phone:"", firstVisit:null, followup:null, gender:"", age:"", date:fmt(TODAY), time:"18:00", duration:30, doctor:doctors[0]?.name||"Any", notes:"", conditions:[], selectedOps:[] }
  );

  const set = (k,v) => setForm(f=>({...f,[k]:v}));
  const toggleCond = (c) => set("conditions", form.conditions.includes(c)?form.conditions.filter(x=>x!==c):[...form.conditions,c]);
  const toggleOp = (name, ts) => {
    const ex=form.selectedOps.find(o=>o.name===name);
    if (ex) set("selectedOps", form.selectedOps.filter(o=>o.name!==name));
    else    set("selectedOps", [...form.selectedOps, {name, toothCount:ts?1:null}]);
  };
  const setTC = (name, delta) => set("selectedOps",
    form.selectedOps.map(o=>o.name===name?{...o,toothCount:Math.max(1,(o.toothCount||1)+delta)}:o)
  );

  const canNext = form.name && form.phone && form.firstVisit!==null && form.followup!==null;
  const handleSave = () => {
    if (!canNext) return;
    onSave({ ...form, id:isEdit?initial.id:undefined, operations:form.selectedOps.length?form.selectedOps:[{name:"Check-up",toothCount:null}] });
  };

  return (
    <div className="mo" onClick={onClose}>
      <div className="md" onClick={e=>e.stopPropagation()}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
          <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:18, fontWeight:800 }}>
            {isEdit?"✏️ Edit Appointment":step===1?"👤 Patient Info":"🦷 Visit Details"}
          </h2>
          <button onClick={onClose} style={{ background:"none", border:"none", color:"#374151", fontSize:20, cursor:"pointer" }}>✕</button>
        </div>
        {step===1 ? (
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            <Fl label="Full Name *"><input className="fi" placeholder="Patient name" value={form.name} onChange={e=>set("name",e.target.value)}/></Fl>
            <Fl label="Phone Number *"><input className="fi" placeholder="010-XXXX-XXXX" value={form.phone} onChange={e=>set("phone",e.target.value)}/></Fl>
            <Fl label="First Visit? *">
              <div style={{ display:"flex", gap:8 }}>
                <button className={`tb ${form.firstVisit===true?"on":""}`}  onClick={()=>set("firstVisit",true)}>✅ Yes</button>
                <button className={`tb ${form.firstVisit===false?"on":""}`} onClick={()=>set("firstVisit",false)}>🔁 No</button>
              </div>
            </Fl>
            <Fl label="Follow-up? *">
              <div style={{ display:"flex", gap:8 }}>
                <button className={`tb ${form.followup===true?"on":""}`}  onClick={()=>set("followup",true)}>✅ Yes</button>
                <button className={`tb ${form.followup===false?"on":""}`} onClick={()=>set("followup",false)}>❌ No</button>
              </div>
            </Fl>
            <button className="sb" style={{ opacity:canNext?1:.4 }} onClick={()=>canNext&&setStep(2)}>Continue to Visit Details →</button>
          </div>
        ) : (
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <Fl label="Gender">
                <select className="fi" value={form.gender} onChange={e=>set("gender",e.target.value)}>
                  <option value="">—</option><option>Male</option><option>Female</option><option>Other</option>
                </select>
              </Fl>
              <Fl label="Age"><input className="fi" type="number" placeholder="—" value={form.age} onChange={e=>set("age",e.target.value)}/></Fl>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <Fl label="Date"><input className="fi" type="date" value={form.date} onChange={e=>set("date",e.target.value)}/></Fl>
              <Fl label="Time"><input className="fi" type="time" value={form.time} onChange={e=>set("time",e.target.value)}/></Fl>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <Fl label="Doctor">
                <select className="fi" value={form.doctor} onChange={e=>set("doctor",e.target.value)}>
                  {doctors.map(d=><option key={d.id}>{d.name}</option>)}
                  <option>Any</option>
                </select>
              </Fl>
              <Fl label="Duration (min)"><input className="fi" type="number" min={15} step={15} value={form.duration} onChange={e=>set("duration",e.target.value)}/></Fl>
            </div>
            <Fl label="Medical Conditions">
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:2 }}>
                {MED_CONDS.map(c=>(
                  <label key={c} className="cb">
                    <input type="checkbox" checked={form.conditions.includes(c)} onChange={()=>toggleCond(c)}/>
                    <span style={{ fontSize:12, color:"#94a3b8" }}>{c}</span>
                  </label>
                ))}
              </div>
            </Fl>
            <Fl label="Operations">
              <div style={{ display:"flex", flexDirection:"column", gap:7 }}>
                {operations.map(op=>{
                  const sel=form.selectedOps.find(o=>o.name===op.name);
                  const col=getOpColor(op.name);
                  return (
                    <div key={op.name}>
                      <label className="cb">
                        <input type="checkbox" checked={!!sel} onChange={()=>toggleOp(op.name,op.toothSpecific)}/>
                        <span style={{ fontSize:13, color:"#e2e8f0" }}>{op.name}</span>
                        <span style={{ fontSize:11, color:col.border, marginLeft:"auto" }}>EGP {op.price.toLocaleString()}</span>
                      </label>
                      {sel && op.toothSpecific && (
                        <div className="tc">
                          <span style={{ fontSize:11, color:"#374151" }}>Teeth:</span>
                          <button className="tcb" onClick={()=>setTC(op.name,-1)}>−</button>
                          <span style={{ fontWeight:700, minWidth:18, textAlign:"center" }}>{sel.toothCount}</span>
                          <button className="tcb" onClick={()=>setTC(op.name,+1)}>+</button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </Fl>
            <Fl label="Notes"><textarea className="fi" rows={2} placeholder="Any notes…" value={form.notes} onChange={e=>set("notes",e.target.value)} style={{ resize:"vertical" }}/></Fl>
            <div style={{ display:"flex", gap:8 }}>
              <button className="nb" onClick={()=>setStep(1)} style={{ flex:1 }}>← Back</button>
              <button className="sb" onClick={handleSave} style={{ flex:2 }}>{isEdit?"Save Changes ✓":"Book Appointment ✓"}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// DETAIL MODAL
// ═════════════════════════════════════════════════════════════════════════════
function DetailModal({ appt, perms, onClose, onEdit, onDelete }) {
  const col = getOpColor(appt.operations[0]?.name);
  return (
    <div className="mo" onClick={onClose}>
      <div className="md" style={{ maxWidth:400 }} onClick={e=>e.stopPropagation()}>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:16 }}>
          <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:17, fontWeight:800 }}>{appt.name}</h2>
          <button onClick={onClose} style={{ background:"none", border:"none", color:"#374151", fontSize:20, cursor:"pointer" }}>✕</button>
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:9, fontSize:13 }}>
          <Dr label="📞 Phone"       val={appt.phone} />
          <Dr label="📅 Date & Time" val={`${appt.date} at ${appt.time}`} />
          <Dr label="👨‍⚕️ Doctor"   val={appt.doctor} />
          {appt.gender && <Dr label="⚧ Gender"     val={appt.gender} />}
          {appt.age    && <Dr label="🎂 Age"        val={appt.age} />}
          <Dr label="🔰 First Visit" val={appt.firstVisit?"Yes":"No"} />
          <Dr label="🔁 Follow-up"   val={appt.followup?"Yes":"No"} />
          <div style={{ display:"flex", gap:6, flexWrap:"wrap", paddingTop:4 }}>
            {appt.operations.map(o=>(
              <span key={o.name} className="pill" style={{ background:col.bg, borderColor:col.border, color:col.text }}>
                {o.name}{o.toothCount?` ×${o.toothCount}`:""}
              </span>
            ))}
          </div>
          {appt.conditions?.length>0 && (
            <div>
              <div style={{ fontSize:10, color:"#374151", textTransform:"uppercase", letterSpacing:".06em", marginBottom:5 }}>⚠️ Medical Flags</div>
              <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
                {appt.conditions.map(c=><span key={c} className="pill" style={{ background:"#2d0a0a", borderColor:"#7f1d1d", color:"#fca5a5" }}>{c}</span>)}
              </div>
            </div>
          )}
          {appt.notes && <Dr label="📝 Notes" val={appt.notes} />}
        </div>
        <div style={{ display:"flex", gap:8, marginTop:18 }}>
          {perms.editAppt && (
            <button onClick={onEdit}
              style={{ flex:1, padding:"9px", background:"#11141b", border:"1px solid #1e2530", borderRadius:9, color:"#c4b5fd", cursor:"pointer", fontSize:13, fontFamily:"inherit" }}>
              ✏️ Edit
            </button>
          )}
          {perms.deleteAppt && (
            <button onClick={()=>onDelete(appt.id)}
              style={{ flex:1, padding:"9px", background:"#2d0a0a", border:"1px solid #7f1d1d", borderRadius:9, color:"#fca5a5", cursor:"pointer", fontSize:13, fontFamily:"inherit" }}>
              🗑 Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// PRICING PAGE
// ═════════════════════════════════════════════════════════════════════════════
function PricingPage({ operations, setOperations, perms }) {
  const [newName, setNewName] = useState("");
  const [newPrice,setNewPrice]= useState("");
  const [newTS,   setNewTS]   = useState(false);
  const dis = !perms.manageOps;
  return (
    <div style={{ padding:22, maxWidth:680, margin:"0 auto", flex:1, overflowY:"auto" }}>
      {dis && <Notice>🔒 View only — Admin access required</Notice>}
      <div className="shd">💰 Operations & Pricing</div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 100px 90px 28px", gap:8, padding:"0 14px", marginBottom:6 }}>
        {["Operation","Price (EGP)","Per Tooth?",""].map((h,i)=>(
          <div key={i} style={{ fontSize:10, color:"#374151", textTransform:"uppercase", letterSpacing:".06em" }}>{h}</div>
        ))}
      </div>
      {operations.map(op=>{
        const col=getOpColor(op.name);
        return (
          <div key={op.name} style={{ display:"grid", gridTemplateColumns:"1fr 100px 90px 28px", gap:8, alignItems:"center", padding:"9px 14px", background:"#11141b", borderRadius:10, border:"1px solid #1a1f2b", marginBottom:6 }}>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <span style={{ width:8, height:8, borderRadius:"50%", background:col.border, flexShrink:0 }}/>
              <input className="pi" disabled={dis} value={op.name} style={{ width:"100%", background:"transparent", border:"none", borderBottom:"1px solid #1e2530", borderRadius:0, padding:"2px 0", color:"#e2e8f0" }}
                onChange={e=>setOperations(ops=>ops.map(o=>o.name===op.name?{...o,name:e.target.value}:o))}/>
            </div>
            <input className="pi" type="number" disabled={dis} value={op.price} onChange={e=>setOperations(ops=>ops.map(o=>o.name===op.name?{...o,price:Number(e.target.value)}:o))}/>
            <button disabled={dis} onClick={()=>setOperations(ops=>ops.map(o=>o.name===op.name?{...o,toothSpecific:!o.toothSpecific}:o))}
              style={{ background:op.toothSpecific?"#1a1230":"none", border:`1px solid ${op.toothSpecific?"#7c3aed":"#1e2530"}`, color:op.toothSpecific?"#c4b5fd":"#374151", borderRadius:6, padding:"5px 8px", cursor:dis?"not-allowed":"pointer", fontSize:11, fontFamily:"inherit", opacity:dis?.45:1 }}>
              {op.toothSpecific?"🦷 Yes":"No"}
            </button>
            {!dis&&<button onClick={()=>setOperations(ops=>ops.filter(o=>o.name!==op.name))} style={{ background:"none", border:"none", color:"#374151", cursor:"pointer", fontSize:14 }}>✕</button>}
          </div>
        );
      })}
      {!dis && (
        <div style={{ marginTop:14, padding:14, background:"#11141b", borderRadius:12, border:"1px dashed #1e2530" }}>
          <div style={{ fontSize:12, color:"#64748b", marginBottom:10, fontWeight:600 }}>+ Add Custom Operation</div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 100px auto auto", gap:8, alignItems:"center" }}>
            <input className="pi" style={{ width:"100%" }} placeholder="Name" value={newName} onChange={e=>setNewName(e.target.value)}/>
            <input className="pi" type="number" placeholder="Price" value={newPrice} onChange={e=>setNewPrice(e.target.value)}/>
            <button onClick={()=>setNewTS(t=>!t)}
              style={{ background:newTS?"#1a1230":"none", border:`1px solid ${newTS?"#7c3aed":"#1e2530"}`, color:newTS?"#c4b5fd":"#374151", borderRadius:6, padding:"5px 10px", cursor:"pointer", fontSize:11, fontFamily:"inherit", whiteSpace:"nowrap" }}>
              {newTS?"🦷 Tooth":"Not tooth"}
            </button>
            <button onClick={()=>{if(!newName||!newPrice)return;setOperations(ops=>[...ops,{name:newName,price:Number(newPrice),toothSpecific:newTS}]);setNewName("");setNewPrice("");setNewTS(false);}}
              style={{ background:"linear-gradient(135deg,#7c3aed,#be185d)", border:"none", borderRadius:6, color:"white", padding:"6px 14px", cursor:"pointer", fontFamily:"inherit", fontWeight:600, whiteSpace:"nowrap" }}>Add</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// TEAM PAGE
// ═════════════════════════════════════════════════════════════════════════════
function TeamPage({ users, setUsers, joinReqs, setJoinReqs, currentUser }) {
  const [showQR, setShowQR] = useState(false);
  const WS_CODE = "DNTFLW-A1B2C";
  const changeRole = (id,role) => setUsers(u=>u.map(x=>x.id===id?{...x,role}:x));
  const removeUser = (id)      => setUsers(u=>u.filter(x=>x.id!==id));
  const approveReq = (id) => {
    const req=joinReqs.find(r=>r.id===id);
    setUsers(u=>[...u,{id:Date.now(),name:req.name,email:req.email,role:"Assistant",avatar:req.avatar}]);
    setJoinReqs(r=>r.filter(x=>x.id!==id));
  };
  const rejectReq=(id)=>setJoinReqs(r=>r.filter(x=>x.id!==id));

  return (
    <div style={{ padding:22, maxWidth:640, margin:"0 auto", flex:1, overflowY:"auto" }}>
      <div className="shd">🔗 Workspace Invite</div>
      <div className="card" style={{ display:"flex", alignItems:"center", gap:14, flexWrap:"wrap" }}>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:11, color:"#374151", marginBottom:4 }}>Workspace code</div>
          <div style={{ fontFamily:"monospace", fontSize:20, fontWeight:700, color:"#c4b5fd", letterSpacing:".15em" }}>{WS_CODE}</div>
          <div style={{ fontSize:11, color:"#374151", marginTop:4 }}>Share code or QR → new staff send join request → Admin approves.</div>
        </div>
        <button className="nb on" onClick={()=>setShowQR(true)}>📷 Show QR</button>
      </div>

      {joinReqs.length>0 && <>
        <div className="shd" style={{ marginTop:20 }}>📬 Join Requests <span style={{ color:"#dc2626" }}>({joinReqs.length})</span></div>
        {joinReqs.map(r=>(
          <div key={r.id} className="card" style={{ display:"flex", alignItems:"center", gap:12 }}>
            <div className="av" style={{ background:"#1a1230", color:"#c4b5fd" }}>{r.avatar}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:13, fontWeight:600 }}>{r.name}</div>
              <div style={{ fontSize:11, color:"#374151" }}>{r.email}</div>
            </div>
            <button className="nb" onClick={()=>approveReq(r.id)} style={{ borderColor:"#16a34a", color:"#4ade80" }}>✓ Approve</button>
            <button className="nb" onClick={()=>rejectReq(r.id)}  style={{ borderColor:"#dc2626", color:"#f87171" }}>✕ Reject</button>
          </div>
        ))}
      </>}

      <div className="shd" style={{ marginTop:20 }}>👥 Team Members ({users.length})</div>
      {users.map(u=>(
        <div key={u.id} className="card" style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div className="av" style={{ background:ROLE_BADGE[u.role]+"22", color:ROLE_BADGE[u.role] }}>{u.avatar}</div>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:13, fontWeight:600 }}>{u.name}</div>
            <div style={{ fontSize:11, color:"#374151" }}>{u.email}</div>
          </div>
          {currentUser.role==="Admin" && u.id!==currentUser.id ? (
            <>
              <select value={u.role} onChange={e=>changeRole(u.id,e.target.value)}
                style={{ background:"#0b0d11", border:`1px solid ${ROLE_BADGE[u.role]}55`, color:ROLE_BADGE[u.role], borderRadius:7, padding:"5px 8px", cursor:"pointer", fontSize:12, fontFamily:"inherit", outline:"none" }}>
                {ROLES.map(r=><option key={r}>{r}</option>)}
              </select>
              <button onClick={()=>removeUser(u.id)} style={{ background:"none", border:"none", color:"#374151", cursor:"pointer", fontSize:15 }}>✕</button>
            </>
          ) : (
            <span className="pill" style={{ background:ROLE_BADGE[u.role]+"22", borderColor:ROLE_BADGE[u.role]+"55", color:ROLE_BADGE[u.role] }}>{u.role}</span>
          )}
        </div>
      ))}

      <div className="shd" style={{ marginTop:20 }}>🔐 Role Permissions</div>
      <div style={{ overflowX:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12 }}>
          <thead>
            <tr>
              <th style={{ padding:"8px 10px", textAlign:"left", color:"#374151", borderBottom:"1px solid #1a1f2b" }}>Permission</th>
              {ROLES.map(r=><th key={r} style={{ padding:"8px 10px", color:ROLE_BADGE[r], borderBottom:"1px solid #1a1f2b", textAlign:"center" }}>{r}</th>)}
            </tr>
          </thead>
          <tbody>
            {[["Add Appointments","addAppt"],["Edit Appointments","editAppt"],["Delete Appointments","deleteAppt"],["Manage Pricing","manageOps"],["Clinic Settings","manageSettings"],["Manage Roles","manageRoles"]].map(([label,key])=>(
              <tr key={key}>
                <td style={{ padding:"7px 10px", color:"#64748b", borderBottom:"1px solid #1a1f2b" }}>{label}</td>
                {ROLES.map(r=>(
                  <td key={r} style={{ padding:"7px 10px", textAlign:"center", borderBottom:"1px solid #1a1f2b" }}>
                    {ROLE_PERMS[r][key]?<span style={{ color:"#4ade80" }}>✓</span>:<span style={{ color:"#374151" }}>—</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showQR && (
        <div className="mo" onClick={()=>setShowQR(false)}>
          <div className="md" style={{ maxWidth:300, textAlign:"center" }} onClick={e=>e.stopPropagation()}>
            <h3 style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, marginBottom:14 }}>📷 Scan to Join</h3>
            <div style={{ background:"white", borderRadius:12, padding:18, margin:"0 auto", width:190, height:190, display:"grid", gridTemplateColumns:"repeat(9,1fr)", gap:2 }}>
              {Array.from({length:81},(_,i)=>{
                const r=Math.floor(i/9),c=i%9;
                const isCorner=(r<3&&c<3)||(r<3&&c>5)||(r>5&&c<3);
                const isBorder=r===0||r===8||c===0||c===8;
                const dark=isCorner||isBorder||((r+c)%3===0);
                return <div key={i} style={{ background:dark?"#0f0f0f":"white", borderRadius:1 }}/>;
              })}
            </div>
            <div style={{ marginTop:12, fontFamily:"monospace", fontSize:16, fontWeight:700, color:"#c4b5fd", letterSpacing:".12em" }}>{WS_CODE}</div>
            <div style={{ fontSize:11, color:"#374151", marginTop:5 }}>New staff scans → sends request → Admin approves</div>
            <button className="nb" onClick={()=>setShowQR(false)} style={{ marginTop:14 }}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// SETTINGS PAGE
// ═════════════════════════════════════════════════════════════════════════════
function SettingsPage({ clinic, setClinic, doctors, setDoctors, operations, perms }) {
  const set  = (k,v) => setClinic(c=>({...c,[k]:v}));
  const setH = (k,v) => setClinic(c=>({...c,workingHours:{...c.workingHours,[k]:v}}));
  const dis  = !perms.manageSettings;
  const [showRule,   setShowRule]   = useState(false);
  const [newDocName, setNewDocName] = useState("");
  const blank={label:"",type:"daysOff",days:[],operations:[]};
  const [rf,setRf]=useState(blank);
  const rset=(k,v)=>setRf(f=>({...f,[k]:v}));
  const toggleDay=(d)=>rset("days",rf.days.includes(d)?rf.days.filter(x=>x!==d):[...rf.days,d]);
  const toggleOp=(o)=>rset("operations",rf.operations.includes(o)?rf.operations.filter(x=>x!==o):[...rf.operations,o]);
  const saveRule=()=>{if(!rf.label)return;setClinic(c=>({...c,rules:[...c.rules,{...rf,id:Date.now()}]}));setRf(blank);setShowRule(false);};
  const addDoctor=()=>{if(!newDocName)return;setDoctors(d=>[...d,{id:Date.now(),name:newDocName,specializations:[]}]);setNewDocName("");};
  const removeDoc=(id)=>setDoctors(ds=>ds.filter(d=>d.id!==id));
  const toggleSpec=(id,spec)=>setDoctors(ds=>ds.map(d=>d.id===id?{...d,specializations:d.specializations.includes(spec)?d.specializations.filter(s=>s!==spec):[...d.specializations,spec]}:d));
  const H24=Array.from({length:24},(_,i)=>`${String(i).padStart(2,"0")}:00`);

  return (
    <div style={{ padding:22, maxWidth:660, margin:"0 auto", overflowY:"auto", flex:1 }}>
      {dis&&<Notice>🔒 View only — Admin access required</Notice>}

      <div className="shd">🏥 Clinic Info</div>
      <div className="card" style={{ display:"flex", flexDirection:"column", gap:12 }}>
        <Fl label="Clinic Name"><input className="fi" disabled={dis} placeholder="My Dental Clinic" value={clinic.name} onChange={e=>set("name",e.target.value)}/></Fl>
        <Fl label="Location / Address"><input className="fi" disabled={dis} placeholder="123 Street, Cairo" value={clinic.location} onChange={e=>set("location",e.target.value)}/></Fl>
      </div>

      <div className="shd" style={{ marginTop:20 }}>🕐 Working Hours</div>
      <div className="card">
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:8 }}>
          <Fl label="Opens at"><select className="fi" disabled={dis} value={clinic.workingHours.start} onChange={e=>setH("start",e.target.value)}>{H24.map(h=><option key={h}>{h}</option>)}</select></Fl>
          <Fl label="Closes at"><select className="fi" disabled={dis} value={clinic.workingHours.end}   onChange={e=>setH("end",e.target.value)}>{H24.map(h=><option key={h}>{h}</option>)}</select></Fl>
        </div>
        <div style={{ fontSize:11, color:"#374151" }}>💡 Calendar adjusts live. For Ramadan try 20:00–00:00.</div>
      </div>

      <div className="shd" style={{ marginTop:20 }}>👨‍⚕️ Doctors & Specializations</div>
      {doctors.map(doc=>(
        <div key={doc.id} className="card">
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
            <div className="av" style={{ background:"#1a2e4a", color:"#93c5fd" }}>{doc.name[0]}</div>
            <span style={{ fontWeight:600, fontSize:13, flex:1 }}>{doc.name}</span>
            {!dis&&<button onClick={()=>removeDoc(doc.id)} style={{ background:"none", border:"none", color:"#374151", cursor:"pointer", fontSize:14 }}>✕</button>}
          </div>
          <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
            {OP_SPECS.map(spec=>(
              <button key={spec} disabled={dis} onClick={()=>toggleSpec(doc.id,spec)}
                style={{ padding:"3px 10px", borderRadius:20, border:`1px solid ${doc.specializations.includes(spec)?"#2563eb":"#1e2530"}`, background:doc.specializations.includes(spec)?"#1a2e4a":"none", color:doc.specializations.includes(spec)?"#93c5fd":"#374151", cursor:dis?"not-allowed":"pointer", fontSize:11, fontFamily:"inherit", opacity:dis?.5:1 }}>
                {spec}
              </button>
            ))}
          </div>
        </div>
      ))}
      {!dis && (
        <div style={{ display:"flex", gap:8, marginBottom:10 }}>
          <input className="fi" placeholder="New doctor name e.g. Dr. Amr" value={newDocName} onChange={e=>setNewDocName(e.target.value)}/>
          <button onClick={addDoctor} style={{ background:"linear-gradient(135deg,#7c3aed,#be185d)", border:"none", borderRadius:9, color:"white", padding:"0 18px", cursor:"pointer", fontFamily:"inherit", fontWeight:600, whiteSpace:"nowrap" }}>+ Add</button>
        </div>
      )}

      <div style={{ display:"flex", alignItems:"center", gap:10, marginTop:20, marginBottom:8 }}>
        <div className="shd" style={{ marginBottom:0 }}>📋 Custom Schedule Rules</div>
        {!dis&&<button className="nb" onClick={()=>setShowRule(true)}>+ Add Rule</button>}
      </div>
      <div style={{ fontSize:11, color:"#374151", marginBottom:10 }}>Define operation-specific days (e.g. Implants every Monday) or clinic-wide days off.</div>
      {clinic.rules.length===0&&<div style={{ fontSize:12, color:"#374151", padding:14, background:"#11141b", borderRadius:11, border:"1px dashed #1e2530", textAlign:"center" }}>No rules yet</div>}
      {clinic.rules.map(r=>(
        <div key={r.id} className="card" style={{ display:"flex", alignItems:"flex-start", gap:10 }}>
          <div style={{ flex:1 }}>
            <div style={{ fontWeight:600, fontSize:13, marginBottom:7 }}>{r.label}</div>
            <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
              <span className="pill" style={{ background:r.type==="daysOff"?"#2d0a0a":"#0f1e3a", borderColor:r.type==="daysOff"?"#7f1d1d":"#1d4ed8", color:r.type==="daysOff"?"#fca5a5":"#93c5fd", fontSize:10 }}>
                {r.type==="daysOff"?"🚫 Days Off":"📅 Op Schedule"}
              </span>
              {r.days.map(d=><span key={d} className="pill" style={{ background:"#1a1f2b", borderColor:"#1e2530", color:"#64748b", fontSize:10 }}>{d.slice(0,3)}</span>)}
              {r.operations.map(o=><span key={o} className="pill" style={{ background:getOpColor(o).bg, borderColor:getOpColor(o).border, color:getOpColor(o).text, fontSize:10 }}>{o}</span>)}
            </div>
          </div>
          {!dis&&<button onClick={()=>setClinic(c=>({...c,rules:c.rules.filter(x=>x.id!==r.id)}))} style={{ background:"none", border:"none", color:"#374151", cursor:"pointer", fontSize:14 }}>✕</button>}
        </div>
      ))}

      {showRule&&(
        <div className="mo" onClick={()=>setShowRule(false)}>
          <div className="md" style={{ maxWidth:440 }} onClick={e=>e.stopPropagation()}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:14 }}>
              <h3 style={{ fontFamily:"'Syne',sans-serif", fontWeight:800 }}>Add Custom Rule</h3>
              <button onClick={()=>setShowRule(false)} style={{ background:"none", border:"none", color:"#374151", fontSize:20, cursor:"pointer" }}>✕</button>
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:13 }}>
              <Fl label="Rule Label"><input className="fi" placeholder='"Implant Mondays", "Friday Off"…' value={rf.label} onChange={e=>rset("label",e.target.value)}/></Fl>
              <Fl label="Rule Type">
                <div style={{ display:"flex", gap:8 }}>
                  <button className={`tb ${rf.type==="daysOff"?"on":""}`}  onClick={()=>rset("type","daysOff")}>🚫 Days Off</button>
                  <button className={`tb ${rf.type==="opDays"?"on":""}`}   onClick={()=>rset("type","opDays")}>📅 Operation Days</button>
                </div>
              </Fl>
              <Fl label="Days of the week">
                <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
                  {WEEKDAYS.map(d=>(
                    <button key={d} onClick={()=>toggleDay(d)}
                      style={{ padding:"5px 9px", borderRadius:7, border:`1px solid ${rf.days.includes(d)?"#7c3aed":"#1e2530"}`, background:rf.days.includes(d)?"#1a1230":"none", color:rf.days.includes(d)?"#c4b5fd":"#4b5563", cursor:"pointer", fontSize:11, fontFamily:"inherit" }}>
                      {d.slice(0,3)}
                    </button>
                  ))}
                </div>
              </Fl>
              {rf.type==="opDays"&&(
                <Fl label="Operations on these days">
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:3 }}>
                    {operations.map(o=>(
                      <label key={o.name} className="cb">
                        <input type="checkbox" checked={rf.operations.includes(o.name)} onChange={()=>toggleOp(o.name)}/>
                        <span style={{ fontSize:12, color:"#94a3b8" }}>{o.name}</span>
                      </label>
                    ))}
                  </div>
                </Fl>
              )}
              <button className="sb" onClick={saveRule}>Save Rule</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// MICRO HELPERS
// ═════════════════════════════════════════════════════════════════════════════
function Fl({ label, children }) {
  return (
    <div>
      <div style={{ fontSize:10, color:"#374151", marginBottom:5, fontWeight:700, letterSpacing:".06em", textTransform:"uppercase" }}>{label}</div>
      {children}
    </div>
  );
}
function Dr({ label, val }) {
  return (
    <div style={{ display:"flex", justifyContent:"space-between", borderBottom:"1px solid #1a1f2b", paddingBottom:7, gap:10 }}>
      <span style={{ color:"#374151", flexShrink:0 }}>{label}</span>
      <span style={{ color:"#e2e8f0", fontWeight:500, textAlign:"right" }}>{val}</span>
    </div>
  );
}
function Notice({ children }) {
  return <div style={{ fontSize:12, color:"#dc2626", background:"#2d0a0a", border:"1px solid #7f1d1d", borderRadius:8, padding:"7px 12px", marginBottom:14 }}>{children}</div>;
}
