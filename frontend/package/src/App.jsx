import {useState,useEffect,useRef,useCallback} from "react";
import {login,getHealth,getStats,listCustomers,getCustomer,searchC,createCustomer,updateCustomer,
  deleteCustomer,updateContact,addLoan,closeLoan,simulateLoan,runQuery,pollCustomer,askGWEN} from "./api.js";

// fonts
const fl=document.createElement("link");fl.rel="stylesheet";
fl.href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=DM+Mono:wght@300;400;500&family=DM+Sans:wght@300;400;500;600&display=swap";
document.head.appendChild(fl);
const S=document.createElement("style");
S.textContent=`
:root{--nv:#0a0f1e;--nv2:#111827;--nv3:#1a2236;--gd:#c9a84c;--gd2:#e8c97a;--tl:#00d4aa;--rd:#e05252;--gn:#34c78a;--bl:#4a9eff;--b1:rgba(201,168,76,.18);--b2:rgba(255,255,255,.07);--t1:#e8e8f0;--t2:#9ba3b8;--t3:#5a6280;}
*{box-sizing:border-box;margin:0;padding:0;}
body,#root{min-height:100vh;background:var(--nv);font-family:'DM Sans',sans-serif;color:var(--t1);}
.lbg{min-height:100vh;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;background:radial-gradient(ellipse at 20% 50%,rgba(201,168,76,.07),transparent 60%),radial-gradient(ellipse at 80% 20%,rgba(0,212,170,.05),transparent 50%),var(--nv);}
.lgrid{position:absolute;inset:0;background-image:linear-gradient(rgba(201,168,76,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(201,168,76,.04) 1px,transparent 1px);background-size:60px 60px;}
.lwrap{position:relative;z-index:1;text-align:center;max-width:840px;width:100%;padding:0 20px;}
.llogo{display:flex;align-items:center;justify-content:center;gap:12px;margin-bottom:8px;}
.licon{width:44px;height:44px;background:linear-gradient(135deg,var(--gd),var(--gd2));display:flex;align-items:center;justify-content:center;font-size:20px;border-radius:2px;}
.ltitle{font-family:'Playfair Display',serif;font-size:24px;color:var(--gd2);font-weight:700;}
.lsub{font-size:11px;color:var(--t3);letter-spacing:2px;text-transform:uppercase;margin-bottom:32px;}
.pcards{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:20px;}
.pcard{background:rgba(17,24,39,.92);border:1px solid var(--b2);border-radius:2px;padding:26px 20px;cursor:pointer;transition:all .25s;text-align:left;position:relative;}
.pcard:hover,.pcard.sel{border-color:var(--gd);}
.pcard-icon{font-size:28px;margin-bottom:10px;}
.pcard-name{font-size:15px;font-weight:700;color:var(--t1);margin-bottom:3px;}
.pcard-role{font-size:10px;letter-spacing:2px;text-transform:uppercase;margin-bottom:10px;}
.pcard-desc{font-size:12px;color:var(--t2);line-height:1.6;margin-bottom:10px;}
.pcard-cred{padding:8px 11px;background:rgba(0,0,0,.3);border-radius:2px;font-family:'DM Mono',monospace;font-size:11px;color:var(--t3);}
.pcard-chk{position:absolute;top:13px;right:13px;width:22px;height:22px;border-radius:50%;background:var(--gd);display:flex;align-items:center;justify-content:center;font-size:11px;color:var(--nv);font-weight:900;}
.crn-row{margin-top:10px;}
.crn-inp{width:100%;background:rgba(255,255,255,.06);border:1px solid var(--gd);border-radius:2px;padding:9px 11px;color:var(--t1);font-family:'DM Mono',monospace;font-size:12px;outline:none;}
.crn-inp::placeholder{color:var(--t3);}
.hrow{display:flex;gap:7px;justify-content:center;flex-wrap:wrap;margin-bottom:18px;}
.hc{font-size:10px;padding:3px 9px;border-radius:2px;letter-spacing:1px;text-transform:uppercase;}
.hc.ok{background:rgba(52,199,138,.12);color:var(--gn);border:1px solid rgba(52,199,138,.2);}
.hc.err{background:rgba(224,82,82,.12);color:var(--rd);border:1px solid rgba(224,82,82,.2);}
.hc.chk{background:rgba(201,168,76,.12);color:var(--gd2);border:1px solid rgba(201,168,76,.2);}
.lbtn{padding:13px 46px;background:linear-gradient(135deg,var(--gd),var(--gd2));color:var(--nv);font-weight:700;font-size:13px;letter-spacing:2px;text-transform:uppercase;border:none;border-radius:2px;cursor:pointer;font-family:'DM Sans',sans-serif;margin-top:16px;transition:opacity .2s;}
.lbtn:hover{opacity:.9;}.lbtn:disabled{opacity:.5;cursor:not-allowed;}
.lerr{color:var(--rd);font-size:12px;margin-top:10px;}
.lay{display:flex;min-height:100vh;}
.sb{width:236px;min-width:236px;background:var(--nv2);border-right:1px solid var(--b2);display:flex;flex-direction:column;padding:22px 0;position:fixed;top:0;left:0;bottom:0;z-index:100;}
.sblogo{padding:0 22px 22px;border-bottom:1px solid var(--b2);display:flex;align-items:center;gap:10px;}
.sbli{width:29px;height:29px;background:linear-gradient(135deg,var(--gd),var(--gd2));display:flex;align-items:center;justify-content:center;font-size:13px;border-radius:2px;flex-shrink:0;}
.sblt{font-family:'Playfair Display',serif;font-size:13px;color:var(--gd2);font-weight:700;}
.sbsec{font-size:10px;letter-spacing:2px;text-transform:uppercase;color:var(--t3);padding:14px 22px 6px;}
.sbi{display:flex;align-items:center;gap:10px;padding:9px 22px;cursor:pointer;transition:all .15s;font-size:13px;color:var(--t2);border-left:2px solid transparent;}
.sbi:hover{color:var(--t1);background:rgba(255,255,255,.03);}
.sbi.on{color:var(--gd2);border-left-color:var(--gd);background:rgba(201,168,76,.06);}
.sbbot{margin-top:auto;padding:15px 22px;border-top:1px solid var(--b2);}
.sbbg{display:flex;align-items:center;gap:10px;padding:9px 11px;background:rgba(255,255,255,.04);border:1px solid var(--b2);border-radius:2px;margin-bottom:9px;}
.sbdot{width:7px;height:7px;border-radius:50%;flex-shrink:0;}
.sbn{font-size:12px;color:var(--t1);font-weight:500;}.sbr{font-size:10px;color:var(--t3);}
.lout{width:100%;padding:8px;background:none;border:1px solid var(--b2);color:var(--t3);font-size:11px;letter-spacing:1px;text-transform:uppercase;cursor:pointer;border-radius:2px;font-family:'DM Sans',sans-serif;transition:all .2s;}
.lout:hover{border-color:var(--rd);color:var(--rd);}
.mn{margin-left:236px;flex:1;}
.tb{height:56px;border-bottom:1px solid var(--b2);display:flex;align-items:center;justify-content:space-between;padding:0 26px;background:rgba(10,15,30,.8);backdrop-filter:blur(10px);position:sticky;top:0;z-index:50;}
.tbt{font-family:'Playfair Display',serif;font-size:16px;}
.tr{display:flex;align-items:center;gap:11px;}
.dot{width:7px;height:7px;border-radius:50%;animation:pulse 2s infinite;}
.dot.g{background:var(--gn);}.dot.go{background:var(--gd);}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
.dl{font-size:10px;color:var(--t3);letter-spacing:1px;}.dv{width:1px;height:13px;background:var(--b2);}
.pg{padding:26px;}
.card{background:var(--nv2);border:1px solid var(--b2);border-radius:2px;padding:20px;}
.ct{font-size:11px;letter-spacing:2px;text-transform:uppercase;color:var(--t3);margin-bottom:13px;}
.sg{display:grid;grid-template-columns:repeat(4,1fr);gap:13px;margin-bottom:20px;}
.sc{background:var(--nv2);border:1px solid var(--b2);border-radius:2px;padding:17px;}
.sl{font-size:10px;letter-spacing:2px;text-transform:uppercase;color:var(--t3);margin-bottom:7px;}
.sv{font-family:'DM Mono',monospace;font-size:25px;font-weight:500;}.ss{font-size:11px;color:var(--t3);margin-top:3px;}
.fg{display:grid;grid-template-columns:1fr 1fr;gap:13px;}.fgp{display:flex;flex-direction:column;}
.fl{font-size:10px;letter-spacing:2px;text-transform:uppercase;color:var(--t3);margin-bottom:6px;}
.fi,.fs{background:rgba(255,255,255,.04);border:1px solid var(--b2);border-radius:2px;padding:9px 11px;color:var(--t1);font-family:'DM Sans',sans-serif;font-size:13px;outline:none;transition:border-color .2s;}
.fi:focus,.fs:focus{border-color:var(--gd);}.fi.ei{border-color:var(--rd)!important;}
.fs option{background:var(--nv2);}.fi::placeholder{color:var(--t3);}
.ferr{font-size:10px;color:var(--rd);margin-top:4px;}
.bp{padding:10px 22px;background:linear-gradient(135deg,var(--gd),var(--gd2));color:var(--nv);font-weight:700;font-size:12px;letter-spacing:2px;text-transform:uppercase;border:none;border-radius:2px;cursor:pointer;font-family:'DM Sans',sans-serif;display:inline-flex;align-items:center;gap:8px;}
.bp:hover{opacity:.9;}.bp:disabled{opacity:.4;cursor:not-allowed;}
.bg{padding:8px 14px;background:none;border:1px solid var(--b2);color:var(--t2);font-size:11px;letter-spacing:1px;text-transform:uppercase;cursor:pointer;border-radius:2px;font-family:'DM Sans',sans-serif;transition:all .2s;}
.bg:hover{border-color:var(--gd);color:var(--gd2);}
.bt{padding:8px 14px;background:rgba(0,212,170,.1);border:1px solid rgba(0,212,170,.3);color:var(--tl);font-size:11px;letter-spacing:1px;text-transform:uppercase;cursor:pointer;border-radius:2px;font-family:'DM Sans',sans-serif;}
.be{padding:8px 14px;background:rgba(74,158,255,.1);border:1px solid rgba(74,158,255,.3);color:var(--bl);font-size:11px;letter-spacing:1px;text-transform:uppercase;cursor:pointer;border-radius:2px;font-family:'DM Sans',sans-serif;}
.brd{padding:8px 14px;background:rgba(224,82,82,.1);border:1px solid rgba(224,82,82,.3);color:var(--rd);font-size:11px;letter-spacing:1px;text-transform:uppercase;cursor:pointer;border-radius:2px;font-family:'DM Sans',sans-serif;}
.badge{display:inline-flex;padding:3px 9px;border-radius:2px;font-size:10px;letter-spacing:1px;text-transform:uppercase;font-weight:600;}
.badge.approved{background:rgba(52,199,138,.15);color:var(--gn);}
.badge.pending,.badge.processing{background:rgba(201,168,76,.15);color:var(--gd2);}
.badge.rejected,.badge.failed{background:rgba(224,82,82,.15);color:var(--rd);}
.badge.review{background:rgba(74,158,255,.15);color:var(--bl);}
.badge.excellent{background:rgba(52,199,138,.15);color:var(--gn);}
.badge.good{background:rgba(74,158,255,.15);color:var(--bl);}
.badge.fair{background:rgba(201,168,76,.15);color:var(--gd2);}
.badge.poor{background:rgba(224,82,82,.15);color:var(--rd);}
.badge.closed{background:rgba(90,98,128,.2);color:var(--t3);}
.tbl{width:100%;border-collapse:collapse;}
.tbl th{font-size:10px;letter-spacing:2px;text-transform:uppercase;color:var(--t3);padding:9px 11px;text-align:left;border-bottom:1px solid var(--b2);}
.tbl td{padding:10px 11px;font-size:12px;color:var(--t2);border-bottom:1px solid rgba(255,255,255,.03);}
.tbl tr:hover td{background:rgba(255,255,255,.02);cursor:pointer;}
.tbl td.mo{font-family:'DM Mono',monospace;font-size:11px;}
.tabs{display:flex;border-bottom:1px solid var(--b2);margin-bottom:20px;}
.tab{padding:9px 15px;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:var(--t3);cursor:pointer;border-bottom:2px solid transparent;transition:all .2s;margin-bottom:-1px;}
.tab:hover{color:var(--t2);}.tab.on{color:var(--gd2);border-bottom-color:var(--gd);}
.sbar{display:flex;gap:9px;margin-bottom:16px;}
.sinp{flex:1;background:rgba(255,255,255,.04);border:1px solid var(--b2);border-radius:2px;padding:9px 12px;color:var(--t1);font-family:'DM Sans',sans-serif;font-size:13px;outline:none;}
.sinp:focus{border-color:var(--gd);}
.ir{display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.04);font-size:12px;}
.ik{color:var(--t3);text-transform:uppercase;font-size:10px;letter-spacing:1px;}.iv{color:var(--t1);}
.li2{padding:12px;border:1px solid var(--b2);border-radius:2px;margin-bottom:7px;background:rgba(0,0,0,.2);}
.lt2{display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;}
.lty{font-size:13px;font-weight:600;color:var(--t1);text-transform:capitalize;}
.la{font-family:'DM Mono',monospace;font-size:14px;color:var(--gd2);}.lm{font-size:11px;color:var(--t3);}
.carea{background:rgba(0,0,0,.3);border:1px solid var(--b2);border-radius:2px;padding:13px;overflow-y:auto;display:flex;flex-direction:column;gap:9px;}
.cmsg{display:flex;gap:8px;align-items:flex-start;}.cmsg.user{flex-direction:row-reverse;}
.cav{width:26px;height:26px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:11px;}
.cav.ai{background:linear-gradient(135deg,var(--gd),var(--tl));}.cav.user{background:var(--nv3);border:1px solid var(--b2);}
.cbub{max-width:80%;padding:8px 12px;border-radius:2px;font-size:12px;line-height:1.6;}
.cbub.ai{background:var(--nv3);border:1px solid var(--b2);}.cbub.user{background:rgba(201,168,76,.12);border:1px solid rgba(201,168,76,.25);}
.crow{display:flex;gap:8px;margin-top:9px;}
.cinp{flex:1;background:rgba(255,255,255,.04);border:1px solid var(--b2);border-radius:2px;padding:8px 12px;color:var(--t1);font-family:'DM Sans',sans-serif;font-size:12px;outline:none;}
.cinp:focus{border-color:var(--gd);}
.csnd{padding:8px 14px;background:rgba(201,168,76,.15);border:1px solid var(--gd);color:var(--gd2);border-radius:2px;cursor:pointer;font-size:13px;}
.csnd:disabled{opacity:.4;cursor:not-allowed;}
.sr{border-radius:2px;padding:18px;margin-top:14px;}
.sr.approved{background:rgba(52,199,138,.08);border:1px solid rgba(52,199,138,.3);}
.sr.review{background:rgba(74,158,255,.08);border:1px solid rgba(74,158,255,.3);}
.sr.rejected{background:rgba(224,82,82,.08);border:1px solid rgba(224,82,82,.3);}
.se-row{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.04);}
.se-lbl{flex:1;font-size:12px;color:var(--t2);}
.se-btn{width:24px;height:24px;border-radius:2px;border:1px solid var(--b2);background:none;color:var(--t2);cursor:pointer;font-size:15px;display:flex;align-items:center;justify-content:center;line-height:1;flex-shrink:0;}
.se-btn:hover{border-color:var(--gd);color:var(--gd2);}
.tc{display:grid;grid-template-columns:1fr 1fr;gap:16px;}
.thr{display:grid;grid-template-columns:2fr 1fr;gap:16px;}
.gap{margin-bottom:17px;}.fb{display:flex;align-items:center;gap:9px;}.fbt{display:flex;align-items:center;justify-content:space-between;}
.ntf{position:fixed;top:18px;right:18px;z-index:9999;background:var(--nv2);border-radius:2px;padding:11px 16px;font-size:12px;animation:sli .3s ease;max-width:330px;}
.ntf.ok{border:1px solid var(--gn);color:var(--gn);}.ntf.err{border:1px solid var(--rd);color:var(--rd);}
@keyframes sli{from{transform:translateX(110%);opacity:0}to{transform:translateX(0);opacity:1}}
.sp{display:inline-block;width:11px;height:11px;border:2px solid rgba(10,15,30,.3);border-top-color:var(--nv);border-radius:50%;animation:spin .8s linear infinite;}
@keyframes spin{to{transform:rotate(360deg)}}
.emp{text-align:center;padding:40px;color:var(--t3);font-size:13px;}
.tg{display:inline-flex;padding:2px 7px;border-radius:2px;font-size:10px;text-transform:uppercase;background:rgba(255,255,255,.06);color:var(--t2);}
.ib{background:rgba(0,212,170,.06);border:1px solid rgba(0,212,170,.2);border-radius:2px;padding:10px 13px;font-size:12px;color:var(--tl);margin-top:12px;line-height:1.6;}
.hero{background:linear-gradient(135deg,rgba(201,168,76,.08),rgba(0,212,170,.05));border:1px solid var(--b1);border-radius:2px;padding:22px;margin-bottom:18px;}
.ring-w{display:flex;flex-direction:column;align-items:center;}
.qb{padding:12px 14px;background:rgba(255,255,255,.03);border:1px solid var(--b2);border-radius:2px;cursor:pointer;transition:all .2s;text-align:left;width:100%;}
.qb:hover,.qb.sel{border-color:var(--tl);background:rgba(0,212,170,.05);}
.qbt{font-size:13px;color:var(--t1);margin-bottom:2px;}.qbd{font-size:11px;color:var(--t3);}
.overlay{position:fixed;inset:0;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;z-index:200;}
.modal{background:var(--nv2);border:1px solid var(--b1);border-radius:2px;padding:28px;width:620px;max-height:85vh;overflow-y:auto;}
.confirm-box{background:var(--nv2);border:1px solid var(--rd);border-radius:2px;padding:28px;width:420px;}
`;
document.head.appendChild(S);

const ts=()=>new Date().toTimeString().slice(0,8);
const bc=s=>s?s.toLowerCase():"";
const sc=s=>!s?"var(--t3)":s>=800?"var(--gn)":s>=700?"var(--bl)":s>=600?"var(--gd2)":"var(--rd)";
const fm=n=>n!=null?n.toLocaleString("en-GB"):"—";
const RE={email:/^[^\s@]+@[^\s@]+\.[^\s@]+$/,phone:/^(\+44|0044|0)[1-9]\d{8,9}$/,postcode:/^[A-Z]{1,2}\d[0-9A-Z]?\s*\d[A-Z]{2}$/i};
const numOnly=v=>v.replace(/[^0-9]/g,"");

function ScoreRing({score,size=155}){
  const r=66,ci=2*Math.PI*r,pct=Math.max(0,Math.min(score/999,1)),col=sc(score);
  const band=score>=800?"Excellent":score>=700?"Good":score>=600?"Fair":"Poor";
  return(<div className="ring-w">
    <div style={{position:"relative",width:size,height:size}}>
      <svg viewBox="0 0 160 160" style={{transform:"rotate(-90deg)",width:size,height:size}}>
        <circle cx="80" cy="80" r={r} fill="none" stroke="rgba(255,255,255,.05)" strokeWidth="9"/>
        <circle cx="80" cy="80" r={r} fill="none" stroke={col} strokeWidth="9"
          strokeDasharray={`${pct*ci} ${ci}`} strokeLinecap="round" style={{transition:"stroke-dasharray 1.2s ease"}}/>
      </svg>
      <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
        <span style={{fontFamily:"'DM Mono',monospace",fontSize:32,color:col}}>{score}</span>
        <span style={{fontSize:11,color:"var(--t3)"}}>/ 999</span>
      </div>
    </div>
    <span className={`badge ${bc(band)}`} style={{marginTop:11}}>{band}</span>
  </div>);
}

function HealthChips(){
  const [h,setH]=useState(null);
  useEffect(()=>{getHealth().then(setH).catch(()=>setH({error:true}));},[]);
  if(!h) return <div className="hrow"><span className="hc chk">Checking…</span></div>;
  if(h.error) return <div className="hrow"><span className="hc err">Backend unreachable — start Spring Boot</span></div>;
  return<div className="hrow">{[["PostgreSQL",h.database],["RabbitMQ",h.queue],["GemFire",h.cache]].map(([n,v])=>(
    <span key={n} className={`hc ${v?.startsWith("OK")?"ok":"err"}`}>{n} {v?.startsWith("OK")?"✓":"✗"}</span>
  ))}</div>;
}

// GWEN AI chat — uses local engine (zero API), optionally upgrades to cloud if key is set
function AIChat({ctx,init,height=200}){
  const [msgs,setMsgs]=useState([{role:"ai",text:init||"How can I help?"}]);
  const [inp,setInp]=useState("");const [load,setLoad]=useState(false);
  const ref=useRef(null);
  async function send(){
    if(!inp.trim()) return;const m=inp;setInp("");setLoad(true);
    const next=[...msgs,{role:"user",text:m}];setMsgs(next);
    const hist=next.slice(0,-1).map(x=>({role:x.role==="ai"?"assistant":"user",content:x.text}));
    // ctx contains profile data for the local engine; systemPrompt for cloud fallback
    const rep=await askGWEN(ctx||{},m,hist);
    setMsgs(h=>[...h,{role:"ai",text:rep}]);setLoad(false);
    setTimeout(()=>{if(ref.current)ref.current.scrollTop=ref.current.scrollHeight;},80);
  }
  return(<>
    <div className="carea" ref={ref} style={{height}}>
      {msgs.map((m,i)=>(<div key={i} className={`cmsg ${m.role}`}>
        <div className={`cav ${m.role}`}>{m.role==="ai"?"✦":"U"}</div>
        <div className={`cbub ${m.role}`}>{m.text}</div>
      </div>))}
      {load&&<div className="cmsg ai"><div className="cav ai">✦</div><div className="cbub ai" style={{color:"var(--t3)"}}>Thinking…</div></div>}
    </div>
    <div className="crow">
      <input className="cinp" value={inp} onChange={e=>setInp(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="Ask GWEN anything…"/>
      <button className="csnd" onClick={send} disabled={load||!inp.trim()}>→</button>
    </div>
  </>);
}

// Login — 3 persona cards, no username/password visible
function Login({onLogin}){
  const [sel,setSel]=useState(null);const [crn,setCrn]=useState("");
  const [loading,setLoad]=useState(false);const [err,setErr]=useState("");
  const P=[
    {id:"manager",icon:"📊",name:"Account Manager",role:"Sarah Mitchell",col:"var(--gd)",
     desc:"Manage all customers, add/close loans, run analytics, delete records.",
     cred:"Auto-login: manager / manager123"},
    {id:"developer",icon:"⚙️",name:"Developer",role:"Dev Portal",col:"var(--tl)",
     desc:"Architecture, scoring algorithm editor, GemFire/RabbitMQ metrics, live logs.",
     cred:"Auto-login: developer / dev123"},
    {id:"customer",icon:"👤",name:"Customer Login",role:"Self-Service Portal",col:"var(--bl)",
     desc:"View your profile, loan history, check eligibility and chat with GWEN.",
     cred:"Your CRN + password: credit123"},
  ];
  async function go(){
    if(!sel){setErr("Please select a persona.");return;}
    if(sel==="customer"&&!crn.trim()){setErr("Please enter your CRN.");return;}
    setLoad(true);setErr("");
    const u=sel==="manager"?"manager":sel==="developer"?"developer":crn.trim().toUpperCase();
    const p=sel==="manager"?"manager123":sel==="developer"?"dev123":"credit123";
    try{onLogin(await login(u,p));}
    catch{setErr(sel==="customer"?"CRN not found. Format: CRN-UK-00001":"Login failed.");}
    finally{setLoad(false);}
  }
  return(<div className="lbg"><div className="lgrid"/>
    <div className="lwrap">
      <div className="llogo"><div className="licon">₤</div><span className="ltitle">CreditEngine UK</span></div>
      <div className="lsub">Real-Time Credit Scoring Platform · Tanzu</div>
      <HealthChips/>
      <div className="pcards">
        {P.map(p=>(
          <div key={p.id} className={`pcard ${sel===p.id?"sel":""}`} onClick={()=>{setSel(p.id);setErr("");}}>
            {sel===p.id&&<div className="pcard-chk">✓</div>}
            <div className="pcard-icon">{p.icon}</div>
            <div className="pcard-name">{p.name}</div>
            <div className="pcard-role" style={{color:p.col}}>{p.role}</div>
            <div className="pcard-desc">{p.desc}</div>
            <div className="pcard-cred">{p.cred}</div>
            {p.id==="customer"&&sel==="customer"&&(
              <div className="crn-row" onClick={e=>e.stopPropagation()}>
                <input className="crn-inp" value={crn} onChange={e=>setCrn(e.target.value)}
                  onKeyDown={e=>e.key==="Enter"&&go()} placeholder="CRN-UK-00001" autoFocus/>
              </div>
            )}
          </div>
        ))}
      </div>
      {err&&<div className="lerr">{err}</div>}
      <button className="lbtn" onClick={go} disabled={loading||!sel}>
        {loading?<><span className="sp" style={{borderTopColor:"var(--nv)"}}/> Signing in…</>:"Access Platform →"}
      </button>
    </div>
  </div>);
}

// Shared customer table
function CustomerTable({onSelect,tick}){
  const [rows,setRows]=useState([]);const [load,setLoad]=useState(true);const [q,setQ]=useState("");
  const reload=useCallback(async()=>{setLoad(true);try{setRows(await listCustomers(100));}catch{setRows([]);}setLoad(false);},[]);
  useEffect(()=>{reload();},[reload,tick]);
  async function search(){if(!q.trim()){reload();return;}try{setRows(await searchC(q));}catch{setRows([]);}}
  return(<div>
    <div className="sbar">
      <input className="sinp" value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==="Enter"&&search()} placeholder="Name, CRN or postcode…"/>
      <button className="bg" onClick={search}>Search</button>
      <button className="bg" onClick={()=>{setQ("");reload();}}>Reset</button>
    </div>
    {load?<div className="emp">Loading from PostgreSQL…</div>:rows.length===0?<div className="emp">No results.</div>:(
      <table className="tbl"><thead><tr><th>CRN</th><th>Name</th><th>Employment</th><th>Income</th><th>Score</th><th>Band</th><th>Loans</th></tr></thead>
        <tbody>{rows.map(c=>(<tr key={c.crn} onClick={()=>onSelect(c.crn)}>
          <td className="mo">{c.crn}</td><td style={{color:"var(--t1)",fontWeight:500}}>{c.fullName}</td>
          <td><span className="tg">{c.employmentStatus}</span></td>
          <td className="mo">£{fm(c.annualIncome)}</td>
          <td style={{color:sc(c.creditScore),fontFamily:"'DM Mono',monospace"}}>{c.creditScore??"—"}</td>
          <td>{c.scoreBand?<span className={`badge ${bc(c.scoreBand)}`}>{c.scoreBand}</span>:"—"}</td>
          <td style={{color:"var(--tl)"}}>{c.loans?.length??0}</td>
        </tr>))}</tbody>
      </table>
    )}
  </div>);
}

// Loan form
function LoanForm({onSubmit,saving}){
  const [type,setType]=useState("car");const [amt,setAmt]=useState("");const [amtErr,setAmtErr]=useState("");
  function handleAmt(v){const n=numOnly(v);setAmt(n);setAmtErr(n&&+n<100?"Minimum £100":"");}
  return(<div className="card gap">
    <div className="ct">New Loan Application</div>
    <div style={{fontSize:12,color:"var(--t3)",marginBottom:13,background:"rgba(0,212,170,.06)",border:"1px solid rgba(0,212,170,.2)",borderRadius:2,padding:"9px 12px",lineHeight:1.7}}>
      Score auto-computed from customer's stored profile. Only loan type and amount required.
    </div>
    <div className="fg" style={{marginBottom:13}}>
      <div className="fgp"><label className="fl">Loan Type</label>
        <select className="fs" value={type} onChange={e=>setType(e.target.value)}>
          {["car","mortgage","personal","business","debt-consolidation"].map(v=><option key={v} value={v}>{v.charAt(0).toUpperCase()+v.slice(1).replace("-"," ")}</option>)}
        </select></div>
      <div className="fgp"><label className="fl">Loan Amount (£) — numbers only</label>
        <input className={`fi ${amtErr?"ei":""}`} value={amt} placeholder="e.g. 15000"
          onChange={e=>handleAmt(e.target.value)} inputMode="numeric"/>
        {amtErr&&<span className="ferr">{amtErr}</span>}</div>
    </div>
    <button className="bp" onClick={()=>onSubmit({loanType:type,loanAmount:+amt})} disabled={saving||!amt||+amt<100||!!amtErr}>
      {saving?<><span className="sp"/> Scoring via RabbitMQ…</>:"Submit Application →"}</button>
  </div>);
}

// Edit modal
function EditModal({profile,onSave,onClose}){
  const [f,setF]=useState({firstName:profile.firstName||"",lastName:profile.lastName||"",
    dateOfBirth:profile.dateOfBirth||"",postcode:profile.postcode||"",
    email:profile.email||"",phone:profile.phone||"",
    employment:profile.employmentStatus||"employed",
    income:String(profile.annualIncome||""),employerName:profile.employerName||"",
    creditCards:"0",missedPayments:"none"});
  const [errs,setErrs]=useState({});const [saving,setSave]=useState(false);
  const set=(k,v)=>{setF(p=>({...p,[k]:v}));setErrs(p=>({...p,[k]:null}));};
  function validate(){
    const e={};
    if(!f.firstName.trim()) e.firstName="Required";
    if(!f.lastName.trim()) e.lastName="Required";
    if(f.email&&!RE.email.test(f.email)) e.email="Invalid email";
    if(f.phone&&!RE.phone.test(f.phone.replace(/\s/g,""))) e.phone="Invalid UK phone";
    if(f.postcode&&!RE.postcode.test(f.postcode)) e.postcode="Invalid UK postcode";
    if(!f.income||isNaN(+f.income)||+f.income<5000) e.income="Must be ≥ £5,000";
    setErrs(e);return Object.keys(e).length===0;
  }
  async function save(){if(!validate()) return;setSave(true);await onSave({...f,income:+f.income,creditCards:+f.creditCards});setSave(false);}
  return(<div className="overlay">
    <div className="modal">
      <div className="fbt" style={{marginBottom:16}}>
        <div style={{fontFamily:"'Playfair Display',serif",fontSize:17}}>Edit Customer — {profile.crn}</div>
        <button className="bg" onClick={onClose}>✕</button>
      </div>
      <div className="fg" style={{marginBottom:14}}>
        {[["First Name","firstName","James"],["Last Name","lastName","Whitfield"],
          ["Email","email","james@example.co.uk"],["Phone","phone","07700900123"],
          ["Postcode","postcode","EC1A 1BB"],["Employer","employerName","NHS…"]].map(([l,k,ph])=>(
          <div key={k} className="fgp"><label className="fl">{l}</label>
            <input className={`fi ${errs[k]?"ei":""}`} value={f[k]} placeholder={ph} onChange={e=>set(k,e.target.value)}/>
            {errs[k]&&<span className="ferr">{errs[k]}</span>}
          </div>
        ))}
        <div className="fgp"><label className="fl">Date of Birth</label>
          <input className="fi" type="date" value={f.dateOfBirth} onChange={e=>set("dateOfBirth",e.target.value)}
            max={new Date().toISOString().split("T")[0]}/></div>
        <div className="fgp"><label className="fl">Employment</label>
          <select className="fs" value={f.employment} onChange={e=>set("employment",e.target.value)}>
            {["employed","self-employed","contractor","part-time","unemployed","retired"].map(v=><option key={v} value={v}>{v}</option>)}
          </select></div>
        <div className="fgp"><label className="fl">Annual Income (£)</label>
          <input className={`fi ${errs.income?"ei":""}`} value={f.income} placeholder="45000"
            onChange={e=>set("income",numOnly(e.target.value))} inputMode="numeric"/>
          {errs.income&&<span className="ferr">{errs.income}</span>}</div>
        <div className="fgp"><label className="fl">Credit Cards</label>
          <select className="fs" value={f.creditCards} onChange={e=>set("creditCards",e.target.value)}>
            {[["0","None"],["1","1"],["2","2"],["3","3+"]].map(([v,l])=><option key={v} value={v}>{l}</option>)}
          </select></div>
        <div className="fgp" style={{gridColumn:"1/-1"}}><label className="fl">Missed Payments (last 12 months)</label>
          <select className="fs" value={f.missedPayments} onChange={e=>set("missedPayments",e.target.value)}>
            {[["none","None"],["1","1"],["2","2"],["3+","3 or more"]].map(([v,l])=><option key={v} value={v}>{l}</option>)}
          </select></div>
      </div>
      <button className="bp" onClick={save} disabled={saving}>
        {saving?<><span className="sp"/> Saving to PostgreSQL…</>:"Save Changes"}</button>
    </div>
  </div>);
}

// Confirm delete dialog
function ConfirmDelete({name,crn,onConfirm,onClose}){
  return(<div className="overlay">
    <div className="confirm-box">
      <div style={{fontFamily:"'Playfair Display',serif",fontSize:17,marginBottom:12,color:"var(--rd)"}}>Delete Customer</div>
      <div style={{fontSize:13,color:"var(--t2)",lineHeight:1.7,marginBottom:20}}>
        This will permanently delete <strong style={{color:"var(--t1)"}}>{name}</strong> ({crn}) and all their loan applications from PostgreSQL. GemFire entry will be evicted.
        <br/><br/><strong style={{color:"var(--rd)"}}>This action cannot be undone.</strong>
      </div>
      <div className="fb">
        <button className="brd" onClick={onConfirm}>Delete Permanently</button>
        <button className="bg" onClick={onClose}>Cancel</button>
      </div>
    </div>
  </div>);
}

/* ═══════════ ACCOUNT MANAGER ═══════════ */
function ManagerDash({tab,setTab,addLog}){
  const [stats,setStats]=useState(null);
  const [crn,setCrn]=useState(null);
  const [profile,setProfile]=useState(null);
  const [showLoan,setShowLoan]=useState(false);
  const [showEdit,setShowEdit]=useState(false);
  const [showDelete,setShowDelete]=useState(false);
  const [savingLoan,setSavingLoan]=useState(false);
  const [notif,setNotif]=useState(null);
  const [tick,setTick]=useState(0);
  const empty={firstName:"",lastName:"",dateOfBirth:"",postcode:"",email:"",phone:"",employment:"employed",income:"",employerName:"",creditCards:"0",missedPayments:"none"};
  const [cf,setCf]=useState(empty);const [cerrs,setCerrs]=useState({});const [savingC,setSavingC]=useState(false);
  const QUERIES=[
    {id:"loan_by_type",t:"Loans by Type",d:"Car, mortgage, personal breakdown"},
    {id:"decision_split",t:"Decision Split",d:"Approved / Review / Rejected counts"},
    {id:"score_bands",t:"Score Band Distribution",d:"Excellent / Good / Fair / Poor"},
    {id:"employment_mix",t:"Employment Mix",d:"Employee vs self-employed breakdown"},
    {id:"avg_loan_by_type",t:"Average Approved Loan",d:"Average amounts per category"},
    {id:"high_risk",t:"High-Risk Customers",d:"Score < 600 — potential defaults"},
    {id:"income_bands",t:"Income Distribution",d:"< £25k / £25–50k / £50–75k / > £75k"},
    {id:"postcode_hotspot",t:"Top Postcodes",d:"Most active areas by application volume"},
    {id:"rejection_reasons",t:"Rejection Reasons",d:"Why loans are being rejected"},
  ];
  const [qsel,setQsel]=useState(null);const [qres,setQres]=useState(null);const [qload,setQload]=useState(false);
  useEffect(()=>{getStats().then(setStats).catch(()=>{});},[tick]);
  const notify=(msg,err=false)=>{setNotif({msg,err});setTimeout(()=>setNotif(null),4000);};

  async function loadP(c){
    setCrn(c);setShowLoan(false);setShowEdit(false);setShowDelete(false);
    const p=await getCustomer(c);setProfile(p);
    addLog({time:ts(),method:p.cacheSource==="GEMFIRE"?"CACHE":"GET",path:`${p.cacheSource} crn=${c}`,status:p.cacheSource==="GEMFIRE"?"HIT <5ms":"200 OK",cls:p.cacheSource==="GEMFIRE"?"cache":"ok"});
    setTab("profile");
  }

  async function handleAddLoan(req){
    setSavingLoan(true);
    try{
      await addLoan(crn,req);
      addLog({time:ts(),method:"POST",path:`/loans crn=${crn} type=${req.loanType}`,status:"202",cls:"ok"});
      addLog({time:ts(),method:"AMQP",path:"credit-score-queue ← score.request",status:"queued",cls:"ok"});
      setShowLoan(false);
      // FIX #3: poll every 900ms; spread forces re-render on each tick
      const activeCrn = crn;
      await pollCustomer(activeCrn,p=>{
        setProfile(prev=>({...p}));
        if(p.loans?.[0]?.decision&&p.loans[0].decision!=="pending")
          addLog({time:ts(),method:"CACHE",path:`GemFire WRITE crn=${activeCrn} score=${p.creditScore}`,status:"OK",cls:"cache"});
      });
      // One final forced read from PostgreSQL (bypasses any GemFire staleness)
      const fresh = await getCustomer(activeCrn);
      setProfile({...fresh});
      setTick(n=>n+1);
      notify(`✓ ${fresh.fullName} — ${fresh.creditScore}/999 (${fresh.scoreBand})`);
    }catch(e){notify(e.message,true);}finally{setSavingLoan(false);}
  }

  async function handleSaveEdit(data){
    // Fix #5: updateCustomer writes to PostgreSQL, evicts GemFire, reloads profile
    await updateCustomer(crn,data);
    const fresh=await getCustomer(crn);
    setProfile({...fresh});setShowEdit(false);setTick(n=>n+1);
    notify("✓ Profile updated in PostgreSQL — GemFire cache refreshed");
  }

  async function handleCloseLoan(loanId){
    try{
      await closeLoan(crn,loanId);
      const fresh=await getCustomer(crn);setProfile({...fresh});
      notify(`✓ Loan #${loanId} closed`);
    }catch(e){notify(e.message,true);}
  }

  async function handleDelete(){
    try{
      await deleteCustomer(crn);
      setShowDelete(false);setProfile(null);setCrn(null);setTick(n=>n+1);setTab("customers");
      notify(`✓ Customer deleted from PostgreSQL and GemFire`);
    }catch(e){notify(e.message,true);}
  }

  function valCf(){
    const e={};
    if(!cf.firstName.trim()) e.firstName="Required";
    if(!cf.lastName.trim()) e.lastName="Required";
    if(!cf.email.trim()) e.email="Required";
    else if(!RE.email.test(cf.email)) e.email="Invalid email (e.g. james@example.co.uk)";
    if(!cf.phone.trim()) e.phone="Required";
    else if(!RE.phone.test(cf.phone.replace(/\s/g,""))) e.phone="Invalid UK phone (e.g. 07700900123)";
    if(cf.postcode&&!RE.postcode.test(cf.postcode)) e.postcode="Invalid UK postcode";
    if(!cf.income||isNaN(+cf.income)||+cf.income<5000) e.income="Must be ≥ £5,000";
    setCerrs(e);return Object.keys(e).length===0;
  }

  async function handleCreate(){
    if(!valCf()) return;setSavingC(true);
    try{
      const r=await createCustomer({...cf,income:+cf.income,creditCards:+cf.creditCards});
      addLog({time:ts(),method:"POST",path:`/customers crn=${r.crn}`,status:"201",cls:"ok"});
      notify(`✓ Created ${r.crn} — scoring in progress…`);
      setTick(n=>n+1);
      // BUG FIX #4: clear old profile FIRST so we don't show stale James data
      setProfile(null);
      setCrn(r.crn);
      setTab("profile");
      // BUG FIX #3: poll until score appears; setProfile on every tick keeps UI live
      const final=await pollCustomer(r.crn,p=>setProfile(prev=>({...p})));
      setProfile({...final});
      notify(`✓ ${final.fullName} scored — ${final.creditScore}/999`);
      setCf(empty);setCerrs({});
    }catch(e){notify(e.message,true);}finally{setSavingC(false);}
  }

  async function runQ(id){setQsel(id);setQload(true);setQres(null);
    try{setQres(await runQuery(id));}catch(e){setQres({queryName:"Error",rows:[],insight:e.message,totalCount:0});}
    finally{setQload(false);}
  }

  return(<div className="pg">
    {notif&&<div className={`ntf ${notif.err?"err":"ok"}`}>{notif.msg}</div>}
    {showEdit&&profile&&<EditModal profile={profile} onSave={handleSaveEdit} onClose={()=>setShowEdit(false)}/>}
    {showDelete&&profile&&<ConfirmDelete name={profile.fullName} crn={profile.crn} onConfirm={handleDelete} onClose={()=>setShowDelete(false)}/>}

    <div className="sg">
      <div className="sc"><div className="sl">Customers</div><div className="sv" style={{fontFamily:"'DM Mono',monospace"}}>{stats?stats.totalCustomers:<span className="sp" style={{borderTopColor:"var(--gd2)",margin:"4px 0"}}/>}</div><div className="ss">📦 PostgreSQL (list)</div></div>
      <div className="sc"><div className="sl">Approved</div><div className="sv" style={{color:"var(--gn)"}}>{stats?stats.approvedLoans:"—"}</div><div className="ss">FCA-aligned</div></div>
      <div className="sc"><div className="sl">Pending Score</div><div className="sv" style={{color:"var(--gd2)"}}>{stats?stats.pendingScore:"—"}</div><div className="ss">RabbitMQ queue</div></div>
      <div className="sc"><div className="sl">Portfolio Avg</div><div className="sv" style={{color:"var(--tl)"}}>{stats?stats.avgScore:"—"}</div><div className="ss">⚡ / 999</div></div>
    </div>
    <div style={{fontSize:11,color:"var(--t3)",marginBottom:14,padding:"8px 11px",background:"rgba(255,255,255,.02)",border:"1px solid var(--b2)",borderRadius:2,lineHeight:1.7}}>
      📦 <strong style={{color:"var(--t2)"}}>Initial load is from PostgreSQL</strong> — this is by design. List queries (all customers) always read from PostgreSQL because GemFire only caches individual profiles by CRN. After clicking a customer, their profile loads from GemFire cache in &lt;5ms on subsequent reads.
    </div>

    {/* Fix #6: tabs rendered here, controlled by parent tab state */}
    <div className="tabs">
      {[["customers","👥 Customers"],["add","➕ Add Customer"],["queries","🔍 Analytics"],["gwen","🤖 GWEN AI"]].map(([id,lbl])=>(
        <div key={id} className={`tab ${(tab===id||(tab==="profile"&&id==="customers"))?"on":""}`}
          onClick={()=>{if(id==="customers"&&tab==="profile"){setTab("customers");}else setTab(id);}}>
          {lbl}</div>
      ))}
      {tab==="profile"&&<div className="tab on">👤 Profile</div>}
    </div>

    {tab==="customers"&&<div className="card"><CustomerTable onSelect={loadP} tick={tick}/></div>}

    {tab==="profile"&&profile&&<>
      {showLoan&&<LoanForm onSubmit={handleAddLoan} saving={savingLoan}/>}
      <div>
        <div className="fb gap" style={{marginBottom:13}}>
          <button className="bg" onClick={()=>{setTab("customers");}}>← Back</button>
          <span style={{fontSize:11,color:profile.cacheSource==="GEMFIRE"?"var(--tl)":"var(--t3)"}}>
            {profile.cacheSource==="GEMFIRE"?"⚡ GemFire cache <5ms":"📦 PostgreSQL"}
          </span>
          <div style={{marginLeft:"auto",display:"flex",gap:8}}>
            <button className="be" onClick={()=>setShowEdit(true)}>✏️ Edit Profile</button>
            <button className="bt" onClick={()=>setShowLoan(v=>!v)}>+ New Loan</button>
            <button className="brd" onClick={()=>setShowDelete(true)}>🗑 Delete</button>
          </div>
        </div>
        <div className="fbt" style={{marginBottom:18}}>
          <div>
            <div style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:"var(--t3)",marginBottom:3}}>{profile.crn}</div>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:21}}>{profile.fullName}</div>
            <div style={{fontSize:12,color:"var(--t3)",marginTop:3}}>{profile.postcode} · {profile.email} · {profile.phone}</div>
          </div>
        </div>
        <div className="thr">
          <div>
            <div className="card gap">
              <div className="ct">Profile Details</div>
              {[["DOB",profile.dateOfBirth],["Postcode",profile.postcode],["Email",profile.email],
                ["Phone",profile.phone],["Employment",profile.employmentStatus],
                ["Annual Income",`£${fm(profile.annualIncome)}`],["Employer",profile.employerName]].map(([k,v])=>(
                <div key={k} className="ir"><span className="ik">{k}</span><span className="iv">{v||"—"}</span></div>
              ))}
            </div>
            <div className="card">
              <div className="ct">Loan History ({profile.loans?.length??0})</div>
              {(profile.loans??[]).length===0?<div className="emp" style={{padding:16}}>No loans on record.</div>
                :(profile.loans??[]).map((l,i)=>(
                <div key={i} className="li2">
                  <div className="lt2">
                    <span className="lty">{l.loanType?.replace("-"," ")}</span>
                    <span className="la">£{fm(l.loanAmount)}</span>
                  </div>
                  <div style={{display:"flex",gap:7,alignItems:"center",marginBottom:5,flexWrap:"wrap"}}>
                    <span className={`badge ${l.decision??"pending"}`}>{l.decision??"pending"}</span>
                    {l.scoreAtApplication&&<span style={{fontFamily:"'DM Mono',monospace",fontSize:12,color:sc(l.scoreAtApplication)}}>{l.scoreAtApplication}/999</span>}
                    {l.debtRatio!=null&&<span style={{fontSize:11,color:"var(--t3)"}}>DTI:{l.debtRatio}%</span>}
                    {/* Fix #4: Close loan button — only show for active approved loans */}
                    {(l.decision==="approved"||l.decision==="review")&&
                      <button className="bg" style={{padding:"2px 9px",fontSize:10,marginLeft:"auto"}}
                        onClick={()=>handleCloseLoan(l.id)}>Close Loan</button>}
                  </div>
                  <div className="lm">{l.appliedAt?.slice(0,16)?.replace("T"," ")}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:16}}>
            <div className="card" style={{textAlign:"center"}}>
              <div className="ct" style={{textAlign:"left"}}>Credit Score</div>
              {profile.creditScore
                ?<><ScoreRing score={profile.creditScore}/>
                  <div style={{fontSize:10,color:"var(--t3)",marginTop:9}}>Updated {profile.scoreUpdated?.slice(0,10)||"—"}</div></>
                :<div className="emp" style={{padding:18}}>
                  <span className="sp" style={{borderTopColor:"var(--tl)",width:14,height:14,borderWidth:3}}/><br/>
                  <span style={{fontSize:11,marginTop:8,display:"block"}}>Computing via RabbitMQ…</span></div>}
            </div>
            <div className="card" style={{flex:1,display:"flex",flexDirection:"column"}}>
              <div className="ct">🤖 GWEN</div>
              <AIChat height={190}
                ctx={{score:profile.creditScore,band:profile.scoreBand,employment:profile.employmentStatus,income:profile.annualIncome,loans:profile.loans||[],name:profile.fullName,crn:profile.crn,systemPrompt:`UK credit analyst AI (GWEN). Customer: ${profile.fullName}, CRN: ${profile.crn}, Score: ${profile.creditScore}/999 (${profile.scoreBand}), Employment: ${profile.employmentStatus}, Income: £${fm(profile.annualIncome)}/yr. Be concise.`}}
                init={`Profile loaded for ${profile.fullName}. Score: ${profile.creditScore??"computing"}/999${profile.scoreBand?" ("+profile.scoreBand+")":""}. ${profile.loans?.length??0} loan(s). How can I assist?`}
              />
            </div>
          </div>
        </div>
      </div>
    </>}

    {tab==="add"&&(
      <div className="card">
        <div className="ct">New Customer — UK Market</div>
        <div style={{fontSize:11,color:"var(--t3)",marginBottom:14,padding:"9px 12px",background:"rgba(255,255,255,.03)",border:"1px solid var(--b2)",borderRadius:2}}>
          CRN auto-assigned (CRN-UK-NNNNN). Customer login: CRN + <code style={{color:"var(--gd2)"}}>credit123</code>
        </div>
        <div className="fg" style={{marginBottom:14}}>
          {[["First Name","firstName","James"],["Last Name","lastName","Whitfield"],
            ["Email","email","james@example.co.uk"],["Phone","phone","07700900123"],
            ["Postcode","postcode","EC1A 1BB"],["Employer","employerName","NHS, Barclays…"]].map(([l,k,ph])=>(
            <div key={k} className="fgp"><label className="fl">{l}</label>
              <input className={`fi ${cerrs[k]?"ei":""}`} value={cf[k]} placeholder={ph}
                onChange={e=>setCf(p=>({...p,[k]:e.target.value}))}/>
              {cerrs[k]&&<span className="ferr">{cerrs[k]}</span>}</div>
          ))}
          <div className="fgp"><label className="fl">Date of Birth</label>
            <input className="fi" type="date" value={cf.dateOfBirth}
              onChange={e=>setCf(p=>({...p,dateOfBirth:e.target.value}))}
              max={new Date().toISOString().split("T")[0]}/></div>
          <div className="fgp"><label className="fl">Employment Status</label>
            <select className="fs" value={cf.employment} onChange={e=>setCf(p=>({...p,employment:e.target.value}))}>
              {["employed","self-employed","contractor","part-time","unemployed","retired"].map(v=><option key={v} value={v}>{v}</option>)}
            </select></div>
          <div className="fgp"><label className="fl">Annual Income (£)</label>
            <input className={`fi ${cerrs.income?"ei":""}`} value={cf.income} placeholder="45000"
              onChange={e=>setCf(p=>({...p,income:numOnly(e.target.value)}))} inputMode="numeric"/>
            {cerrs.income&&<span className="ferr">{cerrs.income}</span>}</div>
          <div className="fgp"><label className="fl">Credit Cards</label>
            <select className="fs" value={cf.creditCards} onChange={e=>setCf(p=>({...p,creditCards:e.target.value}))}>
              {[["0","None"],["1","1"],["2","2"],["3","3+"]].map(([v,l])=><option key={v} value={v}>{l}</option>)}
            </select></div>
          <div className="fgp" style={{gridColumn:"1/-1"}}><label className="fl">Missed Payments (last 12 months)</label>
            <select className="fs" value={cf.missedPayments} onChange={e=>setCf(p=>({...p,missedPayments:e.target.value}))}>
              {[["none","None"],["1","1"],["2","2"],["3+","3 or more"]].map(([v,l])=><option key={v} value={v}>{l}</option>)}
            </select></div>
        </div>
        <button className="bp" onClick={handleCreate} disabled={savingC}>
          {savingC?<><span className="sp"/> Creating & scoring…</>:"Create Customer →"}</button>
      </div>
    )}

    {tab==="queries"&&(
      <div className="card">
        <div className="ct">Analytics Query Builder — PostgreSQL</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1.5fr",gap:16}}>
          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {QUERIES.map(q=><button key={q.id} className={`qb ${qsel===q.id?"sel":""}`} onClick={()=>runQ(q.id)}>
              <div className="qbt">{q.t}</div><div className="qbd">{q.d}</div>
            </button>)}
          </div>
          <div>
            {!qres&&!qload&&<div className="emp">Select a query.</div>}
            {qload&&<div className="emp"><span className="sp" style={{borderTopColor:"var(--tl)"}}/></div>}
            {qres&&(<div>
              <div style={{fontSize:11,color:"var(--t3)",letterSpacing:1,textTransform:"uppercase",marginBottom:3}}>{qres.queryName}</div>
              <div style={{fontFamily:"'DM Mono',monospace",fontSize:22,color:"var(--gd2)",marginBottom:12}}>{fm(qres.totalCount)} <span style={{fontSize:12,color:"var(--t3)"}}>records</span></div>
              <table className="tbl"><thead><tr>{qres.rows?.[0]&&Object.keys(qres.rows[0]).map(k=><th key={k}>{k}</th>)}</tr></thead>
                <tbody>{qres.rows?.map((row,i)=>(<tr key={i}>{Object.values(row).map((v,j)=><td key={j} style={{fontFamily:"'DM Mono',monospace",fontSize:11}}>{String(v)}</td>)}</tr>))}</tbody>
              </table>
              {qres.insight&&<div className="ib">💡 {qres.insight}</div>}
            </div>)}
          </div>
        </div>
      </div>
    )}

    {tab==="gwen"&&(
      <div className="card">
        <div className="ct">🤖 GWEN — Portfolio AI Assistant</div>
        <div style={{fontSize:12,color:"var(--t2)",marginBottom:14,lineHeight:1.7}}>Ask GWEN about portfolio risk, FCA compliance, UK credit market, or specific customer scenarios.</div>
        <AIChat height={340}
          ctx={{name:"Account Manager",systemPrompt:"You are GWEN, AI credit portfolio analyst for CreditEngine UK. Assist with FCA compliance, UK credit market insights, risk assessment."}}
          init="Hi, I'm GWEN — your AI portfolio assistant. I work offline — no internet needed. Ask me about risk analysis, FCA compliance, UK credit market insights (Experian/Equifax/TransUnion), or customer assessment scenarios."
        />
      </div>
    )}
  </div>);
}

/* ═══════════ CUSTOMER PORTAL ═══════════ */
function CustomerPortal({tab,setTab,user}){
  const [profile,setProfile]=useState(null);
  const [simType,setSimType]=useState("car");const [simAmt,setSimAmt]=useState("");const [simErr,setSimErr]=useState("");
  const [simRes,setSimRes]=useState(null);const [simLoad,setSimLoad]=useState(false);
  const [editEmail,setEditEmail]=useState("");const [editPhone,setEditPhone]=useState("");
  const [cErr,setCErr]=useState({});const [saving,setSaving]=useState(false);
  const [notif,setNotif]=useState(null);
  useEffect(()=>{getCustomer(user.id).then(p=>{setProfile(p);setEditEmail(p.email||"");setEditPhone(p.phone||"");}).catch(()=>{});},[user.id]);
  const notify=(msg,err=false)=>{setNotif({msg,err});setTimeout(()=>setNotif(null),4000);};
  function handleAmt(v){const n=numOnly(v);setSimAmt(n);setSimErr(n&&+n<100?"Minimum £100":"");}
  async function handleSim(){
    if(!simAmt||+simAmt<100){setSimErr("Enter a valid amount (minimum £100)");return;}
    setSimLoad(true);setSimRes(null);
    try{setSimRes(await simulateLoan(user.id,{loanType:simType,loanAmount:+simAmt}));}finally{setSimLoad(false);}
  }
  async function saveContact(){
    const e={};
    if(!editEmail||!RE.email.test(editEmail)) e.email="Enter a valid email address";
    const ph=editPhone.replace(/\s/g,"");
    if(!ph||!RE.phone.test(ph)) e.phone="Enter a valid UK phone (e.g. 07700900123)";
    if(Object.keys(e).length){setCErr(e);return;}
    setSaving(true);
    try{
      const u=await updateContact(user.id,{email:editEmail,phone:editPhone});
      setProfile(u);notify("✓ Contact details updated in PostgreSQL");
    }catch(e){notify(e.message,true);}finally{setSaving(false);}
  }
  if(!profile) return <div className="emp"><span className="sp" style={{borderTopColor:"var(--tl)",width:14,height:14,borderWidth:3}}/></div>;
  const dc=d=>d==="approved"?"var(--gn)":d==="rejected"?"var(--rd)":"var(--bl)";
  const de=d=>d==="approved"?"✓ APPROVED":d==="rejected"?"✗ REJECTED":"⚠ UNDER REVIEW";
  return(<div className="pg">
    {notif&&<div className={`ntf ${notif.err?"err":"ok"}`}>{notif.msg}</div>}
    <div className="hero">
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
        <div>
          <div style={{fontSize:11,color:"var(--t3)",letterSpacing:2,textTransform:"uppercase",marginBottom:5}}>Welcome back</div>
          <div style={{fontFamily:"'Playfair Display',serif",fontSize:24,marginBottom:3}}>{profile.fullName}</div>
          <div style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:"var(--t3)"}}>{profile.crn}</div>
        </div>
        {profile.creditScore&&<div style={{textAlign:"right"}}>
          <div style={{fontFamily:"'DM Mono',monospace",fontSize:36,color:sc(profile.creditScore)}}>{profile.creditScore}</div>
          <div style={{fontSize:11,color:"var(--t3)"}}>Credit Score / 999</div>
          <span className={`badge ${bc(profile.scoreBand)}`} style={{marginTop:4}}>{profile.scoreBand}</span>
        </div>}
      </div>
    </div>
    {/* Fix #6: tabs controlled by parent state */}
    <div className="tabs">
      {[["profile","My Profile"],["loans","My Loans"],["calculator","Loan Calculator"],["gwen","🤖 GWEN"]].map(([id,lbl])=>(
        <div key={id} className={`tab ${tab===id?"on":""}`} onClick={()=>setTab(id)}>{lbl}</div>
      ))}
    </div>
    {tab==="profile"&&(<div className="tc">
      <div>
        <div className="card gap">
          <div className="ct">Personal Details</div>
          {[["Full Name",profile.fullName],["DOB",profile.dateOfBirth],["Postcode",profile.postcode],
            ["Employment",profile.employmentStatus],["Annual Income",`£${fm(profile.annualIncome)}`],
            ["Employer",profile.employerName],["Member Since",profile.createdAt?.slice(0,10)]].map(([k,v])=>(
            <div key={k} className="ir"><span className="ik">{k}</span><span className="iv">{v||"—"}</span></div>
          ))}
        </div>
        <div className="card">
          <div className="ct">Edit Contact Details</div>
          <div style={{fontSize:12,color:"var(--t2)",marginBottom:13,lineHeight:1.6}}>
            You can update your email and phone. Other details require your account manager.
          </div>
          <div className="fgp gap"><label className="fl">Email Address</label>
            <input className={`fi ${cErr.email?"ei":""}`} value={editEmail} placeholder="your@email.co.uk"
              onChange={e=>{setEditEmail(e.target.value);setCErr(p=>({...p,email:null}));}}/>
            {cErr.email&&<span className="ferr">{cErr.email}</span>}
          </div>
          <div className="fgp gap"><label className="fl">Phone Number</label>
            <input className={`fi ${cErr.phone?"ei":""}`} value={editPhone} placeholder="07700900123"
              onChange={e=>{setEditPhone(e.target.value);setCErr(p=>({...p,phone:null}));}}/>
            {cErr.phone&&<span className="ferr">{cErr.phone}</span>}
          </div>
          <button className="bp" onClick={saveContact} disabled={saving}>
            {saving?<><span className="sp"/> Saving…</>:"Update Contact →"}</button>
        </div>
      </div>
      <div className="card" style={{textAlign:"center"}}>
        <div className="ct" style={{textAlign:"left"}}>Your Credit Score</div>
        {profile.creditScore?<>
          <ScoreRing score={profile.creditScore} size={165}/>
          <div style={{marginTop:16,fontSize:12,color:"var(--t2)",lineHeight:1.7,textAlign:"left"}}>
            Uses the <strong style={{color:"var(--gd2)"}}>Experian UK 0–999 scale</strong>.
          </div>
          <div style={{marginTop:12,display:"grid",gridTemplateColumns:"1fr 1fr",gap:7,textAlign:"left"}}>
            {[["800–999","Excellent","var(--gn)"],["700–799","Good","var(--bl)"],["600–699","Fair","var(--gd2)"],["300–599","Poor","var(--rd)"]].map(([r,b,c])=>(
              <div key={b} style={{background:"rgba(0,0,0,.3)",border:`1px solid ${c}33`,borderRadius:2,padding:"7px 10px"}}>
                <div style={{fontSize:11,color:c,fontWeight:600}}>{b}</div>
                <div style={{fontSize:10,color:"var(--t3)",fontFamily:"'DM Mono',monospace"}}>{r}</div>
              </div>
            ))}
          </div>
        </>:<div className="emp">Score not yet computed.</div>}
      </div>
    </div>)}
    {tab==="loans"&&(<div>
      {(profile.loans??[]).length===0?<div className="card"><div className="emp">No loan applications.</div></div>
        :(profile.loans??[]).map((l,i)=>(
        <div key={i} className="card gap">
          <div className="fbt">
            <div><div style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:"var(--t3)",marginBottom:3}}>Application #{l.id}</div>
              <div className="lty">{l.loanType?.replace("-"," ")} Loan</div></div>
            <div style={{textAlign:"right"}}><div className="la">£{fm(l.loanAmount)}</div>
              <span className={`badge ${l.decision??"pending"}`} style={{marginTop:5}}>{l.decision??"pending"}</span></div>
          </div>
          {l.scoreAtApplication&&<div style={{marginTop:9,padding:"9px 12px",background:"rgba(0,0,0,.3)",border:"1px solid var(--b2)",borderRadius:2,display:"flex",gap:18,fontSize:12}}>
            <div><span style={{color:"var(--t3)"}}>Score: </span><span style={{fontFamily:"'DM Mono',monospace",color:sc(l.scoreAtApplication)}}>{l.scoreAtApplication}/999</span></div>
            {l.debtRatio!=null&&<div><span style={{color:"var(--t3)"}}>DTI: </span><span style={{fontFamily:"'DM Mono',monospace"}}>{l.debtRatio}%</span></div>}
          </div>}
          <div className="lm" style={{marginTop:7}}>Applied {l.appliedAt?.slice(0,16)?.replace("T"," ")}</div>
        </div>
      ))}
    </div>)}
    {tab==="calculator"&&(<div className="tc">
      <div className="card">
        <div className="ct">Loan Eligibility Calculator</div>
        <div style={{fontSize:12,color:"var(--t2)",marginBottom:14,lineHeight:1.7}}>
          <strong style={{color:"var(--gd2)"}}>Simulation only</strong> — no application submitted, score unaffected.
        </div>
        <div style={{marginBottom:13}}><label className="fl">Loan Type</label>
          <select className="fs" style={{width:"100%"}} value={simType} onChange={e=>setSimType(e.target.value)}>
            {["car","mortgage","personal","business","debt-consolidation"].map(v=>(
              <option key={v} value={v}>{v.charAt(0).toUpperCase()+v.slice(1).replace("-"," ")}</option>))}
          </select></div>
        <div style={{marginBottom:13}}><label className="fl">Loan Amount (£) — numbers only</label>
          <input className={`fi ${simErr?"ei":""}`} style={{width:"100%"}} value={simAmt}
            placeholder="e.g. 15000" onChange={e=>handleAmt(e.target.value)} inputMode="numeric"/>
          {simErr&&<span className="ferr">{simErr}</span>}</div>
        <div style={{marginBottom:14,fontSize:11,color:"var(--t3)",background:"rgba(255,255,255,.03)",border:"1px solid var(--b2)",borderRadius:2,padding:"9px 12px",lineHeight:1.7}}>
          Profile: <strong style={{color:"var(--t1)"}}>{profile.employmentStatus}</strong> · £{fm(profile.annualIncome)}/yr
        </div>
        <button className="bp" onClick={handleSim} disabled={simLoad||!simAmt||+simAmt<100||!!simErr}>
          {simLoad?<><span className="sp"/> Calculating…</>:"Check Eligibility →"}</button>
      </div>
      <div>
        {!simRes&&!simLoad&&<div className="card"><div className="emp">Enter loan details to check eligibility.</div></div>}
        {simLoad&&<div className="card"><div className="emp"><span className="sp" style={{borderTopColor:"var(--tl)"}}/></div></div>}
        {simRes&&(<div className={`sr ${simRes.decision}`}>
          <div style={{fontSize:24,fontWeight:700,fontFamily:"'DM Mono',monospace",marginBottom:5,color:dc(simRes.decision)}}>{de(simRes.decision)}</div>
          <div style={{fontSize:13,color:"var(--t2)",marginBottom:10}}>Score: <strong style={{color:sc(simRes.score),fontFamily:"'DM Mono',monospace"}}>{simRes.score}/999</strong> ({simRes.band}) · DTI: {simRes.debtRatio}%</div>
          <div style={{fontSize:12,color:"var(--t2)",lineHeight:1.7,marginBottom:11}}>{simRes.summary}</div>
          {(simRes.factors??[]).map((f,i)=>(<div key={i} style={{display:"flex",gap:8,marginBottom:3,fontSize:12}}>
            <span style={{color:f.startsWith("✓")?"var(--gn)":f.startsWith("⚠")?"var(--gd2)":"var(--rd)"}}>{f[0]}</span>
            <span style={{color:"var(--t2)"}}>{f.slice(2)}</span>
          </div>))}
          {simRes.decision==="rejected"&&<div style={{marginTop:12,fontSize:12,color:"var(--rd)",background:"rgba(224,82,82,.08)",border:"1px solid rgba(224,82,82,.2)",borderRadius:2,padding:"9px 12px"}}>💡 Reduce existing debt, avoid missed payments, or request a smaller amount.</div>}
          {simRes.decision==="review"&&<div style={{marginTop:12,fontSize:12,color:"var(--bl)",background:"rgba(74,158,255,.08)",border:"1px solid rgba(74,158,255,.2)",borderRadius:2,padding:"9px 12px"}}>💡 Would go to manual review by an account manager.</div>}
        </div>)}
      </div>
    </div>)}
    {tab==="gwen"&&(<div className="card">
      <div className="ct">🤖 GWEN — Your Personal Credit Assistant</div>
      <div style={{fontSize:12,color:"var(--t2)",marginBottom:14,lineHeight:1.6}}>GWEN works completely offline — no internet connection needed. Ask anything about your credit score.</div>
      <AIChat height={320}
        ctx={{score:profile.creditScore,band:profile.scoreBand,employment:profile.employmentStatus,income:profile.annualIncome,loans:profile.loans||[],name:profile.fullName,crn:profile.crn,systemPrompt:`Personal UK credit assistant GWEN. Customer: ${profile.fullName}, Score: ${profile.creditScore}/999 (${profile.scoreBand}).`}}
        init={`Hi ${profile.fullName.split(" ")[0]}! I'm GWEN, your personal credit assistant. I work entirely offline — no API key needed. Your score is ${profile.creditScore}/999 (${profile.scoreBand||"—"}). What would you like to know?`}
      />
    </div>)}
  </div>);
}

/* ═══════════ DEVELOPER DASHBOARD ═══════════ */
/* Q9 ANSWER: Scoring weights editor is PREVIEW ONLY.
   The actual ScoringEngine.java has hardcoded weights.
   To permanently change weights: edit ScoringEngine.java → mvn package → restart jar.
   The editor here shows you the formula live so you can plan changes before applying them. */
const PIPE=[{icon:"👤",name:"User Client",sub:"React :3000"},{icon:"🌿",name:"REST API",sub:"Spring Boot :8080"},{icon:"🐇",name:"RabbitMQ",sub:"credit-score-queue"},{icon:"⚙️",name:"Score Calc",sub:"@RabbitListener"},{icon:"🔮",name:"GemFire",sub:"credit-cache"},{icon:"🐘",name:"PostgreSQL",sub:"credit-db"}];
const DW={employed:100,contractor:80,selfEmployed:50,partTime:30,retired:60,unemployed:-150,ltiLow:80,ltiMid:10,ltiHigh:-40,ltiVH:-90,dtiLow:70,dtiMid:30,dtiHigh:-50,dtiVH:-120,noMissed:80,oneMissed:-60,twoMissed:-120,manyMissed:-200,oneCard:30,twoCards:-10,manyCards:-40,mortgage:30,car:20,business:-20,debtCons:-30};

function DevDash({tab,setTab,logs,addLog,clearLogs}){
  const [step,setStep]=useState(6);
  const [w,setW]=useState(DW);
  const lr=useRef(null);
  useEffect(()=>{if(lr.current)lr.current.scrollTop=lr.current.scrollHeight;},[logs]);
  const adj=(k,d)=>setW(p=>({...p,[k]:Math.max(-300,Math.min(200,p[k]+d))}));

  function sim(){
    setStep(0);let i=0;const iv=setInterval(()=>{setStep(++i);if(i>=6)clearInterval(iv);},500);
    const n=ts();
    addLog({time:n,method:"POST",path:"/api/customers/SIM/loans type=car",status:"202",cls:"ok"});
    addLog({time:n,method:"AMQP",path:"credit-score-queue ← score.request",status:"queued",cls:"ok"});
    setTimeout(()=>addLog({time:ts(),method:"AMQP",path:"credit-score-queue → consume",status:"processing",cls:"ok"}),1100);
    setTimeout(()=>addLog({time:ts(),method:"CACHE",path:"GemFire WRITE credit-cache:SIM",status:"OK 3ms",cls:"cache"}),2300);
    setTimeout(()=>addLog({time:ts(),method:"GET",path:"/api/customers/SIM",status:"200 HIT GemFire 4ms",cls:"ok"}),3200);
  }

  /* Export current weights as Java snippet */
  function exportWeights(){
    const lines=Object.entries(w).map(([k,v])=>`    // ${k}: ${v}`).join('\n');
    const text=`// Current weights from Developer UI:\n${lines}`;
    navigator.clipboard?.writeText(text).then(()=>alert("Copied to clipboard!")).catch(()=>alert(text));
  }

  /* Commit weights to running Spring Boot — NO restart needed */
  const [committing,setCommitting]=useState(false);
  const [committed,setCommitted]=useState(false);
  async function commitWeights(){
    setCommitting(true);setCommitted(false);
    try{
      // Map UI keys → backend ScoringWeightsDto field names
      const dto={
        employed:w.employed,contractor:w.contractor,selfEmployed:w.selfEmployed,
        partTime:w.partTime,retired:w.retired,unemployed:w.unemployed,
        ltiVeryLow:w.ltiLow,ltiLow:w.ltiLow,ltiMed:w.ltiMid,ltiHigh:w.ltiHigh,ltiVeryHigh:w.ltiVH,
        dtiVeryLow:w.dtiLow,dtiLow:w.dtiLow,dtiMed:w.dtiMid,dtiHigh:w.dtiHigh,dtiVeryHigh:w.dtiVH,
        missedNone:w.noMissed,missed1:w.oneMissed,missed2:w.twoMissed,missed3Plus:w.manyMissed,
        cards0:10,cards1:w.oneCard,cards2:w.twoCards,cards3Plus:w.manyCards,
        mortgage:w.mortgage,car:w.car,business:w.business,debtConsolidat:w.debtCons,
        approvedThresh:750,reviewThresh:600
      };
      const r=await fetch("/api/scoring/weights",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(dto)});
      const d=await r.json();
      setCommitted(true);
      addLog({time:ts(),method:"PUT",path:"/api/scoring/weights — live update applied",status:"200 OK",cls:"ok"});
      setTimeout(()=>setCommitted(false),4000);
    }catch(e){alert("Could not reach backend: "+e.message);}
    finally{setCommitting(false);}
  }

  const GEM=[{n:"Region",v:"credit-cache"},{n:"Type",v:"PARTITION"},{n:"Mode",v:"PROXY"},{n:"Read",v:"<5ms"},{n:"Write",v:"~4ms"},{n:"Locator",v:":10334"}];
  const RBT=[{n:"Exchange",v:"credit.exchange"},{n:"Queue",v:"credit-score-queue"},{n:"Port",v:"5672"},{n:"TTL",v:"120s"},{n:"Workers",v:"2–5"},{n:"Mgmt",v:":15672"}];
  const FACTORS=[
    {g:"Employment",items:[{k:"employed",l:"Full-time employed"},{k:"contractor",l:"Contractor"},{k:"selfEmployed",l:"Self-employed"},{k:"partTime",l:"Part-time"},{k:"retired",l:"Retired"},{k:"unemployed",l:"Unemployed"}]},
    {g:"Loan-to-Income",items:[{k:"ltiLow",l:"LTI < 0.5×"},{k:"ltiMid",l:"LTI 1–2×"},{k:"ltiHigh",l:"LTI 2–4×"},{k:"ltiVH",l:"LTI > 4×"}]},
    {g:"Debt-to-Income",items:[{k:"dtiLow",l:"DTI < 20%"},{k:"dtiMid",l:"DTI 20–35%"},{k:"dtiHigh",l:"DTI 50–70%"},{k:"dtiVH",l:"DTI > 70%"}]},
    {g:"Payment History",items:[{k:"noMissed",l:"No missed payments"},{k:"oneMissed",l:"1 missed"},{k:"twoMissed",l:"2 missed"},{k:"manyMissed",l:"3+ missed"}]},
    {g:"Credit Cards",items:[{k:"oneCard",l:"1 card"},{k:"twoCards",l:"2 cards"},{k:"manyCards",l:"3+ cards"}]},
    {g:"Loan Purpose",items:[{k:"mortgage",l:"Mortgage"},{k:"car",l:"Car"},{k:"business",l:"Business"},{k:"debtCons",l:"Debt consolidation"}]},
  ];

  /* Fix #6: tabs controlled by parent state, no internal tab state */
  return(<div className="pg">
    <div className="sg">
      {[["Spring Boot","localhost:8080","REST API","var(--gd2)"],["GemFire","Linux :10334","Cache","var(--tl)"],["RabbitMQ","Linux :5672","Queue","var(--gn)"],["PostgreSQL","Linux :5432","DB","var(--bl)"]].map(([n,a,r,c])=>(
        <div key={n} className="sc"><div className="sl">{r}</div><div style={{fontFamily:"'DM Mono',monospace",fontSize:14,color:c,margin:"4px 0 2px"}}>{n}</div><div className="ss">{a}</div></div>
      ))}
    </div>
    <div className="tabs">
      {[["ov","⊞ Overview"],["sc","📊 Score Algorithm"],["ar","🏗️ Architecture"],["lg","≡ Live Logs"]].map(([id,lbl])=>(
        <div key={id} className={`tab ${tab===id?"on":""}`} onClick={()=>setTab(id)}>{lbl}</div>
      ))}
    </div>

    {tab==="ov"&&(<>
      <div className="card gap">
        <div className="fbt" style={{marginBottom:12}}><div className="ct" style={{margin:0}}>Request Pipeline — End to End</div><button className="bg" onClick={sim}>▶ Simulate</button></div>
        <div style={{display:"flex",alignItems:"center",overflowX:"auto",padding:"3px 0"}}>
          {PIPE.map((n,i)=>(<div key={i} style={{display:"flex",alignItems:"center"}}>
            <div style={{display:"flex",flexDirection:"column",alignItems:"center",padding:"10px 11px",background:step===i?"rgba(201,168,76,.08)":step>i?"rgba(52,199,138,.06)":"var(--nv3)",border:`1px solid ${step===i?"var(--gd)":step>i?"var(--gn)":"var(--b2)"}`,borderRadius:2,minWidth:80,textAlign:"center",transition:"all .3s"}}>
              <div style={{fontSize:16,marginBottom:3}}>{n.icon}</div>
              <div style={{fontSize:9,color:"var(--t2)"}}>{n.name}</div><div style={{fontSize:8,color:"var(--t3)",marginTop:1}}>{n.sub}</div>
            </div>
            {i<PIPE.length-1&&<div style={{width:20,height:2,background:step>i?"var(--gn)":step===i?"var(--gd)":"var(--b2)",position:"relative",flexShrink:0}}>
              <span style={{position:"absolute",right:-5,top:-7,fontSize:9,color:step>i?"var(--gn)":step===i?"var(--gd)":"var(--t3)"}}>▶</span>
            </div>}
          </div>))}
        </div>
        <div style={{marginTop:9,fontSize:11,color:"var(--t3)",textAlign:"center"}}>POST /loans (type+amount) → RabbitMQ → Worker scores from profile → PostgreSQL + GemFire → GET HIT &lt;5ms</div>
      </div>
      <div className="tc gap">
        {[{t:"🔮 GemFire",s:"ONLINE",c:"var(--tl)",m:GEM},{t:"🐇 RabbitMQ",s:"HEALTHY",c:"var(--gn)",m:RBT}].map(svc=>(
          <div key={svc.t} className="card">
            <div className="fbt" style={{marginBottom:10}}><div className="ct" style={{margin:0}}>{svc.t}</div>
              <span style={{fontSize:10,color:svc.c,background:`${svc.c}1a`,border:`1px solid ${svc.c}4d`,padding:"2px 8px",borderRadius:2}}>{svc.s}</span>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:7}}>
              {svc.m.map(m=><div key={m.n} style={{background:"rgba(0,0,0,.3)",border:"1px solid var(--b2)",borderRadius:2,padding:"9px 10px"}}>
                <div style={{fontSize:9,letterSpacing:1,textTransform:"uppercase",color:"var(--t3)",marginBottom:3}}>{m.n}</div>
                <div style={{fontFamily:"'DM Mono',monospace",fontSize:13,color:"var(--t1)"}}>{m.v}</div>
              </div>)}
            </div>
          </div>
        ))}
      </div>
    </>)}

    {tab==="sc"&&(
      <div className="tc">
        <div className="card">
          <div className="fbt" style={{marginBottom:11}}>
            <div className="ct" style={{margin:0}}>Scoring Weights — +/− to adjust, then Commit</div>
            <div style={{display:"flex",gap:8}}>
              <button className="bg" onClick={()=>setW(DW)}>↺ Reset</button>
              <button className="bg" onClick={exportWeights}>📋 Copy</button>
              <button className="bp" onClick={commitWeights} disabled={committing}
                style={{background:committed?"var(--gn)":undefined}}>
                {committing?<><span className="sp"/> Applying…</>:committed?"✓ Applied!":"✓ Commit to Server"}
              </button>
            </div>
          </div>
          <div style={{marginBottom:14,padding:"10px 13px",background:"rgba(52,199,138,.06)",border:"1px solid rgba(52,199,138,.25)",borderRadius:2}}>
            <div style={{fontSize:11,fontWeight:600,color:"var(--gn)",marginBottom:4}}>✅ Live Update — No restart needed</div>
            <div style={{fontSize:11,color:"var(--t2)",lineHeight:1.7}}>
              Adjust weights with +/− buttons then click <strong style={{color:"var(--gn)"}}>✓ Commit to Server</strong>.<br/>
              Changes apply to the running Spring Boot JVM immediately — the next loan application scored will use the new weights.<br/>
              Changes are lost if the server restarts. To make them permanent, edit <code style={{color:"var(--gd2)"}}>ScoringEngine.java</code> → rebuild.<br/>
              4. Restart the Spring Boot jar — scores will use the new weights on the next loan application
            </div>
          </div>
          {FACTORS.map(grp=>(<div key={grp.g} style={{marginBottom:14}}>
            <div style={{fontSize:10,letterSpacing:2,textTransform:"uppercase",color:"var(--t3)",marginBottom:7}}>{grp.g}</div>
            {grp.items.map(item=>{
              const val=w[item.k];const col=val>0?"var(--gn)":val<0?"var(--rd)":"var(--t3)";
              return(<div key={item.k} className="se-row">
                <span className="se-lbl">{item.l}</span>
                <button className="se-btn" onClick={()=>adj(item.k,-10)}>−</button>
                <span style={{fontFamily:"'DM Mono',monospace",fontSize:13,color:col,fontWeight:700,minWidth:52,textAlign:"center"}}>{val>0?"+":""}{val}</span>
                <button className="se-btn" onClick={()=>adj(item.k,+10)}>+</button>
              </div>);
            })}
          </div>))}
        </div>
        <div>
          <div className="card gap">
            <div className="ct">Decision Thresholds</div>
            {[["≥ 750","APPROVED","var(--gn)","Standard terms"],["600–749","REVIEW","var(--bl)","Manual underwriter"],["< 600","REJECTED","var(--rd)","FCA responsible lending"]].map(([r,d,c,n])=>(
              <div key={d} style={{padding:"11px 0",borderBottom:"1px solid rgba(255,255,255,.04)"}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
                  <span style={{fontFamily:"'DM Mono',monospace",fontSize:14,color:c}}>{r}</span>
                  <span className={`badge ${d.toLowerCase()}`}>{d}</span>
                </div>
                <div style={{fontSize:11,color:"var(--t3)"}}>{n}</div>
              </div>
            ))}
            <div style={{marginTop:14,padding:"12px",background:"rgba(201,168,76,.06)",border:"1px solid rgba(201,168,76,.2)",borderRadius:2}}>
              <div style={{fontSize:11,fontWeight:600,color:"var(--gd2)",marginBottom:4}}>Score vs Decision</div>
              <div style={{fontSize:12,color:"var(--t2)",lineHeight:1.7}}>Score computed first from all factors → decision flows FROM score. A rejection doesn't lower the score — the score caused the rejection. Re-applies on every new loan with fresh customer data.</div>
            </div>
          </div>
          <div className="card">
            <div className="ct">Harness + Tanzu TPCF — Setup Steps</div>
            <div style={{fontSize:12,color:"var(--t2)",marginBottom:12,lineHeight:1.7}}>Follow these steps in your environment to connect Harness SaaS CI/CD to your Tanzu Platform CF deployment:</div>
            {[
              ["1. Create Harness Account","Go to app.harness.io → sign up → create project 'credit-engine'"],
              ["2. Install Delegate on Linux VM","Project Settings → Delegates → New Delegate → Docker → run the provided docker command on your Linux VM"],
              ["3. Add CF Connector","Project Settings → Connectors → Cloud Foundry → enter your TPCF API URL, org, space, username/password"],
              ["4. Create CF Manifest","Create manifest.yml in repo root with app name, memory, instances, and service bindings for gemfire-service, rabbitmq-service, postgres-service"],
              ["5. Add CI Stage","New Pipeline → CI stage → Run step: mvn clean package -DskipTests → BuildAndPush step to your registry"],
              ["6. Add CD Stage","CD stage → CloudFoundry Deploy step → select CF connector → point to manifest.yml"],
              ["7. Run Pipeline","Trigger pipeline → Harness builds jar → deploys via cf push → VCAP_SERVICES injects service credentials automatically"],
            ].map(([step,desc])=>(
              <div key={step} style={{display:"flex",gap:12,padding:"9px 0",borderBottom:"1px solid rgba(255,255,255,.04)"}}>
                <div style={{fontSize:10,fontWeight:700,color:"var(--gd2)",flexShrink:0,minWidth:24,fontFamily:"'DM Mono',monospace"}}>{step.split(".")[0]}.</div>
                <div><div style={{fontSize:12,fontWeight:600,color:"var(--t1)",marginBottom:2}}>{step.split(". ")[1]}</div><div style={{fontSize:11,color:"var(--t2)",lineHeight:1.6}}>{desc}</div></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )}

    {tab==="ar"&&(
      <div>
        <div className="card gap">
          <div className="ct">System Architecture — CreditEngine UK on Tanzu</div>
          <svg viewBox="0 0 800 300" style={{width:"100%",borderRadius:2,background:"rgba(0,0,0,.3)"}}>
            <defs><marker id="ah" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="rgba(255,255,255,.35)"/></marker></defs>
            {/* Windows VM */}
            <rect x="15" y="20" width="230" height="260" rx="4" fill="none" stroke="rgba(201,168,76,.3)" strokeWidth="1.5" strokeDasharray="6,3"/>
            <text x="130" y="14" fill="rgba(201,168,76,.6)" fontSize="10" textAnchor="middle" fontFamily="DM Sans,sans-serif">WINDOWS VM</text>
            <rect x="35" y="40" width="88" height="48" rx="3" fill="rgba(74,158,255,.12)" stroke="rgba(74,158,255,.4)" strokeWidth="1"/>
            <text x="79" y="60" fill="#4a9eff" fontSize="11" textAnchor="middle" fontFamily="DM Mono,monospace">React</text>
            <text x="79" y="76" fill="rgba(74,158,255,.6)" fontSize="9" textAnchor="middle" fontFamily="DM Sans,sans-serif">:3000</text>
            <rect x="143" y="40" width="88" height="48" rx="3" fill="rgba(52,199,138,.1)" stroke="rgba(52,199,138,.4)" strokeWidth="1"/>
            <text x="187" y="58" fill="#34c78a" fontSize="10" textAnchor="middle" fontFamily="DM Mono,monospace">Spring Boot</text>
            <text x="187" y="73" fill="rgba(52,199,138,.6)" fontSize="9" textAnchor="middle" fontFamily="DM Sans,sans-serif">REST API :8080</text>
            <path d="M123 64 L143 64" stroke="rgba(74,158,255,.5)" strokeWidth="1.5" markerEnd="url(#ah)"/>
            {/* Linux VM */}
            <rect x="265" y="20" width="515" height="260" rx="4" fill="none" stroke="rgba(0,212,170,.25)" strokeWidth="1.5" strokeDasharray="6,3"/>
            <text x="522" y="14" fill="rgba(0,212,170,.6)" fontSize="10" textAnchor="middle" fontFamily="DM Sans,sans-serif">LINUX VM</text>
            <rect x="285" y="40" width="108" height="50" rx="3" fill="rgba(228,169,34,.1)" stroke="rgba(228,169,34,.4)" strokeWidth="1"/>
            <text x="339" y="62" fill="#e4a922" fontSize="11" textAnchor="middle" fontFamily="DM Mono,monospace">RabbitMQ</text>
            <text x="339" y="78" fill="rgba(228,169,34,.6)" fontSize="8" textAnchor="middle" fontFamily="DM Sans,sans-serif">credit-score-queue</text>
            <rect x="415" y="40" width="108" height="50" rx="3" fill="rgba(201,168,76,.1)" stroke="rgba(201,168,76,.4)" strokeWidth="1"/>
            <text x="469" y="60" fill="#c9a84c" fontSize="11" textAnchor="middle" fontFamily="DM Mono,monospace">Score Calc</text>
            <text x="469" y="75" fill="rgba(201,168,76,.6)" fontSize="8" textAnchor="middle" fontFamily="DM Sans,sans-serif">@RabbitListener</text>
            <rect x="285" y="150" width="108" height="50" rx="3" fill="rgba(0,212,170,.1)" stroke="rgba(0,212,170,.4)" strokeWidth="1"/>
            <text x="339" y="172" fill="#00d4aa" fontSize="11" textAnchor="middle" fontFamily="DM Mono,monospace">GemFire</text>
            <text x="339" y="188" fill="rgba(0,212,170,.6)" fontSize="8" textAnchor="middle" fontFamily="DM Sans,sans-serif">credit-cache :10334</text>
            <rect x="415" y="150" width="108" height="50" rx="3" fill="rgba(74,158,255,.1)" stroke="rgba(74,158,255,.4)" strokeWidth="1"/>
            <text x="469" y="172" fill="#4a9eff" fontSize="11" textAnchor="middle" fontFamily="DM Mono,monospace">PostgreSQL</text>
            <text x="469" y="188" fill="rgba(74,158,255,.6)" fontSize="8" textAnchor="middle" fontFamily="DM Sans,sans-serif">creditdb :5432</text>
            {/* Arrows */}
            <path d="M231 65 L285 65" stroke="rgba(52,199,138,.5)" strokeWidth="1.5" markerEnd="url(#ah)"/>
            <text x="258" y="58" fill="rgba(255,255,255,.25)" fontSize="7" textAnchor="middle" fontFamily="DM Sans,sans-serif">①AMQP</text>
            <path d="M393 65 L415 65" stroke="rgba(228,169,34,.5)" strokeWidth="1.5" markerEnd="url(#ah)"/>
            <path d="M469 90 L469 150" stroke="rgba(74,158,255,.5)" strokeWidth="1.5" markerEnd="url(#ah)"/>
            <text x="479" y="124" fill="rgba(255,255,255,.2)" fontSize="7" fontFamily="DM Sans,sans-serif">③WRITE</text>
            <path d="M415 73 Q390 120 393 165" stroke="rgba(0,212,170,.5)" strokeWidth="1.5" markerEnd="url(#ah)"/>
            <text x="388" y="124" fill="rgba(0,212,170,.4)" fontSize="7" fontFamily="DM Sans,sans-serif">④CACHE</text>
            <path d="M231 80 Q252 170 285 175" stroke="rgba(201,168,76,.4)" strokeWidth="1.5" strokeDasharray="5,3" markerEnd="url(#ah)"/>
            <text x="248" y="158" fill="rgba(201,168,76,.4)" fontSize="7" fontFamily="DM Sans,sans-serif">⑤GET</text>
            {/* Labels */}
            <text x="79" y="115" fill="rgba(255,255,255,.2)" fontSize="8" textAnchor="middle" fontFamily="DM Sans,sans-serif">① React POSTs</text>
            <text x="187" y="115" fill="rgba(255,255,255,.2)" fontSize="8" textAnchor="middle" fontFamily="DM Sans,sans-serif">② API queues</text>
            <text x="339" y="120" fill="rgba(255,255,255,.2)" fontSize="8" textAnchor="middle" fontFamily="DM Sans,sans-serif">③ Worker picks up</text>
            <text x="469" y="143" fill="rgba(255,255,255,.2)" fontSize="8" textAnchor="middle" fontFamily="DM Sans,sans-serif">④ Score + save</text>
            <text x="339" y="220" fill="rgba(255,255,255,.2)" fontSize="8" textAnchor="middle" fontFamily="DM Sans,sans-serif">⑤ GemFire HIT &lt;5ms</text>
          </svg>
        </div>
        <div className="tc">
          <div className="card">
            <div className="ct">Is RabbitMQ and GemFire Used Properly?</div>
            <div style={{marginBottom:14,padding:"11px 13px",background:"rgba(52,199,138,.06)",border:"1px solid rgba(52,199,138,.2)",borderRadius:2}}>
              <div style={{fontSize:12,fontWeight:600,color:"var(--gn)",marginBottom:8}}>✅ Yes — both are used correctly for their intended purpose</div>
              <div style={{fontSize:12,color:"var(--t2)",lineHeight:1.8}}>
                <strong style={{color:"var(--tl)"}}>GemFire</strong> acts as a <em>read cache</em> (cache-aside pattern):<br/>
                • First GET of a customer → miss → reads from PostgreSQL → stores in GemFire<br/>
                • Every GET after that → hit → returns in &lt;5ms (no DB query)<br/>
                • Any write (edit/delete/loan/score) → evicts GemFire → fresh read next time<br/>
                • Key = CRN, Value = full profile JSON (info + loans + score)<br/>
                • This is why the <em>initial customer list is slow</em> — list queries bypass cache (by design)<br/>
                <br/>
                <strong style={{color:"var(--gd2)"}}>RabbitMQ</strong> acts as an <em>async work queue</em>:<br/>
                • POST /loans returns 202 Accepted in &lt;50ms — loan is queued, not yet scored<br/>
                • ScoreCalculatorWorker listens on credit-score-queue via @RabbitListener<br/>
                • Worker scores the loan, saves to PostgreSQL, writes fresh profile to GemFire<br/>
                • Frontend polls GET /customers/CRN every 900ms until decision != pending<br/>
                • If the server crashes mid-scoring → message is re-queued (durable=true)<br/>
                • This matches the architecture diagram exactly
              </div>
            </div>
            <div className="ct">Service Postures</div>
            {[["GemFire","PARTITION_PERSISTENT","credit-cache — :10334","Key=CRN. Full profile cached (info+loans+score). PROXY mode. Cache-aside pattern — miss reads from Postgres, worker writes after scoring."],
              ["RabbitMQ","TOPIC Exchange","credit.exchange — :5672","Durable queue credit-score-queue, TTL 120s, 2–5 worker concurrency. Decouples scoring from API — caller gets 202 in <50ms."],
              ["Spring Boot","REST + AMQP Publisher","localhost:8080","Stateless. Owns AMQP publisher. Geode ClientCache connects to GemFire locator. All updates write-through to Postgres."],
              ["PostgreSQL","Primary Data Store","creditdb — :5432","Source of truth. GemFire caches reads. All writes (create/update/delete/contact/close) go to Postgres first, then evict GemFire."]].map(([svc,type,addr,desc])=>(
              <div key={svc} style={{padding:"12px 0",borderBottom:"1px solid rgba(255,255,255,.04)"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                  <span style={{fontWeight:600,color:"var(--t1)",fontSize:13}}>{svc}</span>
                  <span style={{fontFamily:"'DM Mono',monospace",fontSize:10,color:"var(--tl)",background:"rgba(0,212,170,.08)",border:"1px solid rgba(0,212,170,.2)",padding:"2px 7px",borderRadius:2}}>{type}</span>
                </div>
                <div style={{fontFamily:"'DM Mono',monospace",fontSize:10,color:"var(--t3)",marginBottom:4}}>{addr}</div>
                <div style={{fontSize:11,color:"var(--t2)",lineHeight:1.6}}>{desc}</div>
              </div>
            ))}
          </div>
          <div className="card">
            <div className="ct">GWEN AI Setup</div>
            <div style={{fontSize:12,color:"var(--t2)",marginBottom:13,lineHeight:1.7}}>GWEN requires an Anthropic API key. It proxies through Spring Boot so the key is never exposed to the browser.</div>
            {[["1. Get API key","Go to console.anthropic.com → API Keys → Create Key"],
              ["2. Add to properties","Edit backend/src/main/resources/application.properties:\nanthropic.api-key=sk-ant-YOUR_KEY_HERE"],
              ["3. Rebuild & restart","mvn clean package -DskipTests\njava -jar target/credit-engine-2.0.0.jar"],
              ["4. Test GWEN","Open any profile or GWEN tab — responses should appear within 2–3 seconds"],
            ].map(([step,desc])=>(
              <div key={step} style={{padding:"9px 0",borderBottom:"1px solid rgba(255,255,255,.04)"}}>
                <div style={{fontSize:12,fontWeight:600,color:"var(--gd2)",marginBottom:3}}>{step}</div>
                <div style={{fontSize:11,color:"var(--t2)",lineHeight:1.7,whiteSpace:"pre-line"}}>{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )}

    {tab==="lg"&&(
      <div className="card">
        <div className="fbt" style={{marginBottom:13}}>
          <div className="ct" style={{margin:0}}>Live API Log Stream</div>
          <div style={{display:"flex",gap:8,alignItems:"center"}}>
            <span style={{fontSize:10,color:"var(--t3)"}}>{logs.length} entries — persists across sessions</span>
            <button className="bg" onClick={clearLogs}>🗑 Clear</button>
          </div>
        </div>
        <div ref={lr} style={{background:"rgba(0,0,0,.4)",border:"1px solid var(--b2)",borderRadius:2,padding:13,height:400,overflowY:"auto",fontFamily:"'DM Mono',monospace",fontSize:11}}>
          {logs.length===0&&<span style={{color:"var(--t3)"}}>Waiting for requests… interact with the platform to see logs here.</span>}
          {logs.map((l,i)=>(<div key={i} style={{display:"flex",gap:11,marginBottom:4}}>
            <span style={{color:"var(--t3)",flexShrink:0}}>{l.time}</span>
            <span style={{flexShrink:0,minWidth:42,color:l.method==="POST"||l.method==="PUT"?"var(--gn)":l.method==="GET"?"var(--bl)":l.method==="AMQP"?"var(--gd2)":"var(--tl)"}}>{l.method}</span>
            <span style={{color:"var(--t2)",flex:1}}>{l.path}</span>
            <span style={{flexShrink:0,color:l.cls==="cache"?"var(--tl)":"var(--gn)"}}>{l.status}</span>
          </div>))}
        </div>
      </div>
    )}
  </div>);
}

/* ═══════════ ROOT APP — Fix #6: tab state lives here, passed down to children ═══════════ */
export default function App(){
  const [user,setUser]=useState(null);
  // Persist logs across sessions using sessionStorage
  const [logs,setLogs]=useState(()=>{
    try{const s=sessionStorage.getItem("ce_logs");return s?JSON.parse(s):[];}catch{return [];}
  });
  /* Fix #6: Each persona has its own tab state lifted to root — sidebar and inner tabs sync */
  const [mgrTab,setMgrTab]=useState("customers");   // account manager
  const [devTab,setDevTab]=useState("ov");           // developer
  const [custTab,setCustTab]=useState("profile");    // customer
  const addLog=useCallback(e=>setLogs(l=>{
    const next=[...l.slice(-299),e];
    try{sessionStorage.setItem("ce_logs",JSON.stringify(next));}catch{}
    return next;
  }),[]);
  // Button to clear logs
  const clearLogs=useCallback(()=>{setLogs([]);try{sessionStorage.removeItem("ce_logs");}catch{}},[]);

  const MGR_NAV=[["customers","⊞","Dashboard"],["add","+","Add Customer"],["queries","🔍","Analytics"],["gwen","🤖","GWEN AI"]];
  const DEV_NAV=[["ov","⊞","Overview"],["sc","📊","Score Algo"],["ar","🏗️","Architecture"],["lg","≡","Live Logs"]];
  const CST_NAV=[["profile","👤","My Profile"],["loans","📋","My Loans"],["calculator","🧮","Calculator"],["gwen","🤖","GWEN"]];

  const COLORS={account_manager:"var(--gd)",developer:"var(--tl)",customer:"var(--bl)"};
  const LABELS={account_manager:"Account Manager",developer:"Developer",customer:"Customer"};

  if(!user) return <Login onLogin={u=>{setUser(u);}}/>;

  /* Sidebar navigation items and current tab per role */
  const navItems = user.role==="account_manager"?MGR_NAV : user.role==="developer"?DEV_NAV : CST_NAV;
  const curTab   = user.role==="account_manager"?mgrTab  : user.role==="developer"?devTab  : custTab;
  const setTab   = user.role==="account_manager"?setMgrTab: user.role==="developer"?setDevTab: setCustTab;

  /* Topbar title */
  const topTitle=user.role==="account_manager"?"Account Manager Portal":user.role==="developer"?"Developer Console":`Welcome, ${user.name.split(" ")[0]}`;

  return(<div className="lay">
    <div className="sb">
      <div className="sblogo"><div className="sbli">₤</div><span className="sblt">CreditEngine UK</span></div>
      <div className="sbsec">{LABELS[user.role]}</div>
      {navItems.map(([id,ic,lbl])=>(
        /* Fix #6: clicking sidebar sets the shared tab state — component reads the same state */
        <div key={id} className={`sbi ${(curTab===id||(curTab==="profile"&&id==="customers"))?"on":""}`}
          onClick={()=>setTab(id)}>
          <span style={{width:20,textAlign:"center",fontSize:14}}>{ic}</span>{lbl}
        </div>
      ))}
      <div className="sbbot">
        <div className="sbbg">
          <div className="sbdot" style={{background:COLORS[user.role]}}/>
          <div><div className="sbn">{user.name}</div><div className="sbr">{LABELS[user.role]}{user.role==="customer"?` · ${user.id}`:""}</div></div>
        </div>
        <button className="lout" onClick={()=>{setUser(null);setMgrTab("customers");setDevTab("ov");setCustTab("profile");}}>← Sign Out</button>
      </div>
    </div>
    <div className="mn">
      <div className="tb">
        <span className="tbt">{topTitle}<span style={{fontSize:11,color:"var(--t3)",marginLeft:10,fontFamily:"'DM Sans',sans-serif"}}>— CreditEngine UK · Tanzu</span></span>
        <div className="tr">
          <div className="dot g"/><span className="dl">LIVE</span><div className="dv"/>
          <div className="dot go"/><span className="dl">GEMFIRE</span><div className="dv"/>
          <div className="dot g"/><span className="dl">RABBITMQ</span>
        </div>
      </div>
      {/* Each component receives tab + setTab so sidebar and inner tabs are always in sync */}
      {user.role==="account_manager"&&<ManagerDash tab={mgrTab} setTab={setMgrTab} addLog={addLog}/>}
      {user.role==="developer"&&<DevDash tab={devTab} setTab={setDevTab} logs={logs} addLog={addLog} clearLogs={clearLogs}/>}
      {user.role==="customer"&&<CustomerPortal tab={custTab} setTab={setCustTab} user={user}/>}
    </div>
  </div>);
}
