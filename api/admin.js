import {db,sign,verify,hash,check,cookie,wrap,HttpErr,getSettings,str,int,same,mkcode} from './_lib.js';
const WORLDS=['Algebra','Geometry','Probability','Calculus'];
const bad=m=>new HttpErr(400,m);
const C={nickname:v=>str(v,2,20,'Nickname'),school:v=>str(v,0,60,'School'),xp:v=>int(v,0,1e7,'XP'),banned:Boolean,code:v=>str(v,3,12,'Code').toUpperCase().replace(/[^A-Z0-9-]/g,''),teacher:v=>str(v,0,40,'Teacher'),level:v=>int(v,0,2,'Level'),active:Boolean,world:v=>{if(!WORLDS.includes(v))throw bad('Unknown world');return v},question:v=>str(v,3,300,'Question'),answer:v=>str(v,1,60,'Answer')};
const T={players:['nickname','school','xp','banned'],classes:['code','school','teacher','level','active'],questions:['world','level','question','answer','active']};
const O={players:'xp',classes:'created_at',questions:'created_at'},S={players:'nickname',classes:'school',questions:'question'};
const SET={siteName:v=>str(v,1,30,'Site name'),announcement:v=>str(v,0,200,'Announcement'),announcementOn:Boolean,maintenance:Boolean,heistEnabled:Boolean,arenaEnabled:Boolean,allowTeacherSignup:Boolean,xpMultiplier:v=>{v=Number(v);if(!(v>=.5&&v<=5))throw bad('XP multiplier must be 0.5–5');return v},heistSeconds:v=>int(v,60,1800,'Heist time'),blockedWords:v=>str(v,0,500,'Blocked words')};
const ck=r=>{if(r.error)throw new HttpErr(500,'Database error: '+r.error.message+' (did you run supabase/schema.sql?)');return r};
const setC=(res,v,age)=>res.setHeader('Set-Cookie',`mv_admin=${v}; HttpOnly; Secure; SameSite=Strict; Path=/api; Max-Age=${age}`);
const session=(res,a)=>setC(res,sign({a:a.id,v:a.password_hash.slice(0,12)},432e5),43200);
const pw=p=>{if(String(p||'').length<10)throw bad('Password must be at least 10 characters');return String(p)};
const uname=u=>{u=String(u||'').trim().toLowerCase();if(!/^[a-z0-9_.-]{3,32}$/.test(u))throw bad('Username: 3–32 letters, numbers, . _ -');return u};
async function me(req,sb){const t=verify(cookie(req).mv_admin);if(!t?.a)throw new HttpErr(401,'Not signed in');const{data}=await sb.from('admins').select('id,username,password_hash').eq('id',t.a).maybeSingle();if(!data||data.password_hash.slice(0,12)!==t.v)throw new HttpErr(401,'Session expired');return data}
const count=(sb,t)=>sb.from(t).select('*',{count:'exact',head:true});
export default wrap(async(req,res)=>{const a=req.query.a,sb=db(),b=req.body||{};
 if(req.method==='POST'&&!String(req.headers['content-type']||'').includes('json'))throw new HttpErr(415,'Bad request');
 if(a==='status'){const n=ck(await count(sb,'admins')).count;let u=null;try{u=(await me(req,sb)).username}catch{}return res.json({setup:n===0,needsCode:!!process.env.ADMIN_SETUP_CODE,user:u})}
 if(a==='setup'){if(ck(await count(sb,'admins')).count>0)throw new HttpErr(403,'Setup is already complete');
  if(process.env.ADMIN_SETUP_CODE&&!same(b.setupCode||'',process.env.ADMIN_SETUP_CODE))throw new HttpErr(403,'Wrong setup code');
  const u=uname(b.username),h=hash(pw(b.password));if(!ck(await sb.rpc('setup_first_admin',{u,h})).data)throw new HttpErr(403,'Setup is already complete');
  const{data}=await sb.from('admins').select('id,password_hash').eq('username',u).single();session(res,data);return res.json({ok:1})}
 if(a==='login'){const u=String(b.username||'').trim().toLowerCase();const{data:r}=await sb.from('admins').select('*').eq('username',u).maybeSingle();
  if(r?.locked_until&&new Date(r.locked_until)>new Date())throw new HttpErr(429,'Too many attempts. Try again in 15 minutes.');
  if(!r||!check(String(b.password||''),r.password_hash)){if(r){const f=r.failed_attempts+1;await sb.from('admins').update(f>=5?{failed_attempts:0,locked_until:new Date(Date.now()+9e5).toISOString()}:{failed_attempts:f}).eq('id',r.id)}throw new HttpErr(401,'Wrong username or password')}
  await sb.from('admins').update({failed_attempts:0,locked_until:null}).eq('id',r.id);session(res,r);return res.json({ok:1})}
 if(a==='logout'){setC(res,'',0);return res.json({ok:1})}
 const adm=await me(req,sb);
 if(a==='stats'){const wk=new Date(Date.now()-7*864e5).toISOString();const[p,bn,c,q,ad,nw,x]=await Promise.all([count(sb,'players'),count(sb,'players').eq('banned',true),count(sb,'classes'),count(sb,'questions'),count(sb,'admins'),count(sb,'players').gte('created_at',wk),sb.from('players').select('xp').limit(5000)]);
  return res.json({players:ck(p).count,banned:ck(bn).count,classes:ck(c).count,questions:ck(q).count,admins:ck(ad).count,new7d:ck(nw).count,xp:ck(x).data.reduce((s,r)=>s+r.xp,0)})}
 if(a==='list'){const t=req.query.t;if(t==='admins')return res.json({rows:ck(await sb.from('admins').select('id,username,created_at').order('created_at')).data});if(!T[t])throw bad('Bad table');
  let q=sb.from(t).select('*').order(O[t],{ascending:false}).limit(300);const s=String(req.query.q||'').replace(/[%,()]/g,'').trim();if(s)q=q.ilike(S[t],'%'+s+'%');return res.json({rows:ck(await q).data})}
 if(a==='save'){const{t,row={}}=b;if(!T[t])throw bad('Bad table');if(t==='players'&&!row.id)throw bad('Players join from the site');const o={};for(const f of T[t])if(row[f]!==undefined)o[f]=C[f](row[f]);
  if(t==='classes'&&!row.id&&!o.code)o.code=mkcode();const r=row.id?await sb.from(t).update(o).eq('id',row.id):await sb.from(t).insert(o);if(r.error?.code==='23505')throw new HttpErr(409,'That code already exists');ck(r);return res.json({ok:1})}
 if(a==='del'){const{t,id}=b;if(t==='admins'){if(id===adm.id)throw bad('You cannot delete yourself');ck(await sb.from('admins').delete().eq('id',id))}else{if(!T[t])throw bad('Bad table');ck(await sb.from(t).delete().eq('id',id))}return res.json({ok:1})}
 if(a==='settings'){if(req.method==='POST'){const cur=await getSettings(sb),v={...cur};for(const k in SET)if(b.value?.[k]!==undefined)v[k]=SET[k](b.value[k]);ck(await sb.from('settings').upsert({key:'site',value:v}));return res.json({value:v})}return res.json({value:await getSettings(sb)})}
 if(a==='resetxp'){ck(await sb.from('players').update({xp:0}).neq('id','00000000-0000-0000-0000-000000000000'));return res.json({ok:1})}
 if(a==='addAdmin'){const r=await sb.from('admins').insert({username:uname(b.username),password_hash:hash(pw(b.password))});if(r.error?.code==='23505')throw new HttpErr(409,'Username already taken');ck(r);return res.json({ok:1})}
 if(a==='passwd'){if(!check(String(b.current||''),adm.password_hash))throw new HttpErr(401,'Current password is wrong');const h=hash(pw(b.next));ck(await sb.from('admins').update({password_hash:h}).eq('id',adm.id));session(res,{id:adm.id,password_hash:h});return res.json({ok:1})}
 throw new HttpErr(404,'Unknown action')});
