// Run: npm run check   (needs .env.local filled in and schema.sql already run)
import {db} from '../api/_lib.js';import pub from '../api/public.js';
let bad=0;const ok=(n,c,x='')=>{console.log((c?'✓ ':'✗ ')+n+(c?'':'  → '+x));if(!c)bad++};
ok('SUPABASE_URL set',!!process.env.SUPABASE_URL);ok('SUPABASE_SERVICE_ROLE_KEY set',!!process.env.SUPABASE_SERVICE_ROLE_KEY);ok('ADMIN_SETUP_CODE set',!!process.env.ADMIN_SETUP_CODE);
if(bad)process.exit(1);const sb=db();
for(const t of ['admins','settings','classes','players','questions']){const r=await sb.from(t).select('*',{count:'exact',head:true});ok('table '+t,!r.error,r.error?.message+' (run supabase/schema.sql)')}
if(bad)process.exit(1);
const call=(a,method='GET',body)=>new Promise(done=>{const res={setHeader(){},status(c){this.c=c;return this},json(j){done({c:this.c||200,j})}};pub({method,query:{a},headers:{'content-type':'application/json'},body},res)});
await sb.from('classes').delete().eq('code','ZZ-CHK');
const cl=await sb.from('classes').insert({code:'ZZ-CHK',school:'Check School'});ok('create class',!cl.error,cl.error?.message);
const cfg=await call('config');ok('API config',cfg.c==200&&cfg.j.cfg?.siteName,JSON.stringify(cfg.j));
const j=await call('join','POST',{code:'zz-chk',nickname:'CheckBot'});ok('student join with class code',j.c==200&&j.j.token,JSON.stringify(j.j));
if(j.j.token){const x=await call('xp','POST',{token:j.j.token,delta:7});ok('XP saves to database',x.j.xp===7,JSON.stringify(x.j));
 const lb=await call('leaderboard');ok('leaderboard lists player',lb.j.rows?.some(r=>r.id===j.j.player.id),JSON.stringify(lb.j));
 await sb.from('players').delete().eq('id',j.j.player.id)}
await sb.from('classes').delete().eq('code','ZZ-CHK');
const n=await sb.from('admins').select('*',{count:'exact',head:true});console.log(n.count?'ℹ admin already exists':'ℹ no admin yet: open /admin to create it');
console.log(bad?`\n${bad} check(s) failed`:'\nAll good ✓');process.exit(bad?1:0);
