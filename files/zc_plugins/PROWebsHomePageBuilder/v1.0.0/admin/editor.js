'use strict';
const $=id=>document.getElementById(id), copy=x=>JSON.parse(JSON.stringify(x));
const panel=$('settings'), canvas=$('canvas'), back=[], forward=[];
let blocks=config.blocks,index=0,slide=0,styleTab=false,preview=false,dirty=false,seq=0,drag,tick;
const escapeHtml=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const newSlide=()=>({heading:'New collection',button:'Shop Now',image:'',link:'',alt:''});
function create(type){
  const b={type,padding:0};
  if(type==='Slider') Object.assign(b,{slides:[newSlide()],seconds:5,auto:true});
  if(type==='Text'||type==='Columns') b.text='Your text here';
  if(type==='Columns') b.right='Second column';
  if(type==='Button') b.button='Shop Now';
  if(type==='Spacer') b.height=32;
  if(config.types.indexOf(type)>=6) Object.assign(b,{heading:type==='Featured'?'Featured Products':type,columns:3,count:3,prices:true});
  return b;
}
async function request(action,file){
  const fd=new FormData();
  for(const [k,v] of Object.entries({action,securityToken:config.token,rev:config.rev,lang:config.lang,
    layout:btoa(Array.from(new TextEncoder().encode(JSON.stringify(blocks)),x=>String.fromCharCode(x)).join(''))}))fd.append(k,v);
  if(file)fd.append('photo',file);
  const res=await fetch(location.href,{method:'POST',body:fd});
  if(!res.ok||!res.headers.get('content-type')?.includes('application/json')) throw Error('Check your admin session and upload limits.');
  const data=await res.json();
  if(data.error)throw Error(data.error);
  return data;
}
function record(){
  back.push(copy(blocks));if(back.length>60)back.shift();
  forward.length=0;dirty=true;
}
function select(i){
  index=Math.max(0,Math.min(blocks.length-1,i));slide=0;styleTab=false;
  inspect();draw();
}
function change(fn,i=index){record();fn();select(i)}
function travel(from,to){
  if(!from.length)return;
  to.push(blocks);blocks=from.pop();dirty=true;select(index);
}
$('undo').onclick=()=>travel(back,forward);
$('redo').onclick=()=>travel(forward,back);
function historyOptions(){
  $('history').innerHTML='<option value="">Load into editor...</option><option value="live">Published layout</option>'+
    config.history.map((r,i)=>'<option value="'+i+'">'+r.when+' (#'+(config.rev-i-1)+')</option>').join('');
}
$('history').onchange=e=>{
  const key=e.target.value;e.target.value='';
  if(key!=='') change(()=>blocks=copy(key==='live'?config.live:config.history[key].blocks),0);
};
for(const action of ['publish','draft','reset'])$(action).onclick=async()=>{
  if(action!=='draft'&&!confirm(action==='reset'?'Restore the original storefront homepage and save this draft?':'Publish this layout to the storefront?'))return;
  const sent=JSON.stringify(blocks);
  try{
    const data=await request(action);
    Object.assign(config,data);dirty=sent!==JSON.stringify(blocks);historyOptions();draw();
  }catch(e){alert(e.message)}
};
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=''}};
const icons=['M4 7V4H20V7M12 4V20M8 20H16','M3 3H21V21H3ZM3 17L10 10L15 15L18 12L21 15M16 7H17V8H16Z','M6 5H18V17H6ZM3 8L1 11L3 14M21 8L23 11L21 14M10 20H14','M18 13V5H3V17H12M14 12L21 15L18 17L21 21L19 22L16 18L14 20Z','M3 3H21V21H3ZM9 3V21M15 3V21','M4 2H20M4 22H20M12 5V19M8 9L12 5L16 9M8 15L12 19L16 15','M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z','M2 3H12L22 13L13 22L2 11ZM7 7H8V8H7Z','M12 1L15 5L21 4L20 10L23 13L19 16L19 21L14 20L11 23L8 19L3 20L4 15L1 11L5 8L5 3L10 5ZM8 12H16M12 8V16','M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z'];
const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
function add(type,i=blocks.length){if(blocks.length>=60)return alert('Limit 60 blocks.');change(()=>blocks.splice(i,0,create(type)),i)}
function palette(){
  $('tiles').replaceChildren();
  for(const [label,start,end] of [['Basic',0,6],['Zen Cart',6,10]]){
    const group=document.createElement('div');
    config.types.forEach((type,i)=>{
      if(i<start||i>=end||!type.toLowerCase().includes($('search').value.toLowerCase()))return;
      const btn=document.createElement('button');
      btn.innerHTML=icon(icons[i])+type;btn.draggable=true;
      btn.ondragstart=e=>startDrag(e,{type});btn.onclick=()=>add(type);group.append(btn);
    });
    if(group.children.length){const h=document.createElement('h3');h.textContent=label;$('tiles').append(h,group)}
  }
}
function startDrag(e,data){drag=data;e.dataTransfer.setData('text/plain','pw-home')}
document.ondragend=()=>{drag=null;clearMarker()};
function clearMarker(){document.querySelectorAll('.before,.after').forEach(n=>n.classList.remove('before','after'))}
function target(e){
  const el=e.target.closest('.pwh');
  if(!el)return blocks.length;
  const rect=el.getBoundingClientRect(),after=e.clientY>rect.top+rect.height/2;
  el.classList.add(after?'after':'before');return +el.dataset.block+Number(after);
}
$('paper').ondragover=e=>{if(!preview&&drag&&drag.slide===undefined){e.preventDefault();clearMarker();target(e)}};
$('paper').ondrop=e=>{
  if(preview||!drag||drag.slide!==undefined)return;
  e.preventDefault();let i=target(e);clearMarker();
  if(drag.type)add(drag.type,i);
  else {const from=drag.from;if(from<i)i--;change(()=>blocks.splice(i,0,blocks.splice(from,1)[0]),i)}
};
$('search').oninput=palette;
$('add').onclick=()=>{$('search').value='';palette();$('search').focus()};
for(const [label,size,path] of [['Desktop','100%','M2 3H22V17H2ZM12 17V21M7 21H17'],['Tablet','768px','M4 2H20V22H4ZM11 19H13'],['Mobile','375px','M6 2H18V22H6ZM11 19H13']]){
  const b=document.createElement('button');b.title=label;b.innerHTML=icon(path);
  b.onclick=()=>{$('paper').style.width=size;for(const x of $('devices').children)x.classList.toggle('active',x===b)};
  $('devices').append(b);if(label==='Desktop')b.click();
}
$('preview').onclick=()=>{
  preview=!preview;document.body.classList.toggle('preview',preview);
  $('preview').textContent=preview?'Edit':'Preview';draw();
};
canvas.onclick=e=>{
  if(e.target.closest('a'))e.preventDefault();
  if(preview)return;
  const el=e.target.closest('.pwh');if(!el)return;
  const i=+el.dataset.block;
  switch(e.target.dataset.cmd){
    case 'copy':change(()=>blocks.splice(i+1,0,copy(blocks[i])),i+1);break;
    case 'delete':change(()=>blocks.splice(i,1),i);break;
    case 'up':case 'down':{
      const j=i+(e.target.dataset.cmd==='up'?-1:1);
      if(blocks[j])change(()=>blocks.splice(j,0,blocks.splice(i,1)[0]),j);
      break;
    }
    default: select(i);
  }
};
function draw(wait=0){
  const id=++seq;clearTimeout(tick);
  $('status').textContent=dirty?'Unsaved':config.live.length&&JSON.stringify(blocks)===JSON.stringify(config.live)?'Published':'Draft';
  $('undo').disabled=!back.length;$('redo').disabled=!forward.length;
  tick=setTimeout(async()=>{
    try{
      const data=await request('render');if(id!==seq)return;
      canvas.innerHTML=data.html||'<div class="empty">Drag a block here or choose one on the left.</div>';
      if(preview){pwHomeSlides();return}
      canvas.querySelectorAll('.pwh').forEach(el=>{
        const i=+el.dataset.block,b=blocks[i];
        el.draggable=true;
        el.ondragstart=e=>{if(!e.target.closest('.handles'))startDrag(e,{from:i})};
        if(i!==index)return;
        el.classList.add('selected');
        if(b.slides)el.querySelectorAll('.pwh-slide').forEach((s,j)=>s.hidden=j!==slide);
        const tools=document.createElement('div');tools.className='handles';tools.draggable=true;
        tools.ondragstart=e=>startDrag(e,{from:i});
        tools.innerHTML='&#10303; '+(b.type==='Slider'?'Image Slider':b.type)+' <button data-cmd="up" title="Move up">&#8593;</button><button data-cmd="down" title="Move down">&#8595;</button><button data-cmd="copy" title="Duplicate">&#10697;</button><button data-cmd="delete" title="Delete">&#10005;</button>';
        el.append(tools);
      });
    }catch(e){if(id===seq)canvas.textContent=e.message}
  },wait);
}
function inspect(){
  panel.replaceChildren();const b=blocks[index];if(!b){panel.textContent='Select a block to edit its settings.';return}
  panel.innerHTML='<b>'+(b.type==='Slider'?'Image Slider':b.type)+'</b><div class="tabs"><button>Content</button><button>Style</button></div>';
  panel.querySelectorAll('button').forEach((btn,i)=>{btn.classList.toggle('chosen',!!i===styleTab);btn.onclick=()=>{styleTab=!!i;inspect()}});
  function field(title,key,type='text',obj=b){
    const label=document.createElement('label');label.textContent=title;
    const el=document.createElement(type==='area'?'textarea':Array.isArray(type)?'select':'input');
    if(Array.isArray(type))type.forEach(x=>el.add(new Option(x,x)));
    else if(type!=='area')el.type=type;
    if(type==='checkbox')el.checked=!!obj[key];
    else el.value=obj[key]??(type==='color'?(key==='color'?'#112033':'#ffffff'):Array.isArray(type)?type[0]:'');
    let saved=false;
    el.oninput=()=>{if(!saved){record();saved=true}dirty=true;obj[key]=type==='checkbox'?el.checked:el.value;if(key==='heading'&&b.slides)panel.querySelector('.slideRow.chosen span').textContent=el.value;draw(180)};
    el.onblur=()=>saved=false;label.append(el);panel.append(label);return el;
  }
  if(styleTab){
    field('Text color','color','color');field('Background','background','color');field('Padding (px)','padding','number');
    field('Alignment','align',['center','left','right']);return;
  }
  let item=b;
  if(b.slides){
    panel.insertAdjacentHTML('beforeend','<h3>Slides</h3>');
    b.slides.forEach((s,j)=>{
      const row=document.createElement('div');row.className='slideRow'+(slide===j?' chosen':'');row.draggable=true;
      row.innerHTML='&#10303; <span>'+escapeHtml(s.heading||'Slide '+(j+1))+'</span><button title="Remove slide">&#10005;</button>';
      if(s.image&&/^(https?:\/\/|images\/)/i.test(s.image)){
        const img=new Image();img.src=s.image.startsWith('images/')?config.base+s.image:s.image;row.prepend(img);
      }
      row.ondragstart=e=>startDrag(e,{slide:j});
      row.ondragover=e=>e.preventDefault();
      row.ondrop=e=>{e.preventDefault();if(drag?.slide!==undefined){record();b.slides.splice(j,0,b.slides.splice(drag.slide,1)[0]);slide=j;inspect();draw()}};
      row.onclick=()=>{slide=j;inspect();draw()};
      row.querySelector('button').disabled=b.slides.length===1;
      row.querySelector('button').onclick=e=>{e.stopPropagation();change(()=>b.slides.splice(j,1))};
      panel.append(row);
    });
    const plus=document.createElement('button');plus.textContent='+ Add slide';plus.disabled=b.slides.length>=20;
    plus.onclick=()=>{record();slide=b.slides.push(newSlide())-1;inspect();draw()};panel.append(plus);item=b.slides[slide];
  }
  if(b.type==='Text'||'heading' in item)field('Heading','heading','text',item);
  if('text' in b)field(b.type==='Columns'?'Left column':'Text','text','area');
  if('right' in b)field('Right column','right','area');
  if('button' in item)field('Button text','button','text',item);
  if(b.slides||b.type==='Image'){
    const url=field('Image URL or store path','image','text',item);
    const upload=document.createElement('input');upload.type='file';upload.accept='image/jpeg,image/png,image/webp';
    upload.onchange=async()=>{if(upload.files[0])try{upload.disabled=true;$('publish').disabled=$('draft').disabled=true;const data=await request('upload',upload.files[0]);url.value=data.image;url.oninput()}catch(e){alert(e.message)}finally{upload.disabled=false;$('publish').disabled=$('draft').disabled=false;inspect()}};
    panel.append(upload);field('Alternative text','alt','text',item);
  }
  if(b.slides||['Image','Button'].includes(b.type)){
    const input=field('Link','link','text',item),list=document.createElement('select');
    list.add(new Option('Select category...',''));
    config.categories.forEach(([id,name])=>list.add(new Option(name+' (#'+id+')','index.php?main_page=index&cPath='+id)));
    list.onchange=()=>{input.value=list.value;input.oninput()};panel.append(list);
  }
  if(b.slides){field('Autoplay','auto','checkbox');field('Slide duration (seconds)','seconds','number')}
  if('count' in b){field('Items (1-24)','count','number');field('Columns (1-6)','columns','number');if(b.type!=='Categories')field('Show prices on storefront','prices','checkbox')}
  if('height' in b)field('Height (px)','height','number');
}
palette();historyOptions();select(0);
