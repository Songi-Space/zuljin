"use strict";
/* ===== pantalla principal ===== */
// Rasgo que no se gasta: queda a la vista como recordatorio
const recuerdo=(ic,n,s,id)=>`<div class="res">${ic}<div class="rt"><b>${n}</b><small>${s}</small></div><button class="btn sm" data-a="rasgo" data-id="${id}" aria-label="Ver ${n}">Ver</button></div>`;
const hexPts=(cx,cy,r)=>Array.from({length:6},(_,i)=>{const a=Math.PI/180*(60*i-30);return (cx+r*Math.cos(a)).toFixed(1)+","+(cy+r*Math.sin(a)).toFixed(1);}).join(" ");
const hexes=l=>`<svg class="honey" viewBox="0 0 320 158" role="img" aria-label="${l.map(x=>x[0]+" "+x[1]).join(", ")}"><defs><linearGradient id="hx" x2="0" y2="1"><stop stop-color="#1f4430"/><stop offset="1" stop-color="#0a170f"/></linearGradient></defs>${l.map(([t,v,a,cl],i)=>{const x=i<4?46+76*i:84+76*(i-4),y=i<4?43:110,h=`<polygon points="${hexPts(x,y,41)}"/><text x="${x}" y="${y+5}" class="big">${v}</text><text x="${x}" y="${y+20}" class="lb">${t}</text>`;return a?`<g class="hxb ${cl||""}" data-a="${a}" role="button" tabindex="0" aria-label="${t} ${v}. Tocá para cambiar">${h}</g>`:h;}).join("")}</svg>`;
/* ===== objetos ===== */
function vNotas(){const N=C.notas,f=t=>t?new Date(t).toLocaleDateString("es-AR",{day:"numeric",month:"short"}):"";
 return page(`<h1 class="pg">Notas</h1><p class="pgs">Lo que quieras recordar de la partida</p>
 <button class="btn on wide" data-a="nota" data-i="-1">Nota nueva</button>
 ${N.length?N.map((n,i)=>`<button class="notita" data-a="nota" data-i="${i}"><b>${esc(n.t.trim()||n.x.trim().split("\n")[0].slice(0,60))}</b>${n.t.trim()&&n.x.trim()?`<span>${esc(n.x.trim().slice(0,160))}</span>`:""}<small>${f(n.f)}</small></button>`).join(""):`<p class="note c">Todavía no hay notas. Tocá «Nota nueva» para escribir la primera.</p>`}`);}
const spI=(id,fb)=>ICON_FILES[id]?spImg(id):fb||"";
const U=f=>ui(f),ICO={foco:()=>U("Ki_Resonation_Blast_Icon.webp"),puno:()=>U("Unarmed_Strike_Icon.webp"),rafaga:()=>U("Flurry_of_Blows_Icon.webp"),aturdir:()=>U("Stunning_Strike_Unarmed_Icon.webp"),danina:()=>U("Inflict_Wounds_Icon.webp"),curativa:()=>U("Lay_on_Hands_Greater_Healing_Icon.webp"),paciente:()=>U("Patient_Defence_Icon.webp"),viento:()=>U("Step_of_the_Wind_Dash_Icon.webp"),desviar:()=>U("Deflect_Missiles_Icon.webp"),devolver:()=>U("Deflect_Missiles_Redirect_Icon.webp"),caida:()=>U("Slow_Fall_Icon.webp"),baston:()=>U("Quarterstaff_Unfaded.png"),ballesta:()=>U("Hand_Crossbow_Unfaded.png"),brazalete:()=>U("Bracers_of_Defence_Unfaded.png"),meta:()=>spI("false-life"),desvio:()=>spI("shield"),puas:()=>U("Gloves_of_Missile_Snaring_Unfaded.png")};
/* ===== pantalla principal ===== */
function vMilo(d){
 const pc=Math.max(0,Math.min(100,C.hp/d.hpMax*100)),pen=pendientes(),fl=d.foco-C.foco,usoF=(ic,n,s,k,c=1)=>`<div class="res">${ic}<button class="rt" data-a="rasgo" data-id="${["puas","paciente","viento"].includes(k)?"foco":k}"><b>${n}</b><small>${s}</small></button><button class="btn sm on" data-a="foco" data-k="${k}" data-n="${c}" ${fl>=c?"":"disabled"}>${c} Foco${c>1?"s":""}</button></div>`,gr=d.L>=10?3:2;
 const death=(k,l)=>`<span>${l} ${[0,1,2].map(i=>`<button class="pip ${k?"bad":""} ${i<C.death[k]?"":"off"}" data-a="death" data-k="${k}" data-i="${i}" aria-label="${l} ${i+1}"></button>`).join("")}</span>`;
 const foco=(id,n,c)=>`<button class="btn ${c||""}" data-a="foco" data-k="${id}" ${fl?"":"disabled"}>${n}</button>`;
 return `<section class="card idc">${ESQ}<div class="retrato">${pic("zuljin","")}</div><button class="lvl" data-a="options" aria-label="Nivel ${C.lv}. Cambiar"><small>Nivel</small><b>${C.lv}</b></button>
  <button class="ring opt" data-a="options" aria-label="Opciones">${g("gear")}</button>
  <h1>${esc(C.name)}</h1><p class="sub">${esc(C.race)} · Ermitaño</p><div class="motto">Monje de la Misericordia</div></section>
 <section class="card">${ESQ}<h2>Puntos de golpe</h2><button class="hp ${C.hp===0?"zero":""}" data-a="hp"><span class="hn"><b>${C.hp}</b> / ${d.hpMax}</span>${C.tmp?`<span class="tmp">+${C.tmp} temp.</span>`:""}<span class="btn sm">Calcular</span><span class="bar"><i style="width:${pc}%"></i>${C.tmp?`<i class="t" style="width:${Math.min(100,C.tmp/d.hpMax*100)}%"></i>`:""}</span></button>
 ${C.hp===0?`<div class="banner red"><div><b>Salvaciones de muerte</b><small>Con 10 o más es un éxito. Con un 20 recuperás 1 PG.</small><div class="ds">${death(0,"Éxitos")}${death(1,"Fallos")}</div></div></div>`:""}
 ${pen.length?`<div class="banner amb"><button class="bt" data-a="nivel" data-l="${pen[0][0]}"><b>Te falta elegir</b><small>${pen.map(p=>p[1]).join(", ")}. Tocá para completar.</small></button></div>`:""}
 ${hexes([["CA",C.ac],["Iniciativa",sgn(d.init)],["Movim.",d.mov],["Compet.",sgn(d.pb)],["Ataque",sgn(d.atk)],["CD Foco",d.dc],["Agotam.",d.ex,"fatiga",d.ex?"mal":""]])}</section>
 ${card("Golpes por turno",`<div class="golpes"><div><b>${d.ataques}</b><small>Acción Atacar</small></div><u>+</u><div><b>1</b><small>Golpe extra gratis<br>(acción adicional)</small></div><u>=</u><div class="tot"><b>${d.ataques+1}</b><small>sin gastar Foco</small></div></div>
  ${d.foco?`<div class="golpes"><div><b>${d.ataques}</b><small>Acción Atacar</small></div><u>+</u><div><b>${gr}</b><small>Ráfaga de golpes<br>(1 Foco, en vez del extra)</small></div><u>=</u><div class="tot"><b>${d.ataques+gr}</b><small>gastando 1 Foco</small></div></div>`:""}
  <p class="note">Cada golpe que pega puede usar Golpe aturdidor (1 Foco, una vez por turno). También podés sumar la Mano dañina (1 Foco, una vez por turno). Con la Ráfaga, podés cambiar un golpe por una Mano curativa gratis.</p>`)}
 ${d.foco?card("Foco (ki)",`${res(ICO.foco(),`${fl} de ${d.foco} puntos de Foco`,"Tu energía de ki. Vuelve con el descanso corto o largo","foco",d.foco,C.foco,d.foco>6?"ki dos":"ki").replace("pips ki dos\"",`pips ki dos\" style=\"--c:${Math.ceil(d.foco/Math.ceil(d.foco/7))}\"`)}
  ${usoF(ICO.rafaga(),"Ráfaga de golpes",`Acción adicional: ${d.L>=10?3:2} golpes en vez del golpe extra`,"rafaga")}
  ${d.aturdir?usoF(ICO.aturdir(),"Golpe aturdidor",`Al pegar, 1 por turno: CON CD ${d.dc} o queda aturdido`,"aturdir"):""}
  ${d.mano?usoF(ICO.danina(),"Mano dañina",`Al pegar, 1 por turno: +${d.ma}${sgn(d.m.sab)} necrótico${d.medico?" y envenenado":""}`,"danina"):""}
  ${d.mano?usoF(ICO.curativa(),"Mano curativa",`Acción de magia: cura ${d.ma}${sgn(d.m.sab)}${d.medico?" y quita una condición":""}`,"curativa"):""}
  ${usoF(ICO.puas(),"Púas de los vendajes","Reemplaza un ataque, 30 pies. Puede traer al objetivo","puas")}
  ${usoF(ICO.paciente(),"Defensa paciente","Acción adicional: Destrabarse y Esquivar","paciente")}
  ${d.L>=14?usoF(ICO.aturdir(),"Superviviente disciplinado","Fallaste una salvación: la repetís","superv"):""}
  ${d.L>=18?usoF(ICO.paciente(),"Defensa superior","Al inicio de tu turno: 1 minuto con resistencia a todo menos fuerza","defsup",3):""}
  ${d.L>=17&&!C.defin?usoF(ICO.curativa(),"Mano de la misericordia definitiva","Revive a alguien muerto hace 24 h o menos. 1 por descanso largo","definitiva",5):""}
  ${usoF(ICO.viento(),"Paso del viento","Acción adicional: Destrabarse y Correr, salto doble","viento")}`):""}
 ${card("Recursos",`
  ${d.meta?`<div class="res">${ICO.meta()}<button class="rt" data-a="rasgo" data-id="meta"><b>Metabolismo asombroso</b><small>Al tirar iniciativa: Foco lleno y te curás ${d.ma} ${sgn(d.L)}. Vuelve con el descanso largo</small></button>${C.meta?`<button class="btn sm" data-a="metab">Recuperar</button>`:`<button class="btn sm on" data-a="metab">Usar</button>`}</div>`:""}
  <div class="res">${ICO.desvio()}<button class="rt" data-a="obrasgo" data-id="desvio"><b>Desvío del bastón</b><small>Reacción: +5 a la CA contra un ataque que te pegó. Vuelve con el descanso corto o largo</small></button>${pips("desvio",1,C.desvio)}</div>
  ${C.feats.includes("lucky")?res(ui("Lucky_Reroll_with_Advantage_Icon.webp"),"Afortunado","Ventaja para vos, o desventaja a quien te ataca. Vuelve con el descanso largo","luck",d.pb,C.luck):""}
  <div class="res">${ui("Bardic_Inspiration_Icon.webp")}<div class="rt"><b>Inspiración heroica</b><small>Repetís un dado. Por humano, vuelve con el descanso largo</small></div><span class="pips"><button class="pip ${C.insp?"":"off"}" data-a="insp" aria-label="Inspiración: ${C.insp?"la tenés":"no la tenés"}"></button></span></div>
  ${d.desviar?recuerdo(ICO.desviar(),"Desviar ataques",`Reacción, 1 por ronda: reducís el daño en 1d10 ${sgn(d.m.des)} ${sgn(d.L)}. ${d.energia?"Contra cualquier daño":"Solo contra golpes y armas: contundente, perforante o cortante"}`,"desviar")+`<div class="res sub">${ICO.devolver()}<button class="rt" data-a="rasgo" data-id="desviar"><b>↳ Devolver el golpe</b><small>Si el daño quedó en 0: 1 Foco. Otra criatura salva DES CD ${d.dc} o recibe 2${d.ma.slice(1)} ${sgn(d.m.des)}</small></button><button class="btn sm on" data-a="foco" data-k="devolver" ${fl?"":"disabled"}>1 Foco</button></div>`:""}
  ${d.gratis?res(ICO.danina(),"Mano dañina gratis",`Ráfaga de curación y daño: con un golpe de la Ráfaga, sin gastar Foco. Vuelve con el descanso largo`,"gratis",d.gratis,C.gratis):""}
  ${d.L>=17?`<div class="res">${ICO.curativa()}<button class="rt" data-a="rasgo" data-id="definitiva"><b>Mano de la misericordia definitiva</b><small>${C.defin?"Ya la usaste. Vuelve con el descanso largo":"5 Focos: revivís a alguien. 1 por descanso largo"}</small></button>${pips("defin",1,C.defin)}</div>`:""}
  ${d.L>=7?recuerdo(ICO.paciente(),"Evasión","Salvación de DES por mitad de daño: si la superás no recibís nada, si fallás la mitad","evasion"):""}
  ${d.L>=9?recuerdo(ICO.viento(),"Movimiento acrobático","En tu turno corrés por paredes y sobre líquidos sin caerte","acro"):""}
  ${d.L>=10?recuerdo(ICO.curativa(),"Autorrestauración","Al final de tu turno te sacás hechizado, asustado o envenenado","autor"):""}
  ${d.L>=11?recuerdo(ICO.rafaga(),"Paso fugaz","Acción adicional: golpe extra y además Correr o Destrabarse","fugaz"):""}
  ${d.L>=15?recuerdo(ICO.foco(),"Foco perfecto","Al tirar iniciativa, si tenés 3 Focos o menos, subís a 4","perf"):""}
  ${d.L>=20?recuerdo(ICO.foco(),"Cuerpo y mente","Destreza y Sabiduría +4, hasta 25. Sumalas en Editar ficha","cuerpo"):""}
  ${d.L>=4?recuerdo(ICO.caida(),"Caída lenta",`Reacción: reducís el daño de caída en ${5*d.L}`,"caida"):""}`)}
 <div class="rests"><button class="btn" data-a="short">Descanso corto</button><button class="btn" data-a="long">Descanso largo</button></div>
 ${card("Ataques",[
  [ICO.puno(),"Golpe desarmado","De adamantita. Contundente o de fuerza",sgn(d.atk),d.ma+sgn(d.m.des)],
  [ICO.baston(),"Bastón del acróbata","Mágico +2. Se lanza a 30/120 y vuelve",sgn(d.atk+2),d.ma+sgn(d.m.des+2)],
  [ICO.puas(),"Púas de los vendajes","1 Foco, reemplaza un ataque. 30 pies",sgn(d.atk),d.ma+"+1d4"+sgn(d.m.des)],
  [ICO.ballesta(),"Ballesta de mano","30/120 pies, perforante",sgn(d.atk),"1d6"+sgn(d.m.des)]].map(w=>`<div class="wpn">${w[0]}<div><b>${w[1]}</b><small>${w[2]}</small></div><span class="hit">${w[3]}</span><span class="hit">${w[4]}</span></div>`).join(""))}`;
}
/* rasgos de los objetos mágicos */
const OBR=[
 {id:"adamantita",n:"Puños de adamantita",de:"Vendajes",t:d=>`Tus golpes desarmados son mágicos y de adamantita. Ignoran la resistencia a contundente, salvo que diga que también sirve contra adamantita. Contra objetos y constructos tirás los dados de daño dos veces (el ${sgn(d.m.des)} va una sola vez).`},
 {id:"puas",n:"Cable de púas",de:"Vendajes · 1 Foco",t:d=>`Una vez por turno, durante la acción Atacar, gastás 1 Foco y reemplazás un ataque por las cuatro púas contra algo que veas a 30 pies. Ataque a distancia ${sgn(d.atk)}, sin desventaja por tener enemigos al lado. Daño ${d.ma} + 1d4 ${sgn(d.m.des)} perforante, un solo ataque.<br><br><b>Atracción inquebrantable:</b> si pega y es Grande o menor, salva FUE CD ${d.dc}. Si falla la traés en línea recta hasta 5 pies tuyo. Las Grandes tienen ventaja; las Enormes no se mueven.`},
 {id:"garfio",n:"Garfio de escalada",de:"Vendajes · Acción",t:()=>"Anclás una púa a una superficie firme a 30 pies, por 10 minutos. Aguanta 500 libras, trepás sin prueba de Atletismo y podés impulsarte hasta el ancla con tu movimiento. Retraerla es una acción adicional. Mientras esté anclada no podés usar las púas."},
 {id:"desvio",n:"Desvío del bastón",de:"Bastón · Reacción",t:()=>"Solo en forma de bastón. Cuando te pega un ataque, con tu reacción hacés girar el bastón y ganás +5 a la CA contra ese ataque: puede que falle. Una vez por descanso corto o largo."},
 {id:"lanzar",n:"Bastón arrojadizo",de:"Bastón",t:d=>`Solo en forma de bastón. Lo lanzás a 30 pies (120 con desventaja), ${sgn(d.atk+2)} al ataque, y vuelve volando a tu mano.`},
 {id:"formas",n:"Formas del bastón",de:"Bastón · Acción adicional",t:()=>"Lo convertís en una varilla de 15 cm para guardarlo, en una pértiga de 10 pies o de nuevo en bastón. Con bastón o pértiga tenés ventaja en Acrobacias. También puede dar luz verde tenue a 10 pies, con acción adicional o al tirar iniciativa."}];
/* ===== técnicas: todo lo que sabe hacer ===== */
const filaR=r=>`<button data-a="rasgo" data-id="${r.id}"><b>${r.n}</b><small>Nivel ${r.l}${r.c?" · "+r.c:""}</small></button>`;
function vSpells(d){return page(`<h1 class="pg">Técnicas</h1><p class="pgs">Todo lo que sabe hacer a nivel ${d.L}. Tocá para leer</p>
 <div class="rows">${rasgosDe(d.L).filter(r=>!r.dote).map(filaR).join("")}</div>
 <h3 class="sec">De los objetos</h3><div class="rows">${OBR.map(o=>`<button data-a="obrasgo" data-id="${o.id}"><b>${o.n}</b><small>${o.de}</small></button>`).join("")}</div>
 <button class="btn wide" data-a="prog">Tabla de niveles del monje</button>`);}
function vObjetos(d){
 return page(`<h1 class="pg">Objetos</h1><p class="pgs">Objetos mágicos, mochila y oro</p>
 <div class="foto" role="img" aria-label="Vendajes de los Puños Inquebrantables, con placas de adamantita y púas"></div>
 <h3 class="sec">Vendajes de los Puños Inquebrantables</h3><p class="note">Raro, vinculado. Placas de adamantita con runas enanas y cuatro cables con púas.</p>
 <div class="rows">${OBR.slice(0,3).map(o=>`<button data-a="obrasgo" data-id="${o.id}"><b>${o.n}</b><small>${o.de}</small></button>`).join("")}</div>
 <h3 class="sec">Bastón del acróbata</h3><div class="res">${ICO.baston()}<div class="rt"><b>Arma mágica (bastón)</b><small>Muy raro, requiere vinculación</small></div></div>
 <div class="res">${ICO.desvio()}<button class="rt" data-a="obrasgo" data-id="desvio"><b>Desvío: +5 a la CA</b><small>Reacción, 1 por descanso corto o largo</small></button>${pips("desvio",1,C.desvio)}</div>
 <ul class="help"><li><b>+2 al ataque y al daño</b><p>Siempre, con cualquier ataque hecho con el bastón: ${sgn(d.atk+2)} para pegar y ${d.ma}${sgn(d.m.des+2)} de daño.</p></li><li><b>Cambiar de forma</b><p>Con una <em>acción adicional</em> mientras lo sostenés: una varilla de 15 cm (para guardarlo), una pértiga de 10 pies (3 m), o de nuevo bastón. Solo se estira hasta donde lo deje el espacio alrededor.</p></li><li><b>Luz verde</b><p>Mientras lo sostenés, puede dar luz tenue verde a 10 pies. La encendés con una acción adicional o justo después de tirar iniciativa; la apagás con una acción adicional.</p></li><li><b>Ayuda acrobática</b><p>Solo como bastón o pértiga: mientras lo sostenés tenés <em>ventaja</em> en las pruebas de Destreza (Acrobacias).</p></li><li><b>Desvío de ataques</b><p>Solo como bastón: cuando te pega un ataque, con tu <em>reacción</em> lo hacés girar y ganás +5 a la CA contra ese ataque, que puede fallar. Una vez por descanso corto o largo.</p></li><li><b>Arma arrojadiza</b><p>Solo como bastón: tiene la propiedad Arrojadiza, alcance normal 30 pies y largo 120 (con desventaja). Justo después del ataque a distancia vuelve volando a tu mano.</p></li></ul>
 <h3 class="sec">Brazalete de protección</h3><div class="res">${ICO.brazalete()}<div class="rt"><b>+2 a la CA</b><small>Vinculado, siempre activo. Ya está sumado en la ficha</small></div></div>
 <h3 class="sec">Mochila</h3>${C.inv.map(([n,q],i)=>`<div class="obj"><button class="on" data-a="obj" data-i="${i}">${esc(n)}</button><button class="mm" data-a="objn" data-i="${i}" data-d="-1" aria-label="Menos ${esc(n)}" ${q?"":"disabled"}>−</button><b>${q}</b><button class="mm" data-a="objn" data-i="${i}" data-d="1" aria-label="Más ${esc(n)}">+</button></div>`).join("")}
 <button class="btn wide" data-a="obj" data-i="-1">Agregar objeto</button>
 <h3 class="sec">Monedas</h3><div class="coins">${[["po","Oro"],["ppt","Platino"],["pe","Electro"],["pp","Plata"],["pc","Cobre"]].map(([k,n])=>`<button data-a="coin" data-k="${k}" class="${k}"><b>${C.coins[k].toLocaleString("es-AR")}</b><small>${n}</small></button>`).join("")}</div>`);}
/* ===== ficha ===== */
function vFicha(d){
 return page(`<h1 class="pg">Características</h1><p class="pgs">◆ competencia (${sgn(d.pb)})</p>
 <div class="rod">${AB.map(([k,,s])=>`<div class="pen ${k}"><div class="fl"><span>${s}</span><b>${C.ab[k]}</b></div><i>${sgn(d.m[k])}</i></div>`).join("")}</div>
 ${d.ex?`<div class="banner red"><button class="bt" data-a="fatiga"><b>Agotamiento ${d.ex}</b><small>Ya está restado: −${d.pen} a salvaciones, habilidades, ataques e iniciativa, y −${5*d.ex} pies de movimiento. Tocá para cambiarlo.</small></button></div>`:""}
 <h3 class="sec">Tiradas de salvación</h3><div class="saves">${AB.map(([k,,s])=>`<div class="save ${k} ${d.profS(k)?"x":""}"><span>${s}</span><b>${sgn(d.save(k))}</b></div>`).join("")}</div>
 <h3 class="sec">Habilidades</h3><div class="cols">${AB.filter(a=>a[0]!=="con").map(([k,n])=>`<div class="abgrp ${k}"><div class="abhead">${n}<b>${sgn(d.m[k])}</b></div>${SKILLS.filter(x=>x[2]===k).map(x=>`<div class="skrow ${C.prof.includes(x[0])?"x":""}"><i></i><span>${x[1].replace("Trato con","T.").replace("Juego de","J. de")}</span><b>${sgn(d.skill(x[0]))}</b></div>`).join("")}</div>`).join("")}</div>
 <div class="pasiva"><span><b>Percepción pasiva</b><small>Lo que notás sin buscar: 10 + Percepción. No cambia con el agotamiento.</small></span><b>${d.pp}</b></div>
 ${C.bon.historia?`<p class="note">Historia suma ${sgn(C.bon.historia)} extra, como figura en la hoja.</p>`:""}
 <h3 class="sec">Idiomas y competencias</h3><p class="idi">Común, dracónico y élfico. Kit de herboristería. Armas sencillas y marciales ligeras.</p>
 <h3 class="sec" id="rasgos">Rasgos de monje</h3><div class="rows">${rasgosDe(d.L).filter(r=>!r.dote).map(filaR).join("")}</div>
 ${d.L<20?`<button class="btn wide" data-a="nivel" data-l="${d.L+1}">Ver qué gana a nivel ${d.L+1}</button>`:""}
 <h3 class="sec">Dotes</h3><div class="rows">${C.feats.map(i=>FEATS.find(f=>f.id===i)).filter(Boolean).map(f=>`<button data-a="feat" data-id="${f.id}"><b>${esc(sN(f))}</b><small>Tocá para leerla</small></button>`).join("")}</div>
 <div class="two"><button class="btn" data-a="feats">Todas las dotes</button><button class="btn" data-a="edit">Editar ficha</button></div>`);}
/* ===== ayuda: qué se puede hacer en cada turno ===== */
function vAyuda(d){
 const fl=d.foco-C.foco,it=(t,p,on)=>`<li class="${on?"on":""}"><b>${t}</b><p>${p}</p></li>`;
 const T={
  accion:["Acción",[
   it("Atacar",`${d.ataques===2?"Dos ataques":"Un ataque"}: puños ${sgn(d.atk)} (${d.ma}${sgn(d.m.des)}), bastón ${sgn(d.atk+2)} (${d.ma}${sgn(d.m.des+2)}) o ballesta.`,1),
   it("Púas de los vendajes",`1 Foco. Reemplaza un ataque: ${sgn(d.atk)} a 30 pies, ${d.ma}+1d4${sgn(d.m.des)} y puede traer al objetivo (FUE CD ${d.dc}). Te ${fl===1?"queda 1 Foco":`quedan ${fl} Focos`}.`),
   it("Al pegar con un golpe, podés gastar 1 Foco en uno de estos",`${d.aturdir?`<b>Golpe aturdidor:</b> CON CD ${d.dc} o queda aturdido hasta tu próximo turno; si la supera, mitad de velocidad y el próximo ataque contra él con ventaja.<br>`:""}${d.mano?`<b>Mano dañina:</b> +${d.ma}${sgn(d.m.sab)} necrótico${d.medico?" y queda envenenado":""}.<br>`:""}Cada uno, una vez por turno. Podés usar los dos en el mismo turno (2 Focos).`,1),
   d.mano?it("Mano curativa",T_CURATIVA(d)):"",
   it("Garfio de escalada","Anclás una púa a 30 pies para trepar o impulsarte."),
   it("Esquivar, Correr, Destrabarse, Ayudar","Las acciones de siempre.")]],
  bonus:["Adicional",[
   it("Golpe desarmado extra",`Gratis después de la acción Atacar. ${d.ma}${sgn(d.m.des)}.`,1),
   d.foco?it("Ráfaga de golpes",T_RAFAGA(d)):"",
   d.foco?it("Defensa paciente","Destrabarse gratis. Con 1 Foco, también Esquivar."):"",
   d.foco?it("Paso del viento","Correr gratis. Con 1 Foco, también Destrabarse, y tu salto se duplica."):"",
   d.L>=11?it("Paso fugaz","Golpe desarmado extra y además Correr o Destrabarse, todo con la acción adicional."):"",
   it("Cambiar el bastón","Varilla, bastón o pértiga. También encender o apagar su luz.")]],
  reaccion:["Reacción",[
   d.desviar?it("Desviar ataques",T_DESVIAR(d),1):"",
   d.desviar?it("↳ Devolver el golpe",`Si Desviar dejó el daño en 0: 1 Foco y otra criatura salva DES CD ${d.dc} o recibe 2${d.ma.slice(1)}${sgn(d.m.des)}.`):"",
   it("Desvío del bastón",C.desvio?"Ya lo usaste. Vuelve con el descanso corto o largo.":"+5 a la CA contra un ataque que te pegó. Puede hacer que falle.",!C.desvio),
   d.L>=4?it("Caída lenta",`Reducís el daño de caída en ${5*d.L}.`):"",
   it("Ataque de oportunidad","Cuando un enemigo sale de tu alcance."),
   C.feats.includes("lucky")?it("Afortunado","No gasta tu reacción. Cuando te atacan, gastá un punto para darle desventaja."):""]],
  siempre:["Siempre",[
   d.meta?it("Metabolismo asombroso",C.meta?"Ya lo usaste. Vuelve con el descanso largo.":T_META(d),!C.meta):"",
   d.L>=7?it("Evasión","Salvación de DES por mitad de daño: si la superás no recibís nada, si fallás la mitad."):"",
   d.L>=10?it("Autorrestauración","Al final de cada turno tuyo te sacás hechizado, asustado o envenenado."):"",
   d.L>=14?it("Superviviente disciplinado","Competencia en todas las salvaciones. Si fallás una, 1 Foco para repetirla."):"",
   d.L>=15?it("Foco perfecto","Al tirar iniciativa, si tenés 3 Focos o menos, subís a 4."):"",
   d.L>=18?it("Defensa superior","Al inicio de tu turno, 3 Focos: 1 minuto con resistencia a todo menos fuerza."):"",
   it("Puños de adamantita","Ignoran la resistencia a contundente. Doble dado contra objetos y constructos."),
   it("Ventaja en Acrobacias","Mientras sostenés el bastón o la pértiga."),
   d.L>=6?it("Golpes potenciados","Tus golpes pueden hacer daño de fuerza."):""]]};
 return page(`<h1 class="pg">Ayuda memoria</h1><p class="pgs">Qué podés hacer en tu turno</p><div class="seg">${Object.entries(T).map(([k,v])=>`<button class="${helpTab===k?"on":""}" data-a="help" data-k="${k}" aria-pressed="${helpTab===k}">${v[0]}</button>`).join("")}</div><ul class="help">${T[helpTab][1].join("")}</ul>`);
}
