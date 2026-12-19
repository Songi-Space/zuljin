/* ===== Criaturas que traen los conjuros de invocación =====
   Fichas del Manual del Jugador 2024, traducidas para uso propio. Las usan todas las apps (Lorein, Ignis, Milo).
   n = nivel con que se lanza el conjuro; x = {atk, dc, pb} de quien lo lanza. */
const CRIATURAS=(()=>{
 const multi=(n,q)=>`Hace ${Math.floor(n/2)===1?"1 ataque":Math.floor(n/2)+" ataques"}${q?" de "+q:""}.`;
 return {
 "summon-beast":{nom:"Espíritu bestial",tipo:"Bestia pequeña, neutral",formas:["Aire","Tierra","Agua"],elige:"Al lanzarlo elegís un entorno; se parece a un animal de ahí.",
  ca:n=>11+n,pg:n=>[["Aire",20+5*(n-2)],["Tierra y Agua",30+5*(n-2)]],
  vel:"30 pies · trepar 30 (Tierra) · volar 60 (Aire) · nadar 30 (Agua)",ab:[18,11,16,4,14,5],
  sent:"Visión en la oscuridad 60 pies, Percepción pasiva 12",idi:"Entiende los idiomas que vos sabés",
  rasgos:[["Vuelo rasante (solo Aire)","No provoca ataques de oportunidad cuando sale volando del alcance de un enemigo."],
   ["Tácticas de manada (Tierra y Agua)","Tiene ventaja al atacar a una criatura si uno de sus aliados está a 5 pies de ella y no está incapacitado."],
   ["Respirar bajo el agua (solo Agua)","Solo puede respirar bajo el agua."]],
  acc:(n,x)=>[{n:"Multiataque",t:multi(n,"Desgarrar")},{n:"Desgarrar",tipo:"cuerpo a cuerpo",a:x.atk,dm:`1d8+${4+n} perforante`,r:"5 pies"}]},
 "summon-fey":{nom:"Espíritu feérico",tipo:"Feérico pequeño, neutral",formas:["Furioso","Alegre","Travieso"],elige:"Al lanzarlo elegís su humor; cambia lo que hace al teletransportarse.",
  ca:n=>12+n,pg:n=>[["",30+10*(n-3)]],vel:"30 pies · volar 30",ab:[13,16,14,14,11,16],inm:"Hechizado",
  sent:"Visión en la oscuridad 60 pies, Percepción pasiva 10",idi:"Silvano; entiende los idiomas que vos sabés",
  acc:(n,x)=>[{n:"Multiataque",t:multi(n,"Hoja feérica")},{n:"Hoja feérica",tipo:"cuerpo a cuerpo",a:x.atk,dm:`2d6+${3+n} de fuerza`,r:"5 pies"}],
  adic:x=>[{n:"Paso feérico",t:`Se teletransporta hasta 30 pies a un lugar libre que vea. Después, según su humor:<br><b>Furioso:</b> tiene ventaja en su próximo ataque de este turno.<br><b>Alegre:</b> una criatura a 10 pies de él hace salvación de SAB CD ${x.dc}. Si falla, queda hechizada por vos y por el espíritu 1 minuto o hasta que reciba daño.<br><b>Travieso:</b> llena un cubo de 10 pies, a 5 pies de él, con oscuridad mágica hasta el final de su próximo turno.`}]},
 "summon-elemental":{nom:"Espíritu elemental",tipo:"Elemental mediano, neutral",formas:["Aire","Tierra","Fuego","Agua"],elige:"Al lanzarlo elegís un elemento; tiene forma de bípedo envuelto en él.",
  ca:n=>11+n,pg:n=>[["",50+10*(n-4)]],vel:"40 pies · excavar 40 (Tierra) · volar 40 flotando (Aire) · nadar 40 (Agua)",ab:[18,15,17,4,10,16],
  res:"Ácido (Agua); relámpago y trueno (Aire); perforante y cortante (Tierra)",inm:"Fuego (Fuego); veneno. No sufre agotamiento, parálisis, petrificación ni envenenamiento",
  sent:"Visión en la oscuridad 60 pies, Percepción pasiva 10",idi:"Primordial; entiende los idiomas que vos sabés",
  rasgos:[["Forma amorfa (Aire, Fuego y Agua)","Pasa por espacios de hasta 1 pulgada de ancho, y no le cuentan como terreno difícil."]],
  acc:(n,x)=>[{n:"Multiataque",t:multi(n,"Golpe")},{n:"Golpe",tipo:"cuerpo a cuerpo",a:x.atk,dm:`1d10+${4+n}`,r:"5 pies",t:"Contundente (Tierra), frío (Agua), relámpago (Aire) o fuego (Fuego)."}]},
 "giant-insect":{nom:"Insecto gigante",tipo:"Bestia grande, sin alineamiento",formas:["Ciempiés","Araña","Avispa"],elige:"Al lanzarlo elegís ciempiés, araña o avispa.",
  ca:n=>11+n,pg:n=>[["",30+10*n]],vel:"40 pies · trepar 40 · volar 40 (Avispa)",ab:[17,13,15,4,14,3],
  sent:"Visión en la oscuridad 60 pies, Percepción pasiva 12",idi:"Entiende los idiomas que vos sabés",
  rasgos:[["Trepar como araña","Trepa superficies difíciles, hasta por el techo, sin hacer pruebas."]],
  acc:(n,x)=>[{n:"Multiataque",t:multi(n)},{n:"Aguijón venenoso",tipo:"cuerpo a cuerpo",a:x.atk,dm:`1d6+${3+n} perf. + 1d4 veneno`,r:"10 pies"},
   {n:"Proyectil de telaraña (solo Araña)",tipo:"a distancia",a:x.atk,dm:`1d10+${3+n} contundente`,r:"60 pies",t:"Además, la velocidad del objetivo baja a 0 hasta el inicio del próximo turno del insecto."}],
  adic:x=>[{n:"Escupitajo venenoso (solo Ciempiés)",t:`Una criatura que vea a 10 pies hace salvación de CON CD ${x.dc}. Si falla, queda envenenada hasta el inicio del próximo turno del insecto.`}]},
 "summon-aberration":{nom:"Espíritu aberrante",tipo:"Aberración mediana, neutral",formas:["Contemplador","Azotamentes","Slaad"],elige:"Al lanzarlo elegís contemplador, azotamentes o slaad.",
  ca:n=>11+n,pg:n=>[["",40+10*(n-4)]],vel:"30 pies · volar 30 flotando (Contemplador)",ab:[16,10,15,16,10,6],inm:"Psíquico",
  sent:"Visión en la oscuridad 60 pies, Percepción pasiva 10",idi:"Habla profunda; entiende los idiomas que vos sabés",
  rasgos:[["Regeneración (solo Slaad)","Recupera 5 PG al inicio de su turno si tiene al menos 1 PG."],
   ["Aura susurrante (solo Azotamentes)","Al inicio de cada turno suyo, si no está incapacitado, cada criatura a 5 pies de él (menos vos) hace salvación de SAB contra tu CD. Si falla, recibe 2d6 psíquico."]],
  acc:(n,x)=>[{n:"Multiataque",t:multi(n)},
   {n:"Garra (solo Slaad)",tipo:"cuerpo a cuerpo",a:x.atk,dm:`1d10+${3+n} cortante`,r:"5 pies",t:"El objetivo no puede recuperar PG hasta el inicio del próximo turno del espíritu."},
   {n:"Rayo ocular (solo Contemplador)",tipo:"a distancia",a:x.atk,dm:`1d8+${3+n} psíquico`,r:"150 pies"},
   {n:"Golpe psíquico (solo Azotamentes)",tipo:"cuerpo a cuerpo",a:x.atk,dm:`1d8+${3+n} psíquico`,r:"5 pies"}]},
 "summon-celestial":{nom:"Espíritu celestial",tipo:"Celestial grande, neutral",formas:["Vengador","Defensor"],elige:"Al lanzarlo elegís vengador o defensor.",
  ca:n=>11+n,ca2:"+2 si es Defensor",pg:n=>[["",40+10*(n-5)]],vel:"30 pies · volar 40",ab:[16,14,16,10,14,16],res:"Radiante",inm:"Hechizado, asustado",
  sent:"Visión en la oscuridad 60 pies, Percepción pasiva 12",idi:"Celestial; entiende los idiomas que vos sabés",
  acc:(n,x)=>[{n:"Multiataque",t:multi(n)},
   {n:"Arco radiante (solo Vengador)",tipo:"a distancia",a:x.atk,dm:`2d6+${2+n} radiante`,r:"600 pies"},
   {n:"Maza radiante (solo Defensor)",tipo:"cuerpo a cuerpo",a:x.atk,dm:`1d10+${3+n} radiante`,r:"5 pies",t:"Además, él mismo u otra criatura que vea a 10 pies del objetivo gana 1d10 PG temporales."},
   {n:"Toque sanador (1 por día)",t:`Toca a otra criatura, que recupera 2d8+${n} PG.`}]},
 "summon-construct":{nom:"Espíritu constructo",tipo:"Constructo mediano, neutral",formas:["Arcilla","Metal","Piedra"],elige:"Al lanzarlo elegís el material: arcilla, metal o piedra.",
  ca:n=>13+n,pg:n=>[["",40+15*(n-4)]],vel:"30 pies",ab:[18,10,18,14,11,5],res:"Veneno",inm:"Hechizado, agotamiento, asustado, paralizado, envenenado",
  sent:"Visión en la oscuridad 60 pies, Percepción pasiva 10",idi:"Entiende los idiomas que vos sabés",
  rasgos:[["Cuerpo ardiente (solo Metal)","Quien lo golpea cuerpo a cuerpo, o empieza su turno agarrado con él, recibe 1d10 de fuego."],
   ["Letargo pétreo (solo Piedra)","Cuando una criatura que pueda ver empieza su turno a 10 pies de él, puede obligarla a hacer salvación de SAB contra tu CD. Si falla, hasta el inicio de su próximo turno no puede hacer ataques de oportunidad y su velocidad baja a la mitad."]],
  acc:(n,x)=>[{n:"Multiataque",t:multi(n,"Golpe")},{n:"Golpe",tipo:"cuerpo a cuerpo",a:x.atk,dm:`1d8+${4+n} contundente`,r:"5 pies"}],
  reac:()=>[{n:"Azote frenético (solo Arcilla)",t:"Cuando una criatura le hace daño, le pega un Golpe si puede, o se mueve hasta la mitad de su velocidad hacia ella sin provocar ataques de oportunidad."}]},
 "summon-dragon":{nom:"Espíritu dracónico",tipo:"Dragón grande, neutral",formas:[],elige:"",
  ca:n=>14+n,pg:n=>[["",50+10*(n-5)]],vel:"30 pies · volar 60 · nadar 30",ab:[19,14,17,10,14,14],res:"Ácido, frío, fuego, relámpago y veneno",inm:"Hechizado, asustado, envenenado",
  sent:"Vista ciega 30 pies, visión en la oscuridad 60 pies, Percepción pasiva 12",idi:"Dracónico; entiende los idiomas que vos sabés",
  rasgos:[["Resistencias compartidas","Al invocarlo elegís una de sus resistencias: vos también la tenés hasta que termine el conjuro."]],
  acc:(n,x)=>[{n:"Multiataque",t:multi(n,"Desgarrar")+" Además usa Arma de aliento."},{n:"Desgarrar",tipo:"cuerpo a cuerpo",a:x.atk,dm:`1d6+${4+n} perforante`,r:"10 pies"},
   {n:"Arma de aliento",t:`Cono de 30 pies: salvación de DES CD ${x.dc}. Si falla, 2d6 de daño de un tipo al que el espíritu resiste (lo elegís al lanzarlo); si la pasa, la mitad.`}]},
 "summon-fiend":{nom:"Espíritu infernal",tipo:"Infernal grande, neutral",formas:["Demonio","Diablo","Yugoloth"],elige:"Al lanzarlo elegís demonio, diablo o yugoloth.",
  ca:n=>12+n,pg:n=>[["Demonio",50+15*(n-6)],["Diablo",40+15*(n-6)],["Yugoloth",60+15*(n-6)]],vel:"40 pies · trepar 40 (Demonio) · volar 60 (Diablo)",ab:[13,16,15,10,10,16],
  res:"Fuego",inm:"Veneno; envenenado",sent:"Visión en la oscuridad 60 pies, Percepción pasiva 10",idi:"Abisal, infernal, telepatía 60 pies",
  rasgos:[["Estertor mortal (solo Demonio)",n=>`Cuando llega a 0 PG o termina el conjuro, explota: cada criatura a 10 pies hace salvación de DES contra tu CD. Si falla, 2d10+${n} de fuego; si la pasa, la mitad.`],
   ["Vista del diablo (solo Diablo)","La oscuridad mágica no le tapa la visión en la oscuridad."],
   ["Resistencia mágica","Tiene ventaja en las salvaciones contra conjuros y otros efectos mágicos."]],
  acc:(n,x)=>[{n:"Multiataque",t:multi(n)},
   {n:"Mordisco (solo Demonio)",tipo:"cuerpo a cuerpo",a:x.atk,dm:`1d12+${3+n} necrótico`,r:"5 pies"},
   {n:"Garras (solo Yugoloth)",tipo:"cuerpo a cuerpo",a:x.atk,dm:`1d8+${3+n} cortante`,r:"5 pies",t:"Justo después, pegue o no, puede teletransportarse hasta 30 pies a un lugar libre que vea."},
   {n:"Golpe ardiente (solo Diablo)",tipo:"cuerpo a cuerpo o a distancia",a:x.atk,dm:`2d6+${3+n} fuego`,r:"5 o 150 pies"}]},
 "summon-undead":{nom:"Espíritu no muerto",tipo:"No muerto mediano, neutral",formas:["Fantasmal","Pútrido","Esquelético"],elige:"Al lanzarlo elegís su forma: fantasmal, pútrido o esquelético.",
  ca:n=>11+n,pg:n=>[["Fantasmal y Pútrido",30+10*(n-3)],["Esquelético",20+10*(n-3)]],vel:"30 pies · volar 40 flotando (Fantasmal)",ab:[12,16,15,4,10,9],
  inm:"Necrótico, veneno; agotamiento, asustado, paralizado, envenenado",sent:"Visión en la oscuridad 60 pies, Percepción pasiva 10",idi:"Entiende los idiomas que vos sabés",
  rasgos:[["Aura purulenta (solo Pútrido)","Cualquier criatura (menos vos) que empiece su turno a 5 pies de él hace salvación de CON contra tu CD. Si falla, queda envenenada hasta el inicio de su próximo turno."],
   ["Paso incorpóreo (solo Fantasmal)","Atraviesa criaturas y objetos como si fueran terreno difícil. Si termina el turno dentro de un objeto, sale al lugar libre más cercano y recibe 1d10 de fuerza por cada 5 pies que se movió."]],
  acc:(n,x)=>[{n:"Multiataque",t:multi(n)},
   {n:"Toque mortal (solo Fantasmal)",tipo:"cuerpo a cuerpo",a:x.atk,dm:`1d8+${3+n} necrótico`,r:"5 pies",t:"El objetivo queda asustado hasta el final de su próximo turno."},
   {n:"Proyectil de tumba (solo Esquelético)",tipo:"a distancia",a:x.atk,dm:`2d4+${3+n} necrótico`,r:"150 pies"},
   {n:"Garra podrida (solo Pútrido)",tipo:"cuerpo a cuerpo",a:x.atk,dm:`1d6+${3+n} cortante`,r:"5 pies",t:"Si el objetivo está envenenado, queda paralizado hasta el final de su próximo turno."}]}
 };})();
/* Los que no tienen ficha en los libros que hay, o no traen una criatura */
const SIN_FICHA={
 "summon-dinosaur":"Usa la ficha del <b>Espíritu dinosaurio</b>, que está en <i>Arcana Unleashed</i>. Ese libro no está entre los manuales; cuando lo tengamos, se agrega acá.",
 "summon-plant":"Usa la ficha del <b>Espíritu planta</b>, que está en <i>Arcana Unleashed</i>. Ese libro no está entre los manuales; cuando lo tengamos, se agrega acá.",
 "conjure-animals":"No aparece una criatura con ficha: la manada es un efecto del conjuro. No tiene PG ni se la puede atacar.",
 "conjure-woodland-beings":"No aparece una criatura con ficha: los espíritus son un efecto del conjuro. No tienen PG ni se los puede atacar.",
 "conjure-minor-elementals":"No aparece una criatura con ficha: los espíritus son un efecto del conjuro. No tienen PG ni se los puede atacar.",
 "conjure-elemental":"No aparece una criatura con ficha: el espíritu es un efecto del conjuro. No tiene PG ni se lo puede atacar.",
 "conjure-fey":"No aparece una criatura con ficha: el espíritu es un efecto del conjuro. No tiene PG ni se lo puede atacar.",
 "conjure-celestial":"No aparece una criatura con ficha: el espíritu es un efecto del conjuro. No tiene PG ni se lo puede atacar."
};
const CR_LV={};
/* Arma la ficha para meter en la hoja del conjuro.
   s = conjuro (id, lv); x = {atk, dc, pb}; top = nivel de espacio más alto; act = atributo de los botones ("data-a" o "data-action") */
function criaturaHTML(s,x,top,act){
 const e=v=>String(v),sg=v=>(v<0?"−":"+")+Math.abs(v),md=v=>Math.floor((v-10)/2);
 if(SIN_FICHA[s.id])return `<h3 class="sec crsec">La criatura</h3><p class="note crn">${SIN_FICHA[s.id]}</p>`;
 const K=CRIATURAS[s.id];if(!K)return "";
 const hi=Math.max(s.lv,top||s.lv),n=Math.min(Math.max(CR_LV[s.id]||s.lv,s.lv),hi),lvs=[];for(let l=s.lv;l<=hi;l++)lvs.push(l);
 const AB=["FUE","DES","CON","INT","SAB","CAR"];
 const row=a=>`<div class="bact"><b>${a.n}</b>${a.tipo?` <small>${a.tipo}</small>`:""}${a.dm?`<div class="bh"><span>${sg(a.a)}</span><span>${a.dm}</span><small>${a.r}</small></div>`:""}${a.t?`<p>${typeof a.t==="function"?a.t(n):a.t}</p>`:""}</div>`;
 return `<h3 class="sec crsec">La criatura</h3><div class="crea">
 <div class="crh"><b>${K.nom}</b><small>${K.tipo}</small></div>
 ${lvs.length>1?`<div class="crlv" role="group" aria-label="Nivel del conjuro">${lvs.map(l=>`<button ${act}="crlv" data-id="${s.id}" data-l="${l}" class="${l===n?"on":""}" ${l===n?'aria-pressed="true"':""}>Nv ${l}</button>`).join("")}</div>`:""}
 <p class="note">${K.elige?K.elige+" ":""}Desaparece a 0 PG o cuando termina el conjuro. Juega justo después de vos y obedece tus órdenes sin gastar acción; si no le ordenás nada, esquiva.</p>
 <div class="mst"><div><b>${K.ca(n)}</b><small>CA${K.ca2?" ("+K.ca2+")":""}</small></div>${K.pg(n).map(([k,v])=>`<div><b>${v}</b><small>PG${k?" "+k:""}</small></div>`).join("")}<div><b>${sg(x.atk)}</b><small>impactar</small></div></div>
 <div class="mab">${K.ab.map((v,i)=>`<div><small>${AB[i]}</small><b>${sg(md(v))}</b></div>`).join("")}</div>
 <dl class="meta crmeta">${[["Movimiento",K.vel],["Resistencias",K.res],["Inmunidades",K.inm],["Sentidos",K.sent],["Idiomas",K.idi],["Competencia","La misma que la tuya ("+sg(x.pb)+")"]].filter(r=>r[1]).map(r=>`<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join("")}</dl>
 ${K.rasgos?`<h4>Rasgos</h4>${K.rasgos.map(r=>row({n:r[0],t:r[1]})).join("")}`:""}
 <h4>Acciones</h4>${K.acc(n,x).map(row).join("")}
 ${K.adic?`<h4>Acciones adicionales</h4>${K.adic(x).map(row).join("")}`:""}
 ${K.reac?`<h4>Reacciones</h4>${K.reac(x).map(row).join("")}`:""}
 ${K.formas.length?`<p class="note">Formas: ${K.formas.join(", ")}. Lo que dice «(solo …)» vale solo para esa forma.</p>`:""}</div>`;
}
