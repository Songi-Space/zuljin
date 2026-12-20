// Reglas: monje del PHB 2024, Guerrero de la Misericordia
const AB=[["fue","Fuerza","FUE"],["des","Destreza","DES"],["con","Constitución","CON"],["int","Inteligencia","INT"],["sab","Sabiduría","SAB"],["car","Carisma","CAR"]];
const SKILLS=[["atletismo","Atletismo","fue"],["acrobacias","Acrobacias","des"],["manos","Juego de manos","des"],["sigilo","Sigilo","des"],["arcano","C. arcano","int"],["historia","Historia","int"],["investigacion","Investigación","int"],["naturaleza","Naturaleza","int"],["religion","Religión","int"],["medicina","Medicina","sab"],["percepcion","Percepción","sab"],["perspicacia","Perspicacia","sab"],["supervivencia","Supervivencia","sab"],["animales","Trato con animales","sab"],["engano","Engaño","car"],["interpretacion","Interpretación","car"],["intimidacion","Intimidación","car"],["persuasion","Persuasión","car"]];
const FIJOS=[];
const LEVELUP={1:"Artes marciales, Defensa sin armadura",2:"Foco, Movimiento sin armadura, Metabolismo asombroso",3:"Desviar ataques, Misericordia: Mano dañina y Mano curativa",4:"Dote, Caída lenta",5:"Ataque extra, Golpe aturdidor. Dado d8",6:"Golpes potenciados, Toque del médico",7:"Evasión",8:"Dote",9:"Movimiento acrobático",10:"Autorrestauración, Foco mejorado",11:"Paso fugaz, Ráfaga de curación y daño. Dado d10",12:"Dote",13:"Desviar energía",14:"Superviviente disciplinado",15:"Foco perfecto",16:"Dote",17:"Mano de la misericordia definitiva. Dado d12",18:"Defensa superior",19:"Don épico",20:"Cuerpo y mente"};

const mod=n=>Math.floor((n-10)/2), sgn=n=>(n<0?"−":"+")+Math.abs(n);
function calc(C){
 const L=C.lv,pb=2+Math.floor((L-1)/4),m={};AB.forEach(([k])=>m[k]=mod(C.ab[k]));
 const has=i=>C.feats.includes(i);
 const skill0=k=>{const a=SKILLS.find(s=>s[0]===k)[2];return m[a]+(C.bon[k]||0)+(C.prof.includes(k)||has("boon-of-skill")?pb*(C.exp.includes(k)?2:1):0);};
 /* agotamiento (PHB 2024): −2 por nivel a toda prueba d20 y −5 pies de movimiento por nivel */
 const ex=Math.max(0,Math.min(6,C.agot||0)),pen=2*ex,skill=k=>skill0(k)-pen;
 const resil=Object.keys(C.dotes||{}).filter(l=>C.dotes[l]==="resilient").flatMap(l=>Object.keys(C.asi?.[l]||{}));
 const profS=k=>k==="fue"||k==="des"||L>=14||resil.includes(k);
 const die=L>=17?12:L>=11?10:L>=5?8:6;
 return {L,pb,m,skill,skill0,ex,pen,tier:0,profS,mov:Math.max(0,C.mov+(has("speedy")?10:0)+(has("boon-of-speed")?30:0)-5*ex),
  save:k=>m[k]+(profS(k)?pb:0)+C.salv-pen,
  hpMax:Math.max(1,8+m.con+(L-1)*(5+m.con)+C.hpAdj+(has("tough")?2*L:0)+(has("boon-of-fortitude")?40:0)),
  atk:pb+m.des-pen,atk0:pb+m.des,dc:8+pb+m.sab,pp:10+skill0("percepcion"),init:m.des+(has("alert")?pb:0)-pen,
  die,ma:"1d"+die,foco:L>=2?L:0,plen:0,mano:L>=3,medico:L>=6,gratis:L>=11?Math.max(1,m.sab):0,energia:L>=13,meta:L>=2,desviar:L>=3,aturdir:L>=5,ataques:L>=5?2:1,
  slots:[],bi:0,expN:0,always:[]};
}
const DEFAULT={v:1,rev:3,name:"Zul'jin",full:"Zul'jin",race:"Humano",lv:6,
 ab:{fue:12,des:20,con:14,int:10,sab:14,car:6},prof:["atletismo","acrobacias","sigilo","religion","medicina","perspicacia"],exp:[],
 ac:19,mov:40,item:0,salv:0,hpAdj:1,
 hp:46,tmp:0,death:[0,0],slots:[],hd:0,luck:0,
 foco:0,plen:0,meta:0,desvio:0,gratis:0,defin:0,bi:0,brillo:0,bon:{historia:1},
 insp:true,conc:null,
 coins:{pc:0,pp:0,pe:0,po:1744,ppt:0},
 notas:[],agot:0,
 inv:[["Ballesta de mano",1],["Virotes",20],["Poción de respirar bajo el agua",1],["Gema de color rojo",1],["Runa de ámbar",1],["Medallón (ventaja en Persuasión con enanos)",1],["Kit de herboristería",1]],
 known:[],prep:[],feats:["lucky","ability-score-improvement"],dotes:{4:"ability-score-improvement"},asi:{4:{des:2}}};
const DOTE="Elegís una dote nueva. Casi todas suben además una característica en 1.";
const DOTE_AUTO={tough:"Los PG extra ya se suman solos.",alert:"Ya está sumado a la iniciativa.",speedy:"Ya está sumado al movimiento.",resilient:"La salvación ya suma tu competencia.","boon-of-fortitude":"Los 40 PG ya están sumados.","boon-of-speed":"Ya está sumado al movimiento.","boon-of-skill":"Las competencias ya están sumadas.","fey-touched":"Paso brumoso ya figura en tus conjuros. El otro conjuro agregalo como Don de la historia.","shadow-touched":"Invisibilidad ya figura en tus conjuros. El otro conjuro agregalo como Don de la historia.","skill-expert":"La competencia y la pericia nuevas marcalas en Editar ficha.",observant:"La competencia nueva marcala en Editar ficha."};
const DON_TXT={"boon-of-fortitude":"+1 a una característica, hasta 30.\n\nTu máximo de PG sube 40. Una vez por turno tuyo, cuando recuperás PG, sumás tu modificador de Constitución.","boon-of-skill":"+1 a una característica, hasta 30.\n\nTenés competencia en todas las habilidades y Pericia en una que elijas.","boon-of-recovery":"+1 a una característica, hasta 30.\n\nUna vez por descanso largo, cuando caerías a 0 PG quedás con 1 y recuperás la mitad de tu máximo.\n\nTenés una reserva de 10d10: con una acción adicional gastás los dados que quieras y recuperás esa cantidad. Vuelven con el descanso largo.","boon-of-energy-resistance":"+1 a una característica, hasta 30.\n\nResistencia a dos tipos de daño entre ácido, frío, fuego, relámpago, necrótico, veneno, psíquico, radiante y trueno. Podés cambiarlos con cada descanso largo.\n\nCuando recibís uno de esos daños, con tu reacción redirigís energía a alguien a 60 pies: salvación de DES o recibe 2d12 más tu modificador de Constitución.","boon-of-speed":"+1 a una característica, hasta 30.\n\nTu movimiento sube 30 pies.\n\nCon una acción adicional te destrabás, y eso también termina el agarre."};
const DOTE_CONJ={};
const T_RAFAGA=d=>`Gastás 1 Foco y das ${d.L>=10?3:2} golpes desarmados con tu acción adicional, en vez del golpe extra gratis.${d.mano?" Podés cambiar uno de esos golpes por una Mano curativa sin gastar Foco para la curación.":""}`;
const T_DANINA=d=>`Una vez por turno, cuando pegás con un golpe desarmado y hacés daño, gastás 1 Foco: suma ${d.ma} ${sgn(d.m.sab)} de daño necrótico.${d.medico?" Además queda <b>envenenado</b> hasta el final de tu próximo turno (Toque del médico).":""}`;
const T_CURATIVA=d=>`Con una acción de magia gastás 1 Foco y tocás a una criatura: recupera ${d.ma} ${sgn(d.m.sab)} PG.${d.medico?" Además le terminás una condición: cegado, ensordecido, paralizado, envenenado o aturdido (Toque del médico).":""} Cuando usás la Ráfaga de golpes, podés cambiar uno de los golpes por una Mano curativa sin gastar Foco.`;
const T_ATURDIR=d=>`Una vez por turno, cuando pegás con un arma de monje o un golpe desarmado, gastás 1 Foco. Salvación de CON CD ${d.dc}. Si falla queda <b>aturdido</b> hasta el inicio de tu próximo turno. Si la supera, su velocidad baja a la mitad y el próximo ataque contra ella tiene ventaja.`;
const T_DESVIAR=d=>`Con tu reacción, cuando te pega un ataque que hace daño ${d.energia?"de cualquier tipo":"contundente, perforante o cortante (golpes y armas; no fuego, rayos ni conjuros)"}, reducís el daño en 1d10 ${sgn(d.m.des)} ${sgn(d.L)}. Si queda en 0, podés gastar 1 Foco para devolverlo: otra criatura que veas a 5 pies (o a 60 pies si es a distancia) salva DES CD ${d.dc} o recibe 2${d.ma.slice(1)} ${sgn(d.m.des)} del mismo tipo.`;
const T_PLEN=d=>`Con una acción adicional te curás ${d.ma} ${sgn(d.m.sab)} (mínimo 1). Tenés ${d.plen} usos, según tu Sabiduría. Vuelven con el descanso largo.`;
const T_META=d=>`Al tirar iniciativa recuperás todo tu Foco y te curás ${d.ma} ${sgn(d.L)}. Una vez por descanso largo.`;
const RASGOS=[
 {l:1,id:"origen",n:"Dote de origen: Afortunado",t:d=>`Por ser humano. Tenés ${d.pb} puntos de suerte: gastás uno para tener ventaja en una tirada tuya, o para darle desventaja a un ataque contra vos. Vuelven con el descanso largo.`},
 {l:1,id:"artes",c:"Gratis",n:"Artes marciales",t:d=>`Tus golpes desarmados y armas de monje usan Destreza y tu dado de Artes marciales (${d.ma}). Después de usar la acción Atacar, podés dar un golpe desarmado extra con tu acción adicional, gratis.`},
 {l:1,id:"defensa",n:"Defensa sin armadura",t:d=>`Sin armadura ni escudo, tu CA es 10 + Destreza + Sabiduría. Con el Brazalete de protección suma 2 más: ${C.ac}.`},
 {l:2,id:"rafaga",c:"1 Foco · Acción adicional",n:"Ráfaga de golpes",t:d=>T_RAFAGA(d)+` Son ${d.L>=10?3:2} golpes de ${d.ma} ${sgn(d.m.des)} cada uno, en vez del golpe extra gratis.`},
 {l:2,id:"foco",c:"Acción adicional",n:"Foco del monje",t:d=>`Tenés ${d.foco} puntos de Foco. Vuelven con el descanso corto o largo.<br>• <b>Ráfaga de golpes:</b> 1 Foco, dos golpes con la acción adicional.<br>• <b>Defensa paciente:</b> Destrabarse gratis con la acción adicional; con 1 Foco, también Esquivar.<br>• <b>Paso del viento:</b> Correr gratis con la acción adicional; con 1 Foco, también Destrabarse y tu salto se duplica.`},
 {l:2,id:"mov",n:"Movimiento sin armadura",t:()=>"Tu velocidad aumenta sin armadura. Ya está en tu movimiento."},
 {l:2,id:"meta",c:"1 por descanso largo",n:"Metabolismo asombroso",t:T_META},
 {l:3,id:"desviar",c:"Reacción",n:"Desviar ataques",t:T_DESVIAR},
 {l:3,id:"danina",c:"1 Foco · Al pegar",n:"Mano dañina",t:T_DANINA},
 {l:3,id:"curativa",c:"1 Foco · Acción de magia",n:"Mano curativa",t:T_CURATIVA},
 {l:3,id:"implementos",n:"Instrumentos de misericordia",t:()=>"Competencia en Perspicacia, Medicina y kit de herboristería. Tenés una máscara especial que solés usar al aplicar esta técnica."},
 {l:4,id:"dote4",n:"Dote",dote:1,t:()=>DOTE},
 {l:4,id:"caida",c:"Reacción",n:"Caída lenta",t:d=>`Con tu reacción, al caer, reducís el daño de la caída en ${5*d.L}.`},
 {l:5,id:"extra",c:"Acción Atacar",n:"Ataque extra",t:()=>"Con la acción Atacar das dos ataques en vez de uno."},
 {l:5,id:"aturdir",c:"1 Foco",n:"Golpe aturdidor",t:T_ATURDIR},
 {l:6,id:"potenciados",n:"Golpes potenciados",t:()=>"Tus golpes desarmados pueden hacer daño de fuerza en vez de contundente."},
 {l:6,id:"medico",n:"Toque del médico",t:()=>"La Mano dañina además envenena hasta el final de tu próximo turno. La Mano curativa además termina una condición: cegado, ensordecido, paralizado, envenenado o aturdido."},
 {l:7,id:"evasion",n:"Evasión",t:()=>"Si una salvación de DES te deja recibir la mitad del daño, no recibís nada si la superás y la mitad si fallás."},
 {l:8,id:"dote8",n:"Dote",dote:1,t:()=>DOTE},
 {l:9,id:"acro",n:"Movimiento acrobático",t:()=>"Podés moverte por paredes verticales y sobre líquidos en tu turno sin caerte."},
 {l:10,id:"autor",n:"Autorrestauración",t:()=>"Al final de cada turno tuyo podés terminar en vos hechizado, asustado o envenenado. Además, no sufrís cansancio por no comer ni beber."},
 {l:10,id:"focom",n:"Foco mejorado",t:()=>"Defensa paciente, Paso del viento y Ráfaga de golpes mejoran (Ráfaga da tres golpes)."},
 {l:11,id:"rafagacd",n:"Ráfaga de curación y daño",t:d=>`Con la Ráfaga de golpes podés cambiar cada golpe por una Mano curativa sin gastar Foco. Y cuando pegás con un golpe de la Ráfaga, podés usar la Mano dañina sin gastar Foco, ${Math.max(1,d.m.sab)} veces por descanso largo.`},
 {l:11,id:"fugaz",c:"Acción adicional",n:"Paso fugaz",t:()=>"Con la acción adicional podés dar un golpe desarmado extra, y además Correr o Destrabarse."},
 {l:12,id:"dote12",n:"Dote",dote:1,t:()=>DOTE},
 {l:13,id:"energia",n:"Desviar energía",t:()=>"Desviar ataques ahora sirve contra cualquier tipo de daño, no solo golpes y armas."},
 {l:14,id:"superv",n:"Superviviente disciplinado",t:()=>"Competencia en todas las salvaciones. Si fallás una, podés gastar 1 Foco para repetirla."},
 {l:15,id:"perf",n:"Foco perfecto",t:()=>"Al tirar iniciativa, si tenés 3 Focos o menos, recuperás hasta tener 4."},
 {l:16,id:"dote16",n:"Dote",dote:1,t:()=>DOTE},
 {l:17,id:"definitiva",n:"Mano de la misericordia definitiva",t:d=>`Con una acción de magia y 5 Focos tocás el cuerpo de alguien que murió hace 24 horas o menos: vuelve a la vida con 4d10 ${sgn(d.m.sab)} PG y sin condiciones. Una vez por descanso largo.`},
 {l:18,id:"defsup",n:"Defensa superior",t:()=>"Con 3 Focos, por 1 minuto tenés resistencia a todo el daño salvo de fuerza."},
 {l:19,id:"don",n:"Don épico",dote:1,t:()=>"Elegís un don épico u otra dote para la que califiques."},
 {l:20,id:"cuerpo",n:"Cuerpo y mente",t:()=>"Destreza y Sabiduría suben 4, hasta 25."}];
const rasgosDe=L=>RASGOS.filter(r=>r.l<=L);
