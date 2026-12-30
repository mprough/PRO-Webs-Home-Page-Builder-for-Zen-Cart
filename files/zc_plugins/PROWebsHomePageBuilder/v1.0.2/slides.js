function pwHomeStyles(scope){
  for(const el of scope.querySelectorAll('[data-pwh-style]')){
    for(const rule of el.dataset.pwhStyle.split(';')){
      const i=rule.indexOf(':');
      if(i>0)el.style.setProperty(rule.slice(0,i),rule.slice(i+1));
    }
  }
}
function pwHomeSlides(){
document.querySelectorAll('.pwh-slider:not([data-ready])').forEach(root=>{
  root.dataset.ready=1;
  const slides=[...root.children], nav=document.createElement('nav');
  if(slides.length<2)return;
  let current=0,timer;
  nav.setAttribute('aria-label',root.dataset.controls);
  root.append(nav);
  function show(i){
    current=i;
    slides.forEach((el,j)=>{
      el.hidden=j!==i;
      nav.children[j].setAttribute('aria-current',String(j===i));
    });
  }
  function add(label,action){
    const b=document.createElement('button');
    b.type='button'; b.textContent=label; b.onclick=action; nav.append(b);
    return b;
  }
  slides.forEach((s,i)=>add(i+1,()=>show(i)).setAttribute('aria-label',root.dataset.slide+' '+(i+1)));
  show(0);
  if(+root.dataset.delay){
    // Explicit Play overrides the current hover, not future visits.
    let resumeHere=false;
    root.addEventListener('mouseleave',()=>{resumeHere=false});
    function toggle(event){
      if(timer){clearInterval(timer);timer=null;button.textContent=root.dataset.play;}
      else {
        resumeHere=!!event && root.matches(':hover');
        timer=setInterval(()=>{
          if(!root.isConnected){clearInterval(timer);return}
          if(!root.closest('body.preview #canvas') && !resumeHere && root.matches(':hover'))return;
          if(root.contains(document.activeElement) && document.activeElement!==button)return;
          show((current+1)%slides.length);
        },root.dataset.delay*1000);
        button.textContent=root.dataset.pause;
      }
    }
    const button=add(root.dataset.play,toggle);
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)toggle();
  }
});
}

if(!document.getElementById('pw-config')){
  pwHomeStyles(document);
  pwHomeSlides();
}
