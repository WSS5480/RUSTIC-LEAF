// Rustic Leaf API — bookings, inquiries, editable site content, PIN admin.
const http=require("http"),crypto=require("crypto"),fs=require("fs"),path=require("path");
const {Pool}=require("pg");
const PORT=process.env.PORT||3000,PIN=process.env.ADMIN_PIN||"0000",SECRET=process.env.SESSION_SECRET||crypto.randomBytes(24).toString("hex");
const ORIGINS=(process.env.ALLOWED_ORIGINS||"https://rustic-leaf.onrender.com").split(",").map(s=>s.trim());
const DEF=JSON.parse(fs.readFileSync(path.join(__dirname,"defaults.json"),"utf8"));
const pool=process.env.DATABASE_URL?new Pool({connectionString:process.env.DATABASE_URL,ssl:/render\.com|\.internal|dpg-/.test(process.env.DATABASE_URL)?{rejectUnauthorized:false}:false}):null;
const mem={content:{...DEF},bookings:[],inquiries:[],seq:1};
async function init(){if(!pool)return;
 await pool.query(`create table if not exists content(k text primary key,v jsonb not null,updated_at timestamptz default now());
 create table if not exists bookings(id serial primary key,created_at timestamptz default now(),name text,phone text,date date,time text,services jsonb,pros jsonb,party text,notes text,member boolean,total int,minutes int,status text default 'requested');
 create table if not exists inquiries(id serial primary key,created_at timestamptz default now(),kind text,name text,contact text,message text,handled boolean default false);`);
 // content version: when defaults.json carries a newer version, reseed every key from it (admin edits after that are kept)
 const cur=(await pool.query("select v from content where k='version'")).rows[0]?.v||0;
 if((+DEF.version||0)>(+cur||0)){for(const k of Object.keys(DEF))await pool.query("insert into content(k,v,updated_at) values($1,$2,now()) on conflict(k) do update set v=$2,updated_at=now()",[k,JSON.stringify(DEF[k])]);console.log("content reseeded to version",DEF.version)}
 else for(const k of Object.keys(DEF))await pool.query("insert into content(k,v) values($1,$2) on conflict(k) do nothing",[k,JSON.stringify(DEF[k])]);}
async function getContent(){if(!pool)return mem.content;const r=await pool.query("select k,v from content");const o={...DEF};for(const x of r.rows)if(x.k in DEF)o[x.k]=x.v;return o}
const sign=t=>crypto.createHmac("sha256",SECRET).update(String(t)).digest("hex");
const tok=()=>{const exp=Date.now()+12*3600e3;return exp+"."+sign(exp)};
const authed=req=>{const t=(req.headers.authorization||"").replace(/^Bearer /,"");const[exp,s]=t.split(".");return exp&&s&&+exp>Date.now()&&crypto.timingSafeEqual(Buffer.from(s),Buffer.from(sign(exp)))};
const clean=(v,n=300)=>String(v??"").slice(0,n).trim();
function send(res,code,obj,req){const o=req&&req.headers.origin;const h={"Content-Type":"application/json","Cache-Control":"no-store"};
 if(o&&(ORIGINS.includes(o)||ORIGINS.includes("*"))){h["Access-Control-Allow-Origin"]=o;h["Vary"]="Origin";h["Access-Control-Allow-Headers"]="Content-Type, Authorization";h["Access-Control-Allow-Methods"]="GET,POST,PUT,PATCH,OPTIONS"}
 res.writeHead(code,h);res.end(obj===undefined?"":JSON.stringify(obj))}
const body=req=>new Promise((ok,no)=>{let d="";req.on("data",c=>{d+=c;if(d.length>2e5){no(new Error("too big"));req.destroy()}});req.on("end",()=>{try{ok(d?JSON.parse(d):{})}catch(e){no(e)}})});
const STATIC={"/":"index.html","/index.html":"index.html","/admin":"admin.html","/admin.html":"admin.html","/hero.jpg":"hero.jpg","/defaults.json":"defaults.json","/config.js":"config.js"};
const TYPES={html:"text/html; charset=utf-8",jpg:"image/jpeg",json:"application/json",js:"text/javascript"};
// Media: the fireplace clip (Pexels #35042279, free commercial use) plus Rustic Leaf's own photos and videos from
// rusticleafllc.com/assets. Each is fetched once and kept in memory; until cached, requests pass straight through
// (Range supported) so nothing waits on a full download. Only names listed here are served.
const RL="https://rusticleafllc.com/assets/";
const MEDIA={
 "fire.mp4":"https://videos.pexels.com/video-files/35042279/14844509_960_540_30fps.mp4",
 "fire.jpg":"https://images.pexels.com/videos/35042279/burning-cozy-fire-fireplace-35042279.jpeg?auto=compress&cs=tinysrgb&w=960"};
for(const f of ["old-fashioned-hero.mp4","old-fashioned-loop.mp4","old-fashioned-still.webp","old-fashioned-poster.webp","home-hero.mp4","home-hero-still.webp",
 "spa-chair.mp4","spa-chair-still.webp","shoe-shine.mp4","shoe-shine-still.webp","humidor.webp","theater.webp","storefront-dusk-visit.webp",
 "membership-handshake.webp","hero-lounge.webp","product-cap-1.webp","product-golfballs-1.webp","logo-lockup-gold-260.webp",
 "logo-monogram-gold-40.png","logo-wordmark-gold-18.png","og-share.jpg"])MEDIA[f]=RL+f;
const TYPE_OF=n=>({mp4:"video/mp4",jpg:"image/jpeg",webp:"image/webp",png:"image/png"})[n.split(".").pop()]||"application/octet-stream";
const cache={},loading={};
function grab(n){if(cache[n])return Promise.resolve(cache[n]);if(!loading[n])loading[n]=fetch(MEDIA[n]).then(r=>{if(!r.ok)throw new Error(n+" "+r.status);return r.arrayBuffer()}).then(b=>cache[n]=Buffer.from(b)).finally(()=>delete loading[n]);return loading[n]}
for(const n of ["fire.mp4","fire.jpg","old-fashioned-hero.mp4","old-fashioned-poster.webp"])grab(n).catch(e=>console.error("prefetch",e.message));
const MEDIA_H={"Accept-Ranges":"bytes","Cache-Control":"public, max-age=604800","Access-Control-Allow-Origin":"*"};
async function serveMedia(n,req,res){const b=cache[n],range=req.headers.range||"",h={...MEDIA_H,"Content-Type":TYPE_OF(n)};
 if(!b){grab(n).catch(()=>{});try{const up=await fetch(MEDIA[n],{headers:range?{Range:range}:{}});
   for(const k of ["content-length","content-range"]){const v=up.headers.get(k);if(v)h[k]=v}res.writeHead(up.status,h);
   if(req.method==="HEAD")return res.end();const rd=up.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;res.write(value)}return res.end()}catch(e){res.writeHead(502);return res.end()}}
 const r=/bytes=(\d*)-(\d*)/.exec(range);
 if(r){const start=r[1]?+r[1]:0,end=r[2]?Math.min(+r[2],b.length-1):b.length-1;if(start>=b.length){res.writeHead(416,{"Content-Range":`bytes */${b.length}`});return res.end()}
  res.writeHead(206,{...h,"Content-Range":`bytes ${start}-${end}/${b.length}`,"Content-Length":end-start+1});return res.end(req.method==="HEAD"?undefined:b.subarray(start,end+1))}
 res.writeHead(200,{...h,"Content-Length":b.length});res.end(req.method==="HEAD"?undefined:b)}
const server=http.createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,"http://x"),p=u.pathname,m=req.method;
  if((m==="GET"||m==="HEAD")&&(p==="/fire.mp4"||p==="/fire.jpg"))return serveMedia(p.slice(1),req,res);
  if((m==="GET"||m==="HEAD")&&p.startsWith("/media/")&&MEDIA[p.slice(7)])return serveMedia(p.slice(7),req,res);
  if(m==="OPTIONS")return send(res,204,undefined,req);
  if(m==="GET"&&STATIC[p]){const f=path.join(__dirname,STATIC[p]);res.writeHead(200,{"Content-Type":TYPES[f.split(".").pop()]});return fs.createReadStream(f).pipe(res)}
  if(p==="/health")return send(res,200,{ok:true,db:!!pool},req);
  if(p==="/api/content"&&m==="GET")return send(res,200,await getContent(),req);
  if(p==="/api/taken"&&m==="GET"){const d=u.searchParams.get("date");if(!/^\d{4}-\d\d-\d\d$/.test(d||""))return send(res,400,{error:"date"},req);
   const rows=pool?(await pool.query("select time from bookings where date=$1 and status<>'cancelled'",[d])).rows:mem.bookings.filter(b=>b.date===d&&b.status!=="cancelled");
   const c={};for(const r of rows)c[r.time]=(c[r.time]||0)+1;return send(res,200,c,req)}
  if(p==="/api/bookings"&&m==="POST"){const b=await body(req);const content=await getContent();
   const ids=(Array.isArray(b.services)?b.services:[]).map(String).filter(id=>content.services.some(s=>s.id===id));
   const name=clean(b.name,80),phone=clean(b.phone,20).replace(/[^\d]/g,""),date=clean(b.date,10),time=clean(b.time,10);
   if(!ids.length||!name||phone.length<10||!/^\d{4}-\d\d-\d\d$/.test(date)||!time)return send(res,400,{error:"Missing details"},req);
   const sel=content.services.filter(s=>ids.includes(s.id)),member=!!b.member;
   const total=sel.reduce((a,s)=>a+(member?+s.m:+s.g),0),minutes=sel.reduce((a,s)=>a+(+s.t||0),0);
   const rec={name,phone,date,time,services:sel.map(s=>({id:s.id,n:s.n})),pros:b.pros&&typeof b.pros==="object"?b.pros:{},party:clean(b.party,40),notes:clean(b.notes,500),member,total,minutes,status:"requested"};
   if(pool){const r=await pool.query("insert into bookings(name,phone,date,time,services,pros,party,notes,member,total,minutes) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) returning id",[rec.name,rec.phone,rec.date,rec.time,JSON.stringify(rec.services),JSON.stringify(rec.pros),rec.party,rec.notes,rec.member,rec.total,rec.minutes]);return send(res,201,{id:r.rows[0].id},req)}
   rec.id=mem.seq++;rec.created_at=new Date().toISOString();mem.bookings.push(rec);return send(res,201,{id:rec.id},req)}
  if(p==="/api/inquiries"&&m==="POST"){const b=await body(req);const rec={kind:clean(b.kind,20)||"general",name:clean(b.name,80),contact:clean(b.contact,120),message:clean(b.message,1000)};
   if(!rec.contact)return send(res,400,{error:"Contact required"},req);
   if(pool)await pool.query("insert into inquiries(kind,name,contact,message) values($1,$2,$3,$4)",[rec.kind,rec.name,rec.contact,rec.message]);else mem.inquiries.push({...rec,id:mem.seq++,created_at:new Date().toISOString(),handled:false});
   return send(res,201,{ok:true},req)}
  if(p==="/api/admin/login"&&m==="POST"){const b=await body(req);await new Promise(r=>setTimeout(r,400));
   if(String(b.pin||"")!==PIN)return send(res,401,{error:"Wrong PIN"},req);return send(res,200,{token:tok()},req)}
  if(p.startsWith("/api/admin/")){if(!authed(req))return send(res,401,{error:"Sign in"},req);
   if(p==="/api/admin/bookings"&&m==="GET"){const rows=pool?(await pool.query("select * from bookings order by date desc, time asc, id desc limit 1000")).rows:[...mem.bookings].reverse();return send(res,200,rows,req)}
   let mt=p.match(/^\/api\/admin\/bookings\/(\d+)$/);
   if(mt&&m==="PATCH"){const b=await body(req);const st=["requested","confirmed","completed","cancelled","no-show"];if(!st.includes(b.status))return send(res,400,{error:"status"},req);
    if(pool)await pool.query("update bookings set status=$1 where id=$2",[b.status,+mt[1]]);else{const x=mem.bookings.find(x=>x.id===+mt[1]);if(x)x.status=b.status}return send(res,200,{ok:true},req)}
   if(p==="/api/admin/inquiries"&&m==="GET"){const rows=pool?(await pool.query("select * from inquiries order by id desc limit 1000")).rows:[...mem.inquiries].reverse();return send(res,200,rows,req)}
   mt=p.match(/^\/api\/admin\/inquiries\/(\d+)$/);
   if(mt&&m==="PATCH"){const b=await body(req);if(pool)await pool.query("update inquiries set handled=$1 where id=$2",[!!b.handled,+mt[1]]);else{const x=mem.inquiries.find(x=>x.id===+mt[1]);if(x)x.handled=!!b.handled}return send(res,200,{ok:true},req)}
   mt=p.match(/^\/api\/admin\/content\/(\w+)$/);
   if(mt&&m==="PUT"){const k=mt[1];if(!(k in DEF)||k==="version")return send(res,400,{error:"key"},req);const b=await body(req);
    if(pool)await pool.query("insert into content(k,v,updated_at) values($1,$2,now()) on conflict(k) do update set v=$2,updated_at=now()",[k,JSON.stringify(b.value)]);else mem.content[k]=b.value;
    return send(res,200,{ok:true},req)}
  }
  send(res,404,{error:"Not found"},req);
 }catch(e){console.error(e);send(res,500,{error:"Server error"},req)}
});
init().then(()=>server.listen(PORT,()=>console.log("Rustic Leaf API on",PORT))).catch(e=>{console.error("DB init failed",e);process.exit(1)});
