"use strict";
/* ===== hoja inferior (el botón Atrás del celular la cierra) ===== */
let open=false;
function openSheet(h,keep){const s=$("#sheet"),y=keep?s.scrollTop:0;$("#sheetIn").innerHTML=h;s.scrollTop=y;if(open)return;open=true;document.body.classList.add("mod");s.removeAttribute("inert");history.pushState({sheet:1},"");s.focus({preventScroll:true});}
function hideSheet(){open=false;document.body.classList.remove("mod");$("#sheet").setAttribute("inert","");if(notaSucia)notaFin();}
function closeSheet(){if(open){hideSheet();history.back();}}
addEventListener("popstate",()=>{if(open)hideSheet();});
addEventListener("keydown",e=>{if(e.key==="Escape")closeSheet();});

let pad=null;
function openPad(title,sub,acts){pad={v:"",acts};openSheet(`<h2 class="c">${title}</h2><p class="note c">${sub}</p><output id="pv" class="pv">0</output><div class="keys">${[1,2,3,4,5,6,7,8,9,"C",0,"⌫"].map(k=>`<button data-a="key" data-k="${k}" aria-label="${k==="C"?"Borrar todo":k==="⌫"?"Borrar":k}">${k}</button>`).join("")}</div><div class="pacts">${acts.map((a,i)=>`<button class="btn ${a.c||""}" data-a="padgo" data-i="${i}">${a.t}</button>`).join("")}</div>`);}

/* ===== reglas en acción ===== */
function hurt(n){const t=Math.min(C.tmp,n);C.tmp-=t;C.hp=Math.max(0,C.hp-(n-t));
 let msg=`${n} de daño.`;
 if(C.hp===0){C.conc=null;msg+=" Quedaste a 0.";}
 else if(C.conc)msg+=` Concentración: CON ${sgn(calc(C).save("con"))}${C.feats.includes("war-caster")?" con ventaja":""} contra CD ${Math.min(30,Math.max(10,Math.floor(n/2)))}.`;
 return msg;}
function heal(n){C.hp=Math.min(calc(C).hpMax,C.hp+n);if(C.hp>0)C.death=[0,0];return `Recuperaste ${n} PG.`;}
function castSpell(s,l,how){const d=calc(C),old=C.conc&&C.conc!==s.id&&s.conc?concN(C.conc):"";
 if(how==="slot")C.slots[l-1]++;
 if(s.conc)C.conc=s.id;
 return `${sN(s)}${how==="slot"?` con espacio de nivel ${l}`:how==="rit"?" como ritual":""}.${how==="slot"&&d.glam&&fascina(s)&&!C.fasc?" Podés activar Magia fascinante.":""}${old?` Se cortó ${old}.`:""}`;}
const rnd=n=>1+Math.floor(Math.random()*n);
function longRest(){Object.assign(C,{agot:Math.max(0,(C.agot||0)-1),hp:calc(C).hpMax,tmp:0,death:[0,0],luck:0,hd:0,foco:0,plen:0,meta:0,desvio:0,gratis:0,defin:0,conc:null,insp:true});}
/* ===== agotamiento (PHB 2024) ===== */
function fatigaSheet(keep){const n=C.agot||0,d=calc(C);
 const ef=n===0?"Sin agotamiento. Tus tiradas están normales.":n===6?"<b>Con 6 niveles de agotamiento morís.</b>":`<b>−${2*n}</b> a todas tus pruebas d20: ataques, salvaciones, pruebas de característica, habilidades e iniciativa. <b>−${5*n} pies</b> de movimiento.`;
 openSheet(`<h2 class="c">Agotamiento</h2>
 <div class="agst"><button class="btn" data-a="agot" data-d="-1" ${n?"":"disabled"} aria-label="Restar un nivel">−</button><output class="${n?"mal":""}">${n}</output><button class="btn" data-a="agot" data-d="1" ${n<6?"":"disabled"} aria-label="Sumar un nivel">+</button></div>
 <p class="agef ${n?"mal":""}">${ef}</p>
 ${n&&n<6?`<p class="note">Ya está restado en la ficha: ataque ${sgn(d.atk)}, iniciativa ${sgn(d.init)}, movimiento ${d.mov} pies, y en salvaciones y habilidades. La CD de Foco y la percepción pasiva no cambian.</p>`:""}
 <h3 class="sec">Cada nivel</h3>
 <div class="agtab">${[1,2,3,4,5,6].map(i=>`<div class="${i===n?"on":""} ${i<=n?"lleno":""}"><b>${i}</b><span>${i===6?"Morís":`−${2*i} a las tiradas d20 · −${5*i} pies`}</span></div>`).join("")}</div>
 <p class="note">Cada descanso largo te saca 1 nivel. También lo pueden quitar algunos conjuros, como Restablecimiento mayor.</p>
 <button class="btn on wide" data-a="close">Listo</button>`,keep);}
/* ===== hojas ===== */
let rest={n:0,v:0},fq="";
function shortSheet(){const d=calc(C),left=d.L-C.hd; rest.n=Math.min(rest.n,left);
 openSheet(`<h2 class="c">Descanso corto</h2><p class="note c">Recuperás todo el Foco y el Desvío del bastón. Podés gastar dados de golpe para curarte.</p>
 <div class="step"><span>Dados de golpe<small>Te quedan ${left} de ${d.L}</small></span><button data-a="hd" data-d="-1" aria-label="Menos dados">−</button><b>${rest.n}</b><button data-a="hd" data-d="1" aria-label="Más dados">+</button></div>
 ${rest.n?`<div class="step"><span>Suma de los dados<small>Tirá ${rest.n}d8</small></span><input id="rv" type="number" inputmode="numeric" min="0" value="${rest.v||""}" placeholder="0" aria-label="Suma de los dados"></div><p class="note c">Constitución suma ${sgn(rest.n*d.m.con)} solo.</p>`:""}
 <button class="btn" data-a="doshort">Terminar descanso</button>`,true);}
let objI=-1;
/* ===== notas: se guardan solas mientras se escribe ===== */
let notaI=-1,notaSucia=false;
function notaSheet(i){notaI=i;const n=C.notas[i];openSheet(`<h2 class="c">${n?"Nota":"Nota nueva"}</h2><label class="campo">Título<input id="nt" type="text" maxlength="80" value="${n?esc(n.t):""}" autocomplete="off" placeholder="Opcional"></label><label class="campo">Texto<textarea id="nx" rows="11" placeholder="Escribí acá">${n?esc(n.x):""}</textarea></label><p class="note">Se guarda sola mientras escribís.</p><button class="btn on wide" data-a="notaok">Listo</button>${n?`<button class="btn wide red" data-a="notadel">Borrar nota</button>`:""}`);if(!n)setTimeout(()=>$("#nx")?.focus(),250);}
function notaIn(){const t=$("#nt").value,x=$("#nx").value;if(!C.notas[notaI]){if(!t.trim()&&!x.trim())return;C.notas.unshift({t:"",x:"",f:0});notaI=0;}const n=C.notas[notaI];n.t=t;n.x=x;n.f=Date.now();notaSucia=true;save();}
function notaFin(){notaSucia=false;C.notas=C.notas.filter(n=>n.t.trim()||n.x.trim());save();render();}
function objSheet(i){objI=i;const o=C.inv[i];openSheet(`<h2 class="c">${o?"Editar objeto":"Objeto nuevo"}</h2><label class="campo">Nombre<input id="on" type="text" maxlength="80" value="${o?esc(o[0]):""}" autocomplete="off"></label><label class="campo">Cantidad<input id="oq" type="number" inputmode="numeric" min="0" value="${o?o[1]:1}"></label><button class="btn on wide" data-a="objok">Guardar</button>${o?`<button class="btn wide red" data-a="objdel">Quitar de la mochila</button>`:""}`);}
function optSheet(){const U=undoS.at(-1),R=redoS.at(-1);
 openSheet(`<h2 class="c">Opciones</h2><div class="step"><span>Nivel<small>Todo se recalcula solo</small></span><button data-a="lv" data-d="-1" ${C.lv<2?"disabled":""} aria-label="Bajar nivel">−</button><b>${C.lv}</b><button data-a="lv" data-d="1" ${C.lv>19?"disabled":""} aria-label="Subir nivel">+</button></div>
 <button class="btn" data-a="nivel" data-l="${C.lv}">Ver qué ganó a nivel ${C.lv}</button>
 <div class="ur"><button data-a="undo" ${U?"":"disabled"} aria-label="Deshacer"><b>←</b><span>Deshacer<small>${U?esc(U.m):"Nada para deshacer"}</small></span></button><button data-a="redo" ${R?"":"disabled"} aria-label="Rehacer"><span>Rehacer<small>${R?esc(R.m):"Nada para rehacer"}</small></span><b>→</b></button></div>
 <div class="rows"><button data-a="edit"><b>Editar ficha</b><small>Nombre, características, CA, vida, habilidades</small></button><button data-a="prog"><b>Tabla de niveles</b><small>Qué aprende en cada nivel, Foco y dado</small></button><button data-a="feats"><b>Dotes</b><small>${FEATS.length} para consultar o agregar</small></button><button data-a="export"><b>Guardar copia</b><small>Descarga un archivo con todos los datos</small></button><button data-a="import"><b>Restaurar copia</b><small>Reemplaza los datos actuales</small></button></div><input type="file" id="imp" accept="application/json,.json" hidden>`,open);}
const num=(p,l,v)=>`<label class="step"><span>${l}</span><input type="number" inputmode="numeric" data-e="${p}" value="${v}"></label>`;
const expChips=()=>{const d=calc(C);return `<div class="chips">${SKILLS.filter(([k])=>C.prof.includes(k)).map(([k,n])=>{const on=C.exp.includes(k);return `<button class="${on?"on":""}" data-a="exp" data-k="${k}" aria-pressed="${on}" ${!on&&C.exp.length>=d.expN?"disabled":""}>${n} ${sgn(d.skill(k))}</button>`;}).join("")}</div>`;};
const txt=(p,l,v)=>`<label class="step"><span>${l}</span><input class="tx" type="text" maxlength="40" data-e="${p}" value="${esc(v)}"></label>`;
function editSheet(keep){
 openSheet(`<h2 class="c">Editar ficha</h2>${txt("name","Nombre",C.name)}${txt("full","Nombre completo",C.full)}${num("ac","Clase de armadura",C.ac)}${num("mov","Movimiento",C.mov)}${num("salv","Bonus mágico a salvaciones",C.salv)}${num("hpAdj","Ajuste de PG máximos",C.hpAdj)}${num("bon.historia","Bonus extra a Historia",C.bon.historia||0)}
 <h3 class="sec">Características</h3>${AB.map(([k,n])=>num("ab."+k,n,C.ab[k])).join("")}
 <h3 class="sec">Habilidades con competencia</h3><div class="chips">${SKILLS.map(([k,n])=>`<button class="${C.prof.includes(k)?"on":""}" data-a="prof" data-k="${k}" aria-pressed="${C.prof.includes(k)}">${n}</button>`).join("")}</div>
 ${0?`<h3 class="sec">Pericia (${C.exp.length} de ${calc(C).expN})</h3>${expChips()}`:""}`,keep===true);if(keep===true)return;hoja=()=>editSheet(true);}
/* ===== novedades por nivel ===== */
const pickHTML=r=>r.ask&&C.lv>=r.l?`<p>Elegiste <b>${C.exp.length} de ${calc(C).expN}</b>. Tocá para marcar o sacar:</p>${expChips()}`:"";
function doteHTML(l){const f=FEATS.find(x=>x.id===C.dotes[l]);
 if(!f)return `<button class="btn on wide" data-a="elegir" data-l="${l}">Elegir ${l===19?"don o dote":"dote"}</button>`;
 const i=asiInfo(f),s=C.asi[l]||{},libre=asiLibre(l);
 return `<button class="dot" data-a="feat" data-id="${f.id}"><b>${esc(sN(f))}</b><small>Tocá para leerla</small></button>${i.pts?`<p>${libre>0?`Elegí qué subir${i.pts>1?`. Te ${libre===1?"queda 1 punto":`quedan ${libre} puntos`}`:""}:`:"Subiste:"}</p><div class="chips">${i.keys.map(k=>{const n=s[k]||0;return `<button class="${n?"on":""}" data-a="asi" data-l="${l}" data-k="${k}" aria-pressed="${!!n}" ${!n&&(libre<1&&i.pts>1||C.ab[k]>=i.max)?"disabled":""}>${AB.find(a=>a[0]===k)[2]} ${n?`${C.ab[k]-n} → ${C.ab[k]}`:C.ab[k]}</button>`;}).join("")}</div>`:""}${DOTE_AUTO[f.id]?`<p class="note">${DOTE_AUTO[f.id]}</p>`:""}<button class="btn wide" data-a="elegir" data-l="${l}">Cambiar</button>`;}
// Sumar o sacar puntos de característica, con los PG al día
function subir(l,k,n){const a=calc(C).hpMax;C.ab[k]+=n;const s=C.asi[l]=C.asi[l]||{};s[k]=(s[k]||0)+n;if(!s[k])delete s[k];if(C.hp)C.hp=Math.max(1,C.hp+calc(C).hpMax-a);}
function sacarDote(l){const a=calc(C).hpMax,id=C.dotes[l];if(!id)return;for(const [k,n] of Object.entries(C.asi[l]||{}))C.ab[k]-=n;delete C.asi[l];delete C.dotes[l];
 if(!Object.values(C.dotes).includes(id))C.feats=C.feats.filter(x=>x!==id);if(C.hp)C.hp=Math.max(1,C.hp+calc(C).hpMax-a);}
let eligeLv=0; // nivel para el que se está eligiendo una dote
const rasgoHTML=(r,d)=>`<div class="nov"><h3>${r.n}</h3><p>${r.t(d)}</p>${pickHTML(r,d)}${r.dote&&C.lv>=r.l?doteHTML(r.l):""}</div>`;
let hoja=null; // qué hoja redibujar al elegir una opción
function rasgoSheet(id,keep){const r=RASGOS.find(x=>x.id===id),d=calc(C);hoja=()=>rasgoSheet(id,true);openSheet(`<p class="note c">Rasgo de nivel ${r.l}</p>${rasgoHTML(r,d)}`,keep===true);}
function cambios(l){const b=calc({...C,lv:l});if(l<2)return [];const a=calc({...C,lv:l-1}),x=[],add=(n,p,q)=>{if(String(p)!==String(q))x.push([n,p,q]);};
 add("Puntos de golpe",a.hpMax,b.hpMax);add("Competencia",sgn(a.pb),sgn(b.pb));add("Ataque",sgn(a.atk),sgn(b.atk));add("CD de Foco",a.dc,b.dc);add("Puntos de Foco",a.foco,b.foco);add("Dado de Artes marciales","d"+a.die,"d"+b.die);add("Ataques por acción",a.ataques,b.ataques); return x;}
function nivelSheet(l,subio,keep){eligeLv=0;const d=calc({...C,lv:l}),a=l>1?calc({...C,lv:l-1}):null,R=RASGOS.filter(r=>r.l===l),cs=FIJOS.filter(c=>c[0]===l),nl=a&&d.slots.length>a.slots.length?d.slots.length:0,ch=cambios(l),ya=C.lv>=l;
 hoja=()=>nivelSheet(l,subio,true);
 openSheet(`<h2 class="c">${subio?`¡Nivel ${l}!`:`Nivel ${l}`}</h2><p class="note c">${subio?"Esto es lo nuevo. Queda anotado en Ficha, Rasgos de monje.":ya?"Lo que ganó en este nivel.":"Lo que va a ganar."}</p>
 ${R.map(r=>rasgoHTML(r,d)).join("")}
 ${ch.length?`<h3 class="sec">Números que cambian</h3><div class="camb">${ch.map(([n,p,q])=>`<div><span>${n}</span><i>${p}</i><u>→</u><b>${q}</b></div>`).join("")}</div><p class="note">Los PG suben con el promedio del dado. Si lo tiran, corregilo en Editar ficha, Ajuste de PG máximos.</p>`:""}
 ${subio?`<div class="two"><button class="btn" data-a="options">Volver a opciones</button><button class="btn on" data-a="close">Listo</button></div>`:`<button class="btn" data-a="prog">Tabla de niveles</button>`}`,keep===true);}
function progSheet(){openSheet(`<h2 class="c">Tabla de niveles</h2><p class="note c">Monje, PHB 2024. Movim. es lo que suma Movimiento sin armadura.</p><div class="tw"><table class="prog"><tr><th>Nv</th><th>Foco</th><th>Dado</th><th>Movim.</th><th class="l">Gana</th></tr>${Object.entries(LEVELUP).map(([l,t])=>{const d=calc({...C,lv:+l});return `<tr class="${+l===C.lv?"now":""}"><td>${l}</td><td>${d.foco||"—"}</td><td>d${d.die}</td><td>+${l>=18?30:l>=14?25:l>=10?20:l>=6?15:l>=2?10:0}</td><td class="l"><button class="lnk" data-a="nivel" data-l="${l}">${t}</button></td></tr>`;}).join("")}</table></div>`);}
const featRows=()=>{const q=norm(fq),has=f=>C.feats.includes(f.id);return FEATS.filter(f=>!eligeLv||cumple(f,eligeLv)).filter(f=>norm(sN(f)+" "+f.n).includes(q)).sort((a,b)=>(eligeLv?eligeLv>=19?/^Epic/.test(b.k)-/^Epic/.test(a.k):0:has(b)-has(a))||sN(a).localeCompare(sN(b),"es")).map(f=>`<button data-a="feat" data-id="${f.id}"><b>${esc(sN(f))}</b><small>${has(f)&&!eligeLv?"<strong>La tiene.</strong> ":""}${eligeLv?(i=>i.pts>1?"Sube 2 puntos a elección":i.pts?"Sube "+(i.keys.length>5?"la que elijas":i.keys.map(k=>AB.find(a=>a[0]===k)[2]).join(" o ")):"No sube características")(asiInfo(f))+(f.book!=="PHB 2024"?" · "+esc(f.book):""):esc(f.es?.k||f.k||"")}</small></button>`).join("")||`<p class="empty">Ninguna dote coincide.</p>`;};
function featsSheet(l){eligeLv=typeof l==="number"?l:0;fq="";openSheet(`<h2 class="c">${eligeLv?eligeLv===19?"Elegí un don o una dote":"Elegí una dote":"Dotes"}</h2>${eligeLv?`<p class="note c">Nivel ${eligeLv}. Solo aparecen las que puede tomar.</p>`:""}<input id="fq" type="search" placeholder="Buscar dote" aria-label="Buscar dote"><div class="rows" id="fl">${featRows()}</div>`);}
function featSheet(id){const f=FEATS.find(x=>x.id===id),has=C.feats.includes(id);openSheet(`<h2>${esc(sN(f))}</h2><p class="note">${esc(f.es?.k||f.k||"")}. ${esc(f.book||"")}</p><div class="desc">${paras(DON_TXT[id]||f.es?.txt||f.txt)}</div>${eligeLv?`<button class="btn on wide" data-a="tomar" data-id="${id}">Elegir para nivel ${eligeLv}</button>`:`<button class="btn ${has?"":"on"} wide" data-a="togfeat" data-id="${id}">${has?"Quitar":"Agregar"}</button>`}<button class="btn" data-a="${eligeLv?"elegir":"feats"}" data-l="${eligeLv}">${eligeLv?"Volver a la lista":"Ver todas las dotes"}</button>`);}

/* ===== eventos ===== */
const goTop=()=>scrollTo(0,0);
const A={
 close:closeSheet,
 tab(b){const t=b.dataset.k;if(t===tab&&t==="milo")return scrollTo({top:0,behavior:"smooth"});tab=t===tab?"milo":t;if(tab==="conjuros"){filter="listos";lvF="todos";query="";} /* tocar la pestaña abierta la cierra */render();goTop();},
 undo(){const u=undoS.pop();if(!u)return;redoS.push({s:JSON.stringify(C),m:u.m});C=merge({...JSON.parse(u.s),notas:C.notas});undoStack=null;commit(0,false);optSheet();},
 redo(){const r=redoS.pop();if(!r)return;undoS.push({s:JSON.stringify(C),m:r.m});C=merge({...JSON.parse(r.s),notas:C.notas});undoStack=null;commit(0,false);optSheet();},
 nota(b){notaSheet(+b.dataset.i);},
 notaok(){closeSheet();},
 notadel(){const n=C.notas[notaI];if(!n)return closeSheet();snap();C.notas.splice(notaI,1);notaSucia=false;closeSheet();commit(`Borraste «${(n.t||n.x).trim().slice(0,30)}».`);},
 crlv(b){CR_LV[b.dataset.id]=+b.dataset.l;spellSheet(b.dataset.id,true);},
 pip(b){snap();const {k,i}=b.dataset,on=!b.classList.contains("off"),[p,x]=k.split(".");
  const used=on?+i+1:+i;
  if(p==="slots")C.slots[x]=used;else C[p]=used;commit();},
 insp(){C.insp=!C.insp;commit();},
 death(b){const k=+b.dataset.k,i=+b.dataset.i;C.death[k]=C.death[k]===i+1?i:i+1;const ok=C.death[0]===3;if(ok)C.death=[0,0];commit(ok?"Estás estable con 0 PG.":"",false);},
 endconc(){snap();const n=concN(C.conc);C.conc=null;commit(`Terminó ${n}.`);},
 hp(){openPad("Puntos de golpe",`${C.hp} de ${calc(C).hpMax}${C.tmp?`, más ${C.tmp} temporales`:""}`,[{t:"Daño",c:"red",f:hurt},{t:"Curar",c:"on",f:heal},{t:"Temporales",c:"",f:n=>{const k=C.tmp>n;C.tmp=Math.max(C.tmp,n);return k?`Los temporales no se suman: te quedás con ${C.tmp}.`:`${n} PG temporales.`;}}]);},
 coin(b){const k=b.dataset.k,n={po:"oro",ppt:"platino",pe:"electro",pp:"plata",pc:"cobre"}[k];openPad("Monedas de "+n,`Tenés ${C.coins[k].toLocaleString("es-AR")}`,[{t:"Gastar",c:"red",f:v=>{if(v>C.coins[k])return {err:"No te alcanza"};C.coins[k]-=v;return `Gastaste ${v} de ${n}.`;}},{t:"Sumar",c:"on",f:v=>{C.coins[k]+=v;return `Sumaste ${v} de ${n}.`;}}]);},
 key(b){const k=b.dataset.k;pad.v=k==="C"?"":k==="⌫"?pad.v.slice(0,-1):(pad.v+k).replace(/^0+/,"").slice(0,5);$("#pv").textContent=pad.v||"0";},
 padgo(b){const n=+pad.v;if(!n)return toast("Escribí un número primero");snap();const r=pad.acts[b.dataset.i].f(n);if(r.err)return toast(r.err);closeSheet();commit(r);},
 help(b){helpTab=b.dataset.k;render();},
 filter(b){filter=b.dataset.k;if(+lvF>calc(C).slots.length)lvF="todos";render();},lvf(b){lvF=b.dataset.k;render();},
 comp(){filter="todos";lvF="todos";query="";tab="conjuros";closeSheet();render();goTop();},
 inspirar(){const d=calc(C);if(C.bi>=d.bi)return;snap();C.bi++;commit(`Diste 1d${d.die} de inspiración. Dura 1 hora.`);},
 mantoi(){mantoSheet();},
 mantogo(b){const d=calc(C);if(C.bi>=d.bi)return;snap();C.bi++;C.brillo=Date.now()+6e4;goTop();if(b.dataset.r){commit();mantoSheet(rnd(d.die));}else{closeSheet();commit(`Tirá 1d${d.die}: el doble son PG temporales.`);}},
 fuente(){fuenteSheet();},
 s2b(b){const l=+b.dataset.l;if(!C.bi||C.slots[l]>=calc(C).slots[l])return;snap();C.slots[l]++;C.bi--;closeSheet();commit("Recuperaste 1 inspiración.");},
 fasc(){fascSheet();},fascgo(){snap();C.fasc=1;closeSheet();commit(`Magia fascinante: SAB CD ${calc(C).dc}, hechizado o asustado.`);},
 fascrec(){if(C.bi>=calc(C).bi)return;snap();C.bi++;C.fasc=0;closeSheet();commit("Magia fascinante lista otra vez.");},
 majs(){majSheet();},majgo(){snap();C.maj=1;C.conc="majestad";closeSheet();commit(`Manto de majestad. Orden imperiosa: SAB CD ${calc(C).dc}.`);goTop();},
 majrec(b){const l=+b.dataset.l;if(C.slots[l]>=calc(C).slots[l])return;snap();C.slots[l]++;C.maj=0;closeSheet();commit("Manto de majestad listo otra vez.");},
 inqs(){inqSheet();},inqgo(){snap();C.inq=1;closeSheet();commit("Majestad inquebrantable por 1 minuto.");},
 castmaj(){closeSheet();toast(`Orden imperiosa gratis: SAB CD ${calc(C).dc}.`);},
 bless(){if(C.bless)return;snap();C.bless=1;commit(castSpell(SP.bless,1,"item"));},
 cantoel(b){if(C.cantoU)return;snap();C.canto=C.canto===b.dataset.id?"":b.dataset.id;commit();},
 canto(){if(!C.canto||C.cantoU)return;snap();C.cantoU=1;commit(castSpell(SP[C.canto],1,"item"));},
 diad(){if(C.diad)return;snap();C.diad=1;commit(`Rayo abrasador: ${DIADEMA.rayos} rayos, ${sgn(DIADEMA.atk)} al ataque, ${DIADEMA.dado} de fuego cada uno.`);},
 varitaU(){if(C.varita>6)return;snap();C.varita++;commit();varitaSheet(rnd(100),C.varita===7?rnd(20):0);},
 varitaT(){varitaSheet();},
 obj(b){objSheet(+b.dataset.i);},
 objn(b){const o=C.inv[b.dataset.i];snap();o[1]=Math.max(0,o[1]+ +b.dataset.d);commit();},
 objok(){const n=$("#on").value.trim(),q=Math.max(0,Math.round(+$("#oq").value)||0);if(!n)return toast("Escribí el nombre del objeto");snap();if(C.inv[objI])C.inv[objI]=[n,q];else C.inv.push([n,q]);closeSheet();commit("Mochila actualizada.");},
 objdel(){snap();const [n]=C.inv.splice(objI,1)[0];closeSheet();commit(`Quitaste ${n}.`);},
 exp(b){const k=b.dataset.k,on=C.exp.includes(k);if(!on&&C.exp.length>=calc(C).expN)return;snap();C.exp=on?C.exp.filter(x=>x!==k):[...C.exp,k];commit();hoja?.();},
 amanecer(){snap();commit(dawn());},
 spell(b){spellSheet(b.dataset.id);const l=b.dataset.from;if(l)$("#sheetIn").insertAdjacentHTML("beforeend",`<button class="btn" data-a="volver" data-l="${l}" data-sub="${b.dataset.sub}">Volver a nivel ${l}</button>`);},
 volver(b){nivelSheet(+b.dataset.l,!!b.dataset.sub);},
 prep(b){const id=b.dataset.id,d=calc(C);if(!C.prep.includes(id)&&countPrep(d)>=d.prepared)return;snap();
  if(C.prep.includes(id))C.prep=C.prep.filter(x=>x!==id);else{C.prep.push(id);if(!C.known.includes(id))C.known.push(id);}commit();spellSheet(id,true);},
 don(b){const id=b.dataset.id;snap();C.dones=C.dones||[];if(C.dones.includes(id)){C.dones=C.dones.filter(x=>x!==id);C.prep=C.prep.filter(x=>x!==id);C.known=C.known.filter(x=>x!==id);toast("Ya no es un don");}else{C.dones.push(id);C.prep=C.prep.filter(x=>x!==id);if(!C.known.includes(id))C.known.push(id);toast("Don de la historia: no cuenta para tu límite");}commit();spellSheet(id,true);},
 donbuscar(){filter="todos";lvF="todos";query="";render();toast("Buscá el conjuro, abrilo y tocá “Don de la historia”");},
 know(b){const id=b.dataset.id;snap();if(C.known.includes(id)){C.known=C.known.filter(x=>x!==id);C.prep=C.prep.filter(x=>x!==id);}else C.known.push(id);commit();spellSheet(id,true);},
 cast(b){const l=+b.dataset.l;if(C.slots[l-1]>=calc(C).slots[l-1])return;snap();const m=castSpell(SP[b.dataset.id],l,"slot");closeSheet();commit(m);},
 castrit(b){snap();const m=castSpell(SP[b.dataset.id],1,"rit");closeSheet();commit(m);},
 short(){rest={n:0,v:0};shortSheet();},
 hd(b){rest.n=Math.max(0,Math.min(C.lv-C.hd,rest.n+ +b.dataset.d));rest.v=0;shortSheet();},
 roll(){const n=rest.n;let v=0;for(let i=0;i<n;i++)v+=1+Math.floor(Math.random()*8);$("#rv").value=v;},
 doshort(){const d=calc(C);let v=0;if(rest.n){v=Math.max(0,+$("#rv").value||0);if(!v)return toast("Anotá la suma de los dados");}
  snap();let m="Descanso corto.";if(rest.n){C.hd+=rest.n;m+=" "+heal(Math.max(rest.n,v+rest.n*d.m.con));}C.foco=0;C.desvio=0;m+=" Foco y Desvío del bastón recuperados.";closeSheet();commit(m);},
 long(){openSheet(`<h2 class="c">Descanso largo</h2><p class="note c">Recuperás toda la vida, el Foco, 1 nivel de agotamiento, la Plenitud del cuerpo, el Metabolismo, el Desvío del bastón, Afortunado, los dados de golpe y la inspiración heroica.</p><button class="btn on wide" data-a="dolong">Descansar</button>`);},
 dolong(){snap();const a=C.agot||0;longRest();closeSheet();tab="milo";commit("Descansaste. Todo recuperado."+(a?` Agotamiento: ${a} → ${C.agot}.`:""));goTop();},
 fatiga(){fatigaSheet();},
 agot(b){const n=Math.max(0,Math.min(6,(C.agot||0)+ +b.dataset.d));if(n===(C.agot||0))return;snap();C.agot=n;commit(n?`Agotamiento ${n}.`:"Sin agotamiento.");fatigaSheet(true);},
 foco(b){const d=calc(C),k=b.dataset.k,n=+b.dataset.n||1;if(C.foco+n>d.foco)return;snap();C.foco+=n;if(k==="definitiva")C.defin=1;commit({rafaga:`Ráfaga de golpes: ${d.L>=10?3:2} golpes de ${d.ma}${sgn(d.m.des)}.`,aturdir:`Golpe aturdidor: salvación de CON CD ${d.dc}.`,danina:`Mano dañina: suma ${d.ma}${sgn(d.m.sab)} necrótico${d.medico?" y queda envenenado":""}.`,curativa:`Mano curativa: cura ${d.ma}${sgn(d.m.sab)}${d.medico?" y quita una condición":""}.`,devolver:`Devolvés el golpe: DES CD ${d.dc} o 2${d.ma.slice(1)}${sgn(d.m.des)}.`,paciente:"Defensa paciente: Destrabarse y Esquivar.",superv:"Repetí la salvación que fallaste.",defsup:"Defensa superior: 1 minuto con resistencia a todo menos fuerza.",definitiva:`Mano de la misericordia definitiva: vuelve con 4d10${sgn(d.m.sab)} PG y sin condiciones.`,viento:"Paso del viento: Destrabarse y Correr, salto doble.",puas:`Púas: ${sgn(d.atk)} a distancia, ${d.ma}+1d4${sgn(d.m.des)}. Si pega, FUE CD ${d.dc} o lo traés.`,otro:"Gastaste 1 Foco."}[k]);},
 metab(){snap();const d=calc(C);if(C.meta){C.meta=0;return commit("Metabolismo disponible otra vez.");}C.meta=1;C.foco=0;commit(`Foco lleno. Tirá ${d.ma}+${d.L} y curate con Calcular.`);},
 obrasgo(b){const o=OBR.find(x=>x.id===b.dataset.id);openSheet(`<p class="note c">${o.de}</p><div class="nov"><h3>${o.n}</h3><p>${o.t(calc(C))}</p></div>`);},
 options:optSheet,edit:()=>editSheet(),prog:progSheet,feats:()=>featsSheet(),
 lv(b){snap();const up=+b.dataset.d>0,nuevo=C.lv+ +b.dataset.d;if(!up){for(const l of NIV_DOTE)if(l>nuevo)sacarDote(l);C.exp=C.exp.slice(0,calc({...C,lv:nuevo}).expN);}
  const a=calc(C);C.lv=Math.max(1,Math.min(20,C.lv+ +b.dataset.d));const n=calc(C);
  if(C.hp)C.hp=Math.max(1,C.hp+n.hpMax-a.hpMax);
  C.foco=Math.min(C.foco,n.foco);C.plen=Math.min(C.plen,n.plen);
  for(const [k,m] of [["luck",n.pb],["hd",n.L]])C[k]=Math.min(C[k],m);
  commit(up?"":`Bajaste a nivel ${C.lv}.`);if(up)nivelSheet(C.lv,true);else optSheet();},
 nivel(b){nivelSheet(+b.dataset.l);},rasgo(b){rasgoSheet(b.dataset.id);},
 vernivel(b){filter="bardo";lvF=b.dataset.l;query="";tab="conjuros";closeSheet();render();goTop();},
 prof(b){const k=b.dataset.k;C.prof=C.prof.includes(k)?C.prof.filter(x=>x!==k):[...C.prof,k];C.exp=C.exp.filter(x=>C.prof.includes(x));commit();editSheet(true);},
 elegir(b){featsSheet(+b.dataset.l);},
 tomar(b){const l=eligeLv,id=b.dataset.id,a=calc(C).hpMax;snap();sacarDote(l);const h=calc(C).hpMax;C.dotes[l]=id;if(!C.feats.includes(id))C.feats.push(id);if(C.hp)C.hp+=calc(C).hpMax-h;
  const i=asiInfo(FEATS.find(f=>f.id===id));if(i.keys.length===1&&C.ab[i.keys[0]]<i.max)subir(l,i.keys[0],1);
  commit();nivelSheet(l,l===C.lv);},
 asi(b){const l=+b.dataset.l,k=b.dataset.k,i=asiInfo(FEATS.find(f=>f.id===C.dotes[l])),s=C.asi[l]||{};
  if(i.pts===1){const p=Object.keys(s)[0];if(p)subir(l,p,-1);if(p!==k&&C.ab[k]<i.max)subir(l,k,1);}
  else if(asiLibre(l)>0&&C.ab[k]<i.max)subir(l,k,1);else if(s[k])subir(l,k,-s[k]);
  commit();hoja?.();},
 feat(b){featSheet(b.dataset.id);},
 togfeat(b){const id=b.dataset.id;snap();const tiene=C.feats.includes(id);if(tiene)for(const l of NIV_DOTE)if(C.dotes[l]===id)sacarDote(l);C.feats=tiene?C.feats.filter(x=>x!==id):[...C.feats,id];commit();featSheet(id);},
 export(){if(window.AndroidApp){const n=new Date(),z=x=>String(x).padStart(2,"0"),r=AndroidApp.saveFile(`zuljin-${n.getFullYear()}-${z(n.getMonth()+1)}-${z(n.getDate())}-${z(n.getHours())}${z(n.getMinutes())}.json`,JSON.stringify(C,null,1));return toast(r.startsWith("ERROR")?"No se pudo guardar la copia":"Copia guardada en Descargas, carpeta Zuljin");}
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(C,null,1)],{type:"application/json"}));a.download=`zuljin-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);},
 import(){$("#imp").click();}
};
document.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(b&&!b.disabled){undoStack=null;A[b.dataset.a]?.(b);}});
document.addEventListener("input",e=>{const t=e.target;if(t.id==="q"){query=t.value;$("#list").innerHTML=spellList(calc(C));}else if(t.id==="fq"){fq=t.value;$("#fl").innerHTML=featRows();}else if(t.id==="nt"||t.id==="nx")notaIn();});
document.addEventListener("change",async e=>{const t=e.target;
 if(t.id==="imp"){const f=t.files[0];if(!f)return;try{const d=JSON.parse(await f.text());if(!d.v||!d.ab||!Array.isArray(d.known))throw 0;snap();C=merge(d);closeSheet();commit("Copia restaurada.");}catch(_){toast("Ese archivo no es una copia de Zul'jin");}return;}
 const p=t.dataset?.e;if(!p)return;
 const ult=undoS.at(-1),paso=()=>{if(undoS.at(-1)!==ult)undoS.at(-1).m="Editaste la ficha";};snap();
 if(t.type==="text"){const v=t.value.trim();if(v)C[p]=v;else t.value=C[p];commit();paso();return;}
 const ab=p.startsWith("ab.")?p.slice(3):null,bo=p.startsWith("bon.")?p.slice(4):null;let v=Math.round(+t.value);
 if(t.value===""||!Number.isFinite(v)){t.value=ab?C.ab[ab]:bo?C.bon[bo]||0:C[p];return;}
 const wasFull=C.hp===calc(C).hpMax;
 if(ab){v=Math.max(1,Math.min(30,v));C.ab[ab]=v;}else if(bo)C.bon[bo]=v;else C[p]=v;
 t.value=v;if(wasFull)C.hp=calc(C).hpMax;commit();paso();});

/* ===== dibujo ===== */
// El dibujo brilla 1 minuto al usar el Manto de inspiración, y mientras dure el Manto de majestad
let brT;
function brillar(){}
function render(){const d=calc(C);document.body.dataset.tab=tab;brillar();
 $("#view").innerHTML={milo:vMilo,ayuda:vAyuda,conjuros:vSpells,objetos:vObjetos,notas:vNotas,ficha:vFicha}[tab](d);
 const b=(k,ic,t,c="")=>`<button data-a="tab" data-k="${k}" class="${c} ${tab===k?"on":""}" ${tab===k?'aria-current="page"':""}><span class="ni">${ic}</span><span>${t}</span></button>`;
 $("#nav").innerHTML=b("ayuda",ui("Book_Note_B_Unfaded.png"),"Ayuda")+b("conjuros",ui("Book_Tome_A_Unfaded.png"),"Técnicas")+b("milo",'<img src="imagenes/monje.png" alt="">',esc(C.name),"nc")+b("objetos",ui("mochila-bg3.png"),"Objetos")+b("notas",ui("Scroll_of_Revivify_Unfaded.png"),"Notas")+b("ficha",ui("Book_Parchment_K_Unfaded.png"),"Ficha");}
// Motas de ki y hojas: suben, se hamacan y se desvanecen
$("#mariposas").innerHTML=Array.from({length:18},(_,i)=>{const r=(a,b)=>(a+Math.random()*(b-a)).toFixed(2),x=+r(-90,90),h=i%4===0,s=h?r(12,18):r(5,12);return `<i class="${h?"h":"k"}" style="left:${((i+Math.random())/18*100).toFixed(1)}%;--s:${s}px;--d:${r(10,19)}s;--x:${x}px;--g:${(x*2).toFixed(0)}deg;--v:${r(2.2,3.8)}s;--f:-${r(0,6)}s;animation-delay:-${r(0,19)}s"><u></u></i>`;}).join("");
history.scrollRestoration="manual";history.replaceState({},"");
render();
/* ===== app de Android: copia automática al salir y botón Atrás ===== */
window.__appDump=()=>JSON.stringify(C);
window.__appBack=()=>{if(open){closeSheet();return true;}if(tab!=="milo"){tab="milo";render();goTop();return true;}return false;};
