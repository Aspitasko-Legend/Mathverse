import {useState,useEffect,useLayoutEffect,useRef,createContext,useContext} from 'react';
import Lenis from 'lenis';

const Ctx=createContext();const useApp=()=>useContext(Ctx);
const LEVELS=['Grade 6–8','Grade 9–10','Grade 11–12'];
const THEMES=[['aurora','Aurora'],['sunset','Sunset'],['mint','Mint'],['noir','Noir']];
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[rnd(0,a.length-1)];
function useLS(k,d){const[v,s]=useState(()=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}});useEffect(()=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},[k,v]);return[v,s]}
const code=()=>'MV-'+Math.random().toString(36).slice(2,6).toUpperCase();
const mmss=t=>`${Math.floor(Math.max(t,0)/60)}:${String(Math.max(t,0)%60).padStart(2,'0')}`;

const DEF={siteName:'MATHVERSE',announcement:'',announcementOn:false,maintenance:false,heistEnabled:true,arenaEnabled:true,allowTeacherSignup:true,xpMultiplier:1,heistSeconds:240};
const pub=async(a,body)=>{const r=await fetch('/api/public?a='+a,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:undefined);const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Request failed');return j};
let CUSTOM=[];
const norm=s=>String(s).trim().toLowerCase().replace(',','.');
const ok=(v,a)=>v!==''&&(norm(v)===norm(a)||(!isNaN(+norm(v))&&!isNaN(+norm(a))&&+norm(v)===+norm(a)));
const getQ=(w,l)=>{const c=CUSTOM.filter(x=>x.world===w&&+x.level===l);return c.length&&Math.random()<.4?(x=>({q:x.question,a:x.answer}))(pick(c)):GEN[w](l)};
// Question generators: level 0 = Grade 6–8, 1 = 9–10, 2 = 11–12
const GEN={
 Algebra:l=>{if(l==0){const a=rnd(2,20),b=rnd(21,60);return{q:`x + ${a} = ${b}. Find x.`,a:b-a}}
  if(l==1){const a=rnd(2,9),x=rnd(1,12),b=rnd(1,15);return{q:`${a}x + ${b} = ${a*x+b}. Find x.`,a:x}}
  const p=rnd(1,9),q=rnd(1,9);return{q:`Larger root of x² − ${p+q}x + ${p*q} = 0?`,a:Math.max(p,q)}},
 Geometry:l=>{if(l==0){const w=rnd(3,15),h=rnd(3,15);return{q:`Area of a ${w} × ${h} rectangle?`,a:w*h}}
  if(l==1){const k=rnd(1,6);return{q:`Right triangle, legs ${3*k} and ${4*k}. Hypotenuse?`,a:5*k}}
  const n=rnd(5,12);return{q:`Interior angles of a ${n}-sided polygon add up to (°)?`,a:(n-2)*180}},
 Probability:l=>{if(l==0){const t=pick([4,10,20,50]),r=rnd(1,t-1);return{q:`${r} of ${t} balls are red. Chance of red (%)?`,a:r/t*100}}
  if(l==1){const s=rnd(2,12);return{q:`Two dice: how many of the 36 outcomes sum to ${s}?`,a:6-Math.abs(s-7)}}
  const n=rnd(4,12);return{q:`Ways to choose 2 students from ${n}?`,a:n*(n-1)/2}},
 Calculus:l=>{if(l==0){const m=rnd(2,9),c=rnd(1,9);return{q:`Slope of y = ${m}x + ${c}?`,a:m}}
  if(l==1){const a=rnd(2,6),x=rnd(1,4);return{q:`d/dx of ${a}x² at x = ${x}?`,a:2*a*x}}
  const k=rnd(2,6);return{q:`∫ from 0 to ${k} of 2x dx = ?`,a:k*k}}
};
const WORLDS=[['Algebra','x²','Unknowns, equations, roots'],['Geometry','△','Shapes, angles, space'],['Probability','🎲','Chance and data'],['Calculus','∫','Change and motion']];

function Reveal({children,d=0,className=''}){const r=useRef();useEffect(()=>{const o=new IntersectionObserver(([e])=>{if(e.isIntersecting){r.current.classList.add('in');o.disconnect()}},{threshold:.12});o.observe(r.current);return()=>o.disconnect()},[]);return <div ref={r} className={'rv '+className} style={{transitionDelay:d+'ms'}}>{children}</div>}
const Head=({t,s})=><Reveal className="head"><h2>{t}</h2><p>{s}</p></Reveal>;

function Nav(){const{xp,level,setLevel,theme,setTheme,cfg}=useApp();const[o,setO]=useState(false);
 const go=id=>e=>{e.preventDefault();setO(false);window.__lenis?.scrollTo('#'+id,{offset:-90})};
 return <header className="nav glass"><a className="logo" href="#top" onClick={go('top')}>{cfg.siteName}</a>
  <div className={'menu'+(o?' open':'')}><nav>{[['worlds','Worlds'],['labs','Labs'],['heist','Heist'],['arena','Arena'],['board','Leaderboard'],['join','Join']].map(([i,t])=><a key={i} href={'#'+i} onClick={go(i)}>{t}</a>)}</nav>
   <div className="ctl"><select aria-label="Class level" value={level} onChange={e=>setLevel(+e.target.value)}>{LEVELS.map((l,i)=><option key={i} value={i}>{l}</option>)}</select>
    <span className="dots">{THEMES.map(([k,n])=><button key={k} title={n} aria-label={n+' theme'} className={'dot '+k+(theme==k?' on':'')} onClick={()=>setTheme(k)}/>)}</span></div></div>
  <span className="pill xp">{xp} XP · Lv {Math.floor(xp/100)+1}</span>
  <button className="burger" aria-label="Menu" aria-expanded={o} onClick={()=>setO(!o)}><i/><i/><i/></button></header>}

function Hero(){return <section id="top" className="hero wrap">
 {['π','∑','∫','√','∞','Δ','θ','%'].map((c,i)=><span key={i} className="sym" style={{left:(i*13+6)%92+'%',top:(i*29+10)%80+'%',animationDelay:-i*1.7+'s',fontSize:30+i%3*20+'px'}}>{c}</span>)}
 <div className="glass hero-card"><h1>Step into the math universe.</h1>
  <p>Four worlds, two labs, a timed escape room and live class battles. One XP score and one leaderboard across all of it, with difficulty set by grade.</p>
  <div className="row"><a className="btn pri" href="#worlds" onClick={e=>{e.preventDefault();window.__lenis?.scrollTo('#worlds',{offset:-90})}}>Start playing</a><a className="btn" href="#arena" onClick={e=>{e.preventDefault();window.__lenis?.scrollTo('#arena',{offset:-90})}}>I’m a teacher</a></div></div></section>}

function Worlds(){const{level,add}=useApp();const[w,setW]=useState('Algebra');const[p,setP]=useState(()=>GEN.Algebra(0));const[v,setV]=useState('');const[m,setM]=useState('');const[s,setS]=useState(0);
 const nq=()=>{setP(getQ(w,level));setV('')};useEffect(()=>{nq();setM('')},[w,level]);
 const check=e=>{e.preventDefault();if(ok(v,p.a)){const g=10*(level+1)+Math.min(s,5)*2;add(g);setS(s+1);setM(`Correct! +${g} XP`);setTimeout(()=>{nq();setM('')},800)}else{setS(0);setM('Not yet. Check your working and try again.')}};
 return <section id="worlds" className="wrap"><Head t="Worlds" s="Pick a world. Questions match your class level, and streaks earn bonus XP."/>
  <div className="grid">{WORLDS.map(([n,i,d],k)=><Reveal key={n} d={k*80}><button className={'glass world'+(w==n?' on':'')} onClick={()=>setW(n)}><b>{i}</b><h3>{n}</h3><span>{d}</span></button></Reveal>)}</div>
  <Reveal><form className="glass card q" onSubmit={check}><small>{w} · {LEVELS[level]} · streak {s}</small><h3 key={p.q} className="pop">{p.q}</h3>
   <div className="row"><input className="in" inputMode="decimal" placeholder="Your answer" value={v} onChange={e=>setV(e.target.value)}/><button className="btn pri">Check</button><button type="button" className="btn" onClick={()=>{nq();setM('')}}>Skip</button></div><p className="msg" aria-live="polite">{m}</p></form></Reveal></section>}

const FN={'x²':x=>x*x,'sin x':Math.sin,'|x|':Math.abs,'x³':x=>x**3/4,'√x':Math.sqrt};
function Graph(){const{theme}=useApp();const[f,setF]=useState('x²');const[P,setP]=useState({a:1,b:1,h:0,k:0});const cv=useRef();
 useEffect(()=>{const c=cv.current,x=c.getContext('2d'),W=c.width,H=c.height,S=W/20,st=getComputedStyle(document.documentElement),ac=st.getPropertyValue('--ac'),mu=st.getPropertyValue('--mut');
  x.clearRect(0,0,W,H);x.strokeStyle=mu;x.lineWidth=1;x.globalAlpha=.2;
  for(let i=-10;i<=10;i++){x.beginPath();x.moveTo(W/2+i*S,0);x.lineTo(W/2+i*S,H);x.stroke()}
  for(let j=-6;j<=6;j++){x.beginPath();x.moveTo(0,H/2-j*S);x.lineTo(W,H/2-j*S);x.stroke()}
  x.globalAlpha=.7;x.lineWidth=2;x.beginPath();x.moveTo(0,H/2);x.lineTo(W,H/2);x.moveTo(W/2,0);x.lineTo(W/2,H);x.stroke();
  const draw=(g,col,w,dash)=>{x.setLineDash(dash);x.strokeStyle=col;x.lineWidth=w;x.globalAlpha=1;x.beginPath();let pen=false;for(let px=0;px<=W;px+=2){const Y=g((px-W/2)/S),py=H/2-Y*S;if(!isFinite(Y)||Math.abs(py)>2000){pen=false;continue}pen?x.lineTo(px,py):x.moveTo(px,py);pen=true}x.stroke()};
  const fn=FN[f];draw(fn,mu,2,[6,6]);draw(X=>P.a*fn(P.b*(X-P.h))+P.k,ac,3.5,[]);},[f,P,theme]);
 const SL=[['a',-3,3,.1,'Stretch / flip'],['b',-3,3,.1,'Compress'],['h',-6,6,.5,'Shift right'],['k',-4,4,.5,'Shift up']];
 return <div className="graph"><canvas ref={cv} width="800" height="480" className="glass cv"/><div className="glass card">
  <div className="row">{Object.keys(FN).map(k=><button key={k} className={'btn sm'+(f==k?' pri':'')} onClick={()=>setF(k)}>{k}</button>)}</div>
  <h3 className="eq">y = {P.a}·f({P.b}(x − {P.h})) + {P.k}</h3>
  {SL.map(([k,a,b,s,l])=><label key={k} className="sl"><span>{l}</span><input type="range" min={a} max={b} step={s} value={P[k]} onChange={e=>setP({...P,[k]:+e.target.value})}/></label>)}
  <button className="btn sm" onClick={()=>setP({a:1,b:1,h:0,k:0})}>Reset</button><small>Dashed line is the original f(x).</small></div></div>}

function ProbLab(){const[mode,setMode]=useState('die');const[c,setC]=useState({});
 const K=mode=='die'?[1,2,3,4,5,6]:['Heads','Tails'];const tot=Object.values(c).reduce((a,b)=>a+b,0);
 const run=m=>{const n={...c};for(let i=0;i<m;i++){const k=pick(K);n[k]=(n[k]||0)+1}setC(n)};
 return <div className="glass card"><div className="row"><button className={'btn sm'+(mode=='die'?' pri':'')} onClick={()=>{setMode('die');setC({})}}>Dice</button><button className={'btn sm'+(mode=='coin'?' pri':'')} onClick={()=>{setMode('coin');setC({})}}>Coins</button>
  <span className="sp"/>{[1,10,100,1000,10000].map(n=><button key={n} className="btn sm" onClick={()=>run(n)}>×{n.toLocaleString()}</button>)}<button className="btn sm" onClick={()=>setC({})}>Reset</button></div>
  <p className="mut">{tot.toLocaleString()} {mode=='die'?'rolls':'flips'}. The tick marks the theoretical chance ({(100/K.length).toFixed(1)}%).</p>
  {K.map(k=>{const e=(c[k]||0)/(tot||1),t=1/K.length;return <div key={k} className="bar"><span>{k}</span><div className="track"><i style={{width:Math.min(100,e/(t*2)*100)+'%'}}/><u/></div><em>{tot?(e*100).toFixed(1):'–'}%</em></div>})}</div>}

function Labs(){const[t,setT]=useState(0);return <section id="labs" className="wrap"><Head t="Labs" s="Plot it, bend it, simulate it. Everything here runs offline after the first load."/>
 <Reveal><div className="tabs glass">{['MathLab · graphs','Probability Lab'].map((n,i)=><button key={n} className={t==i?'on':''} onClick={()=>setT(i)}>{n}</button>)}</div></Reveal>
 <Reveal>{t==0?<Graph/>:<ProbLab/>}</Reveal></section>}

function Heist(){const{level,add,cfg}=useApp();const[ph,setPh]=useState('idle');const[rm,setRm]=useState(0);const[t,setT]=useState(cfg.heistSeconds);const[ps,setPs]=useState([]);const[v,setV]=useState('');const[err,setErr]=useState(false);
 const R=['The Vault Door','The Laser Corridor','The Server Room','Final boss: the Core'];
 const start=()=>{setPs([GEN.Algebra(level),GEN.Geometry(level),GEN.Probability(level),GEN.Calculus(Math.min(level+1,2))]);setRm(0);setT(cfg.heistSeconds);setV('');setPh('play')};
 useEffect(()=>{if(ph!=='play')return;const i=setInterval(()=>setT(x=>x-1),1000);return()=>clearInterval(i)},[ph]);
 useEffect(()=>{if(ph==='play'&&t<=0)setPh('lost')},[t,ph]);
 const go=e=>{e.preventDefault();if(v!==''&&+v===ps[rm].a){setV('');if(rm==3){add(60*(level+1));setPh('won')}else setRm(rm+1)}else{setT(x=>x-10);setErr(true);setTimeout(()=>setErr(false),400)}};
 return <section id="heist" className="wrap"><Head t="The Math Heist" s="Crack four rooms before the timer runs out. Wrong codes cost 10 seconds."/>
  <Reveal><div className={'glass card heist'+(err?' shake':'')}>
  {ph=='idle'&&<><h3>You have {mmss(cfg.heistSeconds)}.</h3><p className="mut">Difficulty: {LEVELS[level]}. Finish with over a minute left to unlock the secret level.</p><button className="btn pri" onClick={start}>Begin the heist</button></>}
  {ph=='play'&&<form onSubmit={go}><div className="row between"><div className="dots2">{R.map((r,i)=><i key={i} className={i<rm?'done':i==rm?'cur':''}/>)}</div><b className={'clock'+(t<30?' low':'')}>{mmss(t)}</b></div>
   <div className="track big"><i style={{width:Math.max(0,t/(cfg.heistSeconds/100))+'%'}}/></div><small>{R[rm]}</small><h3 key={rm} className="pop">{ps[rm].q}</h3><div className="row"><input className="in" autoFocus inputMode="decimal" placeholder="Enter the code" value={v} onChange={e=>setV(e.target.value)}/><button className="btn pri">Unlock</button></div></form>}
  {ph=='won'&&<><h3>Vault cracked! +{60*(level+1)} XP</h3>{t>60&&<p className="secret">Secret level unlocked: The Mirror Vault (coming soon).</p>}<p className="mut">{mmss(t)} left on the clock.</p><button className="btn pri" onClick={start}>Play again</button></>}
  {ph=='lost'&&<><h3>Alarm triggered. Time’s up.</h3><p className="mut">New codes every run. Try again.</p><button className="btn pri" onClick={start}>Retry</button></>}</div></Reveal></section>}

const BOTS=['Aya','Omar','Lina','Zayed','Noor','Sara','Khalid','Maya'];
function Arena(){const{level,add,me}=useApp();const[ph,setPh]=useState('idle');const[cd,setCd]=useState('');const[n,setN]=useState(0);const[q,setQ]=useState(null);const[t,setT]=useState(15);const[v,setV]=useState('');const[res,setRes]=useState([]);
 useEffect(()=>{if(ph!=='lobby')return;const i=setInterval(()=>setN(x=>Math.min(x+1,BOTS.length)),600);return()=>clearInterval(i)},[ph]);
 const launch=()=>{setQ(getQ(pick(Object.keys(GEN)),level));setT(15);setV('');setPh('round')};
 const finish=(ok,left)=>{const mine=ok?100+left*10:0;setRes([...BOTS.slice(0,n).map(b=>({n:b,p:Math.random()<.6?100+rnd(0,140):0})),{n:me?.name||'You',p:mine,me:1}].sort((a,b)=>b.p-a.p));add(Math.round(mine/10));setPh('done')};
 useEffect(()=>{if(ph!=='round')return;if(t<=0){finish(false,0);return}const i=setTimeout(()=>setT(x=>x-1),1000);return()=>clearTimeout(i)},[ph,t]);
 const sub=e=>{e.preventDefault();finish(ok(v,q.a),t)};
 return <section id="arena" className="wrap"><Head t="Arena" s="Teachers start a battle in one click. Students join with a code and a nickname. No sign-up."/>
  <Reveal><div className="glass card">
  {ph=='idle'&&<><h3>Teacher mode</h3><p className="mut">Starts a class room at {LEVELS[level]} difficulty. Demo uses simulated classmates.</p><button className="btn pri" onClick={()=>{setCd(me?.code||code());setN(0);setPh('lobby')}}>Start a class battle</button></>}
  {ph=='lobby'&&<><small>Students join with this code</small><div className="code">{cd}</div><p className="mut">{n} of {BOTS.length} students joined</p><div className="row">{BOTS.slice(0,n).map(b=><span key={b} className="pill pop">{b}</span>)}</div><button className="btn pri" disabled={!n} onClick={launch}>Launch round</button></>}
  {ph=='round'&&<form onSubmit={sub}><div className="row between"><small>Faster answers score more</small><b className={'clock'+(t<5?' low':'')}>{t}s</b></div><div className="track big"><i style={{width:t/15*100+'%',transition:'width 1s linear'}}/></div><h3>{q.q}</h3><div className="row"><input className="in" autoFocus inputMode="decimal" value={v} onChange={e=>setV(e.target.value)} placeholder="Answer"/><button className="btn pri">Lock in</button></div></form>}
  {ph=='done'&&<><h3>Round results</h3><ol className="rank">{res.map((r,i)=><li key={i} className={r.me?'me':''}><span>{r.n}</span><b>{r.p}</b></li>)}</ol><div className="row"><button className="btn pri" onClick={launch}>Next round</button><button className="btn" onClick={()=>setPh('idle')}>End battle</button></div></>}
  </div></Reveal></section>}

const SEED=[['Layla','Al Noor School',1840],['Hamdan','Sharjah Academy',1620],['Mira','Al Noor School',1405],['Yusuf','Greenfield HS',1210],['Dana','Sharjah Academy',980],['Omar','Greenfield HS',760],['Reem','Al Noor School',540]].map(([n,s,x])=>({n,s,x}));
function Board(){const{xp,me,rows}=useApp();const list=[...rows];if(!me?.id)list.push({n:me?.name||'You',s:me?.school||'Guest',x:xp,me:1});
 const out=list.map(r=>r.id&&r.id===me?.id?{...r,me:1}:r).sort((a,b)=>b.x-a.x).slice(0,20);
 return <section id="board" className="wrap"><Head t="Leaderboard" s="XP from every world, lab, heist and battle lands in one place."/>
  <Reveal><div className="glass card"><ol className="rank big">{out.map((r,i)=><li key={(r.id||r.n)+i} className={r.me?'me':''}><em>{i+1}</em><span>{r.n}<small>{r.s}</small></span><b>{r.x} XP</b></li>)}</ol></div></Reveal></section>}

function Join(){const{me,signIn,signOut,cfg}=useApp();const[nick,setNick]=useState('');const[cd,setCd]=useState('');const[sch,setSch]=useState('');const[err,setErr]=useState('');const[busy,setBusy]=useState(false);
 const run=fn=>async e=>{e.preventDefault();setErr('');setBusy(true);try{await fn()}catch(x){setErr(x instanceof TypeError?'You appear to be offline. Try again when connected.':x.message)}setBusy(false)};
 if(me)return <section id="join" className="wrap"><Head t="Your account" s="Saved on this device."/><Reveal><div className="glass card"><h3>{me.name}</h3><p className="mut">{me.role} · {me.school}{me.code?` · class code ${me.code}`:''}</p><button className="btn" onClick={signOut}>Sign out</button></div></Reveal></section>;
 return <section id="join" className="wrap"><Head t="Join" s="No email needed for students. Teachers create a school space and share one code."/>
  <div className="grid3">
   <Reveal><form className="glass card" onSubmit={run(async()=>{const j=await pub('join',{code:cd,nickname:nick});signIn(j.player,j.token)})}><h3>Student</h3><input className="in" placeholder="Nickname" maxLength={20} value={nick} onChange={e=>setNick(e.target.value)}/><input className="in" placeholder="Class code (MV-XXXX)" autoCapitalize="characters" value={cd} onChange={e=>setCd(e.target.value)}/><button className="btn pri" disabled={busy}>Join class</button></form></Reveal>
   <Reveal d={80}>{cfg.allowTeacherSignup?<form className="glass card" onSubmit={run(async()=>{const j=await pub('createClass',{school:sch});signIn({name:'Teacher',role:'teacher',school:sch,code:j.code})})}><h3>Teacher</h3><input className="in" placeholder="School name" value={sch} onChange={e=>setSch(e.target.value)}/><p className="mut">Creates a class with a join code.</p><button className="btn pri" disabled={busy}>Create class</button></form>:<div className="glass card"><h3>Teacher</h3><p className="mut">Class creation is managed by your school admin. Ask them for a join code.</p></div>}</Reveal>
   <Reveal d={160}><div className="glass card"><h3>Guest</h3><p className="mut">Try everything now. Your XP stays on this device.</p><button className="btn" onClick={()=>signIn({name:'Guest',role:'guest',school:'Guest'})}>Continue as guest</button></div></Reveal></div>
  {err&&<p className="err" role="alert">{err}</p>}</section>}

const Paused=({id,t})=><section id={id} className="wrap"><Head t={t} s="This section is paused by your admin right now."/></section>;
export default function App(){
 const[theme,setTheme]=useLS('mv-theme','aurora');const[level,setLevel]=useLS('mv-level',0);const[xp,setXp]=useLS('mv-xp',0);const[me,setMe]=useLS('mv-me',null);const[tok,setTok]=useLS('mv-tok',null);
 const[cfg,setCfg]=useState(DEF);const[rows,setRows]=useState([]);const[hide,setHide]=useState(false);const pend=useRef(0);
 useLayoutEffect(()=>{document.documentElement.dataset.theme=theme},[theme]);
 useEffect(()=>{const l=new Lenis({lerp:.09});window.__lenis=l;let id;const raf=t=>{l.raf(t);id=requestAnimationFrame(raf)};id=requestAnimationFrame(raf);
  const mv=e=>{const g=e.target.closest?.('.glass');if(g){const r=g.getBoundingClientRect();g.style.setProperty('--mx',e.clientX-r.left+'px');g.style.setProperty('--my',e.clientY-r.top+'px')}};
  addEventListener('pointermove',mv);return()=>{cancelAnimationFrame(id);l.destroy();removeEventListener('pointermove',mv)}},[]);
 useEffect(()=>{pub('config').then(j=>{CUSTOM=j.questions||[];setCfg({...DEF,...j.cfg})}).catch(()=>{})},[]);
 const board=()=>pub('leaderboard').then(j=>setRows(j.rows)).catch(()=>setRows(r=>r.length?r:SEED));
 useEffect(()=>{board();const i=setInterval(board,30000);return()=>clearInterval(i)},[]);
 const flush=()=>{const d=Math.min(pend.current,300);if(!d||!tok)return;pend.current-=d;pub('xp',{token:tok,delta:d}).then(board).catch(e=>{if(e instanceof TypeError)pend.current+=d})};
 useEffect(()=>{const i=setInterval(flush,5000);return()=>clearInterval(i)},[tok]);
 const add=n=>{const g=Math.max(1,Math.round(n*cfg.xpMultiplier));setXp(x=>x+g);pend.current+=g};
 const signIn=(p,t)=>{setMe(p);if(t){setTok(t);pend.current+=xp}else setTok(null)};
 const signOut=()=>{setMe(null);setTok(null);pend.current=0};
 if(cfg.maintenance)return <Ctx.Provider value={{cfg}}><div className="blobs"><i className="blob"/><i className="blob"/><i className="blob"/></div><div className="hero wrap"><div className="glass hero-card"><h2>{cfg.siteName}</h2><p>We’re making improvements. Please check back soon.</p></div></div></Ctx.Provider>;
 return <Ctx.Provider value={{theme,setTheme,level,setLevel,xp,add,me,signIn,signOut,cfg,rows}}>
  <div className="blobs"><i className="blob"/><i className="blob"/><i className="blob"/></div>
  <Nav/><main><Hero/><Worlds/><Labs/>{cfg.heistEnabled?<Heist/>:<Paused id="heist" t="The Math Heist"/>}{cfg.arenaEnabled?<Arena/>:<Paused id="arena" t="Arena"/>}<Board/><Join/></main>
  <footer className="wrap foot">{cfg.siteName} · built for classrooms</footer>
  {cfg.announcementOn&&cfg.announcement&&!hide&&<div className="banner glass" role="status"><span>{cfg.announcement}</span><button aria-label="Dismiss" onClick={()=>setHide(true)}>✕</button></div>}</Ctx.Provider>}
