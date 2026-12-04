(() => {
  const catalog = document.querySelector('[data-products-module]');
  const products = window.NIPOSOM_PRODUCTS || [];
  if (!catalog || !products.length) return;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const root = document.createElement('div');
  root.className = 'home-product-feeds';
  root.dataset.client = String(new URLSearchParams(location.search).get('client') === '1');
  catalog.before(root);
  document.body.classList.add('has-home-feeds');
  const favorites = new Set();
  function syncSelections() {
    root.querySelectorAll('[data-feed-favorite]').forEach(b=>{const on=favorites.has(b.dataset.feedFavorite);b.setAttribute('aria-pressed',String(on));b.textContent=on?'♥':'♡';});

  }
  function card(product, feed, selection) {
    const el = document.createElement('article');
    el.className = 'feed-product';
    el.classList.toggle('has-description', Boolean(product.description?.trim()));
    el.dataset.sku=product.sku;
    const url = esc(productPageUrl(product));
    const stockKnown = Number.isFinite(product.stock);
    const stockLabel = stockKnown ? (product.stock > 0 ? `${product.stock} em stock` : 'Sem stock') : 'Disponibilidade não indicada';
    const stockLevel = stockKnown ? Math.min(6, Math.ceil(Math.max(0, product.stock) / 5)) : 0;
    el.innerHTML = `<div class="feed-brand">${esc(product.brand)}</div>
      <div class="feed-media"><a href="${url}" aria-label="${esc(product.title)}"><img src="${esc(product.image)}" alt="" loading="lazy"></a></div>
      <label class="feed-row-check"><input type="checkbox" data-feed-select="${esc(product.sku)}" ${selection.has(product.sku)?'checked':''} aria-label="Selecionar ${esc(product.title)}"></label><span class="feed-badge">${feed==='news'?'★ NOVO':'↘ CHEGOU'}</span><div class="feed-selection"><button class="feed-favorite" type="button" aria-label="Guardar ${esc(product.sku)} nos favoritos" aria-pressed="false" data-feed-favorite="${esc(product.sku)}">♡</button><button class="feed-compare" type="button" aria-pressed="false" aria-label="Comparar ${esc(product.title)}" data-feed-compare="${esc(product.sku)}">⇆ Comparar</button></div>
      <p class="feed-summary">${esc(product.description || product.title)} <a href="${url}" aria-label="Ver detalhes de ${esc(product.title)}">+</a></p>
      <h6 class="feed-description"><a href="${url}">${esc(product.title)}</a></h6>
      <dl class="feed-identifiers">${[['Ref.',productInternalRef(product)],['SKU',product.sku],['Modelo',productModel(product)],['EAN',product.ean]].map(([label,value])=>`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
      <div class="feed-price">${esc(product.price || '')} ${product.price?'<small>c/ IVA</small>':''}</div>
      <div class="feed-category">${esc(product.category)}</div><div class="feed-buy"></div>
      <div class="feed-stock-meter" aria-label="${esc(stockLabel)}" title="${esc(stockLabel)}"><span aria-hidden="true">${Array.from({length:6},(_,i)=>`<i class="${i<stockLevel?'is-filled':''}"></i>`).join('')}</span></div>`;
    el.querySelectorAll('.feed-summary,.feed-description,.feed-identifiers dd,.feed-category,.feed-price').forEach(node=>node.title=node.textContent.trim());
    const purchase=createProductPurchaseControls(product);
    purchase.querySelector('.product-add').textContent='ADD';
    el.querySelector('.feed-buy').append(purchase);
    el.querySelector('[data-feed-favorite]').addEventListener('click',()=>{favorites.has(product.sku)?favorites.delete(product.sku):favorites.add(product.sku);syncSelections();});
    return el;
  }
  const half = Math.ceil(products.length/2);
  [['news','Novidades','grid',products.slice(half)],['arrivals','Acabados de Chegar','list',products.slice(0,half)]].forEach(([key,title,initial,source])=>{
    const state={view:initial,category:'Todos',period:2,image:'small',collapsed:false,paused:false,selection:new Set()};
    const section=document.createElement('section');section.className='home-feed';section.id=`home-${key}`;section.setAttribute('aria-labelledby',`${key}-title`);
    section.innerHTML=`<div class="home-feed-toolbar"><h2 id="${key}-title">${title}</h2><fieldset class="feed-image-options"><legend>Imagem:</legend><label><input type="radio" name="${key}-image" value="none"> Sem</label><label><input type="radio" name="${key}-image" value="small" checked> Pequena</label></fieldset><div class="feed-views" aria-label="Visualização de ${title}"><button type="button" data-feed-view="list" aria-label="${title}: ver em lista"><span class="list-view-icon" aria-hidden="true"></span></button><button type="button" data-feed-view="grid" aria-label="${title}: ver em mosaico"><span class="grid-view-icon" aria-hidden="true"></span></button></div><div class="feed-departments" aria-label="Categorias de ${title}">${['Todos','Hardware','PC','Servidores','Periféricos','Redes','Electrónica'].map(c=>`<button type="button" data-feed-category="${c}">${c}</button>`).join('')}</div><select aria-label="Período de ${title}"><option value="2">2 dias</option><option value="7">1 semana</option><option value="28">4 semanas</option></select><button class="feed-export" type="button" aria-label="Exportar ${title} para Excel (CSV)" title="Excel — descarregar CSV"><svg viewBox="0 0 24 28" aria-hidden="true"><path d="M5 1h10l6 6v20H5zM15 1v7h6"/><rect x="1" y="11" width="13" height="12" rx="1"/><path d="m5 14 5 6m0-6-5 6M16 12h3m-3 4h3m-3 4h3"/></svg></button><button class="feed-pdf" type="button" aria-label="Exportar ${title} em PDF" title="PDF — imprimir ou guardar"><svg viewBox="0 0 24 28" aria-hidden="true"><path d="M5 1h10l6 6v20H5zM15 1v7h6"/><rect x="1" y="12" width="22" height="11" rx="1"/><text x="12" y="20" text-anchor="middle">PDF</text></svg></button><button class="feed-collapse" type="button" aria-expanded="true" aria-controls="${key}-content" aria-label="Recolher ${title}">⌃</button></div><div class="home-feed-content" id="${key}-content"><div class="feed-list-heading"><div class="feed-bulk-actions"><button type="button" data-bulk-favorite aria-label="Adicionar selecionados à wishlist" title="Adicionar selecionados à wishlist" disabled>♡</button><button type="button" data-bulk-compare disabled>⇆ Comparar</button><small data-selection-count aria-live="polite"></small></div><span>Marca</span><span>Família</span><span>Descrição</span><span>Preço</span><span>Acções</span><span>Stock</span></div><p class="feed-action-status" role="status"></p><div class="home-feed-products"></div><div class="feed-bottom"><small class="feed-result-count"></small><div class="feed-carousel-controls" hidden><span class="feed-carousel-position" aria-label="Posição no carrossel"></span><span class="feed-carousel-progress" aria-hidden="true"><i></i></span><button type="button" data-carousel-prev aria-label="Produtos anteriores">‹</button><button type="button" data-carousel-pause aria-label="Pausar carrossel">Pausar</button><button type="button" data-carousel-next aria-label="Produtos seguintes">›</button></div></div></div>`;
    root.append(section);
    const options=document.createElement('button');options.type='button';options.className='feed-mobile-options';options.textContent='Opções';options.setAttribute('aria-expanded','false');
    const optionControls=[section.querySelector('.feed-image-options'),section.querySelector('select'),section.querySelector('.feed-export'),section.querySelector('.feed-pdf')];
    optionControls.forEach((control,i)=>{control.id=`${key}-option-${i}`;control.classList.add('feed-secondary-control');});
    options.setAttribute('aria-controls',optionControls.map(c=>c.id).join(' '));
    options.addEventListener('click',()=>{const open=section.classList.toggle('mobile-options-open');options.setAttribute('aria-expanded',String(open));});
    section.querySelector('.feed-departments').before(options);
    const periodSelect = section.querySelector('select');
    if (!source.some(p => p.publishedAt || p.date)) {
      periodSelect.disabled = true;
      periodSelect.title = 'Filtro por período disponível quando forem carregadas as datas dos produtos.';
    }
    function filtered(){return source.filter(p=>state.category==='Todos'||productDepartment(p)===state.category).filter(p=>{const date=p.publishedAt||p.date;return !date||Date.now()-new Date(date).getTime()<=state.period*86400000;});}
    function render(){
      const result=filtered();section.dataset.view=state.view;section.dataset.image=state.image;section.dataset.collapsed=String(state.collapsed);
      section.querySelectorAll('[data-feed-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.feedView===section.dataset.view)));
      section.querySelectorAll('[data-feed-category]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.feedCategory===state.category)));
      const grid=section.querySelector('.home-feed-products');grid.replaceChildren(...result.map(p=>card(p,key,state.selection)));
      if(!result.length)grid.innerHTML='<p class="feed-empty">Ainda não existem produtos carregados nesta categoria.</p>';
      section.querySelector('.feed-result-count').textContent=`${result.length} produtos`;
      section.querySelector('.feed-carousel-controls').hidden=!state.collapsed;
      cancelMotion();grid.scrollLeft=0;grid.scrollTop=0;
      sizeVerticalCarousel();
      updateBulkActions();
      updateAutoplay();
      syncSelections();
    }
    section.querySelectorAll('[data-feed-view]').forEach(b=>b.addEventListener('click',()=>{state.view=b.dataset.feedView;updateCollapse();render();}));
    section.querySelectorAll('[data-feed-category]').forEach(b=>b.addEventListener('click',()=>{state.category=b.dataset.feedCategory;render();}));
    section.querySelector('select').addEventListener('change',e=>{state.period=Number(e.target.value);render();});
    const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
    state.paused=reducedMotion.matches;
    let timer, motion, touchTimer, hovering=false, focused=false, touching=false, inView=false;
    const track=section.querySelector('.home-feed-products');
    let moving=false;
    function updateCollapse(){const b=section.querySelector('.feed-collapse');b.setAttribute('aria-expanded',String(!state.collapsed));b.setAttribute('aria-label',`${state.collapsed?'Expandir':'Recolher'} ${title}`);b.textContent=state.collapsed?'⌄':'⌃';}
    function sizeVerticalCarousel(){
      const grid=section.querySelector('.home-feed-products');
      grid.style.removeProperty('--feed-row-height');
      if(state.collapsed&&state.view==='list'){
        const rows=[...grid.querySelectorAll('.feed-product')];
        const height=Math.ceil(Math.max(0,...rows.map(row=>row.getBoundingClientRect().height)));
        if(height)grid.style.setProperty('--feed-row-height',height+'px');
      }
    }
    let lastWidth=0;
    new ResizeObserver(entries=>{const width=entries[0].contentRect.width;if(width!==lastWidth){lastWidth=width;sizeVerticalCarousel();}}).observe(section);
    function updateBulkActions(){
      section.querySelectorAll('[data-bulk-favorite],[data-bulk-compare]').forEach(b=>b.disabled=!state.selection.size);
      section.querySelector('[data-selection-count]').textContent=state.selection.size?`(${state.selection.size})`:'';
      section.querySelectorAll('[data-feed-select]').forEach(input=>{input.checked=state.selection.has(input.dataset.feedSelect);input.closest('.feed-product').classList.toggle('is-selected',input.checked);});
    }
    section.addEventListener('change',e=>{const input=e.target.closest('[data-feed-select]');if(!input)return;input.checked?state.selection.add(input.dataset.feedSelect):state.selection.delete(input.dataset.feedSelect);updateBulkActions();});
    section.querySelector('[data-bulk-favorite]').addEventListener('click',()=>{state.selection.forEach(sku=>favorites.add(sku));syncSelections();section.querySelector('.feed-action-status').textContent=`${state.selection.size} produto(s) adicionado(s) à wishlist.`;});
    section.querySelector('[data-bulk-compare]').addEventListener('click',()=>document.dispatchEvent(new CustomEvent('niposom:compare-add',{detail:{skus:[...state.selection]}})));
    function cancelMotion(){cancelAnimationFrame(motion);track.getAnimations().forEach(a=>a.cancel());moving=false;track.classList.remove('is-moving');}
    function updatePosition(){
      const rows=[...track.querySelectorAll('.feed-product')];
      const vertical=state.view==='list';const box=track.getBoundingClientRect();
      const index=rows.findIndex(row=>{const r=row.getBoundingClientRect();return (vertical?r.bottom-box.top:r.right-box.left)>4;});
      section.querySelector('.feed-carousel-position').textContent=rows.length?`${Math.max(0,index)+1} / ${rows.length}`:'0 / 0';
    }
    function advance(direction){
      if(moving)return;
      const vertical=state.view==='list',axis=vertical?'scrollTop':'scrollLeft';
      const step=vertical?parseFloat(track.style.getPropertyValue('--feed-row-height')):(track.querySelector('.feed-product')?.getBoundingClientRect().width||260)+12;
      const max=vertical?track.scrollHeight-track.clientHeight:track.scrollWidth-track.clientWidth;
      if(!step||max<2)return;
      const start=track[axis],wrap=direction>0?start>=max-2:start<=2;
      const end=wrap?(direction>0?0:max):Math.max(0,Math.min(max,start+direction*step));
      if(reducedMotion.matches){track[axis]=end;updatePosition();return;}
      moving=true;track.classList.add('is-moving');
      if(wrap){
        const fade=track.animate([{opacity:1},{opacity:0}],{duration:140,easing:'ease-out'});
        fade.onfinish=()=>{track[axis]=end;const reveal=track.animate([{opacity:0},{opacity:1}],{duration:220,easing:'ease-in'});reveal.onfinish=()=>{moving=false;track.classList.remove('is-moving');updatePosition();};};
        return;
      }
      const began=performance.now();
      function frame(now){const t=Math.min(1,(now-began)/550);const ease=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;track[axis]=start+(end-start)*ease;if(t<1)motion=requestAnimationFrame(frame);else{moving=false;track.classList.remove('is-moving');updatePosition();}}
      motion=requestAnimationFrame(frame);
    }
    function updateAutoplay(){
      clearInterval(timer);section.classList.remove('is-autoplaying');
      const paused=state.paused;
      section.querySelector('[data-carousel-pause]').textContent=paused?'Reproduzir':'Pausar';
      section.querySelector('[data-carousel-pause]').setAttribute('aria-label',paused?'Reproduzir carrossel':'Pausar carrossel');
      updatePosition();
      const overflow=state.view==='list'?track.scrollHeight>track.clientHeight+2:track.scrollWidth>track.clientWidth+2;
      if(state.collapsed&&overflow&&!paused&&!hovering&&!focused&&!touching&&inView&&!document.hidden){void section.offsetWidth;section.classList.add('is-autoplaying');timer=setInterval(()=>advance(1),2000);}
    }
    track.addEventListener('scroll',updatePosition,{passive:true});
    track.addEventListener('pointerdown',()=>{cancelMotion();touching=true;clearTimeout(touchTimer);updateAutoplay();});
    function release(){if(!touching)return;clearTimeout(touchTimer);touchTimer=setTimeout(()=>{touching=false;updateAutoplay();},3500);}
    window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
    section.querySelectorAll('.feed-image-options input').forEach(input=>input.addEventListener('change',()=>{state.image=input.value;render();}));
    section.querySelector('.feed-collapse').addEventListener('click',()=>{state.collapsed=!state.collapsed;updateCollapse();render();});
    section.querySelector('[data-carousel-prev]').addEventListener('click',()=>{advance(-1);updateAutoplay();});
    section.querySelector('[data-carousel-next]').addEventListener('click',()=>{advance(1);updateAutoplay();});
    section.querySelector('[data-carousel-pause]').addEventListener('click',()=>{state.paused=!state.paused;updateAutoplay();});
    track.addEventListener('mouseenter',()=>{hovering=true;updateAutoplay();});track.addEventListener('mouseleave',()=>{hovering=false;updateAutoplay();});
    track.addEventListener('focusin',()=>{focused=true;updateAutoplay();});track.addEventListener('focusout',e=>{if(!track.contains(e.relatedTarget)){focused=false;updateAutoplay();}});
    document.addEventListener('visibilitychange',updateAutoplay);reducedMotion.addEventListener('change',()=>{if(reducedMotion.matches)state.paused=true;updateAutoplay();});
    new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;updateAutoplay();}).observe(section);
    section.querySelector('.feed-pdf').addEventListener('click',()=>{
      const frame=document.createElement('iframe');
      frame.title=`Imprimir ${title}`;
      frame.style.cssText='position:fixed;width:0;height:0;border:0;';
      frame.onload=()=>{
        frame.contentWindow.addEventListener('afterprint',()=>frame.remove(),{once:true});
        frame.contentWindow.focus();
        frame.contentWindow.print();
      };
      frame.srcdoc=`<!doctype html><html lang="pt"><head><title>Niposom — ${title}</title><style>@page{size:A4 landscape;margin:12mm}body{font:11px Arial;color:#172d44}h1{color:#e50015;font-size:22px}table{border-collapse:collapse;width:100%}th,td{padding:7px;border:1px solid #ccd5dd;text-align:left;overflow-wrap:anywhere}th{background:#edf2f7}tr{break-inside:avoid}thead{display:table-header-group}</style></head><body><h1>Niposom — ${title}</h1><p>${esc(state.category)} · ${filtered().length} produtos</p><table><thead><tr>${['Marca','Ref.','SKU','Modelo','EAN','Descrição','Preço'].map(v=>`<th>${v}</th>`).join('')}</tr></thead><tbody>${filtered().map(p=>`<tr>${[p.brand,productInternalRef(p),p.sku,productModel(p),p.ean,p.title,p.price].map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></body></html>`;
      document.body.append(frame);
    });
    section.querySelector('.feed-export').addEventListener('click',()=>{
      const rows=[['Marca','Ref.','SKU','Modelo','EAN','Descrição','Preço'],...filtered().map(p=>[p.brand,productInternalRef(p),p.sku,productModel(p),p.ean,p.title,p.price])];
      const csv='\ufeff'+rows.map(row=>row.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\r\n');
      const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=`niposom-${key}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    });render();
  });
  function revealCatalog(){document.body.classList.add('is-catalog-search');}
  document.querySelectorAll('form[role="search"]').forEach(f=>f.addEventListener('submit',revealCatalog,true));
  document.addEventListener('click',e=>{
    const a=e.target.closest('a');
    if(a && !root.contains(a) && (a.hash==='#produtos'||a.closest('.explore-families')))revealCatalog();
  },true);
  if(location.hash==='#produtos')revealCatalog();
})();
