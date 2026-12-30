function pwHomeSlides(){
document.querySelectorAll('.pwh-slider:not([data-ready])').forEach(root=>{
  root.dataset.ready=1;
  const slides=[...root.children], nav=document.createElement('nav');
  if(slides.length<2)return;
  let current=0,timer;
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
  slides.forEach((s,i)=>add(i+1,()=>show(i)));
  show(0);
  if(+root.dataset.delay){
    function toggle(){
      if(timer){clearInterval(timer);timer=null;button.textContent='Play';}
      else {
        timer=setInterval(()=>{if(!root.isConnected){clearInterval(timer);return}if(!root.matches(':hover,:focus-within'))show((current+1)%slides.length)},root.dataset.delay*1000);
        button.textContent='Pause';
      }
    }
    const button=add('Play',toggle);
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)toggle();
  }
});
}
