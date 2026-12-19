import {useState,useEffect,useLayoutEffect} from 'react';
const api=async(a,body,q='')=>{const r=await fetch('/api/admin?a='+a+q,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:undefined);const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Request failed ('+r.status+'). Is the API running?');return j};
const LV=[[0,'Grade 6–8'],[1,'Grade 9–10'],[2,'Grade 11–12']],WD=['Algebra','Geometry','Probability','Calculus'].map(w=>[w,w]);
const TABS=['Overview','Players','Classes','Questions','Settings','Admins'];
const CF={players:{f:[['nickname','Nickname','text'],['school','School','text'],['xp','XP','num'],['banned','Banned','bool']]},
 classes:{f:[['code','Join code (blank = auto)','text'],['school','School','text'],['teacher','Teacher','text'],['level','Level','sel',LV],['active','Active','bool']],b:{code:'',school:'',teacher:'',level:0,active:true}},
 questions:{f:[['world','World','sel',WD],['level','Level','sel',LV],['question','Question','wide'],['answer','Answer (number or text)','text'],['active','Active','bool']],b:{world:'Algebra',level:0,question:'',answer:'',active:true}}};
const SF=[['siteName','Site name','text'],['announcement','Announcement message','wide'],['announcementOn','Show announcement','bool'],['maintenance','Maintenance mode (hides the site)','bool'],['heistEnabled','Heist enabled','bool'],['arenaEnabled','Arena enabled','bool'],['allowTeacherSignup','Teachers can create classes','bool'],['xpMultiplier','XP multiplier (0.5–5)','num'],['heistSeconds','Heist time (seconds)','num'],['blockedWords','Blocked nickname words (comma separated)','wide']];
function F({d,v,on}){const[,l,t,o]=d;return <label className={'f'+(t=='bool'?' chk':'')+(t=='wide'?' wide':'')}><small>{l}</small>
 {t=='bool'?<input type="checkbox" checked={!!v} onChange={e=>on(e.target.checked)}/>:t=='sel'?<select value={v??''} onChange={e=>on(e.target.value)}>{o.map(([a,b])=><option key={a} value={a}>{b}</option>)}</select>:<input className="in" type={t=='num'?'number':'text'} step="any" value={v??''} onChange={e=>on(e.target.value)}/>}</label>}
function Crud({t}){const{f,b}=CF[t];const[rows,setRows]=useState([]);const[q,setQ]=useState('');const[nw,setNw]=useState(b);const[m,setM]=useState('');
 const load=async()=>{try{setRows((await api('list',null,`&t=${t}&q=${encodeURIComponent(q)}`)).rows)}catch(e){setM(e.message)}};useEffect(()=>{load()},[]);
 const run=async(fn,ok)=>{try{await fn();setM(ok);load()}catch(e){setM(e.message)}};const set=(i,k,v)=>setRows(r=>r.map((x,j)=>j==i?{...x,[k]:v}:x));
 return <div><div className="row"><input className="in" placeholder="Search…" value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key=='Enter'&&load()}/><button className="btn sm" onClick={load}>Search</button></div>
  <p className="ok" aria-live="polite">{m}</p>
  {b&&<div className="item">{f.map(d=><F key={d[0]} d={d} v={nw[d[0]]} on={v=>setNw({...nw,[d[0]]:v})}/>)}<div className="row wide"><button className="btn pri sm" onClick={()=>run(async()=>{await api('save',{t,row:nw});setNw(b)},'Added')}>Add new</button></div></div>}
  {rows.map((r,i)=><div key={r.id} className="item">{f.map(d=><F key={d[0]} d={d} v={r[d[0]]} on={v=>set(i,d[0],v)}/>)}<div className="row wide"><button className="btn pri sm" onClick={()=>run(()=>api('save',{t,row:r}),'Saved')}>Save</button><button className="btn sm danger" onClick={()=>confirm('Delete this permanently?')&&run(()=>api('del',{t,id:r.id}),'Deleted')}>Delete</button><small>{new Date(r.created_at).toLocaleDateString()}</small></div></div>)}
  {!rows.length&&<p className="mut">Nothing here yet.</p>}</div>}
function Stats(){const[s,setS]=useState(null);const[m,setM]=useState('');useEffect(()=>{api('stats').then(setS).catch(e=>setM(e.message))},[]);
 if(!s)return <p className="mut">{m||'Loading…'}</p>;return <div className="stats">{[['Players',s.players],['New this week',s.new7d],['Banned',s.banned],['Classes',s.classes],['Questions',s.questions],['Total XP',s.xp],['Admins',s.admins]].map(([l,v])=><div key={l} className="glass card stat"><b>{v}</b><small>{l}</small></div>)}</div>}
function Settings(){const[s,setS]=useState(null);const[m,setM]=useState('');useEffect(()=>{api('settings').then(j=>setS(j.value)).catch(e=>setM(e.message))},[]);
 if(!s)return <p className="mut">{m||'Loading…'}</p>;
 const save=async()=>{try{setS((await api('settings',{value:s})).value);setM('Saved. Changes are live on the site.')}catch(e){setM(e.message)}};
 const reset=async()=>{if(!confirm('Set every player’s XP to 0? This cannot be undone.'))return;try{await api('resetxp',{});setM('Leaderboard reset')}catch(e){setM(e.message)}};
 return <div className="item">{SF.map(d=><F key={d[0]} d={d} v={s[d[0]]} on={v=>setS({...s,[d[0]]:v})}/>)}<div className="row wide"><button className="btn pri" onClick={save}>Save settings</button><button className="btn danger" onClick={reset}>Reset leaderboard</button></div><p className="ok wide" aria-live="polite">{m}</p></div>}
function Admins({user}){const[rows,setRows]=useState([]);const[u,setU]=useState('');const[p,setP]=useState('');const[c,setC]=useState('');const[n,setN]=useState('');const[m,setM]=useState('');
 const load=()=>api('list',null,'&t=admins').then(j=>setRows(j.rows)).catch(e=>setM(e.message));useEffect(()=>{load()},[]);
 const run=async(fn,ok,after)=>{try{await fn();setM(ok);after?.();load()}catch(e){setM(e.message)}};
 return <div><p className="ok" aria-live="polite">{m}</p>{rows.map(r=><div key={r.id} className="item"><b>{r.username}{r.username==user?' (you)':''}</b>{r.username!=user&&<button className="btn sm danger" onClick={()=>confirm('Remove this admin?')&&run(()=>api('del',{t:'admins',id:r.id}),'Removed')}>Remove</button>}</div>)}
  <div className="item"><h3 className="wide">Add admin</h3><label className="f"><small>Username</small><input className="in" value={u} onChange={e=>setU(e.target.value)} autoCapitalize="none"/></label><label className="f"><small>Password (10+ characters)</small><input className="in" type="password" autoComplete="new-password" value={p} onChange={e=>setP(e.target.value)}/></label><button className="btn pri sm" onClick={()=>run(()=>api('addAdmin',{username:u,password:p}),'Admin added',()=>{setU('');setP('')})}>Add</button></div>
  <div className="item"><h3 className="wide">Change my password</h3><label className="f"><small>Current password</small><input className="in" type="password" autoComplete="current-password" value={c} onChange={e=>setC(e.target.value)}/></label><label className="f"><small>New password (10+ characters)</small><input className="in" type="password" autoComplete="new-password" value={n} onChange={e=>setN(e.target.value)}/></label><button className="btn pri sm" onClick={()=>run(()=>api('passwd',{current:c,next:n}),'Password changed',()=>{setC('');setN('')})}>Update</button></div></div>}
function Auth({st,done}){const[f,setF]=useState({username:'',password:'',again:'',setupCode:''});const[err,setErr]=useState('');const[busy,setBusy]=useState(false);const up=k=>e=>setF({...f,[k]:e.target.value});
 const go=async e=>{e.preventDefault();setErr('');if(st.setup&&f.password!==f.again)return setErr('Passwords do not match');setBusy(true);try{await api(st.setup?'setup':'login',f);done()}catch(x){setErr(x.message)}setBusy(false)};
 return <form className="glass card auth" onSubmit={go}><h1>{st.setup?'Create the first admin':'Admin sign in'}</h1>{st.setup&&<p className="mut">First time here. Choose the username and password you’ll use from now on.</p>}
  <input className="in" placeholder="Username" autoCapitalize="none" autoComplete="username" value={f.username} onChange={up('username')}/>
  <input className="in" type="password" placeholder="Password" autoComplete={st.setup?'new-password':'current-password'} value={f.password} onChange={up('password')}/>
  {st.setup&&<input className="in" type="password" placeholder="Repeat password" autoComplete="new-password" value={f.again} onChange={up('again')}/>}
  {st.setup&&st.needsCode&&<input className="in" type="password" placeholder="Setup code (from your Vercel env)" value={f.setupCode} onChange={up('setupCode')}/>}
  {err&&<p className="err" role="alert">{err}</p>}<button className="btn pri" disabled={busy}>{st.setup?'Create admin':'Sign in'}</button></form>}
export default function Admin(){const[st,setSt]=useState(null);const[err,setErr]=useState('');const[tab,setTab]=useState('Overview');
 useLayoutEffect(()=>{let t='aurora';try{t=JSON.parse(localStorage.getItem('mv-theme'))||t}catch{}document.documentElement.dataset.theme=t;document.title='Admin · MATHVERSE';const m=document.createElement('meta');m.name='robots';m.content='noindex';document.head.appendChild(m)},[]);
 const load=()=>api('status').then(setSt).catch(e=>setErr(e.message));useEffect(()=>{load()},[]);
 return <><div className="blobs"><i className="blob"/><i className="blob"/><i className="blob"/></div><div className="adm">
  {err&&<div className="glass card"><h3>Can’t reach the server</h3><p className="err">{err}</p></div>}
  {!st&&!err&&<p className="mut">Loading…</p>}
  {st&&!st.user&&<Auth st={st} done={load}/>}
  {st?.user&&<><div className="row between"><h1>Admin · {st.user}</h1><div className="row"><a className="btn sm" href="/">View site</a><button className="btn sm" onClick={async()=>{await api('logout',{});load()}}>Sign out</button></div></div>
   <div className="atabs glass" role="tablist">{TABS.map(t=><button key={t} role="tab" aria-selected={tab==t} className={tab==t?'on':''} onClick={()=>setTab(t)}>{t}</button>)}</div>
   {tab=='Overview'&&<Stats/>}{CF[tab.toLowerCase()]&&<Crud key={tab} t={tab.toLowerCase()}/>}{tab=='Settings'&&<Settings/>}{tab=='Admins'&&<Admins user={st.user}/>}</>}</div></>}
