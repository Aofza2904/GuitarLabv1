const http = require('node:http');
const { Pool } = require('pg');
const PORT = process.env.PORT || 10000;
const active = new Map();
const TTL = 35000;
const pool = process.env.DATABASE_URL ? new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === 'false' ? false : { rejectUnauthorized: false },
  max: 5
}) : null;
let dbReady = false;
async function initDb() {
  if (!pool) return;
  await pool.query(`CREATE TABLE IF NOT EXISTS daily_visitors (
    visit_date DATE NOT NULL,
    session_id VARCHAR(120) NOT NULL,
    first_seen TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (visit_date, session_id)
  )`);
  dbReady = true;
}
function prune(){const now=Date.now();for(const [id,last] of active)if(now-last>TTL)active.delete(id)}
function send(res,status,data){res.writeHead(status,{'content-type':'application/json; charset=utf-8','access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'content-type','cache-control':'no-store'});res.end(JSON.stringify(data))}
async function readBody(req){let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>12000)throw Error('payload_too_large')}return JSON.parse(raw||'{}')}
async function dailyStats(){
  if(!pool||!dbReady)throw Error('database_not_configured');
  const today=await pool.query("SELECT COUNT(*)::int AS total FROM daily_visitors WHERE visit_date=(NOW() AT TIME ZONE 'Asia/Bangkok')::date");
  const days=await pool.query("SELECT visit_date::text AS date, COUNT(*)::int AS total FROM daily_visitors WHERE visit_date >= (NOW() AT TIME ZONE 'Asia/Bangkok')::date - 6 GROUP BY visit_date ORDER BY visit_date DESC");
  return {today:today.rows[0].total,daily:days.rows};
}
const server=http.createServer(async(req,res)=>{
  if(req.method==='OPTIONS')return send(res,204,{});
  const url=new URL(req.url,'http://localhost');
  try {
    if(req.method==='GET'&&url.pathname==='/healthz')return send(res,200,{ok:true,database:dbReady});
    if(req.method==='GET'&&url.pathname==='/count'){prune();return send(res,200,{online:active.size})}
    if(req.method==='POST'&&url.pathname==='/heartbeat'){
      const sid=(url.searchParams.get('sid')||'').slice(0,120);if(!sid)return send(res,400,{error:'sid_required'});
      active.set(sid,Date.now());prune();return send(res,200,{online:active.size});
    }
    if(req.method==='POST'&&url.pathname==='/visit'){
      if(!pool||!dbReady)return send(res,503,{error:'database_not_configured'});
      const body=await readBody(req),sid=String(body.sid||'').slice(0,120);
      if(!sid)return send(res,400,{error:'sid_required'});
      await pool.query("INSERT INTO daily_visitors(visit_date,session_id) VALUES ((NOW() AT TIME ZONE 'Asia/Bangkok')::date,$1) ON CONFLICT DO NOTHING",[sid]);
      return send(res,200,await dailyStats());
    }
    if(req.method==='GET'&&url.pathname==='/stats')return send(res,200,await dailyStats());
    if(req.method==='POST'&&url.pathname==='/feedback'){
      const body=await readBody(req),message=String(body.message||'').trim(),name=String(body.name||'ไม่ระบุ').trim(),topic=String(body.topic||'ข้อเสนอแนะ').trim();
      if(!message||message.length>5000)return send(res,400,{error:'กรุณาเขียนข้อความ (ไม่เกิน 5,000 ตัวอักษร)'});
      if(!process.env.RESEND_API_KEY)return send(res,503,{error:'email_not_configured'});
      const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:process.env.RESEND_FROM||'GuitarLab <onboarding@resend.dev>',to:['Aofzamafia2904@gmail.com'],subject:'[GUITAR LAB] '+topic,text:'ชื่อ: '+name+'\nหัวข้อ: '+topic+'\n\n'+message})});
      const result=await response.json().catch(()=>({}));
      if(!response.ok)return send(res,502,{error:'ส่งอีเมลไม่สำเร็จ กรุณาลองใหม่'});
      return send(res,200,{ok:true,id:result.id});
    }
    return send(res,404,{error:'not_found'});
  } catch(error) {
    console.error(error);
    const status=error.message==='database_not_configured'?503:500;
    return send(res,status,{error:error.message==='database_not_configured'?'database_not_configured':'server_error'});
  }
});
initDb().then(()=>console.log('GuitarLab stats database ready')).catch(err=>console.error('Database init failed:',err.message));
server.listen(PORT,'0.0.0.0',()=>console.log('GuitarLab API listening on '+PORT));
