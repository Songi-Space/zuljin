"use strict";
/* ===== datos compartidos con la app de Lorein ===== */
const slug=s=>s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const norm=s=>String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
const SP={};
[...DB.spells,...(window.DB_PHB||[]),...DB_BOOKS.spells].forEach(s=>{const id=slug(s.n);if(SP[id]&&(!s.book||s.unv))return;SP[id]={...s,id,es:s.es||DB_ES[id]};});
const FEATS=[];
{const seen=new Set();[...DB_FEATS,...DB_BOOKS.feats].forEach(f=>{const id=slug(f.n);if(seen.has(id))return;seen.add(id);FEATS.push({...f,id});});}
const sN=s=>s.es?.n||s.n, sF=(s,k)=>s.es?.[k]||s[k]||"";
const isBard=s=>(s.cl||[]).includes("Bard");
// Secretos mágicos (nivel 10): conjuros de clérigo, druida y mago
const esSecreto=s=>s.lv>0&&!isBard(s)&&(s.cl||[]).some(c=>c==="Cleric"||c==="Druid"||c==="Wizard");
const SCHOOL_ES={Abjuration:"Abjuración",Conjuration:"Conjuración",Divination:"Adivinación",Enchantment:"Encantamiento",Evocation:"Evocación",Illusion:"Ilusión",Necromancy:"Nigromancia",Transmutation:"Transmutación"};
const SCHOOL_C={Evocation:"#b8442a",Transmutation:"#9a6a12",Divination:"#2f66a8",Enchantment:"#a0468c",Conjuration:"#2f7a50",Illusion:"#6b4aa3",Abjuration:"#23788c",Necromancy:"#5f6b22"};
const SAVE_ES={Strength:"FUE",Dexterity:"DES",Constitution:"CON",Intelligence:"INT",Wisdom:"SAB",Charisma:"CAR"};

/* ===== estado ===== */
const KEY="zuljin-v1";
let undoStack=null,undoS=[],redoS=[],tab="milo",filter="listos",lvF="todos",query="",helpTab="accion";
function merge(d){const b=structuredClone(DEFAULT),o={...b,...d};for(const k of ["ab","coins","dotes","bon"])o[k]={...b[k],...(d[k]||{})};
 if((d.rev||0)<2){o.rev=2;if(!d.asi||!d.asi[4])o.asi={...o.asi,4:{des:2}};for(const f of ["lucky","ability-score-improvement"])if(!o.feats.includes(f))o.feats.push(f);}
 // rev 3: arranca como recién salido de un descanso largo (en la rev 2 empezaba con 12 PG y 1 punto de suerte gastado)
 if((d.rev||0)<3){o.rev=3;Object.assign(o,{hp:calc(o).hpMax,tmp:0,death:[0,0],luck:0,hd:0,foco:0,plen:0,meta:0,desvio:0,gratis:0,defin:0,agot:0,conc:null,insp:true});}
 return o;}
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&d.v)return merge(d);}catch(e){}return structuredClone(DEFAULT);}
let C=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(C));}catch(e){toast("No se pudo guardar en este celular");}}
const $=s=>document.querySelector(s);
const snap=()=>{undoStack=JSON.stringify(C);};
function commit(msg,undo=true){const d=calc(C);C.hp=Math.min(C.hp,d.hpMax);C.bi=Math.min(C.bi,d.bi);
 if(undoStack&&undo&&undoStack!==JSON.stringify(C)){undoS.push({s:undoStack,m:msg||"Último cambio"});if(undoS.length>40)undoS.shift();redoS=[];}undoStack=null;save();render();if(msg)toast(msg);}
let toastT;
function toast(msg){const t=$("#toast");t.innerHTML=`<span>${esc(msg)}</span>`;t.classList.add("show");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove("show"),Math.min(6000,2200+String(msg).length*35));}

/* ===== dibujos ===== */
const G={
 fire:'<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z"/>',
 leaf:'<path d="M20 3C9 3 4 8 4 14c0 2 .6 3.600 1.500 5L4 21l1.500 1 2-2.600C15 21 21 15 20 3zM8.500 17C10 13 13 10 16 8c-2 3-5 6-7.500 9z"/>',
 heart:'<path d="M12 21S3 15 3 8.500A4.800 4.800 0 0 1 12 6a4.800 4.800 0 0 1 9 2.500C21 15 12 21 12 21z"/>',
 bolt:'<path d="M13 2 5 14h6l-1 8 9-13h-6z"/>',
 paw:'<path d="M12 12c-3 0-6 3-6 6 0 3 3 3 6 2 3 1 6 1 6-2 0-3-3-6-6-6z"/><ellipse cx="5" cy="11" rx="2" ry="2.700"/><ellipse cx="19" cy="11" rx="2" ry="2.700"/><ellipse cx="9" cy="6" rx="2" ry="2.800"/><ellipse cx="15" cy="6" rx="2" ry="2.800"/>',
 book:'<path d="M11 6.500C8.500 4.700 5.500 4 2 4.300V18c3.500-.3 6.500.2 9 2zM13 6.500c2.500-1.800 5.500-2.500 9-2.200V18c-3.500-.3-6.500.2-9 2z"/>',
 gear:'<path fill-rule="evenodd" d="M10 2h4l.5 3 2 1 2.800-1 2 3.500-2.300 2v3l2.300 2-2 3.500-2.800-1-2 1-.5 3h-4l-.5-3-2-1-2.800 1-2-3.500 2.300-2v-3l-2.300-2 2-3.500 2.800 1 2-1zM12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z"/>',
 ala:'<path d="M11.300 11C9 5 4.500 3 1.500 3.500c-.5 4 1.500 8 5.500 9-2.500 1.500-2.500 5 0 7 2.500.5 4.300-2.500 4.300-6zM12.700 11C15 5 19.500 3 22.500 3.500c.5 4-1.500 8-5.500 9 2.500 1.500 2.500 5 0 7-2.500.5-4.300-2.500-4.300-6z"/>',
 star:'<path d="m12 2 2.500 7L22 12l-7.500 3L12 22l-2.500-7L2 12l7.500-3z"/>'};
const g=k=>`<svg class="g" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${G[k]}</svg>`;
// Retratos propios: agregar los nombres en index.html (window.IMAGENES) cuando existan los archivos
const pic=(k,fb)=>(window.IMAGENES||[]).includes(k)?`<img src="imagenes/${k}.png" alt="">`:fb;

/* ===== lectura de cada conjuro ===== */
const mech=s=>String(s.txt||s.mech||"");
const isFire=s=>/\bfire damage/i.test(mech(s));
const isHeal=s=>/(regains?|restores?)[^.]*\d+d\d+/i.test(mech(s));
// Magia fascinante: se activa con encantamientos e ilusiones lanzados con un espacio
const fascina=s=>s.lv>0&&(s.s==="Enchantment"||s.s==="Illusion");
const concN=id=>id==="majestad"?"Manto de majestad":sN(SP[id]);
const isBonus=s=>/^bonus/i.test(s.t||""), isReact=s=>/^reaction/i.test(s.t||"");
const spIcon=s=>ICON_FILES[s.id]?`<img class="si" src="datos/iconos/${ICON_FILES[s.id]}" alt="" loading="lazy">`:`<span class="si gl" style="--c:${SCHOOL_C[s.s]||"#555"}">${g(isHeal(s)?"heart":isFire(s)?"fire":/lightning|thunder/i.test(mech(s))?"bolt":/plant|thorn|vine|beast|animal|nature/i.test(s.n+mech(s))?"leaf":"star")}</span>`;
// Daño o curación con un espacio de nivel lv
function effect(s,lv,d){
 const body=mech(s).split(/_?(?:Using a Higher|Cantrip Upgrade)/i)[0],h=isHeal(s);
 const m=h?body.match(/(?:regains?|restores?)[^.]*?(\d+d\d+)/i):body.match(/(\d+d\d+)\s+(\w+)\s+damage/i)||body.match(/damage equal to (\d+d\d+)/i);
 if(!m)return "";
 let dice=m[1],n="";const sc=spellScaling(s);
 if(sc&&sc.rows.length){const i=s.lv?lv-s.lv:d.tier,r=sc.rows.find(r=>/^(Daño|Curación)/.test(r.k)),p=sc.rows.find(r=>/Proyectiles|Rayos/.test(r.k));
  if(r&&r.v[i])dice=(r.v[i].match(/\d+d\d+/)||[dice])[0];
  if(p&&p.v[i])n=p.v[i]+" × ";}
 const plus=/plus your spellcasting ability modifier/i.test(body)?sgn(d.m.car):"";
 const ty=h?"":m[2]&&DTYPES[m[2].toLowerCase()]||(isFire(s)?"fuego":"");
 return n+dice+plus+(h?" PG":ty?" "+ty:"");
}
function hitInfo(s,d){const t=mech(s),sv=t.match(/(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) saving throw/);
 return /spell attack/i.test(t)?"Ataque "+sgn(d.atk):sv?`Salvación ${SAVE_ES[sv[1]]} CD ${d.dc}`:"";}
const isAlways=(id,d)=>d.always.includes(id);
const isDon=id=>(C.dones||[]).includes(id);
const isFijo=(id,d)=>FIJOS.some(c=>c[1]===id&&c[0]<=d.L);
/* Dotes por nivel: qué característica suben, si cumple los requisitos y qué falta elegir */
const NIV_DOTE=[4,8,12,16,19],AB_EN={Strength:"fue",Dexterity:"des",Constitution:"con",Intelligence:"int",Wisdom:"sab",Charisma:"car"};
const abEn=t=>Object.keys(AB_EN).filter(k=>t.includes(k)).map(k=>AB_EN[k]);
function asiInfo(f){const all=AB.map(a=>a[0]);if(f.id==="ability-score-improvement")return {pts:2,keys:all,max:20};
 if(DON_TXT[f.id])return {pts:1,keys:all,max:30};
 const m=(f.txt||"").match(/Increase ([^.]*?) by 1(?:, to a maximum of (\d+))?/);if(!m)return {pts:0,keys:[],max:20};
 const k=abEn(m[1]);return {pts:1,keys:f.id==="resilient"?all.filter(x=>x!=="des"&&x!=="car"):k.length?k:all,max:+m[2]||20};}
function cumple(f,l){const k=f.k||"";if(!/^General/.test(k)&&!(l>=19&&/^Epic/.test(k)))return false;
 const st=k.match(/([A-Z][\w, ]*?) 13\+/);if(st&&abEn(st[1]).length&&!abEn(st[1]).some(a=>C.ab[a]>=13))return false;
 if(/Heavy Armor Training/.test(k)||(/Medium Armor Training/.test(k)&&!C.feats.includes("moderately-armored")))return false;
 if(/Familiar Friend/.test(k)&&!C.feats.includes("familiar-friend"))return false;if(/Magic Initiate/.test(k)&&!C.feats.includes("magic-initiate"))return false;
 return f.id==="ability-score-improvement"||!C.feats.includes(f.id);}
const asiSum=l=>Object.values(C.asi[l]||{}).reduce((a,b)=>a+b,0);
const asiLibre=l=>{const f=FEATS.find(x=>x.id===C.dotes[l]);if(!f)return 0;const i=asiInfo(f);return Math.min(i.pts-asiSum(l),i.keys.reduce((n,k)=>n+Math.max(0,i.max-C.ab[k]),0));};
function pendientes(){const p=[];const x=calc(C).expN-C.exp.length;if(x>0)p.push([C.exp.length<2?2:9,x===1?"1 pericia":x+" pericias"]);
 for(const l of NIV_DOTE)if(C.lv>=l){if(!C.dotes[l])p.push([l,l===19?"don épico":"dote de nivel "+l]);else if(asiLibre(l)>0)p.push([l,"característica de nivel "+l]);}return p;}
const isReady=(s,d)=>isAlways(s.id,d)||(s.lv===0?C.known.includes(s.id):C.prep.includes(s.id));
const mine=d=>[...new Set([...C.known,...d.always])].map(i=>SP[i]).filter(Boolean);
const countPrep=d=>C.prep.filter(i=>!d.always.includes(i)).length;
const countCan=()=>C.known.filter(i=>SP[i]?.lv===0&&!isDon(i)).length;

/* ===== piezas ===== */
// Se gastan de izquierda a derecha
const pips=(key,max,used,kind="")=>`<span class="pips ${kind}">${Array.from({length:max},(_,i)=>`<button class="pip ${i<used?"off":""}" data-a="pip" data-k="${key}" data-i="${i}" aria-label="${i<used?"Gastado":"Disponible"}, ${i+1} de ${max}"></button>`).join("")}</span>`;
const ESQ='<i class="esq a"></i><i class="esq b"></i>';
const card=(t,body)=>`<section class="card">${ESQ}<h2>${t}</h2>${body}</section>`;
const page=body=>`<div class="libro"><i class="her tl"></i><i class="her tr"></i><i class="her bl"></i><i class="her br"></i><div class="page">${body}</div></div>`;
const ui=f=>`<img class="ic" src="datos/ui/${f}" alt="">`;
const spImg=id=>`<img class="ic" src="datos/iconos/${ICON_FILES[id]}" alt="">`;
const res=(ic,n,sub,key,max,used,kind="")=>`<div class="res">${ic}<div class="rt"><b>${n}</b><small>${sub}</small></div>${pips(key,max,used,kind)}</div>`;

const im=n=>`<img class="ic" src="imagenes/${n}.webp" alt="">`;
// Recurso de un solo uso, con su hoja de detalle
const resB=(ic,n,sub,key,used,act)=>`<div class="res">${ic}<button class="rt" data-a="${act}"><b>${n}</b><small>${sub}</small></button>${used?`<button class="btn sm" data-a="${act}">Recuperar</button>`:`<button class="btn sm on" data-a="${act}">Usar</button>`}</div>`;
