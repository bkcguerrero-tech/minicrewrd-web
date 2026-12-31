const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const json=(body,status=200,extra={})=>new Response(JSON.stringify(body),{status,headers:{...headers,...extra}});
export async function handleEvents(request,env,now=Math.floor(Date.now()/1000)){
 const path=new URL(request.url).pathname;
 if(path!='/api/events'&&!path.startsWith('/api/events/'))return null;
 if(path!='/api/events'&&path!='/api/events/history')return json({error:'not_found'},404);
 if(request.method!=='GET')return json({error:'method_not_allowed'},405,{Allow:'GET'});
 if(!env?.EVENTS_DB)return json({error:'service_unavailable'},503);
 const history=path.endsWith('/history');
 const sql="SELECT id,title,description,location,starts_at,ends_at,image_url FROM events WHERE status = 'published' AND published_at <= ? AND COALESCE(ends_at,starts_at) "+(history?'<':'>=')+" ? ORDER BY starts_at "+(history?'DESC':'ASC')+", id ASC LIMIT 100";
 try{const result=await env.EVENTS_DB.prepare(sql).bind(now,now).all();if(!result.success||!Array.isArray(result.results))throw new Error('query_failed');return json({events:result.results});}catch{return json({error:'service_unavailable'},503);}
}