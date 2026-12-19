import {db,wrap} from './_lib.js';
export default wrap(async(req,res)=>{const env={SUPABASE_URL:!!process.env.SUPABASE_URL,SUPABASE_SERVICE_ROLE_KEY:!!process.env.SUPABASE_SERVICE_ROLE_KEY,ADMIN_SETUP_CODE:!!process.env.ADMIN_SETUP_CODE};
 if(!env.SUPABASE_URL||!env.SUPABASE_SERVICE_ROLE_KEY)return res.status(500).json({ok:false,env});
 const sb=db(),tables={};for(const t of ['admins','settings','classes','players','questions']){tables[t]=!(await sb.from(t).select('*',{count:'exact',head:true})).error}
 res.json({ok:Object.values(tables).every(Boolean),env,tables})});
