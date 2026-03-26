import { useState, useEffect } from 'react'
import { supabase } from './supabase.js'
import {
  PHASE_GROUPS, ALL_TRADES, PROJECTS, ROLES, BS, TS, SEV, CO_STATUS, CO_REASONS,
  getTSt, getTDate, calcPct, activeTradeObj, emptyTradeMap, todayStr
} from './constants.js'

// ── DESIGN TOKENS ─────────────────────────────────────────────────────────────
const C = { fontFamily:"'Barlow Condensed',sans-serif" }
const M = { fontFamily:"'DM Mono',monospace" }
const INP = { width:"100%", padding:"10px 12px", border:"1px solid #E2E8F0", borderRadius:8,
  fontSize:13, color:"#1E293B", background:"#fff", fontFamily:"'DM Mono',monospace",
  appearance:"none", outline:"none", boxSizing:"border-box" }

// ── ATOMS ─────────────────────────────────────────────────────────────────────
const Bdg = ({c,children}) => (
  <span style={{background:c.bg,color:c.text,padding:"2px 8px",borderRadius:4,fontSize:10,
    fontWeight:600,...M,letterSpacing:"0.04em",whiteSpace:"nowrap"}}>{children}</span>
)
const SBar = ({v,color="#1755E8",h=6}) => (
  <div style={{width:"100%",height:h,background:"#E2E8F0",borderRadius:99}}>
    <div style={{width:`${Math.min(Math.max(v,0),100)}%`,height:"100%",background:color,borderRadius:99,transition:"width .4s"}}/>
  </div>
)
const Crd = ({children,style,onClick}) => (
  <div onClick={onClick} style={{background:"#fff",borderRadius:12,border:"1px solid #E8ECF0",
    overflow:"hidden",cursor:onClick?"pointer":"default",...style}}>{children}</div>
)
const Btn = ({children,onClick,v="primary",style,sm}) => {
  const vs = {
    primary:   {background:"#1755E8",color:"#fff",  border:"none"},
    secondary: {background:"#F1F5F9",color:"#1E293B",border:"1px solid #E2E8F0"},
    ghost:     {background:"transparent",color:"#1755E8",border:"1.5px solid #1755E8"},
    navy:      {background:"#0B1929",color:"#fff",  border:"none"},
    success:   {background:"#DCFCE7",color:"#15803D",border:"none"},
    danger:    {background:"#FEE2E2",color:"#B91C1C",border:"none"},
  }
  return <button onClick={onClick} style={{...vs[v],padding:sm?"7px 14px":"11px 20px",borderRadius:9,
    fontSize:sm?12:14,fontWeight:700,cursor:"pointer",...C,letterSpacing:"0.03em",
    display:"inline-flex",alignItems:"center",justifyContent:"center",gap:6,...style}}>{children}</button>
}
const FL = ({children}) => (
  <label style={{display:"block",fontSize:10,fontWeight:700,letterSpacing:"0.1em",
    textTransform:"uppercase",color:"#64748B",...C,marginBottom:6}}>{children}</label>
)
const StatusDot = ({status}) => {
  const c = BS[status]||BS.not_started
  return <span style={{display:"inline-flex",alignItems:"center",gap:5,flexShrink:0}}>
    <span style={{width:8,height:8,borderRadius:"50%",background:c.dot,boxShadow:`0 0 0 3px ${c.bg}`,display:"inline-block"}}/>
    <span style={{color:c.text,fontSize:11,fontWeight:600,...M}}>{c.label}</span>
  </span>
}

// ── LOGIN PAGE ─────────────────────────────────────────────────────────────────
function LoginPage({onLogin}) {
  const [sel,setSel] = useState(null)
  const [pw,setPw]   = useState("")
  const [show,setShow] = useState(false)
  const [err,setErr]   = useState(false)

  const attempt = () => {
    if (pw === ROLES[sel].password) { onLogin(sel) }
    else { setErr(true); setPw(""); setTimeout(()=>setErr(false),1600) }
  }

  return (
    <div style={{minHeight:"100vh",background:"#0B1929",display:"flex",flexDirection:"column",
      alignItems:"center",justifyContent:"center",padding:24}}>
      <div style={{textAlign:"center",marginBottom:44}}>
        <div style={{fontSize:44,marginBottom:12}}>🏗</div>
        <div style={{...C,fontWeight:800,fontSize:36,color:"#fff",letterSpacing:"0.06em"}}>
          CONSTRUCT<span style={{color:"#1755E8"}}>OS</span>
        </div>
        <div style={{color:"#3B5268",fontSize:10,marginTop:5,...M,letterSpacing:"0.12em"}}>
          mymdevelopers.com · 6 PROJECTS · 37 BUILDINGS
        </div>
      </div>
      <div style={{width:"100%",maxWidth:360}}>
        {!sel ? (
          <>
            <p style={{color:"#3B5268",textAlign:"center",marginBottom:20,fontSize:10,...M,letterSpacing:"0.12em",textTransform:"uppercase"}}>
              Select Access Role
            </p>
            {Object.entries(ROLES).map(([id,r]) => (
              <div key={id} onClick={()=>{setSel(id);setPw("");setErr(false);setShow(false)}}
                style={{background:"#152438",border:"1px solid #1E3555",borderRadius:14,
                  padding:"18px 20px",marginBottom:12,cursor:"pointer",display:"flex",alignItems:"center",gap:16}}
                onMouseEnter={e=>e.currentTarget.style.borderColor="#1755E8"}
                onMouseLeave={e=>e.currentTarget.style.borderColor="#1E3555"}>
                <span style={{fontSize:28,width:40,textAlign:"center"}}>{r.icon}</span>
                <div style={{flex:1}}>
                  <div style={{color:"#fff",fontWeight:700,fontSize:18,...C}}>{r.label}</div>
                  <div style={{color:"#3B5268",fontSize:10,...M,marginTop:3}}>{r.sub}</div>
                </div>
                <span style={{color:"#1755E8",fontSize:20}}>→</span>
              </div>
            ))}
          </>
        ) : (
          <div>
            <button onClick={()=>{setSel(null);setPw("")}} style={{background:"none",border:"none",
              color:"#3B5268",cursor:"pointer",fontSize:12,...M,padding:0,marginBottom:24,
              display:"flex",alignItems:"center",gap:6}}>← Back</button>
            <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:28}}>
              <div style={{width:52,height:52,borderRadius:14,background:"#152438",display:"flex",
                alignItems:"center",justifyContent:"center",fontSize:26,flexShrink:0}}>
                {ROLES[sel].icon}
              </div>
              <div>
                <div style={{fontWeight:800,fontSize:22,...C,color:"#fff"}}>{ROLES[sel].label}</div>
                <div style={{fontSize:11,...M,color:"#3B5268",marginTop:2}}>{ROLES[sel].sub}</div>
              </div>
            </div>
            <div style={{marginBottom:16}}>
              <label style={{display:"block",fontSize:10,fontWeight:700,letterSpacing:"0.12em",
                textTransform:"uppercase",color:"#3B5268",...C,marginBottom:8}}>Password</label>
              <div style={{position:"relative"}}>
                <input type={show?"text":"password"} value={pw}
                  onChange={e=>{setPw(e.target.value);setErr(false)}}
                  onKeyDown={e=>e.key==="Enter"&&attempt()}
                  placeholder="Enter password…" autoFocus
                  style={{...INP,background:err?"#2D1515":"#152438",
                    border:`1.5px solid ${err?"#EF4444":pw.length>0?"#1755E8":"#1E3555"}`,
                    color:"#fff",fontSize:15,letterSpacing:show?"0.02em":"0.15em",
                    padding:"13px 48px 13px 16px",borderRadius:10}}/>
                <button onClick={()=>setShow(s=>!s)} style={{position:"absolute",right:14,
                  top:"50%",transform:"translateY(-50%)",background:"none",border:"none",
                  color:"#3B5268",cursor:"pointer",fontSize:14,padding:0}}>
                  {show?"🙈":"👁"}
                </button>
              </div>
              {err&&<div style={{marginTop:8,fontSize:12,...M,color:"#EF4444",textAlign:"center"}}>
                Incorrect password. Try again.
              </div>}
            </div>
            <button onClick={attempt} style={{width:"100%",padding:"14px",background:"#1755E8",
              border:"none",borderRadius:10,color:"#fff",fontSize:16,fontWeight:700,cursor:"pointer",...C}}>
              Sign In →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

// ── PROJECT GRID ───────────────────────────────────────────────────────────────
function ProjectGrid({proj, onBuildingSelect}) {
  const phaseDots = bldg => PHASE_GROUPS.map(g => {
    const ss = g.trades.map(t => getTSt(bldg.tradeMap[t.id]))
    if (ss.every(s=>s==="done"))       return {color:"#22C55E",bg:"#DCFCE7",border:"#22C55E"}
    if (ss.some(s=>s==="blocked"))     return {color:"#EF4444",bg:"#FEE2E2",border:"#EF4444"}
    if (ss.some(s=>s==="in_progress")) return {color:g.color,  bg:g.bg,    border:g.color}
    if (ss.some(s=>s==="done"))        return {color:g.color,  bg:"#fff",  border:g.color,opacity:.35}
    return {color:"#E2E8F0",bg:"#F8FAFC",border:"#E2E8F0"}
  })
  const avgPct = Math.round(proj.buildings.reduce((s,b)=>s+calcPct(b.tradeMap),0)/proj.buildings.length)
  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
        <div>
          <div style={{fontWeight:800,fontSize:22,...C,color:"#0B1929"}}>{proj.name}</div>
          <div style={{fontSize:10,...M,color:"#94A3B8",marginTop:1}}>{proj.buildings.length} buildings · avg {avgPct}%</div>
        </div>
        <Bdg c={{bg:proj.bg,text:proj.color}}>{proj.buildings.filter(b=>b.status==="on_track").length} active</Bdg>
      </div>
      <div style={{display:"flex",gap:4,flexWrap:"wrap",marginBottom:14}}>
        {PHASE_GROUPS.map(g=>(
          <div key={g.id} style={{display:"flex",alignItems:"center",gap:3,background:g.bg,borderRadius:5,padding:"3px 7px"}}>
            <span style={{width:6,height:6,borderRadius:"50%",background:g.color,display:"inline-block"}}/>
            <span style={{fontSize:9,...M,color:g.color,fontWeight:600}}>{g.short}</span>
          </div>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
        {proj.buildings.map(b=>{
          const pct  = calcPct(b.tradeMap)
          const dots = phaseDots(b)
          const bs   = BS[b.status]||BS.not_started
          const at   = activeTradeObj(b.tradeMap)
          return (
            <Crd key={b.id} onClick={()=>onBuildingSelect(b.id)} style={{padding:0}}>
              <div style={{height:4,background:b.status==="not_started"?"#E2E8F0":
                b.status==="delayed"?"#EF4444":b.status==="attention"?"#EAB308":proj.color}}/>
              <div style={{padding:"11px 12px"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
                  <div style={{fontWeight:800,fontSize:18,...C,color:"#0B1929"}}>{b.name}</div>
                  <span style={{width:9,height:9,borderRadius:"50%",background:bs.dot,
                    boxShadow:`0 0 0 2px ${bs.bg}`,display:"inline-block",flexShrink:0,marginTop:3}}/>
                </div>
                <div style={{display:"flex",gap:3,marginBottom:8,flexWrap:"wrap"}}>
                  {dots.map((d,i)=>(
                    <div key={i} title={PHASE_GROUPS[i].label} style={{width:14,height:14,borderRadius:3,
                      background:d.bg,border:`1.5px solid ${d.border}`,opacity:d.opacity||1,flexShrink:0}}/>
                  ))}
                </div>
                <SBar v={pct} color={b.status==="not_started"?"#CBD5E1":b.status==="delayed"?"#EF4444":
                  b.status==="attention"?"#EAB308":proj.color} h={5}/>
                <div style={{marginTop:6,display:"flex",justifyContent:"space-between",alignItems:"flex-end"}}>
                  <div style={{fontSize:9,...M,color:"#94A3B8",flex:1,overflow:"hidden",
                    textOverflow:"ellipsis",whiteSpace:"nowrap",paddingRight:4}}>
                    {at?at.name:"Not started"}
                  </div>
                  <div style={{fontSize:13,fontWeight:800,...C,color:"#1E293B",flexShrink:0}}>{pct}%</div>
                </div>
              </div>
            </Crd>
          )
        })}
      </div>
      <div style={{marginTop:14,background:"#0B1929",borderRadius:12,padding:"14px 16px",
        display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8}}>
        {[
          {l:"Total",  v:proj.buildings.length,c:"#fff"},
          {l:"Active", v:proj.buildings.filter(b=>b.status==="on_track").length,c:"#22C55E"},
          {l:"Issues", v:proj.buildings.filter(b=>["attention","delayed"].includes(b.status)).length,c:"#EF4444"},
          {l:"Avg %",  v:avgPct+"%",c:"#1755E8"},
        ].map(s=>(
          <div key={s.l} style={{textAlign:"center"}}>
            <div style={{fontSize:20,fontWeight:800,...C,color:s.c}}>{s.v}</div>
            <div style={{fontSize:9,...M,color:"#3B5268",textTransform:"uppercase",letterSpacing:"0.06em"}}>{s.l}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── DASHBOARD ─────────────────────────────────────────────────────────────────
function DashboardPage({projects,onBuildingSelect,activeProject,setActiveProject}) {
  const [pv,setPv] = useState("grid")
  const proj = projects.find(p=>p.id===activeProject)
  const all  = projects.flatMap(p=>p.buildings)
  return (
    <div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:18}}>
        {[
          {l:"Projects", v:projects.length,c:"#1E293B"},
          {l:"Buildings",v:all.length,c:"#1755E8"},
          {l:"Active",   v:all.filter(b=>b.status==="on_track").length,c:"#15803D"},
          {l:"Avg %",    v:Math.round(all.reduce((s,b)=>s+calcPct(b.tradeMap),0)/all.length)+"%",c:"#7C3AED"},
        ].map(s=>(
          <Crd key={s.l} style={{padding:"12px 4px",textAlign:"center"}}>
            <div style={{fontSize:20,fontWeight:800,color:s.c,...C}}>{s.v}</div>
            <div style={{fontSize:9,color:"#94A3B8",...M,letterSpacing:"0.06em",textTransform:"uppercase",marginTop:2}}>{s.l}</div>
          </Crd>
        ))}
      </div>
      <div style={{display:"flex",gap:7,marginBottom:16,overflowX:"auto",paddingBottom:4}}>
        <button onClick={()=>setActiveProject(null)} style={{padding:"6px 14px",borderRadius:20,border:"none",
          background:!activeProject?"#0B1929":"#F1F5F9",color:!activeProject?"#fff":"#64748B",
          fontSize:12,fontWeight:700,cursor:"pointer",...C,whiteSpace:"nowrap",flexShrink:0}}>All</button>
        {projects.map(p=>(
          <button key={p.id} onClick={()=>setActiveProject(p.id)} style={{padding:"6px 14px",borderRadius:20,
            border:"none",background:activeProject===p.id?p.color:"#F1F5F9",
            color:activeProject===p.id?"#fff":"#64748B",fontSize:12,fontWeight:700,cursor:"pointer",...C,
            whiteSpace:"nowrap",flexShrink:0}}>{p.name}</button>
        ))}
      </div>
      {!activeProject && projects.map(p=>{
        const avg=Math.round(p.buildings.reduce((s,b)=>s+calcPct(b.tradeMap),0)/p.buildings.length)
        const hasD=p.buildings.some(b=>b.status==="delayed")
        const hasA=p.buildings.some(b=>b.status==="attention")
        return (
          <Crd key={p.id} onClick={()=>setActiveProject(p.id)} style={{marginBottom:12}}>
            <div style={{padding:"14px 16px 12px"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
                <div>
                  <div style={{fontWeight:800,fontSize:22,color:"#0B1929",...C}}>{p.name}</div>
                  <div style={{fontSize:10,color:"#94A3B8",...M,marginTop:1}}>{p.buildings.length} buildings</div>
                </div>
                {hasD?<Bdg c={{bg:"#FEE2E2",text:"#B91C1C"}}>Delayed</Bdg>
                  :hasA?<Bdg c={{bg:"#FEF9C3",text:"#B45309"}}>Attention</Bdg>
                  :<Bdg c={{bg:p.bg,text:p.color}}>{avg}%</Bdg>}
              </div>
              <SBar v={avg} color={p.color} h={7}/>
              <div style={{display:"flex",justifyContent:"space-between",marginTop:6}}>
                <div style={{display:"flex",gap:8}}>
                  {[["on_track","🟢"],["attention","🟡"],["delayed","🔴"],["not_started","⬜"]].map(([st,em])=>{
                    const ct=p.buildings.filter(b=>b.status===st).length
                    return ct>0?<span key={st} style={{fontSize:10,...M,color:"#64748B"}}>{em} {ct}</span>:null
                  })}
                </div>
                <span style={{fontSize:11,fontWeight:700,...M,color:"#1E293B"}}>{avg}% avg</span>
              </div>
            </div>
            <div style={{borderTop:"1px solid #F1F5F9",padding:"9px 16px",background:"#FAFBFC",
              display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <span style={{fontSize:11,...M,color:"#64748B"}}>Tap to open grid</span>
              <span style={{fontSize:12,color:p.color,...C,fontWeight:700}}>Grid →</span>
            </div>
          </Crd>
        )
      })}
      {activeProject && proj && (
        <>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
            <span style={{fontSize:11,fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase",color:"#94A3B8",...C}}>{proj.name}</span>
            <div style={{display:"flex",background:"#F1F5F9",borderRadius:8,padding:3,gap:2}}>
              {[{v:"grid",l:"⊞ Grid"},{v:"list",l:"☰ List"}].map(({v,l})=>(
                <button key={v} onClick={()=>setPv(v)} style={{padding:"4px 12px",borderRadius:6,border:"none",
                  background:v===pv?"#fff":"transparent",cursor:"pointer",fontSize:11,fontWeight:600,...C,
                  color:v===pv?"#1E293B":"#94A3B8",boxShadow:v===pv?"0 1px 3px rgba(0,0,0,.1)":"none"}}>{l}</button>
              ))}
            </div>
          </div>
          {pv==="grid"&&<ProjectGrid proj={proj} onBuildingSelect={onBuildingSelect}/>}
          {pv==="list"&&(
            <Crd>
              <table style={{width:"100%",borderCollapse:"collapse"}}>
                <thead><tr style={{background:"#F8FAFC"}}>
                  {["Building","Active Trade","Status","Pct"].map(h=>(
                    <th key={h} style={{padding:"10px",textAlign:"left",fontSize:9,fontWeight:700,
                      letterSpacing:"0.1em",textTransform:"uppercase",color:"#94A3B8",...C,
                      borderBottom:"1px solid #E2E8F0"}}>{h}</th>
                  ))}
                </tr></thead>
                <tbody>{proj.buildings.map((b,i)=>{
                  const pct=calcPct(b.tradeMap); const at=activeTradeObj(b.tradeMap); const bs=BS[b.status]||BS.not_started
                  return (
                    <tr key={b.id} onClick={()=>onBuildingSelect(b.id)} style={{cursor:"pointer",
                      background:i%2===0?"#fff":"#FAFBFC"}}
                      onMouseEnter={e=>e.currentTarget.style.background="#EEF3FF"}
                      onMouseLeave={e=>e.currentTarget.style.background=i%2===0?"#fff":"#FAFBFC"}>
                      <td style={{padding:"10px",borderBottom:"1px solid #F1F5F9",fontWeight:700,fontSize:15,...C,color:"#0B1929"}}>{b.name}</td>
                      <td style={{padding:"10px",borderBottom:"1px solid #F1F5F9",fontSize:10,...M,color:"#64748B",maxWidth:120,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{at?at.name:"—"}</td>
                      <td style={{padding:"10px",borderBottom:"1px solid #F1F5F9"}}><StatusDot status={b.status}/></td>
                      <td style={{padding:"10px",borderBottom:"1px solid #F1F5F9"}}>
                        <div style={{display:"flex",alignItems:"center",gap:5}}>
                          <SBar v={pct} color={proj.color}/><span style={{fontSize:11,...M,fontWeight:600,whiteSpace:"nowrap"}}>{pct}%</span>
                        </div>
                      </td>
                    </tr>
                  )
                })}</tbody>
              </table>
            </Crd>
          )}
        </>
      )}
    </div>
  )
}

// ── BUILDING DETAIL + EDIT ─────────────────────────────────────────────────────
function BuildingDetail({building,proj,onBack,onUpdate,canEdit,toast}) {
  const [editing,setEditing] = useState(false)
  const [draft,setDraft]     = useState(null)
  const [expanded,setExpanded] = useState(null)
  const [saving,setSaving]   = useState(false)

  const tm = editing ? draft.tradeMap : building.tradeMap
  const pct = calcPct(tm)
  const doneCount    = ALL_TRADES.filter(t=>getTSt(tm[t.id])==="done").length
  const blockedCount = ALL_TRADES.filter(t=>getTSt(tm[t.id])==="blocked").length
  const at = activeTradeObj(tm)
  const activeGroup = PHASE_GROUPS.find(g=>g.trades.some(t=>getTSt(tm[t.id])==="in_progress"))

  const startEdit = () => {setDraft({tradeMap:{...building.tradeMap},status:building.status,note:building.note});setEditing(true)}
  const cancelEdit = () => {setDraft(null);setEditing(false)}

  const saveEdit = async () => {
    setSaving(true)
    await onUpdate(proj.id, building.id, draft)
    setSaving(false)
    setEditing(false)
    setDraft(null)
  }

  const setTS = (tid,newSt) => {
    const needsDate = newSt==="in_progress"||newSt==="done"
    const prevDate  = getTDate(draft.tradeMap[tid])
    const date      = needsDate ? (prevDate||todayStr()) : ""
    setDraft(d=>({...d,tradeMap:{...d.tradeMap,[tid]:{st:newSt,date}}}))
  }
  const setTDate = (tid,date) => setDraft(d=>({...d,tradeMap:{...d.tradeMap,[tid]:{...d.tradeMap[tid],date}}}))

  const quickSet = tid => {
    if(!tid) return
    const ci = ALL_TRADES.findIndex(t=>t.id===tid)
    const base = editing ? draft.tradeMap : building.tradeMap
    const nm = {...base}
    ALL_TRADES.forEach((t,i)=>{
      if(i<ci)  nm[t.id] = {st:"done",        date:getTDate(nm[t.id])||todayStr()}
      if(i===ci)nm[t.id] = {st:"in_progress",  date:getTDate(nm[t.id])||todayStr()}
    })
    if(editing) setDraft(d=>({...d,tradeMap:nm}))
    else { setDraft({tradeMap:nm,status:building.status,note:building.note}); setEditing(true) }
  }

  return (
    <div>
      <button onClick={onBack} style={{background:"none",border:"none",color:proj.color,cursor:"pointer",fontSize:12,...M,padding:0,marginBottom:14,display:"flex",alignItems:"center",gap:4}}>← {proj.name}</button>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
        <div>
          <div style={{fontSize:10,...M,color:proj.color,letterSpacing:"0.06em",marginBottom:2}}>{proj.name}</div>
          <h1 style={{margin:0,...C,fontWeight:800,fontSize:30,color:"#0B1929"}}>{building.name}</h1>
          <div style={{fontSize:11,color:"#94A3B8",...M,marginTop:2}}>{editing?draft.note:building.note}</div>
        </div>
        <div style={{display:"flex",gap:8,alignItems:"center"}}>
          {saving && <Bdg c={{bg:"#DBEAFE",text:"#1D4ED8"}}>Saving…</Bdg>}
          {canEdit&&!editing&&!saving&&<Btn sm v="ghost" onClick={startEdit}>✏ Edit</Btn>}
          {editing&&<Bdg c={{bg:"#FEF9C3",text:"#B45309"}}>Editing</Bdg>}
        </div>
      </div>

      <Crd style={{marginBottom:16,padding:"14px 16px"}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:8,marginBottom:12}}>
          {[
            {l:"Done",     v:doneCount,          c:"#15803D"},
            {l:"Progress", v:pct+"%",            c:"#1755E8"},
            {l:"Blocked",  v:blockedCount,        c:blockedCount>0?"#B91C1C":"#94A3B8"},
            {l:"Left",     v:62-doneCount,        c:"#64748B"},
          ].map(m=>(
            <div key={m.l} style={{textAlign:"center"}}>
              <div style={{fontSize:18,fontWeight:800,color:m.c,...C}}>{m.v}</div>
              <div style={{fontSize:9,color:"#94A3B8",...M,letterSpacing:"0.06em",textTransform:"uppercase",marginTop:1}}>{m.l}</div>
            </div>
          ))}
        </div>
        <SBar v={pct} color={building.status==="delayed"?"#EF4444":building.status==="attention"?"#EAB308":proj.color} h={8}/>
        {at&&<div style={{marginTop:8,fontSize:11,...M,color:"#64748B"}}>🔧 {at.id} — {at.name}</div>}
      </Crd>

      {editing&&draft&&(
        <Crd style={{padding:16,marginBottom:16,border:"1.5px solid #EAB308",background:"#FFFBEB"}}>
          <div style={{fontSize:11,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",color:"#B45309",...C,marginBottom:12}}>✏ Edit Mode</div>
          <div style={{marginBottom:12}}>
            <FL>Building Status</FL>
            <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
              {Object.entries(BS).map(([k,bsv])=>(
                <button key={k} onClick={()=>setDraft(d=>({...d,status:k}))} style={{padding:"7px 13px",borderRadius:20,
                  border:`2px solid ${draft.status===k?bsv.text:"#E2E8F0"}`,
                  background:draft.status===k?bsv.bg:"#fff",color:draft.status===k?bsv.text:"#94A3B8",
                  fontSize:12,fontWeight:700,cursor:"pointer",...C,display:"inline-flex",alignItems:"center",gap:5}}>
                  <span style={{width:7,height:7,borderRadius:"50%",background:bsv.dot,display:"inline-block"}}/>{bsv.label}
                </button>
              ))}
            </div>
          </div>
          <div style={{marginBottom:12}}>
            <FL>Notes</FL>
            <textarea value={draft.note} onChange={e=>setDraft(d=>({...d,note:e.target.value}))}
              placeholder="Add notes…" style={{...INP,resize:"vertical",minHeight:56,lineHeight:1.6}}/>
          </div>
          <div>
            <FL>Quick Set — Mark all trades up to this one as Done</FL>
            <div style={{position:"relative"}}>
              <select onChange={e=>quickSet(e.target.value)} defaultValue="" style={{...INP,paddingRight:28}}>
                <option value="">Select current trade…</option>
                {PHASE_GROUPS.map(g=><optgroup key={g.id} label={g.label}>
                  {g.trades.map(t=><option key={t.id} value={t.id}>{t.id} — {t.name}</option>)}
                </optgroup>)}
              </select>
              <span style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:"#94A3B8",fontSize:11}}>▾</span>
            </div>
          </div>
        </Crd>
      )}

      {PHASE_GROUPS.map(group=>{
        const isEx = expanded===group.id
        const gDone    = group.trades.filter(t=>getTSt(tm[t.id])==="done").length
        const gBlocked = group.trades.filter(t=>getTSt(tm[t.id])==="blocked").length
        const gActive  = group.trades.some(t=>getTSt(tm[t.id])==="in_progress")
        const gPct     = Math.round((gDone/group.trades.length)*100)
        return (
          <Crd key={group.id} style={{marginBottom:10}}>
            <div onClick={()=>setExpanded(isEx?null:group.id)} style={{padding:"13px 16px",cursor:"pointer",display:"flex",alignItems:"center",gap:10}}>
              <div style={{width:40,height:40,borderRadius:10,background:group.bg,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                <span style={{fontSize:11,fontWeight:800,...M,color:group.color}}>{gPct}%</span>
              </div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontWeight:700,fontSize:15,...C,color:"#1E293B"}}>{group.label}</div>
                <div style={{fontSize:10,...M,color:"#94A3B8"}}>
                  {gDone}/{group.trades.length} done{gActive?" · ⬤ Active":""}{gBlocked>0?` · ${gBlocked} blocked`:""}
                </div>
              </div>
              <div style={{width:44,flexShrink:0}}><SBar v={gPct} color={gBlocked>0?"#EF4444":gActive?group.color:"#22C55E"} h={4}/></div>
              <span style={{fontSize:18,color:"#CBD5E1",transform:isEx?"rotate(90deg)":"none",transition:"transform .2s",display:"inline-block",flexShrink:0}}>›</span>
            </div>
            {isEx&&(
              <div style={{borderTop:"1px solid #F8FAFC",padding:"8px 16px 12px"}}>
                {group.trades.map((trade,ti)=>{
                  const entry = tm[trade.id]||{st:"not_started",date:""}
                  const st    = getTSt(entry)
                  const tdate = getTDate(entry)
                  const cur   = TS[st]||TS.not_started
                  return (
                    <div key={trade.id} style={{padding:"10px 0",borderBottom:ti<group.trades.length-1?"1px solid #F8FAFC":"none"}}>
                      <div style={{display:"flex",alignItems:"center",gap:10}}>
                        <div style={{width:28,height:28,borderRadius:7,background:cur.bg,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                          <span style={{fontSize:12,fontWeight:700,color:cur.color}}>{cur.short}</span>
                        </div>
                        <div style={{flex:1,minWidth:0}}>
                          <div style={{fontSize:14,...C,fontWeight:st==="not_started"?400:600,
                            color:st==="not_started"?"#94A3B8":"#1E293B",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{trade.name}</div>
                          <div style={{fontSize:9,...M,color:"#CBD5E1"}}>{trade.id}</div>
                        </div>
                        {editing&&canEdit?(
                          <div style={{position:"relative",flexShrink:0}}>
                            <select value={st} onChange={e=>{e.stopPropagation();setTS(trade.id,e.target.value)}} onClick={e=>e.stopPropagation()}
                              style={{padding:"5px 24px 5px 9px",border:`1.5px solid ${cur.color}`,borderRadius:20,
                                fontSize:11,fontWeight:700,color:cur.color,background:cur.bg,
                                appearance:"none",outline:"none",cursor:"pointer",...M,minWidth:110}}>
                              <option value="not_started">Not Started</option>
                              <option value="in_progress">In Progress</option>
                              <option value="done">Done</option>
                              <option value="blocked">Blocked</option>
                            </select>
                            <span style={{position:"absolute",right:7,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",fontSize:9,color:cur.color}}>▾</span>
                          </div>
                        ):<Bdg c={cur}>{cur.label}</Bdg>}
                      </div>
                      {(st==="in_progress"||st==="done")&&(
                        <div style={{marginTop:6,marginLeft:38,display:"flex",alignItems:"center",gap:8}}>
                          <span style={{fontSize:10,...M,color:"#94A3B8",flexShrink:0}}>{st==="done"?"✓ Completed:":"⬤ Started:"}</span>
                          {editing&&canEdit?(
                            <input type="text" value={tdate} onChange={e=>setTDate(trade.id,e.target.value)}
                              onClick={e=>e.stopPropagation()} placeholder="e.g. Mar 26 2025"
                              style={{fontSize:11,...M,color:"#1E293B",background:"#F1F5F9",border:"1px solid #E2E8F0",
                                borderRadius:6,padding:"3px 8px",outline:"none",flex:1,maxWidth:140}}/>
                          ):(
                            <span style={{fontSize:11,...M,color:"#1755E8"}}>{tdate||<span style={{color:"#CBD5E1",fontStyle:"italic"}}>no date</span>}</span>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </Crd>
        )
      })}

      {editing&&(
        <div style={{position:"sticky",bottom:82,zIndex:100,display:"flex",gap:10,marginTop:4}}>
          <Btn v="secondary" style={{flex:1}} onClick={cancelEdit}>Cancel</Btn>
          <Btn v="success"   style={{flex:2}} onClick={saveEdit}>{saving?"Saving…":"💾 Save Changes"}</Btn>
        </div>
      )}
    </div>
  )
}

// ── SCHEDULE ──────────────────────────────────────────────────────────────────
function SchedulePage({projects}) {
  const [sel,setSel] = useState(projects[0].id)
  const proj = projects.find(p=>p.id===sel)
  return (
    <div>
      <div style={{position:"relative",marginBottom:16}}>
        <select value={sel} onChange={e=>setSel(e.target.value)} style={{...INP,paddingRight:28}}>
          {projects.map(p=><option key={p.id} value={p.id}>{p.name} ({p.buildings.length})</option>)}
        </select>
        <span style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:"#94A3B8",fontSize:11}}>▾</span>
      </div>
      {proj&&(
        <>
          <div style={{marginBottom:14}}>
            <div style={{fontWeight:800,fontSize:20,...C,color:"#0B1929"}}>{proj.name}</div>
            <div style={{fontSize:10,...M,color:"#94A3B8",marginTop:2}}>Phase view across {proj.buildings.length} buildings</div>
          </div>
          {PHASE_GROUPS.map(group=>{
            const active  = proj.buildings.filter(b=>group.trades.some(t=>getTSt(b.tradeMap[t.id])==="in_progress"))
            const done    = proj.buildings.filter(b=>group.trades.every(t=>getTSt(b.tradeMap[t.id])==="done"))
            const blocked = proj.buildings.filter(b=>group.trades.some(t=>getTSt(b.tradeMap[t.id])==="blocked"))
            if(!active.length&&!done.length&&!blocked.length) return null
            return (
              <Crd key={group.id} style={{marginBottom:10,padding:"12px 14px"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                  <span style={{fontWeight:700,fontSize:14,...C,color:group.color}}>{group.label}</span>
                  <div style={{display:"flex",gap:5}}>
                    {done.length>0&&<Bdg c={{bg:"#DCFCE7",text:"#15803D"}}>{done.length} done</Bdg>}
                    {active.length>0&&<Bdg c={{bg:group.bg,text:group.color}}>{active.length} active</Bdg>}
                    {blocked.length>0&&<Bdg c={{bg:"#FEE2E2",text:"#B91C1C"}}>{blocked.length} blocked</Bdg>}
                  </div>
                </div>
                <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
                  {proj.buildings.map(b=>{
                    const st=group.trades.some(t=>getTSt(b.tradeMap[t.id])==="blocked")?"blocked"
                      :group.trades.some(t=>getTSt(b.tradeMap[t.id])==="in_progress")?"in_progress"
                      :group.trades.every(t=>getTSt(b.tradeMap[t.id])==="done")?"done":"not_started"
                    if(st==="not_started") return null
                    const cur=TS[st]
                    return (
                      <div key={b.id} style={{background:cur.bg,border:`1px solid ${cur.color}`,borderRadius:6,padding:"4px 9px",display:"flex",alignItems:"center",gap:5}}>
                        <span style={{width:6,height:6,borderRadius:"50%",background:cur.dot,display:"inline-block"}}/>
                        <span style={{fontSize:11,fontWeight:700,...C,color:cur.color}}>{b.name}</span>
                      </div>
                    )
                  })}
                </div>
              </Crd>
            )
          })}
          <div style={{marginTop:16,marginBottom:10}}>
            <div style={{fontSize:11,fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase",color:"#94A3B8",...C}}>All Buildings</div>
          </div>
          {proj.buildings.map(b=>{
            const pct=calcPct(b.tradeMap); const at=activeTradeObj(b.tradeMap)
            return (
              <div key={b.id} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:"1px solid #F1F5F9"}}>
                <div style={{width:60,fontWeight:700,fontSize:14,...C,color:"#1E293B",flexShrink:0}}>{b.name}</div>
                <div style={{flex:1}}>
                  <SBar v={pct} color={b.status==="delayed"?"#EF4444":b.status==="attention"?"#EAB308":proj.color} h={6}/>
                  <div style={{fontSize:9,...M,color:"#94A3B8",marginTop:2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{at?at.name:"Not started"}</div>
                </div>
                <div style={{fontSize:12,fontWeight:700,...M,color:"#1E293B",flexShrink:0}}>{pct}%</div>
              </div>
            )
          })}
        </>
      )}
    </div>
  )
}

// ── LOGS ──────────────────────────────────────────────────────────────────────
function LogCard({log}) {
  const sc  = SEV[log.severity]||SEV.minor
  const stc = log.status==="resolved"?{bg:"#DCFCE7",text:"#15803D"}:log.status==="in_progress"?{bg:"#FEF3C7",text:"#B45309"}:{bg:"#FEE2E2",text:"#B91C1C"}
  return (
    <Crd style={{padding:14,marginBottom:10}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:6}}>
        <div style={{display:"flex",gap:5,flexWrap:"wrap",flex:1}}>
          <Bdg c={sc}>{sc.label}</Bdg>
          <Bdg c={stc}>{log.status.replace("_"," ")}</Bdg>
          <Bdg c={{bg:"#F1F5F9",text:"#64748B"}}>{log.issue_type}</Bdg>
        </div>
        <span style={{fontSize:10,color:"#94A3B8",...M,whiteSpace:"nowrap",marginLeft:8}}>{log.log_date}</span>
      </div>
      <div style={{fontWeight:700,fontSize:15,color:"#0B1929",...C,marginBottom:2}}>{log.project_name} · {log.building}</div>
      <div style={{fontSize:12,color:"#1755E8",...M,marginBottom:5}}>{log.trade}</div>
      <div style={{fontSize:12,color:"#475569",...M,lineHeight:1.6}}>{log.description}</div>
      <div style={{marginTop:8,fontSize:10,color:"#94A3B8",...M}}>Filed by {log.filed_by}</div>
    </Crd>
  )
}

function LogsPage({logs,projects}) {
  const [sev,setSev] = useState("all")
  const [pid,setPid] = useState("all")
  const filtered = logs.filter(l=>(sev==="all"||l.severity===sev)&&(pid==="all"||l.project_name===pid))
  return (
    <div>
      <div style={{display:"flex",gap:8,marginBottom:12,overflowX:"auto",paddingBottom:4}}>
        {["all","critical","medium","minor"].map(f=>(
          <button key={f} onClick={()=>setSev(f)} style={{padding:"6px 14px",borderRadius:20,border:"none",
            background:f===sev?"#1755E8":"#F1F5F9",color:f===sev?"#fff":"#64748B",
            fontSize:12,fontWeight:700,cursor:"pointer",...C,whiteSpace:"nowrap"}}>
            {f==="all"?"All":f.charAt(0).toUpperCase()+f.slice(1)}
          </button>
        ))}
      </div>
      <div style={{position:"relative",marginBottom:14}}>
        <select value={pid} onChange={e=>setPid(e.target.value)} style={{...INP,paddingRight:28}}>
          <option value="all">All Projects</option>
          {projects.map(p=><option key={p.id} value={p.name}>{p.name}</option>)}
        </select>
        <span style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:"#94A3B8",fontSize:11}}>▾</span>
      </div>
      {filtered.length===0
        ?<Crd style={{padding:24,textAlign:"center"}}><div style={{color:"#94A3B8",...M}}>No logs match.</div></Crd>
        :filtered.map(log=><LogCard key={log.id} log={log}/>)}
    </div>
  )
}

// ── NEW LOG FORM ───────────────────────────────────────────────────────────────
function NewLogPage({projects,onSubmit,onCancel}) {
  const today = new Date().toLocaleDateString("en-US",{month:"short",day:"numeric"})
  const [f,setF] = useState({projId:"",building:"",tradeId:"",type:"",sev:"",desc:""})
  const [saving,setSaving] = useState(false)
  const upd = (k,v) => setF(x=>({...x,[k]:v}))
  const proj = projects.find(p=>p.id===f.projId)
  const Chips = ({opts,val,onChange,colorFn}) => (
    <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
      {opts.map(o=>{
        const on=val===o.v; const col=colorFn?colorFn(o.v):{bg:"#EEF3FF",text:"#1D4ED8"}
        return <button key={o.v} onClick={()=>onChange(o.v)} style={{padding:"8px 13px",borderRadius:20,
          border:`2px solid ${on?col.text:"#E2E8F0"}`,background:on?col.bg:"#fff",
          color:on?col.text:"#94A3B8",fontSize:13,fontWeight:700,cursor:"pointer",...C}}>{o.l}</button>
      })}
    </div>
  )
  const submit = async () => {
    if(!f.projId||!f.building||!f.tradeId||!f.type||!f.sev||!f.desc){alert("Fill in all fields.");return}
    setSaving(true)
    await onSubmit(f)
    setSaving(false)
  }
  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
        <h1 style={{margin:0,...C,fontWeight:800,fontSize:26,color:"#0B1929"}}>Log Issue</h1>
        <span style={{background:"#F1F5F9",padding:"5px 10px",borderRadius:7,fontSize:11,color:"#64748B",...M}}>{today}</span>
      </div>
      <Crd style={{padding:20}}>
        <div style={{marginBottom:14}}>
          <FL>Project</FL>
          <div style={{position:"relative"}}>
            <select value={f.projId} onChange={e=>upd("projId",e.target.value)} style={{...INP,paddingRight:28}}>
              <option value="">Select project…</option>
              {projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <span style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:"#94A3B8",fontSize:11}}>▾</span>
          </div>
        </div>
        {proj&&<div style={{marginBottom:14}}>
          <FL>Building</FL>
          <div style={{position:"relative"}}>
            <select value={f.building} onChange={e=>upd("building",e.target.value)} style={{...INP,paddingRight:28}}>
              <option value="">Select building…</option>
              {proj.buildings.map(b=><option key={b.id} value={b.name}>{b.name}</option>)}
            </select>
            <span style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:"#94A3B8",fontSize:11}}>▾</span>
          </div>
        </div>}
        <div style={{marginBottom:14}}>
          <FL>Trade</FL>
          <div style={{position:"relative"}}>
            <select value={f.tradeId} onChange={e=>upd("tradeId",e.target.value)} style={{...INP,paddingRight:28}}>
              <option value="">Select trade…</option>
              {PHASE_GROUPS.map(g=><optgroup key={g.id} label={g.label}>
                {g.trades.map(t=><option key={t.id} value={t.id}>{t.id} — {t.name}</option>)}
              </optgroup>)}
            </select>
            <span style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:"#94A3B8",fontSize:11}}>▾</span>
          </div>
        </div>
        <div style={{marginBottom:14}}><FL>Issue Type</FL>
          <Chips opts={[{l:"⏱ Delay",v:"Delay"},{l:"⚠ Damage",v:"Damage"},{l:"↔ Change",v:"Change"},{l:"🔗 Coord.",v:"Coordination"}]} val={f.type} onChange={v=>upd("type",v)}/>
        </div>
        <div style={{marginBottom:14}}><FL>Severity</FL>
          <Chips opts={[{l:"🔴 Critical",v:"critical"},{l:"🟡 Medium",v:"medium"},{l:"🟢 Minor",v:"minor"}]} val={f.sev} onChange={v=>upd("sev",v)} colorFn={v=>SEV[v]}/>
        </div>
        <div style={{marginBottom:14}}><FL>Description</FL>
          <textarea value={f.desc} onChange={e=>upd("desc",e.target.value)} placeholder="Describe clearly…"
            style={{...INP,resize:"vertical",minHeight:80,lineHeight:1.6}}/>
        </div>
        <div><FL>Photo</FL>
          <div style={{border:"2px dashed #E2E8F0",borderRadius:10,padding:16,textAlign:"center",background:"#FAFBFC"}}>
            <div style={{fontSize:24,marginBottom:4}}>📷</div>
            <div style={{fontSize:12,color:"#94A3B8",...M}}>Photo upload — coming in next version</div>
          </div>
        </div>
      </Crd>
      <div style={{display:"flex",gap:10,marginTop:16}}>
        <Btn v="secondary" style={{flex:1}} onClick={onCancel}>Cancel</Btn>
        <Btn v="primary" style={{flex:2}} onClick={submit}>{saving?"Saving…":"Submit →"}</Btn>
      </div>
    </div>
  )
}

// ── CHANGE ORDERS ─────────────────────────────────────────────────────────────
function ChangeOrdersPage({cos,projects,onAddCo,onUpdateCo,onDeleteCo}) {
  const [filterProj,setFilterProj]     = useState("all")
  const [filterStatus,setFilterStatus] = useState("all")
  const [showForm,setShowForm]         = useState(false)
  const [confirmDelete,setConfirmDelete] = useState(null)

  const filtered = cos.filter(c=>
    (filterProj==="all"||c.project_id===filterProj) &&
    (filterStatus==="all"||c.status===filterStatus)
  )
  const totalApproved = cos.filter(c=>c.status==="approved").reduce((s,c)=>s+Number(c.cost),0)
  const totalPending  = cos.filter(c=>c.status==="pending").reduce((s,c)=>s+Number(c.cost),0)
  const fmt = n => "$"+Number(n).toLocaleString()

  if(showForm) return <CoForm projects={projects} onSubmit={async f=>{await onAddCo(f);setShowForm(false)}} onCancel={()=>setShowForm(false)}/>

  return (
    <div>
      <button onClick={()=>setShowForm(true)} style={{width:"100%",padding:"13px",background:"#1755E8",
        border:"none",borderRadius:10,color:"#fff",fontSize:15,fontWeight:700,cursor:"pointer",...C,
        letterSpacing:"0.04em",marginBottom:16,display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
        <span style={{fontSize:18}}>+</span> New Change Order
      </button>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16}}>
        <Crd style={{padding:"14px 16px",background:"#0B1929"}}>
          <div style={{fontSize:9,...M,color:"#3B5268",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:4}}>Approved Value</div>
          <div style={{fontSize:22,fontWeight:800,...C,color:"#22C55E"}}>{fmt(totalApproved)}</div>
          <div style={{fontSize:10,...M,color:"#3B5268",marginTop:2}}>{cos.filter(c=>c.status==="approved").length} COs</div>
        </Crd>
        <Crd style={{padding:"14px 16px",background:"#0B1929"}}>
          <div style={{fontSize:9,...M,color:"#3B5268",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:4}}>Pending Value</div>
          <div style={{fontSize:22,fontWeight:800,...C,color:"#EAB308"}}>{fmt(totalPending)}</div>
          <div style={{fontSize:10,...M,color:"#3B5268",marginTop:2}}>{cos.filter(c=>c.status==="pending").length} awaiting</div>
        </Crd>
      </div>
      <div style={{display:"flex",gap:8,marginBottom:10,overflowX:"auto",paddingBottom:4}}>
        {["all","pending","approved","rejected","draft"].map(s=>(
          <button key={s} onClick={()=>setFilterStatus(s)} style={{padding:"6px 13px",borderRadius:20,border:"none",
            background:s===filterStatus?"#1755E8":"#F1F5F9",color:s===filterStatus?"#fff":"#64748B",
            fontSize:12,fontWeight:700,cursor:"pointer",...C,whiteSpace:"nowrap",flexShrink:0}}>
            {s==="all"?"All":CO_STATUS[s]?.label||s}
          </button>
        ))}
      </div>
      <div style={{position:"relative",marginBottom:14}}>
        <select value={filterProj} onChange={e=>setFilterProj(e.target.value)} style={{...INP,paddingRight:28}}>
          <option value="all">All Projects</option>
          {projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <span style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:"#94A3B8",fontSize:11}}>▾</span>
      </div>
      {filtered.length===0
        ?<Crd style={{padding:24,textAlign:"center"}}><div style={{color:"#94A3B8",...M}}>No change orders match.</div></Crd>
        :filtered.map(co=>{
          const cs=CO_STATUS[co.status]||CO_STATUS.draft
          return (
            <Crd key={co.id} style={{marginBottom:12,padding:0}}>
              <div style={{padding:"14px 16px 12px"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
                  <div>
                    <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:3}}>
                      <span style={{fontWeight:800,fontSize:16,...C,color:"#0B1929"}}>{co.id}</span>
                      <span style={{display:"inline-flex",alignItems:"center",gap:4,background:cs.bg,padding:"2px 8px",borderRadius:20}}>
                        <span style={{width:6,height:6,borderRadius:"50%",background:cs.dot,display:"inline-block"}}/>
                        <span style={{fontSize:10,fontWeight:700,...M,color:cs.color}}>{cs.label}</span>
                      </span>
                    </div>
                    <div style={{fontSize:10,...M,color:"#94A3B8"}}>{co.project_name} · {co.building}{co.unit?` · ${co.unit}`:""} · {co.co_date}</div>
                  </div>
                  <div style={{textAlign:"right",flexShrink:0}}>
                    <div style={{fontSize:18,fontWeight:800,...C,color:co.status==="rejected"?"#94A3B8":"#1E293B"}}>+{fmt(co.cost)}</div>
                    <div style={{fontSize:9,...M,color:"#94A3B8",marginTop:1}}>cost impact</div>
                  </div>
                </div>
                <div style={{display:"flex",gap:6,marginBottom:8,flexWrap:"wrap"}}>
                  {co.unit&&<Bdg c={{bg:"#0B1929",text:"#fff"}}>🏠 {co.unit}</Bdg>}
                  <Bdg c={{bg:"#EEF3FF",text:"#1D4ED8"}}>{co.trade?.split("—")[1]?.trim()||co.trade||"—"}</Bdg>
                  <Bdg c={{bg:"#F5F3FF",text:"#7C3AED"}}>{co.reason}</Bdg>
                </div>
                <div style={{fontSize:12,...M,color:"#475569",lineHeight:1.6,marginBottom:8}}>{co.description}</div>
                <div style={{fontSize:10,...M,color:"#94A3B8",display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:4}}>
                  <span>Requested by {co.requested_by}</span>
                  {co.approved_by&&<span>Approved by {co.approved_by}</span>}
                </div>
                {co.notes&&<div style={{marginTop:6,fontSize:11,...M,color:"#64748B",background:"#F8FAFC",borderRadius:7,padding:"6px 10px"}}>{co.notes}</div>}
              </div>
              <div style={{borderTop:"2px solid #F1F5F9",background:"#FAFBFC",position:"relative",zIndex:1}}>
                {confirmDelete===co.id?(
                  <div style={{padding:"12px 14px",background:"#FEE2E2"}}>
                    <div style={{fontSize:13,...M,color:"#B91C1C",marginBottom:10,textAlign:"center",fontWeight:600}}>Delete {co.id}? This cannot be undone.</div>
                    <div style={{display:"flex",gap:10}}>
                      <button onClick={()=>setConfirmDelete(null)} style={{flex:1,padding:"11px",background:"#fff",color:"#1E293B",border:"1px solid #E2E8F0",borderRadius:10,fontSize:14,fontWeight:700,cursor:"pointer",...C}}>Cancel</button>
                      <button onClick={()=>{onDeleteCo(co.id);setConfirmDelete(null)}} style={{flex:1,padding:"11px",background:"#B91C1C",color:"#fff",border:"none",borderRadius:10,fontSize:14,fontWeight:700,cursor:"pointer",...C}}>🗑 Delete</button>
                    </div>
                  </div>
                ):(
                  <div style={{padding:"12px 14px",display:"flex",gap:10}}>
                    <button onClick={e=>{e.stopPropagation();setConfirmDelete(co.id)}} style={{padding:"12px 14px",background:"#F8FAFC",color:"#94A3B8",border:"1px solid #E2E8F0",borderRadius:10,fontSize:16,cursor:"pointer",flexShrink:0}}>🗑</button>
                    {co.status==="draft"&&<button onClick={()=>onUpdateCo(co.id,{status:"pending"})} style={{flex:1,padding:"12px",background:"#F1F5F9",color:"#1E293B",border:"1px solid #E2E8F0",borderRadius:10,fontSize:14,fontWeight:700,cursor:"pointer",...C}}>→ Submit</button>}
                    {co.status==="pending"&&<button onClick={()=>onUpdateCo(co.id,{status:"rejected"})} style={{flex:1,padding:"12px",background:"#FEE2E2",color:"#B91C1C",border:"none",borderRadius:10,fontSize:14,fontWeight:700,cursor:"pointer",...C}}>✕ Reject</button>}
                    {co.status==="pending"&&<button onClick={()=>onUpdateCo(co.id,{status:"approved",approved_by:"Admin"})} style={{flex:2,padding:"12px",background:"#1755E8",color:"#fff",border:"none",borderRadius:10,fontSize:14,fontWeight:700,cursor:"pointer",...C}}>✓ Approve</button>}
                    {(co.status==="approved"||co.status==="rejected")&&<button onClick={()=>onUpdateCo(co.id,{status:"pending",approved_by:""})} style={{flex:1,padding:"12px",background:"#F1F5F9",color:"#64748B",border:"1px solid #E2E8F0",borderRadius:10,fontSize:13,fontWeight:700,cursor:"pointer",...C}}>↩ Reopen</button>}
                  </div>
                )}
              </div>
            </Crd>
          )
        })
      }
    </div>
  )
}

function CoForm({projects,onSubmit,onCancel}) {
  const [f,setF]   = useState({projId:"",building:"",unit:"",tradeId:"",reason:"",desc:"",cost:"",notes:""})
  const [err,setErr] = useState("")
  const [saving,setSaving] = useState(false)
  const upd  = (k,v) => setF(x=>({...x,[k]:v}))
  const proj = projects.find(p=>p.id===f.projId)
  const trySubmit = async () => {
    if(!f.projId)      return setErr("Please select a project.")
    if(!f.building)    return setErr("Please select a building.")
    if(!f.reason)      return setErr("Please select a reason.")
    if(!f.desc.trim()) return setErr("Please add a description.")
    if(f.cost===""||isNaN(parseFloat(f.cost))) return setErr("Please enter a cost (use 0 if none).")
    setErr(""); setSaving(true)
    await onSubmit(f)
    setSaving(false)
  }
  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
        <h1 style={{margin:0,...C,fontWeight:800,fontSize:26,color:"#0B1929"}}>New Change Order</h1>
        <span style={{background:"#F1F5F9",padding:"5px 10px",borderRadius:7,fontSize:11,color:"#64748B",...M}}>{new Date().toLocaleDateString("en-US",{month:"short",day:"numeric"})}</span>
      </div>
      <Crd style={{padding:20}}>
        <div style={{marginBottom:14}}><FL>Project</FL>
          <div style={{position:"relative"}}>
            <select value={f.projId} onChange={e=>upd("projId",e.target.value)} style={{...INP,paddingRight:28}}>
              <option value="">Select project…</option>
              {projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <span style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:"#94A3B8",fontSize:11}}>▾</span>
          </div>
        </div>
        {proj&&<div style={{marginBottom:14}}><FL>Building</FL>
          <div style={{position:"relative"}}>
            <select value={f.building} onChange={e=>upd("building",e.target.value)} style={{...INP,paddingRight:28}}>
              <option value="">Select building…</option>
              {proj.buildings.map(b=><option key={b.id} value={b.name}>{b.name}</option>)}
            </select>
            <span style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:"#94A3B8",fontSize:11}}>▾</span>
          </div>
        </div>}
        {f.building&&<div style={{marginBottom:14}}><FL>Unit Number — optional</FL>
          <input type="text" value={f.unit} onChange={e=>upd("unit",e.target.value)}
            placeholder="e.g. 401, 2B, Common Area…" style={INP}/>
        </div>}
        <div style={{marginBottom:14}}><FL>Trade</FL>
          <div style={{position:"relative"}}>
            <select value={f.tradeId} onChange={e=>upd("tradeId",e.target.value)} style={{...INP,paddingRight:28}}>
              <option value="">Select trade…</option>
              {PHASE_GROUPS.map(g=><optgroup key={g.id} label={g.label}>
                {g.trades.map(t=><option key={t.id} value={t.id}>{t.id} — {t.name}</option>)}
              </optgroup>)}
            </select>
            <span style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:"#94A3B8",fontSize:11}}>▾</span>
          </div>
        </div>
        <div style={{marginBottom:14}}><FL>Reason</FL>
          <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
            {CO_REASONS.map(r=>(
              <button key={r} onClick={()=>upd("reason",r)} style={{padding:"7px 12px",borderRadius:20,
                border:`2px solid ${f.reason===r?"#7C3AED":"#E2E8F0"}`,
                background:f.reason===r?"#F5F3FF":"#fff",color:f.reason===r?"#7C3AED":"#94A3B8",
                fontSize:12,fontWeight:700,cursor:"pointer",...C}}>{r}</button>
            ))}
          </div>
        </div>
        <div style={{marginBottom:14}}><FL>Description</FL>
          <textarea value={f.desc} onChange={e=>upd("desc",e.target.value)} placeholder="Describe the change…"
            style={{...INP,resize:"vertical",minHeight:80,lineHeight:1.6}}/>
        </div>
        <div style={{marginBottom:14}}><FL>Cost Impact ($)</FL>
          <div style={{position:"relative"}}>
            <span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",color:"#64748B",...M,fontSize:13}}>$</span>
            <input type="number" value={f.cost} onChange={e=>upd("cost",e.target.value)} placeholder="0.00" style={{...INP,paddingLeft:24}}/>
          </div>
        </div>
        <div><FL>Notes — optional</FL>
          <textarea value={f.notes} onChange={e=>upd("notes",e.target.value)} placeholder="Any context…"
            style={{...INP,resize:"vertical",minHeight:56,lineHeight:1.6}}/>
        </div>
      </Crd>
      <div style={{display:"flex",gap:10,marginTop:16}}>
        <Btn v="secondary" style={{flex:1}} onClick={onCancel}>Cancel</Btn>
        <Btn v="primary"   style={{flex:2}} onClick={trySubmit}>{saving?"Creating…":"Create CO →"}</Btn>
      </div>
      {err&&<div style={{marginTop:10,background:"#FEE2E2",borderRadius:8,padding:"10px 14px",fontSize:13,...M,color:"#B91C1C",textAlign:"center"}}>{err}</div>}
    </div>
  )
}

// ── REPORTS ───────────────────────────────────────────────────────────────────
function ReportsPage({projects,logs,cos}) {
  const [sel,setSel]     = useState(projects[0].id)
  const [report,setReport] = useState(null)
  const [gen,setGen]     = useState(false)
  const proj   = projects.find(p=>p.id===sel)
  const rLogs  = logs.filter(l=>l.project_name===proj?.name)
  const rCos   = cos.filter(c=>c.project_id===sel)
  const go     = () => { setGen(true); setTimeout(()=>{setGen(false);setReport({pid:sel,date:new Date().toLocaleDateString()})},900) }
  return (
    <div>
      <Crd style={{padding:20,marginBottom:16}}>
        <div style={{fontSize:11,fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase",color:"#94A3B8",...C,marginBottom:14}}>Generate Report</div>
        <div style={{position:"relative",marginBottom:14}}>
          <select value={sel} onChange={e=>setSel(e.target.value)} style={{...INP,paddingRight:28}}>
            {projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <span style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:"#94A3B8",fontSize:11}}>▾</span>
        </div>
        <Btn onClick={go} style={{width:"100%"}} v="primary">{gen?"⏳ Generating…":"📄 Generate Report"}</Btn>
      </Crd>
      {report&&proj&&(
        <Crd style={{padding:20}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14,paddingBottom:14,borderBottom:`2px solid ${proj.color}`}}>
            <div>
              <div style={{fontWeight:800,fontSize:22,...C,color:"#0B1929"}}>{proj.name}</div>
              <div style={{fontSize:10,...M,color:"#94A3B8",marginTop:2}}>{proj.buildings.length} buildings · {report.date}</div>
            </div>
            <Btn v="secondary" sm onClick={()=>window.print()}>⬇ Print</Btn>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:16}}>
            {[
              {l:"Buildings",v:proj.buildings.length,c:"#1E293B"},
              {l:"Active",   v:proj.buildings.filter(b=>b.status==="on_track").length,c:"#15803D"},
              {l:"Issues",   v:rLogs.filter(l=>l.status==="open").length,c:"#B91C1C"},
              {l:"Avg %",    v:Math.round(proj.buildings.reduce((s,b)=>s+calcPct(b.tradeMap),0)/proj.buildings.length)+"%",c:proj.color},
            ].map(m=>(
              <div key={m.l} style={{background:"#F8FAFC",borderRadius:9,padding:"10px 6px",textAlign:"center"}}>
                <div style={{fontSize:18,fontWeight:800,...C,color:m.c}}>{m.v}</div>
                <div style={{fontSize:9,...M,color:"#94A3B8",textTransform:"uppercase",letterSpacing:"0.06em"}}>{m.l}</div>
              </div>
            ))}
          </div>
          <div style={{overflowX:"auto",marginBottom:16}}>
            <div style={{fontSize:10,fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase",color:"#64748B",...C,marginBottom:8}}>Building Status</div>
            <table style={{width:"100%",borderCollapse:"collapse",minWidth:300}}>
              <thead><tr style={{background:"#0B1929"}}>{["Building","Active Trade","Status","%"].map(h=><th key={h} style={{padding:"8px",textAlign:"left",color:"#64748B",...C,fontWeight:600,fontSize:9}}>{h}</th>)}</tr></thead>
              <tbody>{proj.buildings.map((b,i)=>{
                const pct=calcPct(b.tradeMap); const at=activeTradeObj(b.tradeMap); const bs=BS[b.status]||BS.not_started
                return <tr key={b.id} style={{background:i%2===0?"#fff":"#F8FAFC"}}>
                  <td style={{padding:"7px 8px",borderBottom:"1px solid #F1F5F9",fontWeight:700,fontSize:13,...C,color:"#0B1929"}}>{b.name}</td>
                  <td style={{padding:"7px 8px",borderBottom:"1px solid #F1F5F9",...M,fontSize:9,color:"#64748B",maxWidth:100,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{at?at.name:"Not started"}</td>
                  <td style={{padding:"7px 8px",borderBottom:"1px solid #F1F5F9"}}><Bdg c={bs}>{bs.label}</Bdg></td>
                  <td style={{padding:"7px 8px",borderBottom:"1px solid #F1F5F9",...M,fontSize:12,fontWeight:700,color:"#1E293B"}}>{pct}%</td>
                </tr>
              })}</tbody>
            </table>
          </div>
          {rCos.length>0&&<>
            <div style={{fontSize:10,fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase",color:"#64748B",...C,marginBottom:8}}>Change Orders — {fmt2(rCos.filter(c=>c.status==="approved").reduce((s,c)=>s+Number(c.cost),0))} approved</div>
            {rCos.map((co,i)=>{const cs=CO_STATUS[co.status]||CO_STATUS.draft;return <div key={co.id} style={{padding:"8px 0",borderBottom:i<rCos.length-1?"1px solid #F1F5F9":"none",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div><div style={{fontWeight:700,fontSize:13,...C,color:"#0B1929"}}>{co.id} · {co.building}{co.unit?` · ${co.unit}`:""}</div><div style={{fontSize:10,...M,color:"#64748B"}}>{co.reason} · {co.description.slice(0,60)}</div></div>
              <div style={{textAlign:"right",flexShrink:0,marginLeft:8}}><div style={{fontSize:13,fontWeight:800,...C,color:"#1E293B"}}>+{fmt2(co.cost)}</div><Bdg c={cs}>{cs.label}</Bdg></div>
            </div>})}
          </>}
        </Crd>
      )}
    </div>
  )
}
const fmt2 = n => "$"+Number(n).toLocaleString()

// ── ALERTS ────────────────────────────────────────────────────────────────────
const ALC = {critical:{bg:"#FEE2E2",icon:"🔴"},warning:{bg:"#FEF3C7",icon:"🟡"},info:{bg:"#DBEAFE",icon:"ℹ️"},success:{bg:"#DCFCE7",icon:"✅"}}
function AlertsPage({alerts,setAlerts}) {
  const unread = alerts.filter(a=>!a.read).length
  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <span style={{fontSize:11,fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase",color:"#94A3B8",...C}}>Notifications</span>
          {unread>0&&<span style={{background:"#EF4444",color:"#fff",fontSize:9,fontWeight:700,padding:"1px 6px",borderRadius:99,...M}}>{unread}</span>}
        </div>
        {unread>0&&<button onClick={()=>setAlerts(a=>a.map(x=>({...x,read:true})))} style={{background:"none",border:"none",color:"#1755E8",cursor:"pointer",fontSize:12,...M}}>Mark all read</button>}
      </div>
      {alerts.map(a=>{
        const ac=ALC[a.type]||ALC.info
        return <div key={a.id} onClick={()=>setAlerts(x=>x.map(y=>y.id===a.id?{...y,read:true}:y))}
          style={{background:a.read?"#fff":"#F0F5FF",border:`1px solid ${a.read?"#E8ECF0":"#BFCFF7"}`,borderRadius:12,padding:"14px 16px",marginBottom:10,cursor:"pointer",position:"relative"}}>
          {!a.read&&<div style={{position:"absolute",top:14,right:14,width:8,height:8,background:"#1755E8",borderRadius:"50%"}}/>}
          <div style={{display:"flex",gap:10,alignItems:"flex-start"}}>
            <div style={{width:34,height:34,background:ac.bg,borderRadius:9,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,flexShrink:0}}>{ac.icon}</div>
            <div style={{flex:1}}>
              <div style={{fontWeight:700,fontSize:15,color:"#0B1929",...C,marginBottom:3}}>{a.title}</div>
              <div style={{fontSize:12,color:"#64748B",...M,marginBottom:4,lineHeight:1.5}}>{a.desc}</div>
              <div style={{fontSize:10,color:"#94A3B8",...M}}>{a.time}</div>
            </div>
          </div>
        </div>
      })}
    </div>
  )
}

// ── ROOT APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const [role,setRole]               = useState(null)
  const [page,setPage]               = useState("dashboard")
  const [selBldgId,setSelBldgId]     = useState(null)
  const [activeProjId,setActiveProjId] = useState(null)
  const [projects,setProjects]       = useState(null)   // loaded from Supabase
  const [logs,setLogs]               = useState([])
  const [cos,setCos]                 = useState([])
  const [alerts,setAlerts]           = useState([])
  const [newLog,setNewLog]           = useState(false)
  const [loadError,setLoadError]     = useState(null)

  // ── Load fonts ─────────────────────────────────────
  useEffect(()=>{
    const l = document.createElement("link")
    l.rel  = "stylesheet"
    l.href = "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700;800&family=DM+Mono:wght@400;500&display=swap"
    document.head.appendChild(l)
    document.body.style.cssText = "margin:0;padding:0;-webkit-font-smoothing:antialiased;background:#F1F5F9"
  },[])

  // ── Load all data from Supabase on mount ───────────
  useEffect(()=>{
    if(!role) return
    loadAll()
  },[role])

  const loadAll = async () => {
    try {
      // Load buildings
      const {data:bRows,error:bErr} = await supabase.from("buildings").select("*")
      if(bErr) throw bErr

      // Load trade updates
      const {data:tRows,error:tErr} = await supabase.from("trade_updates").select("*")
      if(tErr) throw tErr

      // Load change orders
      const {data:cRows,error:cErr} = await supabase.from("change_orders").select("*").order("created_at",{ascending:false})
      if(cErr) throw cErr

      // Load issue logs
      const {data:lRows,error:lErr} = await supabase.from("issue_logs").select("*").order("created_at",{ascending:false})
      if(lErr) throw lErr

      // Build tradeMap per building from trade_updates rows
      const tradesByBuilding = {}
      tRows.forEach(row=>{
        if(!tradesByBuilding[row.building_id]) tradesByBuilding[row.building_id] = {}
        tradesByBuilding[row.building_id][row.trade_id] = {st:row.status, date:row.trade_date}
      })

      // Merge into PROJECTS structure
      const loaded = PROJECTS.map(proj=>({
        ...proj,
        buildings: proj.buildings.map(b=>{
          const row = bRows.find(r=>r.id===b.id)
          const delta = tradesByBuilding[b.id]||{}
          const tradeMap = Object.fromEntries(
            ALL_TRADES.map(t=>[t.id, delta[t.id]||{st:"not_started",date:""}])
          )
          return {
            ...b,
            status: row?.status||"not_started",
            note:   row?.note||"",
            tradeMap,
          }
        })
      }))

      setProjects(loaded)
      setCos(cRows||[])
      setLogs(lRows||[])
    } catch(err) {
      setLoadError(String(err?.message||err))
    }
  }

  // ── Save building status/note + all changed trades ─
  const handleUpdate = async (projId, bldgId, patch) => {
    // Update building row
    const {error:bErr} = await supabase.from("buildings").update({
      status: patch.status,
      note:   patch.note,
      updated_at: new Date().toISOString(),
    }).eq("id",bldgId)
    if(bErr){ alert("Save failed: "+bErr.message); return }

    // Upsert changed trade rows (only non-default)
    const upserts = []
    Object.entries(patch.tradeMap).forEach(([tid,entry])=>{
      const st = getTSt(entry); const dt = getTDate(entry)
      if(st!=="not_started"||dt!=="") {
        upserts.push({building_id:bldgId, trade_id:tid, status:st, trade_date:dt, updated_at:new Date().toISOString()})
      }
    })

    // Delete trades that are now back to not_started
    const notStartedIds = Object.entries(patch.tradeMap)
      .filter(([,v])=>getTSt(v)==="not_started"&&getTDate(v)==="")
      .map(([tid])=>tid)

    if(upserts.length>0) {
      const {error:uErr} = await supabase.from("trade_updates").upsert(upserts,{onConflict:"building_id,trade_id"})
      if(uErr){ alert("Trade save failed: "+uErr.message); return }
    }
    if(notStartedIds.length>0) {
      await supabase.from("trade_updates").delete()
        .eq("building_id",bldgId)
        .in("trade_id",notStartedIds)
    }

    // Update local state
    setProjects(ps=>ps.map(p=>p.id!==projId?p:{
      ...p, buildings:p.buildings.map(b=>b.id!==bldgId?b:{...b,...patch})
    }))
    setAlerts(a=>[{id:Date.now(),time:"Just now",title:"Saved ✓",desc:`${bldgId} — trades & status updated`,type:"success",read:false},...a])
  }

  // ── Add new change order ───────────────────────────
  const handleAddCo = async (f) => {
    const proj = PROJECTS.find(p=>p.id===f.projId)
    const td   = ALL_TRADES.find(t=>t.id===f.tradeId)
    const id   = "CO-"+String(Date.now()).slice(-6)
    const row  = {
      id, project_id:f.projId, project_name:proj?.name||"",
      building:f.building, unit:f.unit||"",
      trade: td?`${td.id} — ${td.name}`:"",
      reason:f.reason, description:f.desc,
      cost:parseFloat(f.cost)||0, status:"draft",
      requested_by:"Admin", approved_by:"", notes:f.notes||"",
      co_date:new Date().toLocaleDateString("en-US",{month:"short",day:"numeric"}),
    }
    const {error} = await supabase.from("change_orders").insert(row)
    if(error){ alert("Failed to create CO: "+error.message); return }
    setCos(c=>[row,...c])
  }

  // ── Update change order status ─────────────────────
  const handleUpdateCo = async (id, updates) => {
    const {error} = await supabase.from("change_orders").update(updates).eq("id",id)
    if(error){ alert("Failed to update CO: "+error.message); return }
    setCos(c=>c.map(x=>x.id!==id?x:{...x,...updates}))
  }

  // ── Delete change order ────────────────────────────
  const handleDeleteCo = async (id) => {
    const {error} = await supabase.from("change_orders").delete().eq("id",id)
    if(error){ alert("Failed to delete CO: "+error.message); return }
    setCos(c=>c.filter(x=>x.id!==id))
  }

  // ── Add new issue log ──────────────────────────────
  const handleAddLog = async (f) => {
    const proj = PROJECTS.find(p=>p.id===f.projId)
    const td   = ALL_TRADES.find(t=>t.id===f.tradeId)
    const row  = {
      project_name:proj?.name||"", building:f.building,
      trade:td?`${td.id} — ${td.name}`:"",
      issue_type:f.type, description:f.desc,
      severity:f.sev, status:"open", filed_by:"Admin",
      log_date:new Date().toLocaleDateString("en-US",{month:"short",day:"numeric"}),
    }
    const {data,error} = await supabase.from("issue_logs").insert(row).select()
    if(error){ alert("Failed to log issue: "+error.message); return }
    setLogs(l=>[data[0],...l])
  }

  // ── Loading / error states ─────────────────────────
  if(!role) return <LoginPage onLogin={r=>{setRole(r)}}/>

  if(loadError) return (
    <div style={{minHeight:"100vh",background:"#0B1929",display:"flex",flexDirection:"column",
      alignItems:"center",justifyContent:"center",padding:24,gap:16}}>
      <div style={{fontSize:40}}>⚠️</div>
      <div style={{...C,fontWeight:800,fontSize:22,color:"#fff"}}>Database Connection Error</div>
      <div style={{fontSize:12,...M,color:"#EF4444",background:"#2D1515",padding:16,borderRadius:10,maxWidth:340,wordBreak:"break-all"}}>{loadError}</div>
      <div style={{fontSize:11,...M,color:"#3B5268",textAlign:"center",maxWidth:300}}>Check your .env file — make sure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are correct.</div>
      <button onClick={()=>{setLoadError(null);loadAll()}} style={{background:"#1755E8",border:"none",color:"#fff",padding:"12px 24px",borderRadius:10,...C,fontWeight:700,fontSize:15,cursor:"pointer"}}>Retry</button>
    </div>
  )

  if(!projects) return (
    <div style={{minHeight:"100vh",background:"#0B1929",display:"flex",flexDirection:"column",
      alignItems:"center",justifyContent:"center",gap:16}}>
      <div style={{fontSize:40}}>🏗</div>
      <div style={{...C,fontWeight:800,fontSize:28,color:"#fff",letterSpacing:"0.06em"}}>
        CONSTRUCT<span style={{color:"#1755E8"}}>OS</span>
      </div>
      <div style={{fontSize:11,...M,color:"#3B5268",letterSpacing:"0.1em"}}>Loading from database…</div>
      <div style={{width:40,height:3,background:"#1755E8",borderRadius:99,animation:"pulse 1s infinite"}}/>
      <style>{`@keyframes pulse{0%,100%{opacity:.3}50%{opacity:1}}`}</style>
    </div>
  )

  const allBldgs  = projects.flatMap(p=>p.buildings.map(b=>({...b,projectId:p.id})))
  const selBldg   = allBldgs.find(b=>b.id===selBldgId)
  const selProj   = selBldg ? projects.find(p=>p.id===selBldg.projectId) : null
  const unread    = alerts.filter(a=>!a.read).length
  const openLogs  = logs.filter(l=>l.status==="open").length
  const canEdit   = role==="admin"||role==="sub"
  const pendingCos = cos.filter(c=>c.status==="pending").length

  const navItems = role==="viewer"
    ?[{id:"dashboard",label:"Overview",icon:"📊"},{id:"schedule",label:"Schedule",icon:"📅"},{id:"reports",label:"Reports",icon:"📄"}]
    :[
      {id:"dashboard",label:"Projects",icon:"🏗"},
      {id:"schedule", label:"Schedule",icon:"📅"},
      {id:"logs",     label:"Issues",  icon:"📋",badge:openLogs},
      {id:"cos",      label:"Changes", icon:"📝",badge:pendingCos||undefined},
      {id:"alerts",   label:"Alerts",  icon:"🔔",badge:unread},
    ]

  const curPage  = newLog?"newlog":selBldgId?"building":page
  const titles   = {dashboard:"Projects",schedule:"Schedule",logs:"Issues",reports:"Reports",alerts:"Alerts",newlog:"Log Issue",building:selBldg?.name||"",cos:"Change Orders"}

  return (
    <div style={{fontFamily:"'Barlow Condensed',sans-serif",background:"#F1F5F9",minHeight:"100vh",maxWidth:480,margin:"0 auto"}}>
      {/* HEADER */}
      <div style={{position:"sticky",top:0,zIndex:200,background:"#0B1929",padding:"12px 16px",
        display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:"1px solid #152438"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,minWidth:0,flex:1}}>
          <span style={{...C,fontWeight:800,fontSize:18,color:"#fff",letterSpacing:"0.06em",flexShrink:0}}>
            CONSTRUCT<span style={{color:"#1755E8"}}>OS</span>
          </span>
          <span style={{width:1,height:14,background:"#1E3555",display:"inline-block",flexShrink:0}}/>
          <span style={{fontSize:13,...C,fontWeight:600,color:"#94A3B8",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{titles[curPage]||""}</span>
        </div>
        <div style={{display:"flex",gap:6,alignItems:"center",flexShrink:0}}>
          {canEdit&&!newLog&&!selBldgId&&(
            <button onClick={()=>setNewLog(true)} style={{background:"#1755E8",border:"none",color:"#fff",
              padding:"6px 14px",borderRadius:8,...C,fontWeight:700,fontSize:13,cursor:"pointer"}}>+ Log</button>
          )}
          <button onClick={()=>{setRole(null);setPage("dashboard");setSelBldgId(null);setActiveProjId(null);setNewLog(false);setProjects(null);setLogs([]);setCos([])}}
            style={{background:"#1E3555",border:"none",color:"#64748B",padding:"6px 8px",borderRadius:7,...M,fontSize:10,cursor:"pointer"}}>
            {role==="admin"?"Admin":role==="sub"?"Field":"View"} ↩
          </button>
        </div>
      </div>

      {/* CONTENT */}
      <div style={{padding:"20px 16px",paddingBottom:100}}>
        {curPage==="newlog"&&(
          <NewLogPage projects={projects} onSubmit={async f=>{await handleAddLog(f);setNewLog(false);setPage("logs")}} onCancel={()=>setNewLog(false)}/>
        )}
        {curPage==="building"&&selBldg&&selProj&&(
          <BuildingDetail building={selBldg} proj={selProj} onBack={()=>setSelBldgId(null)} onUpdate={handleUpdate} canEdit={canEdit} toast={()=>{}}/>
        )}
        {curPage==="dashboard"&&<DashboardPage projects={projects} onBuildingSelect={id=>setSelBldgId(id)} activeProject={activeProjId} setActiveProject={setActiveProjId}/>}
        {curPage==="schedule" &&<SchedulePage projects={projects}/>}
        {curPage==="logs"     &&<LogsPage logs={logs} projects={projects}/>}
        {curPage==="cos"      &&<ChangeOrdersPage cos={cos} projects={projects} onAddCo={handleAddCo} onUpdateCo={handleUpdateCo} onDeleteCo={handleDeleteCo}/>}
        {curPage==="reports"  &&<ReportsPage projects={projects} logs={logs} cos={cos}/>}
        {curPage==="alerts"   &&<AlertsPage alerts={alerts} setAlerts={setAlerts}/>}
      </div>

      {/* BOTTOM NAV */}
      {!newLog&&!selBldgId&&(
        <div style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:480,
          background:"#fff",borderTop:"1px solid #E2E8F0",display:"flex",padding:"8px 0 14px",zIndex:200,
          boxShadow:"0 -4px 24px rgba(0,0,0,.07)"}}>
          {navItems.map(item=>(
            <button key={item.id} onClick={()=>setPage(item.id)} style={{flex:1,border:"none",background:"none",
              cursor:"pointer",padding:"4px 2px",display:"flex",flexDirection:"column",alignItems:"center",gap:2,position:"relative"}}>
              <span style={{fontSize:navItems.length>4?18:20,lineHeight:1}}>{item.icon}</span>
              <span style={{fontSize:8,...C,fontWeight:page===item.id?700:500,letterSpacing:"0.06em",
                textTransform:"uppercase",color:page===item.id?"#1755E8":"#94A3B8",lineHeight:1}}>{item.label}</span>
              {(item.badge||0)>0&&<span style={{position:"absolute",top:0,right:"calc(50% - 20px)",background:"#EF4444",
                color:"#fff",fontSize:8,fontWeight:700,padding:"1px 5px",borderRadius:99,...M}}>{item.badge}</span>}
              {page===item.id&&<div style={{width:4,height:4,borderRadius:"50%",background:"#1755E8",marginTop:1}}/>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
