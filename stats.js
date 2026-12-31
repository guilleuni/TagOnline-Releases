"use strict";
const names="Paul|Law|Lei|King|Yoshimitsu|Nina|Hwoarang|Xiaoyu|Eddy|Jin|Julia|Kuma|Bryan|Heihachi|Ogre|Tetsujin|Gun Jack|Roger|Anna|Kazuya|True Ogre|Jack-2|P.Jack|Michelle|Wang|Lee|Armor King|Ganryu|Kunimitsu|Devil|Jun|Bruce|Baek|Unknown|Tiger|Angel|Panda|Alex|Mokujin".split("|");
const $=id=>document.getElementById(id);
const tabs=[...document.querySelectorAll("nav button:not(#homeTab):not(#topTab):not(#medalTab)"),$("topTab"),$("medalTab")];
const ids=duo=>duo.split("-").map(Number);
const team=duo=>'<span class="team">'+ids(duo).map(id=>names[id]).join(' <i>+</i> ')+'</span>';
const player=alias=>'<button class="link" data-user="'+alias+'">'+alias+'</button>';
const medals="Beginner|1st Dan|2nd Dan|Fighter|Strategist|Combatant|Brawler|Ranger|Cavalry|Warrior|Assailant|Dominator|Vanquisher|Destroyer|Eliminator|Garyu|Shinryu|Tenryu|Mighty Ruler|Flame Ruler|Battle Ruler|Fujin|Raijin|Kishin|Bushin|Tekken King|Tekken Emperor|Tekken God".split("|");
const badge=i=>Number.isInteger(i)&&medals[i]?`<img class="badge" src="medals/${i}.png" width="108" height="48" alt="${medals[i]}" title="${medals[i]}">`:'<small class="unknown">Sin registro</small>';
function bestTeams(){
 const best=new Map();
 for(const t of teams){
   if(!Number.isInteger(t.medal)||!medals[t.medal])continue;
   const prev=best.get(t.owner);
   if(!prev||t.medal>prev.medal||(t.medal===prev.medal&&t.rating>prev.rating))best.set(t.owner,t);
 }
 return [...best.values()].sort((a,b)=>b.medal-a.medal||b.rating-a.rating||b.wins-a.wins||a.owner.localeCompare(b.owner));
}
let selectedMedal;
function distribution(){
 const root=$("distribution"),ranked=bestTeams(),n=ranked.length;
 const groups=medals.map((name,i)=>{
   const members=ranked.filter(t=>t.medal===i),count=members.length;
   const share=n?100*count/n:0;
   const pct=share>0&&share<0.1?'&lt;0,1%':share.toLocaleString('es-PE',{maximumFractionDigits:1})+'%';
   return {name,i,count,share,pct,leader:members[0]};
 });
 const focus=document.activeElement.closest('#distribution [data-medal]')?.id;
 const bars=groups.map(({name,i,share,pct,count})=>
   `<button id="bar${i}" data-medal="${i}" aria-label="${name}, ${count} de ${n}, ${pct}"><span style="height:${share}%"></span></button>`);
 const rows=groups.map(({name,i,count,share,pct})=>
   `<button class="bin" id="rank${i}" data-medal="${i}"><img class="badge" src="medals/${i}.png" alt=""><span>${name}<span class="track"><span style="width:${share}%"></span></span></span><span>${count}</span><b>${pct}</b></button>`);
 root.innerHTML=`<h2>Distribución por medalla</h2>
 <div class="totals"><b>${n} clasificados</b> · ${players.length-n} sin clasificar</div>
 <p>Cada jugador cuenta una vez, con la medalla de su mejor dúo. El porcentaje se calcula sobre los jugadores clasificados.</p>
 <div id="medalDetail" role="status" aria-atomic="true"></div>
 <div class="medalBars">${bars.join('')}</div>
 <div class="ends"><span>Beginner</span><span>Tekken God</span></div>
 <p>Pasa el cursor, toca una medalla o usa el teclado para ver los detalles.</p>
 <div class="bin labels"><span>Medalla</span><span>Distribución</span><span>N.º</span><span>%</span></div>${rows.join('')}`;
 function highlight(i){
   const {name,count,pct,leader}=groups[i];
   selectedMedal=i;
   root.querySelectorAll('[data-medal]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.medal===i)));
   $('medalDetail').innerHTML=`${badge(i)}<div><b>${name}</b> · ${count} de ${n}
   <div>${leader?'Líder · '+leader.owner+' · '+leader.rating+' pts':'Sin jugadores en esta medalla'}</div></div><strong>${pct}</strong>`;
 }
 function inspect(e){
   const button=e.target.closest('[data-medal]');
   if(button&&+button.dataset.medal!==selectedMedal)highlight(+button.dataset.medal);
 }
 root.onpointerover=root.onclick=inspect;
 root.querySelectorAll('[data-medal]').forEach(button=>button.onfocus=inspect);
 root.onkeydown=e=>{
   const step={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key];
   if(!step)return;
   e.preventDefault();
   const i=+e.target.dataset.medal;
   $(e.target.id.replace(/\d+$/,String(Math.max(0,Math.min(groups.length-1,i+step))))).focus();
 };
 highlight(selectedMedal??groups.reduce((a,b)=>a.count>b.count?a:b).i);
 if(focus)$(focus).focus({preventScroll:true});
}
function tops(){
 const ranked=bestTeams(),n=ranked.length;
 const counts=medals.map((_,i)=>ranked.filter(t=>t.medal===i).length);
 const rows=counts.map((c,i)=>{
   const p=n?100*c/n:0;
   return `<div class="bin" aria-label="${medals[i]}">${badge(i)}<div><span>${medals[i]}</span><div class="track"><div style="width:${p}%"></div></div></div><span>${c}</span><b>${p.toLocaleString('es-PE',{maximumFractionDigits:1})}%</b></div>`;
 }).reverse();
 const leaders=ranked.slice(0,10).map((t,i)=>`<div class="card"><b>#${i+1}</b><div>${player(t.owner)}<small>${team(t.duo)}</small><small>${t.rating} pts · ${t.wins} V / ${t.losses} D</small></div>${badge(t.medal)}</div>`);
 $('tops').innerHTML=`<div class="rankGrid"><div><h2>Top 10 de jugadores</h2><p>Por medalla principal y puntos del dúo.</p>${leaders.join('')||'Sin jugadores clasificados.'}</div>
 <div><h2>Distribución por medalla</h2><p>Cada jugador cuenta una vez con su mejor dúo. Los porcentajes se calculan sobre los jugadores clasificados.</p>
 <div class="totals"><b>${n} clasificados</b> · ${players.length-n} sin clasificar</div>
 <button class="link" data-go="6">Explorar las 28 medallas →</button>
 <div class="bin labels"><span>Medalla</span><span>Distribución</span><span>N.º</span><span>%</span></div>
 ${rows.filter((_,i)=>counts[27-i]).join('')||'Aún no hay resultados.'}
 ${counts.includes(0)?'<details><summary>Medallas sin jugadores ('+counts.filter(c=>!c).length+')</summary>'+rows.filter((_,i)=>!counts[27-i]).join('')+'</details>':''}</div></div>`;
}
const medal=t=>Number.isInteger(t.medal)&&medals[t.medal]?'<small>'+badge(t.medal)+' · Racha '+Number(t.streak||0)+'</small>':'';
const rate=t=>100*t.wins/(t.wins+t.losses);
const percent=t=>'<span class="rate" style="--w:'+rate(t)+'%"></span>'+rate(t).toFixed(1)+'%';
const date=new Intl.DateTimeFormat("es-PE",{timeZone:"America/Lima",day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"});
let players=[],unranked=[],tab=-1,teams=[],games=[],spotIndex=0;
names.map((name,id)=>({name,id})).sort((a,b)=>a.name.localeCompare(b.name)).forEach(f=>$("fighter").add(new Option(f.name,f.id)));
function demo(){
 const rows=[["condor","3-26"],["bruma","5-7"],["rayo","9-19"],["lince","0-1"],["condor","2-12"],["niebla","10-30"],["costa","4-13"],["selva","8-18"]];
 const teams=rows.map(([owner,duo],i)=>({owner,duo,medal:9+i,rating:1000,wins:0,losses:0})),games=[];
 for(let i=0;i<96;i++){
   const a=teams[i%8],b=teams[(i*3+1+2*Math.floor(i/8))%8];
   if(a.owner===b.owner)continue;
   const win=(i*13%23)<(a===teams[0]?20:11),delta=Math.round(32*(Number(win)-1/(1+10**((b.rating-a.rating)/400))));
   a.rating+=delta;b.rating-=delta;(win?a:b).wins++;(win?b:a).losses++;
   games.unshift({medal_a:a.medal,medal_b:b.medal,a:a.owner,b:b.owner,duo_a:a.duo,duo_b:b.duo,winner:(win?a:b).owner,delta,played_at:new Date(Date.now()-(96-i)*540000)});
 }
 return {teams,games:games.slice(0,50)};
}
function spotlight(){
 const t=teams[spotIndex%teams.length];
 $("next").disabled=teams.length<2;
 $("spot").innerHTML=t?badge(t.medal)+player(t.owner)+team(t.duo)+'<p><b>'+t.rating+'</b> pts &nbsp; · &nbsp; '+t.wins+' V / '+t.losses+' D</p>':"A la espera del primer resultado.";
}
function dashboard(){
 spotlight();
 $("unranked").hidden=!unranked.length;
 $("newPlayers").innerHTML=unranked.slice(0,8).map(player).join("");
 const stats=[["Jugadores",players.length],["Dúos clasificados",teams.length],["Partidas puntuadas",teams.reduce((n,t)=>n+t.wins,0)],["Personajes usados",new Set(teams.flatMap(t=>ids(t.duo))).size],["Combinaciones",new Set(teams.map(t=>t.duo)).size],["Puntaje más alto",teams[0]?.rating??"—"]];
 $("metrics").innerHTML=stats.map(([l,v])=>"<small><b>"+v+"</b>"+l+"</small>").join("");
 $("leaders").innerHTML=teams.slice(0,5).map(t=>'<div class="card"><b>#'+t.rank+'</b><div>'+player(t.owner)+badge(t.medal)+'<small>'+team(t.duo)+'</small></div><div><b>'+t.rating+'</b><small>'+rate(t).toFixed(1)+'% V</small></div></div>').join("")||"Sin puestos todavía.";
 $("feed").innerHTML=games.slice(0,5).map(g=>{
   const side=(alias,duo)=>'<div>'+badge(alias===g.a?g.medal_a:g.medal_b)+player(alias)+' <b>'+(alias===g.winner?'+':'−')+Math.abs(g.delta)+'</b><small>'+team(duo)+'</small></div>';
   const pair=[side(g.a,g.duo_a),side(g.b,g.duo_b)];
   if(g.winner===g.b)pair.reverse();
   return '<div class="match">'+pair.join('<em>VS</em>')+'</div>';
 }).join("")||"Aún no hay partidas puntuadas.";
}
function render(){
 if(tab===-1){dashboard();return}
 if(tab===5){tops();return}
 if(tab===6){distribution();return}
 const q=$("search").value.trim().toLowerCase(),f=$("fighter").value,key=$("sort").value;
 const match=(user,duo)=> (f===""||ids(duo).includes(+f))&&[user,...ids(duo).map(id=>names[id])].some(s=>s.toLowerCase().includes(q));
 const results=teams.filter(t=>match(t.owner,t.duo));
 let headers,rows;
 if(tab===0){
   headers=["Puesto","Jugador","Dúo","V / D","Victorias","Puntos"];
   const value=t=>key==="rate"?rate(t):t[key];
   rows=results.sort((a,b)=>value(b)-value(a)).map(t=>["#"+t.rank,player(t.owner),team(t.duo)+medal(t),t.wins+" / "+t.losses,percent(t),"<b>"+t.rating+"</b>"]);
   if(f==="")for(const name of unranked){
     if(name.toLowerCase().includes(q))rows.push(["—",player(name),"Sin clasificar","0 / 0","—","1000 iniciales"]);
   }
 }else if(tab===1){
   headers=["Últimas 50 · Lima","Ganador","Rival","Puntos"];
   rows=games.filter(g=>match(g.a,g.duo_a)||match(g.b,g.duo_b)).map(g=>{
     const side=(alias,duo)=>badge(alias===g.a?g.medal_a:g.medal_b)+player(alias)+"<small>"+team(duo)+"</small>";
     const pair=[side(g.a,g.duo_a),side(g.b,g.duo_b)];
     if(g.winner===g.b)pair.reverse();
     return [date.format(new Date(g.played_at)),...pair,"<b>+"+Math.abs(g.delta)+"</b> / −"+Math.abs(g.delta)];
   });
 }else if(tab===3){
   headers=["Combinación","Jugadores","Participaciones","V / D","Victorias"];
   const groups=new Map();
   for(const t of teams){
     const s=groups.get(t.duo)||{duo:t.duo,wins:0,losses:0,count:0};
     s.count++;s.wins+=t.wins;s.losses+=t.losses;groups.set(t.duo,s);
   }
   rows=[...groups.values()].filter(s=>match("",s.duo)).sort((a,b)=>b.count-a.count||b.wins-a.wins).map(s=>[team(s.duo),s.count,s.wins+s.losses,s.wins+" / "+s.losses,percent(s)]);
 }else if(tab===4){
   headers=["Dúo A","Dúo B","Victorias A / B","% de A · últimas 50 partidas"];
   const pairs=new Map();
   for(const g of games){
     const [a,b]=[g.duo_a,g.duo_b].sort();
     if(a===b||(!match("",a)&&!match("",b)))continue;
     const id=a+"/"+b,s=pairs.get(id)||{a,b,wins:0,losses:0};
     if((g.winner===g.a?g.duo_a:g.duo_b)===a)s.wins++;else s.losses++;
     pairs.set(id,s);
   }
   rows=[...pairs.values()].sort((a,b)=>b.wins+b.losses-a.wins-a.losses).map(s=>[team(s.a),team(s.b),s.wins+" / "+s.losses,percent(s)]);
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
 $("home").hidden=tab!==-1;$("listing").hidden=tab===-1||tab>=5;$("distribution").hidden=tab!==6;$("tops").hidden=tab!==5;
 $("homeTab").setAttribute("aria-selected",String(tab===-1));
 tabs.forEach((t,i)=>t.setAttribute("aria-selected",String(i===tab)));
 $("search").value=$("fighter").value="";
 $("search").placeholder=tab>=2?"Buscar personaje":"Buscar jugador o personaje";
 $("fighter").hidden=tab===2;$("sort").hidden=tab!==0;render();
}
tabs.forEach((t,i)=>t.onclick=()=>change(i));
for(const id of ["search","fighter","sort"])$(id).oninput=render;
function goHome(){
 $("quick").value=$("query").value="";
 change(-1);
}
$("homeTab").onclick=$("brandHome").onclick=goHome;
$("homeTab").setAttribute("aria-selected","true");
$("next").onclick=()=>{spotIndex++;spotlight()};
function lookup(v){change(0);$("search").value=v.trim();render()}
$("lookup").onsubmit=e=>{e.preventDefault();lookup($("query").value)};
$("quick").oninput=e=>lookup(e.target.value);
document.querySelector("main").onclick=e=>{
 if(e.target.dataset.go!==undefined)change(+e.target.dataset.go);
 const {user,fighter}=e.target.dataset;
 if(fighter!==undefined){change(0);$("fighter").value=fighter;render()}
 if(!user)return;
 showProfile(user);
};
let viewing;
function showProfile(user){
 viewing=user;
 $("bestBadge").innerHTML=badge(bestTeams().find(t=>t.owner===user)?.medal??9)+'<small>Medalla principal</small>';
 $("profile").querySelector("h2").textContent=user;
 $("details").innerHTML=teams.filter(t=>t.owner===user).map(t=>"<p>#"+t.rank+" · "+team(t.duo)+medal(t)+"<br><b>"+t.rating+" pts</b> · "+t.wins+" V / "+t.losses+" D · "+percent(t)+"</p>").join("");
 if(unranked.includes(user))$("details").innerHTML="<p>Sin clasificar · 1000 puntos iniciales por dúo</p><p>0 victorias · 0 derrotas</p>";
 $("details").innerHTML+="<h3>Actividad en las últimas 50 partidas</h3>"+(games.filter(g=>[g.a,g.b].includes(user)).slice(0,8).map(g=>'<div class="history">'+'<div>'+badge(g.medal_a)+g.a+team(g.duo_a)+'</div><div>'+badge(g.medal_b)+g.b+team(g.duo_b)+'</div><small>'+date.format(new Date(g.played_at))+" · "+(g.winner===user?"Victoria +":"Derrota −")+Math.abs(g.delta)+"</small></div>").join("")||"Sin resultados recientes");
 if(!$("profile").open)$("profile").showModal();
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
   const valid=s=>typeof s==="string"&&/^[A-Za-z0-9_]{2,15}$/.test(s);
   if(!data.teams.every(t=>valid(t.owner)&&[t.wins,t.losses,t.rating].every(Number.isInteger))||!data.games.every(g=>valid(g.a)&&valid(g.b)&&Number.isInteger(g.delta)&&Number.isFinite(+new Date(g.played_at))))throw Error();
   const registered=data.players??[];
   if(!Array.isArray(registered)||!registered.every(valid))throw Error();
   const owners=new Set(data.teams.map(t=>t.owner));
   players=[...new Set([...registered,...owners])];
   unranked=players.filter(n=>!owners.has(n));
   teams=data.teams.sort((a,b)=>b.rating-a.rating||b.wins-a.wins);games=data.games;
   teams.forEach((t,i)=>t.rank=i+1);
   dashboard();
   render();
   if($("profile").open)showProfile(viewing);
 }catch{
   $("mode").textContent="No se pudo actualizar la clasificación. Vuelve a intentarlo.";
 }finally{$("refresh").disabled=false}
}
$("refresh").onclick=load;
load();
if(window.tagConfig?.url)setInterval(()=>{if(!document.hidden)load()},60000);
