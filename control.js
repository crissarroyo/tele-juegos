/* El control: se toca un juego y la tele cambia */
(async()=>{
 const cod=limpia(location.hash.slice(1))||LS.get('ctl')||'';addEventListener('hashchange',()=>location.reload());
 $('bot').innerHTML=Object.keys(JUEGOS).map(k=>`<button class="juego ${k}" data-g="${k}">${letrero(k)}<em></em></button>`).join('');
 if(!cod){document.body.classList.add('pide');$('f').hidden=false;$('est').textContent='';$('f').onsubmit=e=>{e.preventDefault();const c=limpia($('c').value);if(c)location.hash=c;else $('est').textContent='El código son 6 letras.'};return}
 LS.set('ctl',cod);if(location.hash.slice(1)!==cod)history.replaceState(null,'','#'+cod);
 let base=null,x=null,pide=0,mal='';
 const pinta=()=>{const e=x?.est,viva=!!e&&base.now()-e.t<50000,g=x?.g||'menu',ok=viva&&e.g===g&&e.l;
  for(const b of document.querySelectorAll('[data-g]')){const si=b.dataset.g===g;b.setAttribute('aria-pressed',si);const m=b.querySelector('em');if(m)m.textContent=!si?'':ok?'En la tele':viva?'Cargando…':'En espera'}
  document.querySelector('[data-r]').disabled=g==='menu';$('est').className=!base||!x||ok?'':viva?'':'mal';
  $('est').textContent=mal||(!base||!x?'Conectando…':!base.online()?'Sin internet en este celular':!viva?'La tele no está conectada. Revisa que la computadora siga prendida y con la pestaña abierta.':!ok?'Cambiando…':e.s==='mudo'?'La tele se ve, pero sin sonido.':g==='menu'?'En la tele: el menú':'En la tele: '+JUEGOS[g].n+(e.j?' · código '+e.j:''))};
 document.addEventListener('click',async e=>{const d=e.target.closest('button')?.dataset;if(!d||!base||!(d.g||d.r))return;mal='';try{await base.pon(cod,d.g?{g:d.g}:{r:TS})}catch(z){mal='No se pudo. Revisa el internet y toca otra vez.'}pinta()});
 base=await conecta(()=>{$('est').textContent='Sin internet. Sigo intentando…'});
 base.sigue(cod,v=>{x=v;pinta()});setInterval(pinta,1000);
})();
