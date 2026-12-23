/* Ticket d'écran. Le document d'origine reste la source pour l'impression. */
(() => {
  'use strict';
  function bars(svg, ref) {
    const code = {};
    if (!window.JsBarcode || !/^[ -~]{1,42}$/.test(ref)) return false;
    try { window.JsBarcode(code, ref, {format:'CODE128', displayValue:false}); }
    catch { return false; }
    if (!code.encodings) return false;
    const bits = code.encodings.map(e => e.data).join('');
    svg.setAttribute('viewBox', '0 0 ' + (bits.length + 24) + ' 50');
    // Garder les marges blanches de chaque côté pour les lecteurs Code 128.
    for (const run of bits.matchAll(/1+/g)) {
      const bar = document.createElementNS(svg.namespaceURI,'rect');
      bar.setAttribute('x',12+run.index);
      bar.setAttribute('width',run[0].length);
      bar.setAttribute('height',50);
      bar.style.setProperty('--delay', Math.round(325+run.index/bits.length*470)+'ms');
      svg.appendChild(bar);
    }
    return true;
  }
  function mount(host, data, details) {
    const ref = String(data.number || '');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const root = document.createElement('article');
    root.className='rt';
    root.dataset.state=data.state;
    root.setAttribute('aria-label',data.kind+' '+ref);
    root.innerHTML=`
      <div class="rt-sheet">
        <div class="rt-head">
          <div class="rt-seal" aria-hidden="true">
            <svg viewBox="0 0 56 56"><path fill="currentColor" d="M22 4Q28 -1 34 4Q36 6 41 6Q49 7 50 15Q50 19 53 23Q57 28 53 34Q50 37 50 41Q49 49 41 50Q37 50 34 53Q28 57 22 53Q19 50 15 50Q7 49 6 41Q6 37 3 34Q-1 28 3 22Q6 19 6 15Q7 7 15 6Q19 6 22 4Z"/>
            <path class="rt-tick" fill="none" stroke="white" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></svg>
            <i></i><i></i><i></i><i></i>
          </div>
          <div class="rt-title" role="heading" aria-level="2"></div>
          <div class="rt-sub"></div>
        </div>
        <div class="rt-body">
          <div class="rt-grid">
            <div><span class="rt-key rt-kind"></span><button class="rt-ref" type="button"><span></span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5Q15 3 12 3H6Q3 3 3 6V13Q3 15 5 15"/></svg></button><span class="rt-hint" role="status"></span></div>
            <div><span class="rt-key rt-total-label"></span><div class="rt-amount"></div></div>
          </div>
          <div class="rt-date"><span class="rt-key">Date</span><time></time></div>
          <button type="button" class="rt-client" aria-expanded="false"><img><span><strong></strong><span class="rt-meta"></span></span><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg></button>
          <div class="rt-extra" hidden></div>
        </div>
        <button type="button" class="rt-stub" aria-label="Agrandir le code-barres">
          <span class="rt-code"><svg aria-hidden="true" preserveAspectRatio="none"></svg></span>
          <span class="rt-digits"></span>
        </button>
      </div>
      <div class="rt-tools">
        <button type="button" class="rt-more" aria-expanded="false">Détails</button>
        <button type="button" class="rt-scan">Agrandir</button>
        <button type="button" class="rt-tear" aria-pressed="false">Détacher</button>
      </div>`;
    const q = s => root.querySelector('.rt-'+s);
    const put = (name,value) => { q(name).textContent = value || ''; };
    root.invoiceData=data;
    if(data.items?.length){
      const lines=document.createElement('div');
      lines.className='rt-lines';
      const row=(cls,left,right,caption)=>{
        const el=document.createElement('div');
        el.className=cls;
        const name=document.createElement('span'),price=document.createElement('span');
        name.textContent=left;price.textContent=right;
        if(caption){const small=document.createElement('small');small.textContent=caption;name.append(small);}
        el.append(name,price);lines.append(el);
      };
      row('rt-key',data.items.length>1?'Articles':'Article',data.lineLabel || 'Montant');
      for(const [name,qty,price] of data.items) row('rt-line',name,price,qty);
      for(const [name,price] of data.fees||[])row('rt-fee',name,price);
      q('body').append(lines);
    }
    const paid=data.state==='paid', cancelled=data.state==='cancelled';
    q('tick').setAttribute('d',paid?'M17 29l7 7 15-16':cancelled?'M20 20L36 36M36 20L20 36':'M28 16v13l8 5');
    put('title',data.title);
    put('sub',data.subtitle);
    put('kind',data.kind);
    put('ref span',ref);
    q('ref').setAttribute('aria-label','Copier le numéro '+ref);
    put('total-label',data.totalLabel || 'Total');
    const amount = data.amount;
    q('amount').setAttribute('role','group');q('amount').setAttribute('aria-label',amount);
    // Les chiffres roulent jusqu'à leur valeur exacte, sans recalcul du prix.
    let count=0;
    for(const ch of amount) {
      if (!/\d/.test(ch)) {q('amount').append(ch);continue;}
      const slot=document.createElement('span'), roll=document.createElement('span');
      slot.className='rt-slot';slot.setAttribute('aria-hidden','true');
      roll.dataset.before=[(+ch+8)%10,(+ch+9)%10].join('\n');roll.textContent=ch;
      roll.style.animationDelay=(200+Math.min(count++,10)*32)+'ms';
      slot.append(roll);q('amount').append(slot);
    }
    put('date time', data.date);
    q('client img').src=data.logo;q('client img').alt=data.brand;
    put('client strong',data.client || data.brand);
    put('meta',data.meta);
    put('extra',data.extra);
    if (!data.extra) {q('client').disabled=true;q('client svg').style.display='none';}
    put('digits',ref);
    const valid=bars(q('code svg'),ref);
    if(!valid) {q('stub').hidden=q('scan').hidden=q('tear').hidden=true;}
    q('client').onclick=()=>{
      const extra=q('extra');
      extra.hidden=!extra.hidden;
      q('client').setAttribute('aria-expanded',String(!extra.hidden));
      if(!extra.hidden && !reduced.matches) extra.animate([{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],{duration:220});
    };
    let timer;
    q('ref').onclick=async()=>{
      let done=false;
      try {await navigator.clipboard.writeText(ref);done=true;} catch {
        const range=document.createRange(), selection=window.getSelection();
        range.selectNodeContents(q('ref span'));selection.removeAllRanges();selection.addRange(range);
        try {done=document.execCommand('copy');} catch {}
        if(done) selection.removeAllRanges();
      }
      put('hint',done?'Copié ✓':'Sélectionné');
      clearTimeout(timer);timer=setTimeout(()=>put('hint',''),1550);
    };
    q('more').onclick=()=>{
      const open=details.classList.toggle('rt-open');
      q('more').setAttribute('aria-expanded',String(open));
      put('more',open?'Réduire':'Détails');
      if(!open) root.scrollIntoView({block:'nearest',behavior:reduced.matches?'auto':'smooth'});
      if(open) {
        if(!reduced.matches) details.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:240});
        q('tools').scrollIntoView({block:'start',behavior:reduced.matches?'auto':'smooth'});
      }
    };
    const stub=q('stub');
    function zoom(){
      const big=root.classList.toggle('rt-big');
      put('scan',big?'Taille normale':'Agrandir');
      stub.setAttribute('aria-label',big?'Réduire le code-barres':'Agrandir le code-barres');
    }
    q('scan').onclick=zoom;
    let start=null,moved=false;
    function detach(value) {
      root.classList.toggle('rt-loose',value);
      q('tear').setAttribute('aria-pressed',String(value));
      put('tear',value?'Rattacher':'Détacher');
    }
    q('tear').onclick=()=>detach(!root.classList.contains('rt-loose'));
    stub.onpointerdown=e=>{
      if(e.button!==0 || !e.isPrimary) return;
      moved=false;start={y:e.clientY,id:e.pointerId,loose:root.classList.contains('rt-loose')};
      stub.setPointerCapture(e.pointerId);
    };
    stub.onpointermove=e=>{
      if(!start || e.pointerId!==start.id) return;
      const dy=e.clientY-start.y;
      if(Math.abs(dy)<6 && !moved) return;
      moved=true;
      const pos=Math.max(0,Math.min(45,dy+(start.loose?24:0)));
      if(!reduced.matches) {stub.style.transition='none';stub.style.transform='translateY('+pos+'px) rotate('+(-pos*.075)+'deg)';}
    };
    stub.onpointerup=stub.onpointercancel=stub.onlostpointercapture=e=>{
      if(!start || e.pointerId!==start.id) return;
      const dy=e.clientY-start.y;
      if(e.type==='pointerup' && moved && Math.abs(dy)>14) detach(dy>0);
      start=null;stub.style.transition='';stub.style.transform='';
    };
    stub.onclick=e=>{if(!moved || !e.detail) zoom();moved=false;};
    details.classList.add('rt-full');
    host.replaceChildren(root);
  }
  window.InvoiceTicket={mount};
})();
