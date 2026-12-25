"use strict";
const names="Paul|Law|Lei|King|Yoshimitsu|Nina|Hwoarang|Xiaoyu|Eddy|Jin|Julia|Kuma|Bryan|Heihachi|Ogre|Tetsujin|Gun Jack|Roger|Anna|Kazuya|True Ogre|Jack-2|P.Jack|Michelle|Wang|Lee|Armor King|Ganryu|Kunimitsu|Devil|Jun|Bruce|Baek|Unknown|Tiger|Angel|Panda|Alex|Mokujin".split("|");
const $=id=>document.getElementById(id);
const tabs=[...document.querySelectorAll("nav button")];
const ids=duo=>duo.split("-").map(Number);
const team=duo=>'<span class="team">'+ids(duo).map(id=>names[id]).join(' <i>+</i> ')+'</span>';
const player=alias=>'<button class="link" data-user="'+alias+'">'+alias+'</button>';
const rate=t=>100*t.wins/(t.wins+t.losses);
const percent=t=>'<span class="rate" style="--w:'+rate(t)+'%"></span>'+rate(t).toFixed(1)+'%';
const date=new Intl.DateTimeFormat("es-PE",{timeZone:"America/Lima",day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"});
let tab=0,teams=[],games=[];
names.map((name,id)=>({name,id})).sort((a,b)=>a.name.localeCompare(b.name)).forEach(f=>$("fighter").add(new Option(f.name,f.id)));
function demo(){
 const rows=[["condor","3-26"],["bruma","5-7"],["rayo","9-19"],["lince","0-1"],["condor","2-12"],["niebla","10-30"],["costa","4-13"],["selva","8-18"]];
 const teams=rows.map(([owner,duo])=>({owner,duo,rating:1000,wins:0,losses:0})),games=[];
 for(let i=0;i<96;i++){
   const a=teams[i%8],b=teams[(i*3+1+2*Math.floor(i/8))%8];
   if(a.owner===b.owner)continue;
   const win=(i*13%23)<(a===teams[0]?20:11),delta=Math.round(32*(Number(win)-1/(1+10**((b.rating-a.rating)/400))));
   a.rating+=delta;b.rating-=delta;(win?a:b).wins++;(win?b:a).losses++;
   games.unshift({a:a.owner,b:b.owner,duo_a:a.duo,duo_b:b.duo,winner:(win?a:b).owner,delta,played_at:new Date(Date.now()-(96-i)*540000)});
 }
 return {teams,games:games.slice(0,50)};
}
function render(){
 const q=$("search").value.trim().toLowerCase(),f=$("fighter").value,key=$("sort").value;
 const match=(user,duo)=> (f===""||ids(duo).includes(+f))&&[user,...ids(duo).map(id=>names[id])].some(s=>s.toLowerCase().includes(q));
 const results=teams.filter(t=>match(t.owner,t.duo));
 let headers,rows;
 if(tab===0){
   headers=["Puesto","Jugador","Dúo","V / D","Victorias","Elo"];
   const value=t=>key==="rate"?rate(t):t[key];
   rows=results.sort((a,b)=>value(b)-value(a)).map(t=>["#"+t.rank,player(t.owner),team(t.duo),t.wins+" / "+t.losses,percent(t),"<b>"+t.rating+"</b>"]);
 }else if(tab===1){
   headers=["Últimas 50 · Lima","Ganador","Rival","Puntos"];
   rows=games.filter(g=>match(g.a,g.duo_a)||match(g.b,g.duo_b)).map(g=>{
     const side=(alias,duo)=>player(alias)+"<small>"+team(duo)+"</small>";
     const pair=[side(g.a,g.duo_a),side(g.b,g.duo_b)];
     if(g.winner===g.b)pair.reverse();
     return [date.format(new Date(g.played_at)),...pair,"<b>+"+Math.abs(g.delta)+"</b> / −"+Math.abs(g.delta)];
   });
 }else{
   headers=["Personaje","Dúos","Participaciones","V / D","Victorias"];
   const stats=names.map((name,id)=>({name,id,wins:0,losses:0,count:0}));
   teams.forEach(t=>ids(t.duo).forEach(id=>{const s=stats[id];s.wins+=t.wins;s.losses+=t.losses;s.count++}));
   rows=stats.filter(s=>s.count&&s.name.toLowerCase().includes(q)).sort((a,b)=>b.wins+b.losses-a.wins-a.losses).map(s=>['<button class="link" data-fighter="'+s.id+'">'+s.name+'</button>',s.count,s.wins+s.losses,s.wins+" / "+s.losses,percent(s)]);
 }
 $("panel").innerHTML=rows.length?"<table><thead><tr>"+headers.map(h=>"<th>"+h+"</th>").join("")+"</tr></thead><tbody>"+rows.map(row=>"<tr>"+row.map(c=>"<td>"+c+"</td>").join("")+"</tr>").join("")+"</tbody></table>":'<p id="notice">'+(teams.length?"Sin coincidencias. Prueba otro filtro.":"Todavía no hay partidas puntuadas.")+"</p>";
}
function change(index){
 tab=index;
 tabs.forEach((t,i)=>t.setAttribute("aria-selected",String(i===tab)));
 $("search").value=$("fighter").value="";
 $("search").placeholder=tab===2?"Buscar personaje":"Buscar jugador o personaje";
 $("fighter").hidden=tab===2;$("sort").hidden=tab!==0;render();
}
tabs.forEach((t,i)=>t.onclick=()=>change(i));
for(const id of ["search","fighter","sort"])$(id).oninput=render;
$("panel").onclick=e=>{
 const {user,fighter}=e.target.dataset;
 if(fighter!==undefined){change(0);$("fighter").value=fighter;render()}
 if(!user)return;
 $("profile").querySelector("h2").textContent=user;
 $("details").innerHTML=teams.filter(t=>t.owner===user).map(t=>"<p>#"+t.rank+" · "+team(t.duo)+"<br><b>"+t.rating+" Elo</b> · "+t.wins+" V / "+t.losses+" D · "+percent(t)+"</p>").join("");
 $("profile").showModal();
};
$("close").onclick=()=>$("profile").close();
async function load(){
 if($("refresh").disabled)return;
 $("refresh").disabled=true;
 $("mode").textContent="Consultando clasificación…";
 try{
   const {url,key}=window.tagConfig;
   let data;
   if(!url&&!key){data=demo();$("mode").textContent="Demostración · Jugadores y partidas ficticios"}
   else{
     if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url)||!key.startsWith("sb_publishable_"))throw Error();
     const r=await fetch(url+"/rest/v1/rpc/tag_stats",{method:"POST",headers:{apikey:key,"Content-Type":"application/json"},body:"{}",signal:AbortSignal.timeout(10000)});
     if(!r.ok)throw Error();
     data=await r.json();
     $("mode").textContent="Supabase · Actualizado "+new Date().toLocaleTimeString("es-PE");
   }
   const valid=s=>typeof s==="string"&&/^[a-z0-9_]{2,15}$/.test(s);
   if(!data.teams.every(t=>valid(t.owner)&&[t.wins,t.losses,t.rating].every(Number.isInteger))||!data.games.every(g=>valid(g.a)&&valid(g.b)&&Number.isInteger(g.delta)&&Number.isFinite(+new Date(g.played_at))))throw Error();
   teams=data.teams.sort((a,b)=>b.rating-a.rating||b.wins-a.wins);games=data.games;
   teams.forEach((t,i)=>t.rank=i+1);
   $("metrics").innerHTML=[["Jugadores",new Set(teams.map(t=>t.owner)).size],["Dúos",teams.length],["Partidas",teams.reduce((n,t)=>n+t.wins,0)]].map(([l,v])=>"<small><b>"+v+"</b>"+l+"</small>").join("");
   render();
 }catch{
   $("mode").textContent="No se pudo actualizar la clasificación. Vuelve a intentarlo.";
 }finally{$("refresh").disabled=false}
}
$("refresh").onclick=load;
load();
if(window.tagConfig?.url)setInterval(()=>{if(!document.hidden)load()},60000);
