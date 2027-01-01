/* Conexión y cosas que comparten la pantalla, la computadora y el control. Los datos de CONF son públicos por diseño; lo que protege es database.rules.json */
const CONF=window.CONEX;
const JUEGOS={
 cien:{n:'100 mexicanos dijeron',u:'../100-mexicanos-dijeron/tele.html',p:'mexdij-',i:'img/cien.webp'},
 precio:{n:'Atínale al precio',u:'../atinale-al-precio/tele.html',p:'atinale-',i:'img/precio.webp'},
 vas:{n:'¿Vas o no vas?',u:'../vas-o-no-vas/tele.html',p:'vas-',i:'img/vas.webp'},
 rival:{n:'El rival más débil',u:'../el-rival-mas-debil/tele.html',p:'rivmd-',i:'img/rival-letrero.webp'}
};
/* Si piden un juego que se agregó después de abrir esta pantalla, se vuelve a leer la lista (juegos.json): así no hay que transmitir otra vez */
const conoce=async k=>{if(k==='menu'||JUEGOS[k])return true;try{Object.assign(JUEGOS,await(await fetch('juegos.json?n='+Date.now(),{cache:'no-store'})).json())}catch(e){console.warn(e)}return !!JUEGOS[k]};
const TS={'.sv':'timestamp'},$=i=>document.getElementById(i);
const guarda=(caja,pre)=>({get(k,d=null){try{const v=caja().getItem(pre+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{v===null?caja().removeItem(pre+k):caja().setItem(pre+k,JSON.stringify(v))}catch(e){}}});
const LS=guarda(()=>localStorage,'telej-'),SS=guarda(()=>sessionStorage,'telej-');
/* Cada pantalla tiene un código de 6 letras: con ese código se le dice qué juego poner */
const LETRAS='BCDFGHJKLMNPQRSTVWXZ',codigo=()=>Array.from(crypto.getRandomValues(new Uint32Array(6)),x=>LETRAS[x%20]).join('');
const limpia=c=>{c=String(c||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,6);return c.length===6?c:''};
const letrero=k=>k==='vas'?`<img src="${JUEGOS.vas.i}" alt=""><b>¿Vas o<br>no vas?</b>`:`<img src="${JUEGOS[k].i}" alt="${JUEGOS[k].n}">`;
const espera=ms=>new Promise(r=>setTimeout(r,ms));

async function abreBase(){
 const v='https://www.gstatic.com/firebasejs/12.7.0/',[A,U,D]=await Promise.all([import(v+'firebase-app.js'),import(v+'firebase-auth.js'),import(v+'firebase-database.js')]);
 const app=A.getApps().length?A.getApp():A.initializeApp(CONF),au=U.getAuth(app),db=D.getDatabase(app),r=p=>D.ref(db,'tele/'+p);let off=0,net=false;const alVolver=new Set();
 D.onValue(D.ref(db,'.info/serverTimeOffset'),s=>off=s.val()||0);D.onValue(D.ref(db,'.info/connected'),s=>{net=!!s.val();if(net)for(const f of alVolver)f()});
 await au.authStateReady();if(!au.currentUser)await U.signInAnonymously(au);
 return{now:()=>Date.now()+off,online:()=>net,alVolver:f=>{alVolver.add(f);if(net)f()},
  /* Sigue una pantalla en vivo. Un rechazo suelto al reconectarse no cuenta: se vuelve a preguntar */
  sigue(c,cb){const oye=()=>D.onValue(r(c),s=>cb(s.val()||{}),()=>setTimeout(oye,2500));oye()},
  pon:(c,u)=>D.update(r(c),u),alSalir:p=>D.onDisconnect(r(p)).remove()};
}
/* No se rinde: si no hay internet, lo sigue intentando */
async function conecta(avisa=()=>{}){for(let i=0;;i++)try{return await abreBase()}catch(e){console.warn(e);avisa();await espera(Math.min(3000+i*1000,10000))}}
