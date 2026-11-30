(() => {
 const tabs=[...document.querySelectorAll('[data-map-view]')],panel=document.getElementById('almanac-world-panel'),north=document.getElementById('almanac-north-america-panel');
 if(!panel||!north)return;
 let view='north-america',slugs=null;
 const boxes={world:'0 0 360 180',australia:'288 96 50 46',europe:'155 18 67 38'};
 function render(){
  const world=view!=='north-america';north.hidden=world;panel.hidden=!world;
  document.querySelectorAll('.almanac-map-instructions,.almanac-map-footer,.almanac-status-row,.almanac-pan-legend').forEach(el=>el.hidden=world);
  tabs.forEach(t=>{const active=t.dataset.mapView===view;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;});
  if(!world){window.dispatchEvent(new Event('resize'));return;}
  panel.setAttribute('aria-labelledby','map-tab-'+view);panel.querySelector('svg').setAttribute('viewBox',boxes[view]);
  panel.querySelector('svg').setAttribute('aria-label',tabs.find(t=>t.dataset.mapView===view).textContent+' prospecting creators');
  let count=0;
  panel.querySelectorAll('[data-world-creator]').forEach(el=>{const show=(view==='world'||el.dataset.worldArea===view)&&(!slugs||slugs.has(el.dataset.worldCreator));el.hidden=!show;if(el.tagName.toLowerCase()==='a')el.style.display=show?'':'none';if(show&&el.tagName==='LI')count++;});
  document.getElementById('world-map-status').textContent=count?count+' matching creators. Select a marker or a name below for their profile.':'No mapped creators match this view and your filters. Try All regions or the World view.';
 }
 tabs.forEach((t,i)=>{t.addEventListener('click',()=>{view=t.dataset.mapView;render();});t.addEventListener('keydown',e=>{let n;if(e.key==='ArrowRight')n=(i+1)%tabs.length;else if(e.key==='ArrowLeft')n=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=tabs.length-1;else return;e.preventDefault();tabs[n].focus();tabs[n].click();});});
 window.addEventListener('gold-trails:map-filters',e=>{slugs=new Set(e.detail.slugs);render();});
 render();
})();
