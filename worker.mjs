const origins = new Set(["https://guccivcut.github.io", "https://mikrokosmos.guccivcut.workers.dev"]);
const colors = new Set(["#e4c8ff","#cfb3ff","#bea0ed","#a9a0f8","#d598ef","#bd87cc","#b892ed","#a57aef","#8e83eb","#9f68c9","#8d55dd","#cf75ee","#ae65b8","#9860a8","#7864d4","#764cbd","#e9dfff","#dea5eb"]);
const fields = "seq,id,x,y,color,name,created_at";
const capacity = 250000;
const previewCapacity = 1000;

// Returns the current campaign phase.
function Tomorrow(env, now=Date.now()) {
  const date = env.CAMPAIGN_DATE || "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return "preview";
  const start = Date.parse(date+"T00:00:00Z");
  if (!Number.isFinite(start) || new Date(start).toISOString().slice(0,10)!==date) return "preview";
  return now < start-14*3600000 ? "before" : now >= start+36*3600000 ? "closed" : "open";
}
function reply(request, data, status=200) {
  const headers = {"Cache-Control":"no-store","Vary":"Origin"};
  const origin = request.headers.get("Origin");
  if (origins.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return Response.json(data,{status,headers});
}
// Checks the database connection without changing any stars.
async function Awake(env) {
  await env.purpleOceanDatabase.prepare("SELECT seq FROM mikrokosmos_stars ORDER BY seq DESC LIMIT 1").first();
}
async function smallJSON(request) {
  if (!request.body) throw Error("Empty body");
  const reader=request.body.getReader();
  const decoder=new TextDecoder();
  let bytes=0,body="";
  try {
    while (true) {
      const {value,done}=await reader.read();
      if (done) break;
      bytes+=value.byteLength;
      if (bytes>2048) {await reader.cancel();throw Error("Body too large");}
      body+=decoder.decode(value,{stream:true});
    }
    return JSON.parse(body+decoder.decode());
  } finally {reader.releaseLock();}
}
// Reads a bounded page of shared stars.
async function YouNeverWalkAlone(request, env, url) {
  const phase=Tomorrow(env);
  const after=url.searchParams.get("after")||"0";
  if (!/^\d{1,12}$/.test(after)||!Number.isSafeInteger(Number(after))) return reply(request,{message:"Invalid star cursor."},400);
  if (phase==="before") return reply(request,{phase,stars:[]});
  const {results}=await env.purpleOceanDatabase.prepare("SELECT "+fields+" FROM mikrokosmos_stars WHERE seq>? ORDER BY seq LIMIT 500").bind(Number(after)).all();
  return reply(request,{phase,stars:results});
}
// Saves a validated star once, even when a request is retried.
async function Stay(request, env, url) {
  if (!origins.has(request.headers.get("Origin"))) return reply(request,{message:"Origin not allowed."},403);
  const phase=Tomorrow(env),mode=url.searchParams.get("mode");
  if (!((phase==="preview"&&mode==="preview")||(phase==="open"&&mode==="campaign"))) return reply(request,{message:"Shared submissions are not open for this version of the sky."},403);
  if (!(request.headers.get("Content-Type")||"").toLowerCase().startsWith("application/json")) return reply(request,{message:"Expected JSON."},415);
  let p;
  try {p=await smallJSON(request);} catch {return reply(request,{message:"Invalid submission."},400);}
  if (!p||typeof p.id!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(p.id)||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<0||p.x>100||p.y<0||p.y>100||!colors.has(p.color)||typeof p.name!=="string"||p.name.length>40) return reply(request,{message:"Invalid star."},400);
  const id=p.id.toLowerCase(),name=p.name.replace(/[\u0000-\u001f\u007f]/g,"").trim();
  if (Tomorrow(env)!==phase) return reply(request,{message:"The sky has changed. Refresh the page."},403);
  const db=env.purpleOceanDatabase;
  const limit=phase==="preview"?previewCapacity:capacity;
  const [,read]=await db.batch([
    db.prepare("INSERT INTO mikrokosmos_stars(id,x,y,color,name) SELECT ?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM mikrokosmos_stars WHERE id=?) AND COALESCE((SELECT MAX(seq) FROM mikrokosmos_stars),0) < ? ON CONFLICT(id) DO NOTHING").bind(id,p.x,p.y,p.color,name,id,limit),
    db.prepare("SELECT "+fields+" FROM mikrokosmos_stars WHERE id=?").bind(id)
  ]);
  const row=read.results[0];
  return row?reply(request,row):reply(request,{message:"Campaign submission capacity reached."},409);
}
export default {
  async fetch(request, env) {
    const url=new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    if (request.method==="OPTIONS") {
      const origin=request.headers.get("Origin");
      if (!origins.has(origin)) return new Response(null,{status:403});
      return new Response(null,{status:204,headers:{"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type","Access-Control-Max-Age":"600","Vary":"Origin"}});
    }
    try {
      if (url.pathname==="/api/health"&&request.method==="GET") {
        await Awake(env);
        return reply(request,{connected:true,table:"mikrokosmos_stars"});
      }
      if (url.pathname==="/api/stars"&&request.method==="GET") return await YouNeverWalkAlone(request,env,url);
      if (url.pathname==="/api/stars"&&request.method==="POST") return await Stay(request,env,url);
      return reply(request,{message:"Not found."},404);
    } catch {
      return reply(request,url.pathname==="/api/health"?{connected:false}:{message:"The shared sky is temporarily unavailable. Please retry."},503);
    }
  }
};
