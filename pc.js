/* La página de la computadora: manda la pantalla a la tele y también sirve de control */
(async()=>{
 const cod=limpia(location.hash.slice(1))||LS.get('cod')||codigo();LS.set('cod',cod);if(location.hash.slice(1)!==cod)history.replaceState(null,'','#'+cod);addEventListener('hashchange',()=>location.reload());
 const ctl=new URL('control.html#'+cod,location.href).href,q=qrcode(0,'M');q.addData(ctl);q.make();$('qr').innerHTML=q.createSvgTag({cellSize:4,margin:12,scalable:true});$('liga').href=ctl;
 let base=null,x={},esc=null,con=null,modo='',luz=null;
 const ENVIA='PresentationRequest'in window,URLP=new URL('pantalla.html#'+cod,location.href).href;$('b-t').hidden=!ENVIA;if(!ENVIA)$('b-a').className='xl';
 const vela=async()=>{try{if(modo&&!document.hidden&&(!luz||luz.released))luz=await navigator.wakeLock.request('screen')}catch(e){}};document.addEventListener('visibilitychange',vela);
 const entera=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch(e){}};
 const BOT=Object.keys(JUEGOS).map(k=>`<button class="juego ${k}" data-g="${k}">${letrero(k)}<em></em></button>`).join('');$('bot').innerHTML=BOT;
 $('barra').innerHTML=Object.keys(JUEGOS).map(k=>`<button data-g="${k}">${JUEGOS[k].n}</button>`).join('')+`<button data-g="menu">Menú</button><button data-f="1">Pantalla completa</button>${ENVIA?'<button data-t="1">Transmitir a la tele</button>':''}<button data-c="1">Cerrar</button>`;
 const pinta=()=>{const e=x.est,g=x.g||'menu';for(const b of document.querySelectorAll('[data-g]')){b.setAttribute('aria-pressed',b.dataset.g===g);const m=b.querySelector('em');if(m)m.textContent=b.dataset.g!==g?'':e?.g===g&&e.l?'En la tele':'Cargando…'}
  $('ini').hidden=modo==='lejos';$('lej').hidden=modo!=='lejos';$('panel').hidden=modo==='aqui';$('barra').hidden=modo!=='aqui';document.body.classList.toggle('aqui',modo==='aqui');
  $('av').textContent=!base?'Conectando…':modo==='lejos'&&e?.tv&&e.s==='mudo'?'La tele se ve, pero sin sonido.':''};
 const manda=u=>base?.pon(cod,u).catch(()=>{$('av').textContent='No se pudo. Revisa el internet y toca otra vez.'});
 /* Ver aquí mismo, en esta pestaña */
 const aqui=()=>{if(!base)return;modo='aqui';SS.set('modo',modo);esc??=hazEscenario($('esc'),{cod,tv:false,base,mueve});esc.obedece(x);vela();pinta()};
 const cierra=()=>{esc?.cierra();esc=null;if(modo==='aqui'){modo='';SS.set('modo',null)}pinta()};
 /* Transmitir: la tele abre su propia página y desde ahí hace caso al control */
 const liga=c=>{if(esc){esc.cierra();esc=null}con=c;modo='lejos';SS.set('modo',null);SS.set('con',c.id||'');const fin=()=>{if(con!==c)return;con=null;modo='';SS.set('con',null);pinta();$('av').textContent='Se dejó de transmitir. Toca «Transmitir a la tele» para volver: los juegos siguen donde iban.'};c.onclose=c.onterminate=fin;vela();pinta()};
 const transmite=async()=>{try{liga(await new PresentationRequest([URLP]).start())}catch(e){if(e.name!=='NotAllowedError'&&e.name!=='AbortError')$('av').textContent=e.name==='NotFoundError'?'No se encontró ninguna tele. Revisa que esté prendida y en la misma red.':'No se pudo transmitir. También puedes verla en esta pantalla y usar el menú de Chrome, «Transmitir».'}};
 $('b-t').onclick=transmite;$('b-a').onclick=()=>{entera();aqui()};$('b-d').onclick=()=>{const c=con;con=null;modo='';SS.set('con',null);pinta();try{c?.terminate()}catch(e){}manda({est:null})};
 document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.g)manda({g:d.g});if(d.r)manda({r:TS});if(d.f)entera();if(d.t)transmite();if(d.c){if(document.fullscreenElement)entera();cierra()}});
 let t=0;function mueve(){document.body.classList.add('mueve');clearTimeout(t);t=setTimeout(()=>document.body.classList.remove('mueve'),3000)}for(const e of['pointermove','pointerdown','keydown'])addEventListener(e,mueve);
 pinta();
 if(ENVIA&&SS.get('con'))new PresentationRequest([URLP]).reconnect(SS.get('con')).then(liga).catch(()=>SS.set('con',null));
 base=await conecta(()=>{$('red').hidden=false});$('red').hidden=true;pinta();
 let ya=false;base.sigue(cod,v=>{x=v;esc?.obedece(x);if(!ya){ya=true;if(SS.get('modo')==='aqui'&&!con)aqui()}pinta()});
 let sin=0;setInterval(()=>{sin=base.online()?0:sin+1;$('red').hidden=sin<8},1000);
})();
