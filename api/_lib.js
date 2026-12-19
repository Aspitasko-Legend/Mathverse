import {createClient} from '@supabase/supabase-js';
import crypto from 'node:crypto';
export class HttpErr extends Error{constructor(s,m){super(m);this.status=s}}
export const db=()=>{const u=process.env.SUPABASE_URL,k=process.env.SUPABASE_SERVICE_ROLE_KEY;if(!u||!k)throw new Error('ENV');return createClient(u,k,{auth:{persistSession:false}})};
const secret=()=>crypto.createHash('sha256').update('mv:'+(process.env.SESSION_SECRET||process.env.SUPABASE_SERVICE_ROLE_KEY||'')).digest();
export const sign=(o,ttl)=>{const b=Buffer.from(JSON.stringify({...o,e:Date.now()+ttl})).toString('base64url');return b+'.'+crypto.createHmac('sha256',secret()).update(b).digest('base64url')};
export const verify=t=>{try{const[b,s]=String(t).split('.');const x=crypto.createHmac('sha256',secret()).update(b).digest('base64url');if(s.length!==x.length||!crypto.timingSafeEqual(Buffer.from(s),Buffer.from(x)))return null;const o=JSON.parse(Buffer.from(b,'base64url'));return o.e>Date.now()?o:null}catch{return null}};
export const hash=pw=>{const s=crypto.randomBytes(16).toString('hex');return s+':'+crypto.scryptSync(pw,s,64).toString('hex')};
export const check=(pw,h)=>{try{const[s,k]=String(h).split(':');const a=crypto.scryptSync(pw,s,64),b=Buffer.from(k,'hex');return a.length===b.length&&crypto.timingSafeEqual(a,b)}catch{return false}};
export const same=(a,b)=>{const h=x=>crypto.createHash('sha256').update(String(x)).digest();return crypto.timingSafeEqual(h(a),h(b))};
export const cookie=req=>Object.fromEntries((req.headers.cookie||'').split(';').map(c=>c.trim().split('=')).filter(x=>x[0]).map(([k,...v])=>[k,v.join('=')]));
export const mkcode=()=>'MV-'+crypto.randomBytes(3).toString('hex').slice(0,4).toUpperCase();
export const str=(v,a,b,n='Text')=>{const s=String(v??'').trim();if(s.length<a||s.length>b)throw new HttpErr(400,`${n} must be ${a}–${b} characters`);return s};
export const int=(v,a,b,n='Number')=>{const x=Math.round(Number(v));if(!Number.isFinite(x)||x<a||x>b)throw new HttpErr(400,`${n} must be ${a}–${b}`);return x};
export const DEFAULTS={siteName:'MATHVERSE',announcement:'',announcementOn:false,maintenance:false,heistEnabled:true,arenaEnabled:true,allowTeacherSignup:true,xpMultiplier:1,heistSeconds:240,blockedWords:''};
export const getSettings=async sb=>{const{data}=await sb.from('settings').select('value').eq('key','site').maybeSingle();return{...DEFAULTS,...(data?.value||{})}};
export const wrap=fn=>async(req,res)=>{try{res.setHeader('Cache-Control','no-store');if(!['GET','POST'].includes(req.method))throw new HttpErr(405,'Method not allowed');await fn(req,res)}catch(e){if(!e.status)console.error(e);res.status(e.status||500).json({error:e.status?e.message:e.message==='ENV'?'Server is missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY (add them in Vercel → Settings → Environment Variables, then redeploy)':'Server error'})}};
