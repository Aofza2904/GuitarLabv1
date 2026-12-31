const http = require('node:http');
const PORT = process.env.PORT || 10000;
const active = new Map();
const TTL = 35000;
function prune(){const now=Date.now();for(const [id,last] of active)if(now-last>TTL)active.delete(id)}
function send(res,status,data){res.writeHead(status,{'content-type':'application/json; charset=utf-8','access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'content-type','cache-control':'no-store'});res.end(JSON.stringify(data))}
const server=http.createServer((req,res)=>{if(req.method==='OPTIONS')return send(res,204,{});const url=new URL(req.url,'http://localhost');if(req.method==='GET'&&url.pathname==='/healthz')return send(res,200,{ok:true});if(req.method==='GET'&&url.pathname==='/count'){prune();return send(res,200,{online:active.size})}if(req.method==='POST'&&url.pathname==='/heartbeat'){const sid=(url.searchParams.get('sid')||'').slice(0,100);if(!sid)return send(res,400,{error:'sid required'});active.set(sid,Date.now());prune();return send(res,200,{online:active.size})}return send(res,404,{error:'not found'})});
server.listen(PORT,'0.0.0.0',()=>console.log('GuitarLab presence service listening on '+PORT));
