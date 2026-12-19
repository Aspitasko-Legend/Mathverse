import {db,sign,verify,wrap,HttpErr,str,int,mkcode,getSettings} from './_lib.js';
export default wrap(async(req,res)=>{const a=req.query.a,sb=db(),b=req.body||{};
 if(a==='config'){const cfg=await getSettings(sb);const{data}=await sb.from('questions').select('world,level,question,answer').eq('active',true).limit(500);const{blockedWords,...open}=cfg;return res.json({cfg:open,questions:data||[]})}
 if(a==='leaderboard'){const r=await sb.from('players').select('id,nickname,school,xp').eq('banned',false).order('xp',{ascending:false}).limit(20);if(r.error)throw new HttpErr(500,'Database unavailable');return res.json({rows:r.data.map(p=>({id:p.id,n:p.nickname,s:p.school,x:p.xp}))})}
 if(req.method!=='POST'||!String(req.headers['content-type']||'').includes('json'))throw new HttpErr(400,'Bad request');
 if(a==='join'){const nick=str(b.nickname,2,20,'Nickname').replace(/\s+/g,' '),code=String(b.code||'').trim().toUpperCase();
  const cfg=await getSettings(sb);if(cfg.blockedWords.split(',').map(w=>w.trim().toLowerCase()).filter(Boolean).some(w=>nick.toLowerCase().includes(w)))throw new HttpErr(400,'Please choose a different nickname');
  const{data:c}=await sb.from('classes').select('code,school,active').eq('code',code).maybeSingle();if(!c||!c.active)throw new HttpErr(404,'Class code not found. Check it with your teacher.');
  const r=await sb.from('players').insert({nickname:nick,school:c.school||'Class '+c.code,class_code:c.code}).select('id,nickname,school').single();if(r.error)throw new HttpErr(500,'Could not join right now');
  return res.json({player:{id:r.data.id,name:r.data.nickname,school:r.data.school,role:'student'},token:sign({p:r.data.id},180*864e5)})}
 if(a==='createClass'){const cfg=await getSettings(sb);if(!cfg.allowTeacherSignup)throw new HttpErr(403,'Class creation is turned off. Ask your school admin for a code.');
  const school=str(b.school,2,60,'School name');for(let i=0;i<5;i++){const code=mkcode();const r=await sb.from('classes').insert({code,school,teacher:'Teacher'});if(!r.error)return res.json({code});if(r.error.code!=='23505')break}throw new HttpErr(500,'Could not create the class')}
 if(a==='xp'){const t=verify(b.token);if(!t?.p)throw new HttpErr(401,'Please join a class again');const d=int(b.delta,1,300,'XP');const r=await sb.rpc('add_xp',{pid:t.p,d});if(r.error)throw new HttpErr(500,'Database unavailable');if(r.data===null)throw new HttpErr(403,'Account unavailable');return res.json({xp:r.data})}
 throw new HttpErr(404,'Unknown action')});
