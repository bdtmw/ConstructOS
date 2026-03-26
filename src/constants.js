// ── 62 TRADES IN 11 PHASE GROUPS ─────────────────────────────────────────────
export const PHASE_GROUPS = [
  { id:"PH1",  label:"Foundation & Underground",        short:"Foundation",   color:"#7C3AED", bg:"#F5F3FF",
    trades:[{id:"T01",name:"Dig Foundation"},{id:"T02",name:"Footings"},{id:"T03",name:"Frost Walls"},{id:"T04",name:"Waterproof Dropped Footings"},{id:"T05",name:"Water / Sewer Trench"},{id:"T06",name:"Deep Underground Plumbing"},{id:"T07",name:"Backfill Foundation"}]},
  { id:"PH2",  label:"Foundation Walls & Slab",         short:"Walls & Slab", color:"#6D28D9", bg:"#EDE9FE",
    trades:[{id:"T08",name:"Back Foundation Walls"},{id:"T09",name:"Front Foundation Walls"},{id:"T10",name:"Underground Plumbing"},{id:"T11",name:"Backfill & Prep Slab"},{id:"T12",name:"Pour Slab"},{id:"T13",name:"Waterproof Foundation Walls"},{id:"T14",name:"Backfill Around Building"}]},
  { id:"PH3",  label:"Framing",                         short:"Framing",      color:"#B45309", bg:"#FEF3C7",
    trades:[{id:"T15",name:"Frame Basement"},{id:"T16",name:"Frame 1st Floor"},{id:"T17",name:"Steel Beams & Columns"},{id:"T18",name:"Frame 2nd Floor"},{id:"T19",name:"Frame 3rd Floor"},{id:"T20",name:"Frame 4th Floor"}]},
  { id:"PH4",  label:"Roof, Windows & Close-In",        short:"Roof/Windows", color:"#0369A1", bg:"#E0F2FE",
    trades:[{id:"T21",name:"Roof — Sheeting / Chimney / Shingles"},{id:"T22",name:"Windows / Stairs / Doors / Clean"}]},
  { id:"PH5",  label:"Rough-In",                        short:"Rough-In",     color:"#0F766E", bg:"#CCFBF1",
    trades:[{id:"T23",name:"Standpipe"},{id:"T24",name:"Electrical — Boxes & High-Hats"},{id:"T25",name:"HVAC Rough-In"},{id:"T26",name:"Plumbing — Waste Lines"},{id:"T27",name:"Electrical — Rough-In"},{id:"T28",name:"Plumbing — Gas / Heat / Water"},{id:"T29",name:"Sprinkler Rough-In"},{id:"T30",name:"Low Voltage"},{id:"T31",name:"Elevators"}]},
  { id:"PH6",  label:"Exterior, Siding & Inspections",  short:"Exterior",     color:"#BE185D", bg:"#FCE7F3",
    trades:[{id:"T32",name:"Siding"},{id:"T33",name:"Decks"},{id:"T34",name:"Steel for Decks"},{id:"T35",name:"Gutters"},{id:"T36",name:"Building Clean"},{id:"T37",name:"Walk-Through & Punch List #1"},{id:"T38",name:"Fire Stopping & Inspection"}]},
  { id:"PH7",  label:"Insulation, Sheetrock & Spackle", short:"Insulation",   color:"#1D4ED8", bg:"#DBEAFE",
    trades:[{id:"T39",name:"Insulation"},{id:"T40",name:"3D Documentation"},{id:"T41",name:"Insulation Inspection"},{id:"T42",name:"Sheetrock Delivery"},{id:"T43",name:"Sheetrock Installation"},{id:"T44",name:"Spackle"},{id:"T45",name:"Broom Cleaning"}]},
  { id:"PH8",  label:"Flooring",                        short:"Flooring",     color:"#15803D", bg:"#DCFCE7",
    trades:[{id:"T46",name:"Hardwood Flooring"},{id:"T47",name:"Tile Installation"}]},
  { id:"PH9",  label:"MEP Finishes",                    short:"MEP",          color:"#0E7490", bg:"#CFFAFE",
    trades:[{id:"T48",name:"Boilers & Water Meters"},{id:"T49",name:"AC Grills / Thermostats / Switches"}]},
  { id:"PH10", label:"Trim, Kitchens & Countertops",    short:"Kitchens",     color:"#92400E", bg:"#FEF9C7",
    trades:[{id:"T50",name:"Trimming"},{id:"T51",name:"Kitchen Delivery & Installation"},{id:"T52",name:"Granite / Countertops"},{id:"T53",name:"Wall Tiles"},{id:"T54",name:"Interior Railings & Handrails"}]},
  { id:"PH11", label:"Paint & Final Finishes",          short:"Paint/Final",  color:"#DC2626", bg:"#FEE2E2",
    trades:[{id:"T55",name:"Walk-Through & Clean Before Paint"},{id:"T56",name:"Exterior Railings"},{id:"T57",name:"Landscaping"},{id:"T58",name:"Paint"},{id:"T59",name:"Hardware — Handles / Locks / Stoppers"},{id:"T60",name:"Sinks & Toilets"},{id:"T61",name:"Final Cleaning"},{id:"T62",name:"Unit Numbers & Directional Signage"}]},
]

export const ALL_TRADES = PHASE_GROUPS.flatMap(g => g.trades)

// ── PROJECTS & BUILDINGS ──────────────────────────────────────────────────────
// These are the 6 real projects with 37 buildings.
// status and tradeMap are loaded live from Supabase — these are just the names/IDs.
export const PROJECTS = [
  { id:"vmg3",    name:"VMG Phase 3",      color:"#1755E8", bg:"#EEF3FF",
    buildings:[
      {id:"vmg3-53",name:"Lot 53"}, {id:"vmg3-54",name:"Lot 54"}, {id:"vmg3-34",name:"Lot 34"},
      {id:"vmg3-60",name:"Lot 60"}, {id:"vmg3-56",name:"Lot 56"}, {id:"vmg3-59",name:"Lot 59"},
      {id:"vmg3-55",name:"Lot 55"}, {id:"vmg3-52",name:"Lot 52"}, {id:"vmg3-57",name:"Lot 57"},
      {id:"vmg3-58",name:"Lot 58"}, {id:"vmg3-49",name:"Lot 49"}, {id:"vmg3-50",name:"Lot 50"},
      {id:"vmg3-51",name:"Lot 51"},
    ]},
  { id:"vanburen", name:"33 Van Buren",      color:"#0F766E", bg:"#CCFBF1",
    buildings:[{id:"vb-main",name:"Main Building"}]},
  { id:"shinev",   name:"Shinev Estates",    color:"#7C3AED", bg:"#F5F3FF",
    buildings:[{id:"sh-1",name:"Building 1"},{id:"sh-2",name:"Building 2"},{id:"sh-3",name:"Building 3"}]},
  { id:"viznitz",  name:"Viznitz",           color:"#BE185D", bg:"#FCE7F3",
    buildings:["C1","C2","C3","C4","B1","B2","B3","B4","B5","B6","B7","D1","D2","D3","D4","A1","A2","A3"]
      .map(n=>({id:`vz-${n.toLowerCase()}`,name:n}))},
  { id:"cr105",    name:"483 County Rt 105", color:"#B45309", bg:"#FEF3C7",
    buildings:[{id:"cr105-main",name:"Main Building"}]},
  { id:"lonepine", name:"2 Lone Pine Dr",    color:"#15803D", bg:"#DCFCE7",
    buildings:[{id:"lp-main",name:"Main Building"}]},
]

// ── PASSWORDS ─────────────────────────────────────────────────────────────────
export const ROLES = {
  admin:  { password:"Admin2025!",  label:"Admin",         sub:"Full Access · Edit Everything",      icon:"🏢" },
  sub:    { password:"Field2025!",  label:"Subcontractor", sub:"Field Access · Update Your Trades",  icon:"🔨" },
  viewer: { password:"View2025!",   label:"Viewer",        sub:"Read-Only · Progress Dashboard",     icon:"📊" },
}

// ── STATUS COLORS ─────────────────────────────────────────────────────────────
export const BS = {
  on_track:    { label:"On Track",    dot:"#22C55E", bg:"#DCFCE7", text:"#15803D" },
  attention:   { label:"Attention",   dot:"#EAB308", bg:"#FEF9C3", text:"#B45309" },
  delayed:     { label:"Delayed",     dot:"#EF4444", bg:"#FEE2E2", text:"#B91C1C" },
  not_started: { label:"Not Started", dot:"#CBD5E1", bg:"#F1F5F9", text:"#64748B" },
}

export const TS = {
  done:        { label:"Done",        color:"#15803D", bg:"#DCFCE7", dot:"#22C55E", short:"✓" },
  in_progress: { label:"In Progress", color:"#1D4ED8", bg:"#DBEAFE", dot:"#3B82F6", short:"●" },
  not_started: { label:"Not Started", color:"#94A3B8", bg:"#F1F5F9", dot:"#CBD5E1", short:"—" },
  blocked:     { label:"Blocked",     color:"#B91C1C", bg:"#FEE2E2", dot:"#EF4444", short:"✕" },
}

export const SEV = {
  critical: { bg:"#FEE2E2", text:"#B91C1C", label:"Critical" },
  medium:   { bg:"#FEF3C7", text:"#B45309", label:"Medium"   },
  minor:    { bg:"#DCFCE7", text:"#15803D", label:"Minor"    },
}

export const CO_STATUS = {
  draft:    { label:"Draft",    color:"#64748B", bg:"#F1F5F9", dot:"#94A3B8" },
  pending:  { label:"Pending",  color:"#B45309", bg:"#FEF9C3", dot:"#EAB308" },
  approved: { label:"Approved", color:"#15803D", bg:"#DCFCE7", dot:"#22C55E" },
  rejected: { label:"Rejected", color:"#B91C1C", bg:"#FEE2E2", dot:"#EF4444" },
}

export const CO_REASONS = [
  "Owner Request","Design Change","Unforeseen Condition",
  "Code Requirement","Error / Omission","Material Substitution","Site Condition",
]

// ── HELPERS ───────────────────────────────────────────────────────────────────
export const getTSt   = entry => typeof entry==="string" ? entry : (entry?.st  || "not_started")
export const getTDate = entry => typeof entry==="string" ? ""    : (entry?.date || "")
export const calcPct  = tm => Math.round((ALL_TRADES.filter(t => getTSt(tm[t.id])==="done").length / 62) * 100)
export const activeTradeObj = tm => ALL_TRADES.find(t => getTSt(tm[t.id])==="in_progress")

export const emptyTradeMap = () =>
  Object.fromEntries(ALL_TRADES.map(t => [t.id, { st:"not_started", date:"" }]))

export const todayStr = () =>
  new Date().toLocaleDateString("en-US", { month:"short", day:"numeric", year:"numeric" })
