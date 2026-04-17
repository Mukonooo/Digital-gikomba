import { useState, useEffect, useCallback } from "react";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// ── ⚙️  CONFIG — PASTE YOUR SUPABASE CREDENTIALS HERE ────────
const SUPABASE_URL = "https://mkuikvzuymkvsbfgcjww.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable__ngfMuGd6OSVbXmIGnnZ9g_zXIGhJd-";
// ─────────────────────────────────────────────────────────────

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const COMMISSION_RATE = 0.08;
const DELIVERY_ZONES = [
  { zone: "CBD / Gikomba area", fee: 100 },
  { zone: "Eastlands (Buruburu, Donholm, Umoja)", fee: 150 },
  { zone: "Westlands / Parklands", fee: 200 },
  { zone: "Ngong Road / Karen", fee: 250 },
  { zone: "Kasarani / Roysambu", fee: 200 },
  { zone: "Thika Road (Kahawa, Githurai)", fee: 250 },
  { zone: "Rongai / Ngong", fee: 350 },
];

// ── HELPERS ───────────────────────────────────────────────────
const fmt = (n) => `KES ${Number(n || 0).toLocaleString()}`;
const initials = (name = "") => name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
const avatarColors = ["#fde68a","#bfdbfe","#bbf7d0","#fecaca","#e9d5ff","#fed7aa"];
const avatarText   = ["#92400e","#1e3a5f","#14532d","#7f1d1d","#4c1d95","#7c2d12"];
const statusBg  = { active:"#dcfce7", pending:"#fef3c7", suspended:"#fee2e2", delivered:"#dcfce7", shipped:"#dbeafe", confirmed:"#ede9fe", cancelled:"#fee2e2" };
const statusClr = { active:"#14532d", pending:"#92400e", suspended:"#7f1d1d", delivered:"#14532d", shipped:"#1e3a5f", confirmed:"#4c1d95", cancelled:"#7f1d1d" };

// ── BASE COMPONENTS ───────────────────────────────────────────
const Badge = ({ status }) => (
  <span style={{ background: statusBg[status]||"#f3f4f6", color: statusClr[status]||"#374151", padding:"2px 10px", borderRadius:99, fontSize:11, fontWeight:600, textTransform:"capitalize", whiteSpace:"nowrap" }}>{status}</span>
);
const Avatar = ({ name="?", size=36 }) => {
  const i = (name.charCodeAt(0)||0) % avatarColors.length;
  return <div style={{ width:size, height:size, borderRadius:"50%", background:avatarColors[i], color:avatarText[i], display:"flex", alignItems:"center", justifyContent:"center", fontSize:size*0.34, fontWeight:700, flexShrink:0, fontFamily:"Georgia,serif" }}>{initials(name)}</div>;
};
const Metric = ({ label, value, sub, accent="#d97706" }) => (
  <div style={{ background:"#fff", border:"1px solid #e5e7eb", borderRadius:12, padding:"16px 20px", borderTop:`3px solid ${accent}` }}>
    <div style={{ fontSize:11, color:"#9ca3af", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:6 }}>{label}</div>
    <div style={{ fontSize:22, fontWeight:700, color:"#111827", fontFamily:"Georgia,serif" }}>{value}</div>
    {sub && <div style={{ fontSize:12, color:"#6b7280", marginTop:4 }}>{sub}</div>}
  </div>
);
const Spin = () => (
  <div style={{ display:"flex", alignItems:"center", justifyContent:"center", padding:"60px 0" }}>
    <div style={{ width:32, height:32, border:"3px solid #e5e7eb", borderTopColor:"#b45309", borderRadius:"50%", animation:"spin 0.8s linear infinite" }} />
    <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
  </div>
);
const Modal = ({ title, children, onClose }) => (
  <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.55)", zIndex:1000, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
    <div style={{ background:"#fff", borderRadius:16, width:"100%", maxWidth:480, maxHeight:"85vh", overflow:"auto", boxShadow:"0 25px 60px rgba(0,0,0,0.25)" }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"20px 24px 16px", borderBottom:"1px solid #f3f4f6" }}>
        <h3 style={{ fontFamily:"Georgia,serif", fontSize:18, fontWeight:700, color:"#111827" }}>{title}</h3>
        <button onClick={onClose} style={{ background:"none", border:"none", fontSize:22, cursor:"pointer", color:"#9ca3af", lineHeight:1 }}>×</button>
      </div>
      <div style={{ padding:24 }}>{children}</div>
    </div>
  </div>
);
const Inp = ({ label, value, onChange, type="text", placeholder, required, options, rows }) => (
  <div style={{ marginBottom:14 }}>
    <label style={{ display:"block", fontSize:11, fontWeight:700, color:"#374151", marginBottom:5, textTransform:"uppercase", letterSpacing:"0.06em" }}>{label}{required&&" *"}</label>
    {options ? (
      <select value={value} onChange={e=>onChange(e.target.value)} style={{ width:"100%", padding:"9px 12px", border:"1px solid #d1d5db", borderRadius:8, fontSize:14, color:"#111827", background:"#fff", boxSizing:"border-box" }}>
        <option value="">Select…</option>
        {options.map(o=><option key={o} value={o}>{o}</option>)}
      </select>
    ) : rows ? (
      <textarea value={value} onChange={e=>onChange(e.target.value)} rows={rows} placeholder={placeholder}
        style={{ width:"100%", padding:"9px 12px", border:"1px solid #d1d5db", borderRadius:8, fontSize:14, color:"#111827", fontFamily:"inherit", resize:"vertical", boxSizing:"border-box" }} />
    ) : (
      <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
        style={{ width:"100%", padding:"9px 12px", border:"1px solid #d1d5db", borderRadius:8, fontSize:14, color:"#111827", outline:"none", boxSizing:"border-box" }} />
    )}
  </div>
);
const Btn = ({ children, onClick, variant="primary", size="md", disabled, full }) => {
  const s = { primary:{background:"#b45309",color:"#fff",border:"none"}, secondary:{background:"#fff",color:"#374151",border:"1px solid #d1d5db"}, danger:{background:"#dc2626",color:"#fff",border:"none"}, ghost:{background:"transparent",color:"#b45309",border:"1px solid #b45309"} };
  const z = { sm:{padding:"5px 12px",fontSize:12}, md:{padding:"9px 18px",fontSize:13}, lg:{padding:"12px 24px",fontSize:15} };
  return <button onClick={onClick} disabled={disabled} style={{ ...s[variant], ...z[size], borderRadius:8, fontWeight:600, cursor:disabled?"not-allowed":"pointer", opacity:disabled?0.5:1, fontFamily:"inherit", width:full?"100%":"auto", transition:"opacity 0.15s" }}>{children}</button>;
};
const Toast = ({ msg }) => msg ? (
  <div style={{ position:"fixed", bottom:24, left:"50%", transform:"translateX(-50%)", background:"#111827", color:"#fff", padding:"12px 20px", borderRadius:10, fontSize:13, fontWeight:500, zIndex:2000, boxShadow:"0 8px 24px rgba(0,0,0,0.3)", whiteSpace:"nowrap" }}>✓ &nbsp;{msg}</div>
) : null;

function useToast() {
  const [msg, setMsg] = useState(null);
  const show = (m) => { setMsg(m); setTimeout(()=>setMsg(null), 2800); };
  return [msg, show];
}

// ══════════════════════════════════════════════════════════════
// ADMIN DASHBOARD
// ══════════════════════════════════════════════════════════════
function AdminDashboard() {
  const [view, setView]         = useState("overview");
  const [traders, setTraders]   = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showAdd, setShowAdd]   = useState(false);
  const [commRate, setCommRate] = useState(8);
  const [form, setForm]         = useState({ name:"", email:"", phone:"", category:"" });
  const [saving, setSaving]     = useState(false);
  const [toast, showToast]      = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    const [{ data: t }, { data: p }, { data: o }] = await Promise.all([
      supabase.from("traders").select("*").order("created_at", { ascending: false }),
      supabase.from("products").select("*"),
      supabase.from("orders").select("*").order("created_at", { ascending: false }),
    ]);
    setTraders(t || []);
    setProducts(p || []);
    setOrders(o || []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const addTrader = async () => {
    if (!form.name || !form.email || !form.phone || !form.category) { showToast("Please fill all fields"); return; }
    setSaving(true);
    const { error } = await supabase.from("traders").insert([{ name:form.name, email:form.email, phone:form.phone, category:form.category, status:"pending" }]);
    setSaving(false);
    if (error) { showToast("Error: " + error.message); return; }
    setForm({ name:"", email:"", phone:"", category:"" });
    setShowAdd(false);
    showToast(`${form.name} added — credentials sent via SMS`);
    load();
  };

  const toggleStatus = async (trader) => {
    const next = trader.status === "active" ? "suspended" : "active";
    await supabase.from("traders").update({ status: next }).eq("id", trader.id);
    showToast(`${trader.name} ${next}`);
    load();
  };

  const totalSales    = orders.filter(o=>o.status!=="cancelled").reduce((s,o)=>s+o.subtotal,0);
  const totalDelivery = orders.filter(o=>o.status!=="cancelled").reduce((s,o)=>s+o.delivery_fee,0);
  const myCommission  = Math.round(totalSales * commRate / 100);
  const totalRevenue  = myCommission + totalDelivery;
  const nav = ["overview","traders","orders","settings"];

  return (
    <div style={{ display:"flex", height:"100vh", fontFamily:"'DM Sans',sans-serif" }}>
      {/* Sidebar */}
      <div style={{ width:220, background:"#111827", display:"flex", flexDirection:"column", flexShrink:0 }}>
        <div style={{ padding:"24px 20px 20px", borderBottom:"1px solid #1f2937" }}>
          <div style={{ fontFamily:"Georgia,serif", fontSize:20, fontWeight:700, color:"#f59e0b" }}>Gikomba</div>
          <div style={{ fontSize:10, color:"#6b7280", marginTop:2, letterSpacing:"0.14em", textTransform:"uppercase" }}>Online · Admin</div>
        </div>
        <nav style={{ padding:"14px 10px", flex:1 }}>
          {nav.map(n=>(
            <button key={n} onClick={()=>setView(n)} style={{ display:"block", width:"100%", textAlign:"left", padding:"10px 12px", borderRadius:8, marginBottom:3, background:view===n?"#1f2937":"transparent", color:view===n?"#f59e0b":"#9ca3af", border:"none", cursor:"pointer", fontSize:13, fontWeight:view===n?600:400, textTransform:"capitalize", fontFamily:"inherit" }}>
              {n==="overview"?"📊":n==="traders"?"🏪":n==="orders"?"📦":"⚙️"}&nbsp;&nbsp;{n}
            </button>
          ))}
        </nav>
        <div style={{ padding:"14px 20px", borderTop:"1px solid #1f2937", fontSize:12, color:"#4b5563" }}>Admin · Owner</div>
      </div>

      {/* Main */}
      <div style={{ flex:1, overflow:"auto", background:"#f9fafb" }}>
        <div style={{ padding:"28px 32px" }}>
          <h1 style={{ fontFamily:"Georgia,serif", fontSize:26, fontWeight:700, color:"#111827", marginBottom:4 }}>
            {view==="overview"?"Dashboard":view==="traders"?"Manage Traders":view==="orders"?"All Orders":"Settings"}
          </h1>
          <p style={{ color:"#9ca3af", fontSize:13, marginBottom:28 }}>{new Date().toLocaleDateString("en-KE",{weekday:"long",year:"numeric",month:"long",day:"numeric"})}</p>

          {loading ? <Spin /> : <>

          {/* OVERVIEW */}
          {view==="overview" && (
            <>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:24 }}>
                <Metric label="Total Sales"     value={fmt(totalSales)}    sub={`${orders.length} orders`}         accent="#10b981" />
                <Metric label="My Commission"   value={fmt(myCommission)}  sub={`${commRate}% rate`}               accent="#b45309" />
                <Metric label="Delivery Revenue" value={fmt(totalDelivery)} sub="Platform-owned"                   accent="#6366f1" />
                <Metric label="Total Earnings"  value={fmt(totalRevenue)}  sub="Commission + delivery"            accent="#ec4899" />
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
                <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e5e7eb", padding:20 }}>
                  <h3 style={{ fontFamily:"Georgia,serif", fontSize:16, fontWeight:700, marginBottom:16, color:"#111827" }}>Active Traders</h3>
                  {traders.filter(t=>t.status==="active").sort((a,b)=>(b.sales||0)-(a.sales||0)).slice(0,5).map(t=>(
                    <div key={t.id} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12 }}>
                      <Avatar name={t.name} size={32} />
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:13, fontWeight:600, color:"#111827" }}>{t.name}</div>
                        <div style={{ fontSize:11, color:"#9ca3af" }}>{t.category}</div>
                      </div>
                      <Badge status={t.status} />
                    </div>
                  ))}
                </div>
                <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e5e7eb", padding:20 }}>
                  <h3 style={{ fontFamily:"Georgia,serif", fontSize:16, fontWeight:700, marginBottom:16, color:"#111827" }}>Recent Orders</h3>
                  {orders.slice(0,5).map(o=>(
                    <div key={o.id} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
                      <div>
                        <div style={{ fontSize:13, fontWeight:600, color:"#111827" }}>{o.customer_name}</div>
                        <div style={{ fontSize:11, color:"#9ca3af" }}>{o.created_at?.slice(0,10)} · {o.delivery_zone}</div>
                      </div>
                      <div style={{ textAlign:"right" }}>
                        <div style={{ fontSize:13, fontWeight:700, color:"#111827", marginBottom:3 }}>{fmt(o.total)}</div>
                        <Badge status={o.status} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* TRADERS */}
          {view==="traders" && (
            <>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
                <div style={{ display:"flex", gap:10 }}>
                  <div style={{ background:"#fff", border:"1px solid #e5e7eb", borderRadius:8, padding:"7px 14px", fontSize:13 }}>Active: <strong>{traders.filter(t=>t.status==="active").length}</strong></div>
                  <div style={{ background:"#fff", border:"1px solid #e5e7eb", borderRadius:8, padding:"7px 14px", fontSize:13 }}>Pending: <strong>{traders.filter(t=>t.status==="pending").length}</strong></div>
                </div>
                <Btn onClick={()=>setShowAdd(true)}>+ Add Trader</Btn>
              </div>
              <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e5e7eb", overflow:"hidden" }}>
                <table style={{ width:"100%", borderCollapse:"collapse" }}>
                  <thead><tr style={{ background:"#f9fafb" }}>
                    {["Trader","Category","Phone","Products","Status","Joined","Action"].map(h=>(
                      <th key={h} style={{ textAlign:"left", padding:"11px 16px", fontSize:11, fontWeight:700, color:"#6b7280", textTransform:"uppercase", letterSpacing:"0.06em", borderBottom:"1px solid #e5e7eb" }}>{h}</th>
                    ))}
                  </tr></thead>
                  <tbody>
                    {traders.map(t=>(
                      <tr key={t.id} style={{ borderBottom:"1px solid #f3f4f6" }}>
                        <td style={{ padding:"13px 16px" }}>
                          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                            <Avatar name={t.name} size={34} />
                            <div>
                              <div style={{ fontSize:13, fontWeight:600, color:"#111827" }}>{t.name}</div>
                              <div style={{ fontSize:11, color:"#9ca3af" }}>{t.email}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding:"13px 16px", fontSize:13, color:"#374151" }}>{t.category}</td>
                        <td style={{ padding:"13px 16px", fontSize:13, color:"#374151" }}>{t.phone}</td>
                        <td style={{ padding:"13px 16px", fontSize:13, color:"#374151" }}>{products.filter(p=>p.trader_id===t.id).length}</td>
                        <td style={{ padding:"13px 16px" }}><Badge status={t.status} /></td>
                        <td style={{ padding:"13px 16px", fontSize:12, color:"#9ca3af" }}>{t.joined}</td>
                        <td style={{ padding:"13px 16px" }}>
                          <Btn size="sm" variant={t.status==="active"?"secondary":"ghost"} onClick={()=>toggleStatus(t)}>
                            {t.status==="active"?"Suspend":"Activate"}
                          </Btn>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* ORDERS */}
          {view==="orders" && (
            <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e5e7eb", overflow:"hidden" }}>
              <table style={{ width:"100%", borderCollapse:"collapse" }}>
                <thead><tr style={{ background:"#f9fafb" }}>
                  {["Order ID","Customer","Zone","Subtotal","Delivery","Commission","Total","Status","Date"].map(h=>(
                    <th key={h} style={{ textAlign:"left", padding:"11px 16px", fontSize:11, fontWeight:700, color:"#6b7280", textTransform:"uppercase", letterSpacing:"0.06em", borderBottom:"1px solid #e5e7eb" }}>{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  {orders.map(o=>(
                    <tr key={o.id} style={{ borderBottom:"1px solid #f3f4f6" }}>
                      <td style={{ padding:"12px 16px", fontSize:11, color:"#6b7280", fontFamily:"monospace" }}>{o.id}</td>
                      <td style={{ padding:"12px 16px", fontSize:13, fontWeight:600, color:"#111827" }}>{o.customer_name}</td>
                      <td style={{ padding:"12px 16px", fontSize:12, color:"#374151" }}>{o.delivery_zone?.split("(")[0].trim()}</td>
                      <td style={{ padding:"12px 16px", fontSize:13, color:"#111827" }}>{fmt(o.subtotal)}</td>
                      <td style={{ padding:"12px 16px", fontSize:13, color:"#6366f1", fontWeight:600 }}>{fmt(o.delivery_fee)}</td>
                      <td style={{ padding:"12px 16px", fontSize:13, color:"#b45309", fontWeight:600 }}>{fmt(Math.round(o.subtotal*commRate/100))}</td>
                      <td style={{ padding:"12px 16px", fontSize:13, fontWeight:700 }}>{fmt(o.total)}</td>
                      <td style={{ padding:"12px 16px" }}><Badge status={o.status} /></td>
                      <td style={{ padding:"12px 16px", fontSize:11, color:"#9ca3af" }}>{o.created_at?.slice(0,10)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* SETTINGS */}
          {view==="settings" && (
            <div style={{ maxWidth:520 }}>
              <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e5e7eb", padding:24, marginBottom:14 }}>
                <h3 style={{ fontFamily:"Georgia,serif", fontSize:16, fontWeight:700, color:"#111827", marginBottom:16 }}>Commission Rate</h3>
                <Inp label="Sales Commission (%)" type="number" value={String(commRate)} onChange={v=>setCommRate(Number(v))} />
                <div style={{ background:"#fffbeb", border:"1px solid #fcd34d", borderRadius:8, padding:"10px 14px", fontSize:13, color:"#92400e", marginBottom:14 }}>
                  At {commRate}%, on a KES 10,000 sale you earn <strong>KES {(10000*commRate/100).toLocaleString()}</strong>
                </div>
                <Btn onClick={()=>showToast("Commission rate saved!")}>Save</Btn>
              </div>
              <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e5e7eb", padding:24 }}>
                <h3 style={{ fontFamily:"Georgia,serif", fontSize:16, fontWeight:700, color:"#111827", marginBottom:14 }}>Delivery Zones</h3>
                {DELIVERY_ZONES.map(z=>(
                  <div key={z.zone} style={{ display:"flex", justifyContent:"space-between", padding:"9px 0", borderBottom:"1px solid #f3f4f6", fontSize:13 }}>
                    <span style={{ color:"#374151" }}>{z.zone}</span>
                    <span style={{ fontWeight:700, color:"#6366f1" }}>{fmt(z.fee)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          </>}
        </div>
      </div>

      {showAdd && (
        <Modal title="Add New Trader" onClose={()=>setShowAdd(false)}>
          <Inp label="Full Name"    value={form.name}     onChange={v=>setForm(p=>({...p,name:v}))}     placeholder="Jane Muthoni"  required />
          <Inp label="Email"        value={form.email}    onChange={v=>setForm(p=>({...p,email:v}))}    placeholder="jane@example.com" required />
          <Inp label="Phone"        value={form.phone}    onChange={v=>setForm(p=>({...p,phone:v}))}    placeholder="07XX XXX XXX"  required />
          <Inp label="Category"     value={form.category} onChange={v=>setForm(p=>({...p,category:v}))} options={["Mitumba & Clothing","Shoes & Footwear","Kitenge & Fabrics","Kids Wear","Bags & Accessories","Electronics","Other"]} required />
          <div style={{ background:"#fef3c7", border:"1px solid #fcd34d", borderRadius:8, padding:"10px 14px", fontSize:12, color:"#92400e", marginBottom:16 }}>
            Trader will appear as "Pending" until you activate them.
          </div>
          <div style={{ display:"flex", gap:10 }}>
            <Btn onClick={addTrader} disabled={saving}>{saving?"Saving…":"Add Trader"}</Btn>
            <Btn variant="secondary" onClick={()=>setShowAdd(false)}>Cancel</Btn>
          </div>
        </Modal>
      )}
      <Toast msg={toast} />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// TRADER PORTAL
// ══════════════════════════════════════════════════════════════
function TraderPortal({ trader }) {
  const [view, setView]         = useState("dashboard");
  const [products, setProducts] = useState([]);
  const [orders, setOrders]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showAdd, setShowAdd]   = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [saving, setSaving]     = useState(false);
  const [toast, showToast]      = useToast();
  const [form, setForm]         = useState({ name:"", category:"", price:"", stock:"", description:"", emoji:"👗" });

  const emojiList = ["👗","🧥","👔","👟","👢","👜","🎨","🧣","👒","🧤","🎒","👚","👕","🩴","👠","🍼"];

  const load = useCallback(async () => {
    setLoading(true);
    const [{ data: p }, { data: oi }] = await Promise.all([
      supabase.from("products").select("*").eq("trader_id", trader.id).order("created_at",{ascending:false}),
      supabase.from("order_items").select("*, orders(*)").eq("trader_id", trader.id),
    ]);
    setProducts(p || []);
    // Deduplicate orders
    const seen = new Set();
    const deduped = (oi||[]).filter(i=>{ if(seen.has(i.order_id)){return false;}seen.add(i.order_id);return true; }).map(i=>i.orders).filter(Boolean);
    setOrders(deduped);
    setLoading(false);
  }, [trader.id]);

  useEffect(()=>{ load(); },[load]);

  const openAdd  = () => { setForm({name:"",category:"",price:"",stock:"",description:"",emoji:"👗"}); setEditItem(null); setShowAdd(true); };
  const openEdit = (p) => { setForm({name:p.name,category:p.category,price:String(p.price),stock:String(p.stock),description:p.description,emoji:p.emoji}); setEditItem(p); setShowAdd(true); };

  const saveProduct = async () => {
    if (!form.name||!form.price||!form.stock) { showToast("Fill in all required fields"); return; }
    setSaving(true);
    const payload = { trader_id:trader.id, name:form.name, category:form.category, price:Number(form.price), stock:Number(form.stock), description:form.description, emoji:form.emoji };
    if (editItem) {
      await supabase.from("products").update(payload).eq("id", editItem.id);
      showToast("Product updated!");
    } else {
      await supabase.from("products").insert([payload]);
      showToast("Product listed!");
    }
    setSaving(false);
    setShowAdd(false);
    load();
  };

  const deleteProduct = async (id) => {
    await supabase.from("products").delete().eq("id", id);
    showToast("Product removed");
    load();
  };

  const mySales    = orders.filter(o=>o.status!=="cancelled").reduce((s,o)=>s+(o.subtotal||0),0);
  const myEarnings = Math.round(mySales*(1-COMMISSION_RATE));

  return (
    <div style={{ display:"flex", height:"100vh", fontFamily:"'DM Sans',sans-serif" }}>
      <div style={{ width:220, background:"#1c1917", display:"flex", flexDirection:"column", flexShrink:0 }}>
        <div style={{ padding:"24px 20px 20px", borderBottom:"1px solid #292524" }}>
          <div style={{ fontFamily:"Georgia,serif", fontSize:20, fontWeight:700, color:"#f59e0b" }}>Gikomba</div>
          <div style={{ fontSize:10, color:"#78716c", marginTop:2, letterSpacing:"0.14em", textTransform:"uppercase" }}>Online · Trader</div>
        </div>
        <nav style={{ padding:"14px 10px", flex:1 }}>
          {["dashboard","products","orders"].map(n=>(
            <button key={n} onClick={()=>setView(n)} style={{ display:"block", width:"100%", textAlign:"left", padding:"10px 12px", borderRadius:8, marginBottom:3, background:view===n?"#292524":"transparent", color:view===n?"#f59e0b":"#a8a29e", border:"none", cursor:"pointer", fontSize:13, fontWeight:view===n?600:400, textTransform:"capitalize", fontFamily:"inherit" }}>
              {n==="dashboard"?"📊":n==="products"?"🏷️":"📦"}&nbsp;&nbsp;{n}
            </button>
          ))}
        </nav>
        <div style={{ padding:"14px 20px", borderTop:"1px solid #292524", display:"flex", alignItems:"center", gap:8 }}>
          <Avatar name={trader.name} size={28} />
          <div>
            <div style={{ fontSize:12, color:"#d6d3d1", fontWeight:600 }}>{trader.name.split(" ")[0]}</div>
            <div style={{ fontSize:10, color:"#78716c" }}>{trader.category}</div>
          </div>
        </div>
      </div>

      <div style={{ flex:1, overflow:"auto", background:"#fafaf9" }}>
        <div style={{ padding:"28px 32px" }}>
          <h1 style={{ fontFamily:"Georgia,serif", fontSize:26, fontWeight:700, color:"#1c1917", marginBottom:4 }}>
            {view==="dashboard"?`Welcome, ${trader.name.split(" ")[0]}`:view==="products"?"My Products":"My Orders"}
          </h1>
          <p style={{ color:"#a8a29e", fontSize:13, marginBottom:28 }}>{trader.category}</p>

          {loading ? <Spin /> : <>

          {view==="dashboard" && (
            <>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16, marginBottom:24 }}>
                <Metric label="Total Sales"  value={fmt(mySales)}    sub={`${orders.length} orders`}                        accent="#10b981" />
                <Metric label="My Earnings"  value={fmt(myEarnings)} sub={`After ${Math.round(COMMISSION_RATE*100)}% commission`} accent="#b45309" />
                <Metric label="Products"     value={products.length} sub={`${products.reduce((s,p)=>s+p.stock,0)} units in stock`} accent="#6366f1" />
              </div>
              <div style={{ background:"#fffbeb", border:"1px solid #fcd34d", borderRadius:12, padding:"14px 18px", marginBottom:20, fontSize:13, color:"#92400e" }}>
                <strong>How you get paid:</strong> Customer pays → Gikomba collects → You receive <strong>{Math.round((1-COMMISSION_RATE)*100)}%</strong> of product price via M-Pesa within 24 hours.
              </div>
              <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e7e5e4", padding:20 }}>
                <h3 style={{ fontFamily:"Georgia,serif", fontSize:16, fontWeight:700, color:"#1c1917", marginBottom:14 }}>My Products</h3>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12 }}>
                  {products.slice(0,8).map(p=>(
                    <div key={p.id} style={{ border:"1px solid #e7e5e4", borderRadius:10, overflow:"hidden" }}>
                      <div style={{ height:65, background:"#fafaf9", display:"flex", alignItems:"center", justifyContent:"center", fontSize:28 }}>{p.emoji}</div>
                      <div style={{ padding:10 }}>
                        <div style={{ fontSize:12, fontWeight:600, color:"#1c1917", marginBottom:2 }}>{p.name}</div>
                        <div style={{ fontSize:14, fontWeight:700, color:"#b45309" }}>{fmt(p.price)}</div>
                        <div style={{ fontSize:10, color:"#a8a29e", marginTop:2 }}>{p.stock} left</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {view==="products" && (
            <>
              <div style={{ display:"flex", justifyContent:"flex-end", marginBottom:18 }}>
                <Btn onClick={openAdd}>+ Add Product</Btn>
              </div>
              {products.length===0 ? (
                <div style={{ textAlign:"center", padding:"60px 0", color:"#a8a29e" }}>
                  <div style={{ fontSize:48 }}>🏷️</div>
                  <div style={{ fontSize:15, fontWeight:600, color:"#57534e", marginTop:10 }}>No products yet</div>
                </div>
              ) : (
                <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e7e5e4", overflow:"hidden" }}>
                  <table style={{ width:"100%", borderCollapse:"collapse" }}>
                    <thead><tr style={{ background:"#fafaf9" }}>
                      {["Product","Category","Price","Stock","Sold","Actions"].map(h=>(
                        <th key={h} style={{ textAlign:"left", padding:"11px 16px", fontSize:11, fontWeight:700, color:"#78716c", textTransform:"uppercase", letterSpacing:"0.06em", borderBottom:"1px solid #e7e5e4" }}>{h}</th>
                      ))}
                    </tr></thead>
                    <tbody>
                      {products.map(p=>(
                        <tr key={p.id} style={{ borderBottom:"1px solid #f5f5f4" }}>
                          <td style={{ padding:"12px 16px" }}>
                            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                              <span style={{ fontSize:22 }}>{p.emoji}</span>
                              <div>
                                <div style={{ fontSize:13, fontWeight:600, color:"#1c1917" }}>{p.name}</div>
                                <div style={{ fontSize:11, color:"#a8a29e" }}>{p.description?.slice(0,38)}…</div>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding:"12px 16px", fontSize:13, color:"#57534e" }}>{p.category}</td>
                          <td style={{ padding:"12px 16px", fontSize:13, fontWeight:700, color:"#b45309" }}>{fmt(p.price)}</td>
                          <td style={{ padding:"12px 16px" }}>
                            <span style={{ background:p.stock>5?"#dcfce7":p.stock>0?"#fef3c7":"#fee2e2", color:p.stock>5?"#14532d":p.stock>0?"#92400e":"#7f1d1d", padding:"2px 8px", borderRadius:99, fontSize:12, fontWeight:600 }}>{p.stock}</span>
                          </td>
                          <td style={{ padding:"12px 16px", fontSize:13, color:"#57534e" }}>{p.sold}</td>
                          <td style={{ padding:"12px 16px" }}>
                            <div style={{ display:"flex", gap:6 }}>
                              <Btn size="sm" variant="secondary" onClick={()=>openEdit(p)}>Edit</Btn>
                              <Btn size="sm" variant="danger"    onClick={()=>deleteProduct(p.id)}>Delete</Btn>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {view==="orders" && (
            <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e7e5e4", overflow:"hidden" }}>
              {orders.length===0 ? (
                <div style={{ textAlign:"center", padding:"60px 0", color:"#a8a29e" }}>
                  <div style={{ fontSize:48 }}>📦</div>
                  <div style={{ fontSize:15, fontWeight:600, color:"#57534e", marginTop:10 }}>No orders yet</div>
                </div>
              ) : (
                <table style={{ width:"100%", borderCollapse:"collapse" }}>
                  <thead><tr style={{ background:"#fafaf9" }}>
                    {["Order","Customer","Amount","Zone","Status","Date"].map(h=>(
                      <th key={h} style={{ textAlign:"left", padding:"11px 16px", fontSize:11, fontWeight:700, color:"#78716c", textTransform:"uppercase", letterSpacing:"0.06em", borderBottom:"1px solid #e7e5e4" }}>{h}</th>
                    ))}
                  </tr></thead>
                  <tbody>
                    {orders.map(o=>(
                      <tr key={o.id} style={{ borderBottom:"1px solid #f5f5f4" }}>
                        <td style={{ padding:"12px 16px", fontSize:11, color:"#78716c", fontFamily:"monospace" }}>{o.id}</td>
                        <td style={{ padding:"12px 16px", fontSize:13, fontWeight:600, color:"#1c1917" }}>{o.customer_name}</td>
                        <td style={{ padding:"12px 16px", fontSize:13, fontWeight:700, color:"#b45309" }}>{fmt(o.subtotal)}</td>
                        <td style={{ padding:"12px 16px", fontSize:12, color:"#57534e" }}>{o.delivery_zone?.split("(")[0].trim()}</td>
                        <td style={{ padding:"12px 16px" }}><Badge status={o.status} /></td>
                        <td style={{ padding:"12px 16px", fontSize:11, color:"#a8a29e" }}>{o.created_at?.slice(0,10)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
          </>}
        </div>
      </div>

      {showAdd && (
        <Modal title={editItem?"Edit Product":"Add Product"} onClose={()=>setShowAdd(false)}>
          <div style={{ marginBottom:14 }}>
            <label style={{ display:"block", fontSize:11, fontWeight:700, color:"#374151", marginBottom:6, textTransform:"uppercase", letterSpacing:"0.06em" }}>Icon</label>
            <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
              {emojiList.map(e=>(
                <button key={e} onClick={()=>setForm(p=>({...p,emoji:e}))}
                  style={{ fontSize:20, padding:6, border:form.emoji===e?"2px solid #b45309":"1px solid #d1d5db", borderRadius:8, cursor:"pointer", background:form.emoji===e?"#fef3c7":"#fff" }}>{e}</button>
              ))}
            </div>
          </div>
          <Inp label="Product Name" value={form.name}        onChange={v=>setForm(p=>({...p,name:v}))}        placeholder="Blue Denim Jacket" required />
          <Inp label="Category"     value={form.category}    onChange={v=>setForm(p=>({...p,category:v}))}    options={["Clothing","Shoes","Kitenge","Kids","Bags","Accessories","Other"]} />
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            <Inp label="Price (KES)" type="number" value={form.price} onChange={v=>setForm(p=>({...p,price:v}))}  placeholder="1500" required />
            <Inp label="Stock"       type="number" value={form.stock} onChange={v=>setForm(p=>({...p,stock:v}))}  placeholder="10"   required />
          </div>
          <Inp label="Description" value={form.description} onChange={v=>setForm(p=>({...p,description:v}))} placeholder="Describe the product…" rows={3} />
          <div style={{ display:"flex", gap:10 }}>
            <Btn onClick={saveProduct} disabled={saving}>{saving?"Saving…":editItem?"Save Changes":"List Product"}</Btn>
            <Btn variant="secondary" onClick={()=>setShowAdd(false)}>Cancel</Btn>
          </div>
        </Modal>
      )}
      <Toast msg={toast} />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// CUSTOMER STORE
// ══════════════════════════════════════════════════════════════
function CustomerStore() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [cart, setCart]         = useState([]);
  const [search, setSearch]     = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [view, setView]         = useState("shop");
  const [name, setName]         = useState("");
  const [phone, setPhone]       = useState("");
  const [zone, setZone]         = useState("");
  const [placing, setPlacing]   = useState(false);
  const [orderDone, setOrderDone] = useState(null);
  const [toast, showToast]      = useToast();

  useEffect(()=>{
    supabase.from("products").select("*, traders(name,status)").then(({data})=>{
      setProducts((data||[]).filter(p=>p.traders?.status==="active" && p.stock>0));
      setLoading(false);
    });
  },[]);

  const cats = ["All",...Array.from(new Set(products.map(p=>p.category)))];
  const filtered = products.filter(p=>
    (catFilter==="All"||p.category===catFilter) &&
    (p.name.toLowerCase().includes(search.toLowerCase())||(p.traders?.name||"").toLowerCase().includes(search.toLowerCase()))
  );

  const addToCart = (p) => {
    setCart(prev=>{ const ex=prev.find(i=>i.id===p.id); return ex?prev.map(i=>i.id===p.id?{...i,qty:i.qty+1}:i):[...prev,{...p,qty:1}]; });
    showToast(`${p.name} added to cart`);
  };
  const updateQty = (id,qty) => { if(qty<1){setCart(p=>p.filter(i=>i.id!==id));return;} setCart(p=>p.map(i=>i.id===id?{...i,qty}:i)); };

  const subtotal    = cart.reduce((s,i)=>s+i.price*i.qty,0);
  const deliveryFee = zone?(DELIVERY_ZONES.find(z=>z.zone===zone)?.fee||0):0;
  const total       = subtotal+deliveryFee;

  const placeOrder = async () => {
    if (!name||!phone||!zone) { showToast("Fill in all fields"); return; }
    setPlacing(true);
    // Insert order
    const orderId = `ord-${Date.now().toString().slice(-6)}`;
    const { error } = await supabase.from("orders").insert([{
      id: orderId,
      customer_name: name,
      customer_phone: phone,
      delivery_zone: zone,
      delivery_fee: deliveryFee,
      subtotal,
      total,
      status: "confirmed",
      items: cart.map(i=>({ id:i.id, name:i.name, price:i.price, qty:i.qty, trader_id:i.trader_id })),
    }]);
    if (error) { showToast("Error placing order. Try again."); setPlacing(false); return; }
    // Insert order_items
    const itemRows = cart.map(i=>({ order_id:orderId, trader_id:i.trader_id, product_id:i.id, product_name:i.name, price:i.price, qty:i.qty }));
    await supabase.from("order_items").insert(itemRows);
    // Decrement stock
    for (const i of cart) {
      await supabase.from("products").update({ stock: i.stock - i.qty, sold: (i.sold||0)+i.qty }).eq("id", i.id);
    }
    setPlacing(false);
    setOrderDone({ orderId, zone, total });
    setCart([]);
  };

  if (orderDone) return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"100vh", background:"#f9fafb", fontFamily:"'DM Sans',sans-serif" }}>
      <div style={{ textAlign:"center", maxWidth:400, padding:20 }}>
        <div style={{ fontSize:64, marginBottom:16 }}>🎉</div>
        <h2 style={{ fontFamily:"Georgia,serif", fontSize:28, fontWeight:700, color:"#111827", marginBottom:10 }}>Order Confirmed!</h2>
        <div style={{ background:"#f0fdf4", border:"1px solid #bbf7d0", borderRadius:10, padding:"14px 18px", fontSize:14, color:"#14532d", marginBottom:20 }}>
          Order <strong style={{ fontFamily:"monospace" }}>{orderDone.orderId}</strong><br />
          M-Pesa STK Push sent to <strong>{phone}</strong><br />
          Amount: <strong>{fmt(orderDone.total)}</strong> · Delivery to <strong>{orderDone.zone.split("(")[0].trim()}</strong>
        </div>
        <Btn onClick={()=>{ setOrderDone(null); setView("shop"); setName(""); setPhone(""); setZone(""); }}>Continue Shopping</Btn>
      </div>
    </div>
  );

  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100vh", fontFamily:"'DM Sans',sans-serif", background:"#f9fafb" }}>
      <header style={{ background:"#111827", padding:"12px 32px", display:"flex", alignItems:"center", justifyContent:"space-between", flexShrink:0 }}>
        <div>
          <span style={{ fontFamily:"Georgia,serif", fontSize:22, fontWeight:700, color:"#f59e0b" }}>Gikomba</span>
          <span style={{ fontFamily:"Georgia,serif", fontSize:22, color:"#fff" }}>Online</span>
          <span style={{ fontSize:10, color:"#6b7280", marginLeft:10, letterSpacing:"0.12em", textTransform:"uppercase" }}>Nairobi's Marketplace</span>
        </div>
        <button onClick={()=>setView(view==="shop"?"checkout":"shop")}
          style={{ background:cart.length>0?"#b45309":"#1f2937", color:"#fff", border:"none", borderRadius:8, padding:"8px 16px", fontSize:13, fontWeight:600, cursor:"pointer", display:"flex", alignItems:"center", gap:6 }}>
          🛒 Cart {cart.length>0&&<span style={{ background:"#fff", color:"#b45309", borderRadius:99, width:18, height:18, display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700 }}>{cart.reduce((s,i)=>s+i.qty,0)}</span>}
        </button>
      </header>

      <div style={{ flex:1, overflow:"auto" }}>
        {view==="shop" ? (
          <div style={{ padding:"24px 32px" }}>
            <div style={{ display:"flex", gap:10, marginBottom:18 }}>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search clothes, shoes, kitenge…"
                style={{ flex:1, padding:"10px 16px", border:"1px solid #d1d5db", borderRadius:10, fontSize:14, background:"#fff", color:"#111827", outline:"none" }} />
            </div>
            <div style={{ display:"flex", gap:8, marginBottom:22, flexWrap:"wrap" }}>
              {cats.map(c=>(
                <button key={c} onClick={()=>setCatFilter(c)}
                  style={{ padding:"6px 14px", borderRadius:99, fontSize:12, fontWeight:600, cursor:"pointer", border:"1px solid", borderColor:catFilter===c?"#b45309":"#d1d5db", background:catFilter===c?"#b45309":"#fff", color:catFilter===c?"#fff":"#374151" }}>
                  {c}
                </button>
              ))}
            </div>
            {loading ? <Spin /> : (
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(195px,1fr))", gap:16 }}>
                {filtered.map(p=>(
                  <div key={p.id} style={{ background:"#fff", border:"1px solid #e5e7eb", borderRadius:14, overflow:"hidden" }}>
                    <div style={{ height:105, background:"#fef3c7", display:"flex", alignItems:"center", justifyContent:"center", fontSize:46 }}>{p.emoji}</div>
                    <div style={{ padding:"12px 14px" }}>
                      <div style={{ fontSize:13, fontWeight:700, color:"#111827", marginBottom:2 }}>{p.name}</div>
                      <div style={{ fontSize:11, color:"#9ca3af", marginBottom:6 }}>by {p.traders?.name}</div>
                      <div style={{ fontSize:11, color:"#6b7280", marginBottom:10, lineHeight:1.4 }}>{p.description?.slice(0,52)}…</div>
                      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                        <span style={{ fontSize:16, fontWeight:700, color:"#b45309" }}>{fmt(p.price)}</span>
                        <button onClick={()=>addToCart(p)}
                          style={{ background:"#b45309", color:"#fff", border:"none", borderRadius:8, padding:"6px 12px", fontSize:12, fontWeight:600, cursor:"pointer" }}>
                          Add to cart
                        </button>
                      </div>
                      <div style={{ fontSize:10, color:"#d1d5db", marginTop:4 }}>{p.stock} left in stock</div>
                    </div>
                  </div>
                ))}
                {filtered.length===0&&!loading&&(
                  <div style={{ gridColumn:"1/-1", textAlign:"center", padding:"60px 0", color:"#9ca3af" }}>
                    <div style={{ fontSize:40 }}>🔍</div>
                    <div style={{ fontSize:15, fontWeight:600, color:"#374151", marginTop:10 }}>No products found</div>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div style={{ padding:"24px 32px", maxWidth:800, margin:"0 auto" }}>
            <h2 style={{ fontFamily:"Georgia,serif", fontSize:24, fontWeight:700, color:"#111827", marginBottom:4 }}>Your Cart</h2>
            <button onClick={()=>setView("shop")} style={{ fontSize:13, color:"#b45309", background:"none", border:"none", cursor:"pointer", marginBottom:24, padding:0 }}>← Back to shop</button>
            {cart.length===0 ? (
              <div style={{ textAlign:"center", padding:"40px 0", color:"#9ca3af" }}>
                <div style={{ fontSize:40 }}>🛒</div>
                <div style={{ fontSize:15, marginTop:10 }}>Your cart is empty</div>
              </div>
            ) : (
              <div style={{ display:"grid", gridTemplateColumns:"1fr 340px", gap:24 }}>
                <div>
                  {cart.map(item=>(
                    <div key={item.id} style={{ background:"#fff", border:"1px solid #e5e7eb", borderRadius:12, padding:"14px 16px", marginBottom:10, display:"flex", alignItems:"center", gap:14 }}>
                      <span style={{ fontSize:30 }}>{item.emoji}</span>
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:14, fontWeight:600, color:"#111827" }}>{item.name}</div>
                        <div style={{ fontSize:12, color:"#9ca3af" }}>by {item.traders?.name}</div>
                        <div style={{ fontSize:14, fontWeight:700, color:"#b45309", marginTop:4 }}>{fmt(item.price)}</div>
                      </div>
                      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                        <button onClick={()=>updateQty(item.id,item.qty-1)} style={{ width:28, height:28, border:"1px solid #d1d5db", borderRadius:6, background:"#fff", cursor:"pointer", fontSize:16 }}>−</button>
                        <span style={{ fontSize:14, fontWeight:600, minWidth:20, textAlign:"center" }}>{item.qty}</span>
                        <button onClick={()=>updateQty(item.id,item.qty+1)} style={{ width:28, height:28, border:"1px solid #d1d5db", borderRadius:6, background:"#fff", cursor:"pointer", fontSize:16 }}>+</button>
                      </div>
                      <button onClick={()=>setCart(p=>p.filter(i=>i.id!==item.id))} style={{ background:"none", border:"none", color:"#9ca3af", cursor:"pointer", fontSize:18 }}>×</button>
                    </div>
                  ))}
                </div>
                <div>
                  <div style={{ background:"#fff", border:"1px solid #e5e7eb", borderRadius:14, padding:20 }}>
                    <h3 style={{ fontFamily:"Georgia,serif", fontSize:17, fontWeight:700, color:"#111827", marginBottom:16 }}>Order Details</h3>
                    <Inp label="Your Name"       value={name}  onChange={setName}  placeholder="Full name"     required />
                    <Inp label="M-Pesa Phone"    value={phone} onChange={setPhone} placeholder="07XX XXX XXX" required />
                    <Inp label="Delivery Zone"   value={zone}  onChange={setZone}  options={DELIVERY_ZONES.map(z=>z.zone)} required />
                    <div style={{ borderTop:"1px solid #f3f4f6", paddingTop:14, marginTop:4 }}>
                      <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, color:"#6b7280", marginBottom:6 }}><span>Subtotal</span><span>{fmt(subtotal)}</span></div>
                      <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, color:"#6366f1", fontWeight:600, marginBottom:6 }}><span>Delivery fee</span><span>{zone?fmt(deliveryFee):"—"}</span></div>
                      <div style={{ display:"flex", justifyContent:"space-between", fontSize:16, fontWeight:700, color:"#111827", paddingTop:10, borderTop:"1px solid #f3f4f6" }}><span>Total</span><span>{fmt(total)}</span></div>
                    </div>
                    <div style={{ background:"#f0fdf4", border:"1px solid #bbf7d0", borderRadius:8, padding:"10px 12px", fontSize:12, color:"#14532d", margin:"14px 0" }}>
                      M-Pesa STK Push will be sent to {phone||"your number"} after confirming.
                    </div>
                    <Btn full onClick={placeOrder} size="lg" disabled={!name||!phone||!zone||placing}>
                      {placing?"Placing order…":`Pay ${zone?fmt(total):""} via M-Pesa`}
                    </Btn>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      <Toast msg={toast} />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// LOGIN
// ══════════════════════════════════════════════════════════════
function LoginScreen({ onLogin }) {
  const [role, setRole]       = useState("customer");
  const [traders, setTraders] = useState([]);
  const [traderId, setTraderId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  useEffect(()=>{
    supabase.from("traders").select("id,name,category,status").eq("status","active").then(({data})=>{
      setTraders(data||[]);
      if(data?.length) setTraderId(data[0].id);
    });
  },[]);

  const enter = async () => {
    setError(""); setLoading(true);
    if (role==="admin") { onLogin("admin", null); return; }
    if (role==="trader") {
      if (!traderId) { setError("Select a trader account"); setLoading(false); return; }
      const { data } = await supabase.from("traders").select("*").eq("id", traderId).single();
      if (!data) { setError("Trader not found"); setLoading(false); return; }
      onLogin("trader", data);
      return;
    }
    onLogin("customer", null);
  };

  return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", minHeight:"100vh", background:"#111827", fontFamily:"'DM Sans',sans-serif", padding:20 }}>
      <div style={{ width:"100%", maxWidth:380 }}>
        <div style={{ textAlign:"center", marginBottom:32 }}>
          <div style={{ fontFamily:"Georgia,serif", fontSize:44, fontWeight:700, color:"#f59e0b" }}>Gikomba</div>
          <div style={{ fontFamily:"Georgia,serif", fontSize:20, color:"#fff", marginTop:-6 }}>Online</div>
          <div style={{ fontSize:11, color:"#6b7280", marginTop:6, letterSpacing:"0.14em", textTransform:"uppercase" }}>Nairobi's Digital Marketplace</div>
        </div>
        <div style={{ background:"#1f2937", borderRadius:16, padding:26 }}>
          <div style={{ fontSize:11, fontWeight:700, color:"#6b7280", marginBottom:10, textTransform:"uppercase", letterSpacing:"0.08em" }}>Sign in as</div>
          <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:18 }}>
            {[{id:"admin",label:"Admin / Owner",desc:"Full platform control",emoji:"👑"},{id:"trader",label:"Trader",desc:"Manage your stall",emoji:"🏪"},{id:"customer",label:"Customer",desc:"Browse & buy",emoji:"🛒"}].map(r=>(
              <button key={r.id} onClick={()=>setRole(r.id)}
                style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 14px", borderRadius:10, border:`1.5px solid ${role===r.id?"#f59e0b":"#374151"}`, background:role===r.id?"#1c1612":"transparent", cursor:"pointer", textAlign:"left" }}>
                <span style={{ fontSize:22 }}>{r.emoji}</span>
                <div>
                  <div style={{ fontSize:13, fontWeight:600, color:"#f9fafb" }}>{r.label}</div>
                  <div style={{ fontSize:11, color:"#6b7280" }}>{r.desc}</div>
                </div>
              </button>
            ))}
          </div>
          {role==="trader" && (
            <div style={{ marginBottom:16 }}>
              <label style={{ display:"block", fontSize:11, fontWeight:700, color:"#9ca3af", marginBottom:6, textTransform:"uppercase", letterSpacing:"0.06em" }}>Select Trader Account</label>
              <select value={traderId} onChange={e=>setTraderId(e.target.value)}
                style={{ width:"100%", padding:"9px 12px", border:"1px solid #374151", borderRadius:8, fontSize:14, color:"#f9fafb", background:"#111827" }}>
                {traders.map(t=><option key={t.id} value={t.id}>{t.name} — {t.category}</option>)}
              </select>
            </div>
          )}
          {error && <div style={{ background:"#fee2e2", color:"#7f1d1d", borderRadius:8, padding:"8px 12px", fontSize:13, marginBottom:12 }}>{error}</div>}
          <button onClick={enter} disabled={loading}
            style={{ width:"100%", padding:"12px 0", background:loading?"#78350f":"#b45309", color:"#fff", border:"none", borderRadius:10, fontSize:15, fontWeight:700, cursor:loading?"not-allowed":"pointer", fontFamily:"inherit" }}>
            {loading?"Entering…":"Enter Platform →"}
          </button>
        </div>
        <div style={{ textAlign:"center", fontSize:12, color:"#374151", marginTop:14 }}>Connected to Supabase · Live data</div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// ROOT
// ══════════════════════════════════════════════════════════════
export default function App() {
  const [session, setSession] = useState(null);

  const handleLogin  = (role, data) => setSession({ role, data });
  const handleLogout = () => setSession(null);

  if (!session) return <LoginScreen onLogin={handleLogin} />;

  return (
    <>
      <button onClick={handleLogout} style={{ position:"fixed", top:12, right:16, zIndex:999, background:"rgba(0,0,0,0.5)", color:"#9ca3af", border:"none", borderRadius:8, padding:"5px 12px", fontSize:12, cursor:"pointer", fontFamily:"sans-serif" }}>
        ← Switch role
      </button>
      {session.role==="admin"    && <AdminDashboard />}
      {session.role==="trader"   && <TraderPortal trader={session.data} />}
      {session.role==="customer" && <CustomerStore />}
    </>
  );
}
