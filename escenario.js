/* El escenario: un solo juego a la vez, en un marco. Los juegos son los mismos de siempre, aquí no se les cambia nada */
function hazEscenario(caja,{cod,tv,base,mueve}){
 caja.innerHTML=`<div class="menu"><h1>¿A qué jugamos?</h1><div class="letreros">${Object.keys(JUEGOS).map(k=>`<div class="letrero ${k}">${letrero(k)}</div>`).join('')}</div></div><div class="telon"><div class="tl"></div><i><u></u></i></div>`;
 const telon=caja.querySelector('.telon'),tl=caja.querySelector('.tl'),yo=codigo();
 let g=null,f=null,desde=0,listo=false,vista=false,j={},ult='',igual=0,rec=null,turno=0,muerto=false,dicho='',acabo=0,entre=false;
 const doc=()=>{try{const d=f?.contentDocument;return d?.getElementById('espera')?d:null}catch(e){return null}};
 /* Lo que no debe salir aquí: transmitir y pantalla completa se hacen desde esta página, no desde el juego */
 const CSS='#mando [data-t],#mando [data-f]{display:none!important}'+(tv?'#mando,#toca,#di-a,[data-a="aqui"]{display:none!important}body{cursor:none!important}':'');
 const quita=()=>{if(f){f.remove();f=null}listo=vista=false};
 const arma=()=>{quita();const J=JUEGOS[g];
  /* El juego abre ya encendido, sin preguntar nada */
  try{sessionStorage.setItem(J.p+'tele-on','1');sessionStorage.removeItem(J.p+'tele-con')}catch(e){}
  f=document.createElement('iframe');f.allow='autoplay; fullscreen; screen-wake-lock';f.title=J.n;desde=Date.now();ult='';igual=0;
  f.onload=()=>{const d=doc();if(!d)return;const s=d.createElement('style');s.textContent=CSS;d.head.append(s);
   /* En la tele se dibuja en el tamaño ligero que esos juegos ya traen para transmitir. En ¿Vas o no vas? ese modo congela la imagen, así que no se usa */
   if(tv&&g!=='vas')try{f.contentWindow.eval('Escena.lento(true)')}catch(e){console.warn(e)}
   if(mueve)for(const e of['pointermove','pointerdown','keydown'])d.addEventListener(e,mueve)};
  f.src=J.u+'?n='+Date.now()+(j[g]?'#'+j[g]:'');caja.prepend(f)};
 /* Cambia de juego con el telón cerrado: así no se ve el brinco de uno a otro */
 const cambia=async(n,otra)=>{if(n===g&&!otra)return;if(n!=='menu'&&!JUEGOS[n]&&!await conoce(n))return;const t=++turno;g=n;listo=false;entre=true;if(n!=='menu'){tl.className='tl '+n;tl.innerHTML=letrero(n);telon.classList.remove('anda');void telon.offsetWidth;telon.classList.add('ve','anda')}avisa();await espera(f||n!=='menu'?650:0);if(t!==turno||muerto)return;entre=false;
  if(n==='menu'){quita();caja.classList.remove('juega');telon.classList.remove('ve');listo=true;avisa();return}caja.classList.add('juega');arma()};
 /* Le cuenta al control cómo va: qué juego está, si ya se ve y si suena */
 const avisa=(ya)=>{if(!g)return;const d=entre?null:doc(),e={g,l:listo,tv:!!tv,id:yo,s:!d||g==='menu'||d.getElementById('toca')?.hidden!==false?'ok':'mudo'},h=f&&listo?hash():'';if(h)e.j=h;const k=JSON.stringify(e);if(!ya&&k===dicho)return;dicho=k;base.pon(cod,{est:{...e,t:TS}}).catch(()=>{dicho=''})};
 const hash=()=>{try{const h=f.contentWindow.location.hash.slice(1);return /^[A-Z]{4}$/.test(h)?h:''}catch(e){return''}};
 const revisa=()=>{if(muerto||!f||entre||g==='menu')return;/* entre: el telón se está cerrando y el marco todavía es el del juego anterior */const d=doc(),va=Date.now()-desde;
  if(!listo&&d&&d.getElementById('espera').hidden&&d.getElementById('inicio')?.hidden!==false){listo=true;setTimeout(()=>{if(listo&&!muerto)telon.classList.remove('ve')},500)}
  /* Si la página del juego no abrió (se fue el internet), se vuelve a pedir. Si abrió pero tarda, se deja ver su propia carga */
  if(!d&&va>20000)return arma();if(!listo&&d&&va>30000)telon.classList.remove('ve');
  /* Si quien dirige cerró la partida, en la tele nadie puede tocar «Hacer un juego nuevo»: a los 8 segundos sale una nueva sola */
  if(listo&&d&&d.getElementById('fin')?.hidden===false){acabo||=Date.now();if(Date.now()-acabo>8000){acabo=0;j[g]='';base.pon(cod,{['j/'+g]:null}).catch(()=>{});return void cambia(g,1)}return avisa()}acabo=0;
  /* El código de cada partida se guarda para regresar a ella, aunque se vuelva a transmitir. Si todavía nadie la dirige no se guarda: esa clave solo sirve en esta pantalla */
  if(listo&&d){const h=hash(),q=h&&(g==='vas'||!d.body.classList.contains('elige'))?h:'';if(h&&q===ult)igual++;else{ult=q;igual=0}if(h&&igual===6&&(j[g]||'')!==q){j[g]=q;base.pon(cod,{['j/'+g]:q||null}).catch(()=>{igual=0})}}
  avisa()};
 const reloj=setInterval(revisa,500),late=setInterval(()=>avisa(1),20000);
 base.alVolver(()=>{if(muerto)return;base.alSalir(cod+'/est').catch(()=>{});dicho='';avisa()});
 return{
  obedece(x){if(muerto)return;if(!f)j={...x.j};const n=x.g||'menu';if(rec===null)rec=x.r||0;if(n!==g)cambia(n);else if((x.r||0)>rec&&g!=='menu')cambia(g,1);rec=Math.max(rec,x.r||0)},
  get g(){return g},
  cierra(){muerto=true;turno++;clearInterval(reloj);clearInterval(late);quita();caja.innerHTML='';caja.classList.remove('juega');base.pon(cod,{est:null}).catch(()=>{})}};
}
