'use strict';
const config=JSON.parse(document.getElementById('pw-config').textContent);
const $=id=>document.getElementById(id), copy=x=>JSON.parse(JSON.stringify(x));
const panel=$('settings'), canvas=$('canvas'), back=[], forward=[];
let blocks=config.blocks,index=0,slide=0,styleTab=false,preview=false,dirty=false,seq=0,drag,tick;
const escapeHtml=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const newSlide=()=>({heading:'New collection',button:'Shop Now',image:'',link:'',alt:''});
let active=blocks, destination=null;
function normalize(list){
  for(const b of list){
    if(b.type==='Columns'&&!b.lanes){
      b.lanes=[b.text,b.right].map(text=>text?[{type:'Text',text}]:[]);
      delete b.text;delete b.right;
    }
  }
  return list;
}
normalize(blocks);normalize(config.live);
function weight(b){return 1+(b.lanes?.flat().length||0)}
function hasRoom(b){
  if(blocks.reduce((sum,x)=>sum+weight(x),0)+weight(b)<=60)return true;
  alert('Limit 60 blocks including column contents.');return false;
}
function listFor(el){
  const lane=el.parentElement.closest('.pwh-lane');
  return lane?lane.list:blocks;
}
function create(type){
  const b={type,padding:0};
  if(type==='Slider') Object.assign(b,{slides:[newSlide()],seconds:5,auto:true});
  if(type==='Text') b.text='Your text here';
  if(type==='Columns') b.lanes=[[],[]];
  if(type==='Button') b.button='Shop Now';
  if(type==='Spacer') b.height=32;
  if(config.types.indexOf(type)>=6) Object.assign(b,{heading:type==='Featured'?'Featured Products':type,columns:3,count:3,prices:true});
  return b;
}
const previewSeed=Math.floor(Math.random()*1000000000);
async function request(action,file){
  const fd=new FormData();
  for(const [k,v] of Object.entries({action,securityToken:config.token,rev:config.rev,lang:config.lang,
    layout:btoa(Array.from(new TextEncoder().encode(JSON.stringify(blocks)),x=>String.fromCharCode(x)).join(''))}))fd.append(k,v);
  if(action==='render')fd.append('previewSeed',previewSeed);
  if(file)fd.append('photo',file);
  // A tab opened during a language switch must not switch the session back on every save.
  const endpoint=new URL(location.href);
  endpoint.searchParams.delete('language');
  const res=await fetch(endpoint,{method:'POST',body:fd});
  if(!res.ok||!res.headers.get('content-type')?.includes('application/json')) throw Error('Check your admin session and upload limits.');
  const data=await res.json();
  if(data.error)throw Error(data.error);
  return data;
}
function record(){
  back.push(copy(blocks));if(back.length>60)back.shift();
  forward.length=0;dirty=true;
}
function select(i,list=blocks){
  destination=null;active=list;
  if(!list.length && list!==blocks){
    i=blocks.findIndex(b=>b.lanes?.includes(list));active=blocks;
  }
  index=Math.max(0,Math.min(active.length-1,i));slide=0;styleTab=false;
  inspect();draw();
}
function change(fn,i=index,list=active){record();fn();select(i,list)}
function travel(from,to){
  if(!from.length)return;
  to.push(blocks);blocks=from.pop();dirty=true;select(index);
}
$('undo').onclick=()=>travel(back,forward);
$('redo').onclick=()=>travel(forward,back);
function historyOptions(){
  $('history').innerHTML='<option value="">Load into editor...</option><option value="live">Published layout</option>'+
    config.history.map((r,i)=>'<option value="'+i+'">'+escapeHtml(r.when)+' (#'+(config.rev-i-1)+')</option>').join('');
}
$('history').onchange=e=>{
  const key=e.target.value;e.target.value='';
  if(key!=='') {record();blocks=normalize(copy(key==='live'?config.live:config.history[key].blocks));select(0)}
};
for(const action of ['publish','draft','reset'])$(action).onclick=async()=>{
  if(action==='publish'){
    const warnings=[];
    let headings=0;
    function check(list){
      for(const b of list){
        if(b.lanes)b.lanes.forEach(check);
        if(b.mainHeading&&!b.hideHeading&&String(b.heading||'').trim())headings++;
        for(const [index,item] of (b.slides||[b]).entries()){
          const link=String(item.link||'').trim();
          if(item.button&&(!link||link.startsWith('//')||(/[\\:\x00-\x1f]/.test(link)&&!/^https?:\/\/[^/ ]+/i.test(link))))
            warnings.push(b.type==='Slider'
              ? 'Slide '+(index+1)+' has button text but no valid destination URL. Only the button will be hidden.'
              : 'This button has no valid destination URL and will be hidden.');
          if(b.type==='Image'&&link&&!String(item.alt||'').trim())
            warnings.push('Add alternative text to the linked image to describe its destination.');
        }
      }
    }
    check(blocks);
    if(headings>1)warnings.push('More than one page heading (H1) selected.');
    if(warnings.length&&!confirm([...new Set(warnings)].join('\n')+'\nPublish anyway?'))return;
  }
  if(action!=='draft'&&!confirm(action==='reset'?'Restore the original storefront homepage and save this draft?':'Publish this layout to the storefront?'))return;
  const sent=JSON.stringify(blocks);
  try{
    const data=await request(action);
    Object.assign(config,data);normalize(config.live);dirty=sent!==JSON.stringify(blocks);historyOptions();draw();
  }catch(e){alert(e.message)}
};
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=''}};
const icons=['M4 7V4H20V7M12 4V20M8 20H16','M3 3H21V21H3ZM3 17L10 10L15 15L18 12L21 15M16 7H17V8H16Z','M6 5H18V17H6ZM3 8L1 11L3 14M21 8L23 11L21 14M10 20H14','M18 13V5H3V17H12M14 12L21 15L18 17L21 21L19 22L16 18L14 20Z','M3 3H21V21H3ZM9 3V21M15 3V21','M4 2H20M4 22H20M12 5V19M8 9L12 5L16 9M8 15L12 19L16 15','M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z','M2 3H12L22 13L13 22L2 11ZM7 7H8V8H7Z','M12 1L15 5L21 4L20 10L23 13L19 16L19 21L14 20L11 23L8 19L3 20L4 15L1 11L5 8L5 3L10 5ZM8 12H16M12 8V16','M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z'];
const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
function add(type,list=destination||blocks,i=list.length){
  if(type==='Columns'&&list!==blocks)return alert('Add column rows at page level.');
  const block=create(type);if(!hasRoom(block))return;
  change(()=>list.splice(i,0,block),i,list);
}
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
  if(canvas.inert)return null;
  const lane=e.target.closest('.pwh-lane');
  const list=lane?lane.list:blocks;
  if(lane && (drag.type==='Columns'||drag.source?.[drag.from]?.type==='Columns'))return null;
  const el=e.target.closest('.pwh');
  if(!el || (lane && el.parentElement!==lane)){
    if(lane)lane.classList.add('before');
    return {list,i:list.length};
  }
  const rect=el.getBoundingClientRect(),after=e.clientY>rect.top+rect.height/2;
  el.classList.add(after?'after':'before');
  return {list,i:+el.dataset.block+Number(after)};
}
$('paper').ondragover=e=>{
  if(preview||!drag||drag.slide!==undefined)return;
  clearMarker();if(target(e))e.preventDefault();
};
$('paper').ondrop=e=>{
  if(preview||!drag||drag.slide!==undefined)return;
  e.preventDefault();const place=target(e);clearMarker();
  const data=drag;drag=null;if(!place)return;
  let {list,i}=place;
  if(data.type)return add(data.type,list,i);
  const {source,from}=data;
  if(source===list&&from<i)i--;
  change(()=>list.splice(i,0,source.splice(from,1)[0]),i,list);
};
$('search').oninput=palette;
$('add').onclick=()=>{destination=null;document.querySelectorAll('.waiting').forEach(el=>el.classList.remove('waiting'));$('search').value='';palette();$('search').focus()};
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
  if(preview||canvas.inert)return;
  const el=e.target.closest('.pwh');if(!el)return;
  const lane=e.target.closest('.pwh-lane');
  if(lane && el.parentElement!==lane){
    document.querySelectorAll('.waiting').forEach(x=>x.classList.remove('waiting'));
    lane.classList.add('waiting');destination=lane.list;
    $('search').value='';palette();$('search').focus();return;
  }
  const list=listFor(el),i=+el.dataset.block;
  switch(e.target.dataset.cmd){
    case 'copy':if(hasRoom(list[i]))change(()=>list.splice(i+1,0,copy(list[i])),i+1,list);break;
    case 'delete':change(()=>list.splice(i,1),i,list);break;
    case 'up':case 'down':{
      const j=i+(e.target.dataset.cmd==='up'?-1:1);
      if(list[j])change(()=>list.splice(j,0,list.splice(i,1)[0]),j,list);
      break;
    }
    default: select(i,list);
  }
};
function draw(wait=0){
  if(!wait){canvas.inert=true;drag=null}
  const id=++seq;clearTimeout(tick);
  $('status').textContent=dirty?'Unsaved':config.live.length&&JSON.stringify(blocks)===JSON.stringify(config.live)?'Published':'Draft';
  $('undo').disabled=!back.length;$('redo').disabled=!forward.length;
  tick=setTimeout(async()=>{
    try{
      const data=await request('render');if(id!==seq)return;
      canvas.innerHTML=data.html||'<div class="empty">Drag a block here or choose one on the left.</div>';
      pwHomeStyles(canvas);
      canvas.inert=false;
      if(preview){pwHomeSlides();return}
      canvas.querySelectorAll('.pwh-lane').forEach(lane=>{
        const row=+lane.closest('.pwh').dataset.block;
        lane.list=blocks[row].lanes[+lane.dataset.lane];
        const plus=document.createElement('button');
        plus.textContent='+ Drop block here';plus.className='lane-add';
        plus.title='Click then choose a block, or drop one here';
        lane.append(plus);
      });
      canvas.querySelectorAll('.pwh').forEach(el=>{
        const list=listFor(el),i=+el.dataset.block,b=list[i];
        el.draggable=true;
        el.ondragstart=e=>{e.stopPropagation();startDrag(e,{source:list,from:i})};
        if(i!==index||active!==list)return;
        el.classList.add('selected');
        if(b.slides)el.querySelectorAll('.pwh-slide').forEach((s,j)=>s.hidden=j!==slide);
        const tools=document.createElement('div');tools.className='handles';tools.draggable=true;

        tools.innerHTML='&#10303; '+(b.type==='Slider'?'Image Slider':b.type)+' <button data-cmd="up" title="Move up">&#8593;</button><button data-cmd="down" title="Move down">&#8595;</button><button data-cmd="copy" title="Duplicate">&#10697;</button><button data-cmd="delete" title="Delete">&#10005;</button>';
        el.append(tools);
      });
    }catch(e){if(id===seq)canvas.textContent=e.message}
  },wait);
}
// Keep edits local to the row. Only valid, complete percentages reach the renderer.
function widthControls(row){
  const n=row.lanes.length;
  const presets={
    2:['25/75','33/67','40/60','60/40','67/33','75/25'],
    3:['25/50/25','50/25/25','25/25/50','20/60/20','33/34/33'],
    4:['40/20/20/20','20/20/20/40','15/35/35/15'],
    5:['10/20/40/20/10','10/15/50/15/10'],
    6:['10/15/25/25/15/10','10/10/30/30/10/10']
  };
  const label=document.createElement('label'),pick=document.createElement('select');
  label.textContent='Column widths';
  pick.setAttribute('aria-label','Column widths');
  pick.add(new Option('Equal widths','equal'));
  for(const key of presets[n])pick.add(new Option(key.split('/').join('% / ')+'%',key));
  pick.add(new Option('Custom percentages','custom'));
  const key=row.widths?.join('/');
  pick.value=!key?'equal':presets[n].includes(key)?key:'custom';
  const initial=()=>Array.from({length:n},(_,i)=>Math.round(100*(i+1)/n)-Math.round(100*i/n));
  pick.onchange=()=>change(()=>{
    if(pick.value==='equal')delete row.widths;
    else row.widths=pick.value==='custom'?(row.widths||initial()):pick.value.split('/').map(Number);
  });
  label.append(pick);panel.append(label);
  const fields=[],bar=document.createElement('div');
  bar.className='width-bar';bar.setAttribute('aria-hidden','true');panel.append(bar);
  function paint(){
    const values=row.widths||Array(n).fill(100/n);
    bar.replaceChildren(...values.map((v,i)=>{
      const el=document.createElement('span');el.style.flex=String(v);
      el.textContent=i+1;return el;
    }));
    fields.forEach((el,i)=>el.value=Number(values[i].toFixed(2)));
  }
  function setWidth(i){
    const values=row.widths?.slice()||initial();
    const raw=fields[i].valueAsNumber;
    if(!Number.isFinite(raw)){paint();return}
    const next=Math.max(1,Math.min(101-n,Math.round(raw)));
    let delta=next-values[i];
    if(!delta){paint();return}
    record();
    // Balance against the last other column first, keeping earlier edits stable.
    for(let j=n-1;j>=0 && delta!==0;j--){
      if(j===i)continue;
      const take=Math.min(values[j]-1,delta);
      values[j]-=take;delta-=take;
    }
    values[i]=next;
    row.widths=values;
    const key=values.join('/');
    pick.value=presets[n].includes(key)?key:'custom';
    paint();draw();
  }
  for(let i=0;i<n;i++){
    const label=document.createElement('label'),el=document.createElement('input');
    label.textContent='Column '+(i+1)+' (%)';label.className='width-field';
    el.type='number';el.min=1;el.max=101-n;el.step=1;
    el.onchange=()=>setWidth(i);
    el.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();el.blur()}};
    fields.push(el);label.append(el);panel.append(label);
  }
  paint();
  panel.insertAdjacentHTML('beforeend','<p>Enter whole percentages. The last other column adjusts first to keep the total at 100%. Changing the column count resets widths to equal. Narrow screens stack the columns.</p>');
}
function inspect(){
  panel.replaceChildren();const b=active[index];if(!b){panel.textContent='Select a block to edit its settings.';return}
  panel.innerHTML='<b>'+(b.type==='Slider'?'Image Slider':b.type)+'</b><div class="tabs"><button>Content</button><button>Style</button></div>';
  panel.querySelectorAll('button').forEach((btn,i)=>{btn.classList.toggle('chosen',!!i===styleTab);btn.onclick=()=>{styleTab=!!i;inspect()}});
  function field(title,key,type='text',obj=b){
    const label=document.createElement('label');label.textContent=title;
    const el=document.createElement(type==='area'?'textarea':Array.isArray(type)?'select':'input');
    el.setAttribute('aria-label',title);
    if(Array.isArray(type))type.forEach(x=>el.add(new Option(x,x)));
    else if(type!=='area')el.type=type;
    if(type==='checkbox')el.checked=!!obj[key];
    else el.value=obj[key]??(type==='color'?(key==='color'?'#112033':'#ffffff'):Array.isArray(type)?type[0]:'');
    const range=type==='number' && {
      padding:[0,100],height:[0,500],seconds:[2,60],count:[1,24],
      columns:[1,6],radius:[0,100],borderWidth:[1,16]
    }[key];
    if(range)[el.min,el.max]=range;
    let saved=false;
    el.oninput=()=>{
      if(range && el.value!==''){
        el.value=Math.max(+el.min,Math.min(+el.max,Math.trunc(el.valueAsNumber)));
      }
      if(!saved){record();saved=true}dirty=true;obj[key]=type==='checkbox'?el.checked:el.value;if(key==='heading'&&b.slides)panel.querySelector('.slideRow.chosen span').textContent=el.value;draw(800)};
    el.onblur=()=>saved=false;label.append(el);panel.append(label);return el;
  }
  if(styleTab){
    const hasButton=b.type==='Button'||b.type==='Slider';
    const group=title=>{const h=document.createElement('h3');h.textContent=title;panel.append(h)};
    if(hasButton)group('Block');
    field(hasButton?'Block text color':'Text color','color','color');field(hasButton?'Block background':'Background','background','color');field('Padding (px)','padding','number');
    field('Alignment','align',['center','left','right']);
    const grid='count' in b;
    function number(label,key,min,max){
      const el=field(label,key,'number');el.min=min;el.max=max;el.value=b[key]??min;
    }
    function color(label,key,value){
      const el=field(label,key,'color');el.value=b[key]??value;
    }
    group(hasButton?'Block border':'Border');
    field('Border style','border',['none','solid','dashed','dotted','double']);
    number('Width (px)','borderWidth',1,16);
    color('Border color','borderColor','#cbd4e1');
    number('Corner radius (px)','radius',0,100);
    if(grid)field('Border each item instead','cardBorder','checkbox');
    if(!hasButton){
      group('Link hover');
      const enableLinks=field('Customize link hover','linkHover','checkbox');
      color('Hover text color','hoverColor','#0757b7');
      field('Underline links','underline','checkbox');
      field('Fade linked images','imageFade','checkbox');
      const enableFill=field('Use hover background','hoverFill','checkbox');
      color('Hover background','hoverBackground','#e7f0ff');
      const linkControls=[...panel.querySelectorAll('input')];
      for(const input of linkControls.slice(linkControls.indexOf(enableLinks)+1)){
        input.addEventListener('input',()=>{
          b.linkHover=enableLinks.checked=true;
          if(input===linkControls.at(-1))b.hoverFill=enableFill.checked=true;
        });
      }

    }
    group(hasButton?'Block hover':'Box hover');
    field('Effect','effect',['none','bump','lift','shadow','glow']);
    if(grid)field('Animate each item instead','cardEffect','checkbox');
    panel.insertAdjacentHTML('beforeend','<p>Use Preview to try the effects. Motion respects reduced motion preferences.</p>');
    if(hasButton){
      group(b.type==='Slider'?'Button colors (all slides)':'Button colors');
      color('Button background','buttonBackground','#003849');
      color('Button text color','buttonColor','#ffffff');
      color('Button hover background','buttonHoverBackground',b.linkHover&&b.hoverFill?(b.hoverBackground||'#e7f0ff'):(b.buttonBackground||'#003849'));
      color('Button hover text color','buttonHoverColor',b.linkHover?(b.hoverColor||'#0757b7'):(b.buttonColor||'#ffffff'));
      field('Underline on hover','underline','checkbox');
    }
    return;
  }
  if(active!==blocks){
    const parent=document.createElement('button');parent.textContent='Edit column row';
    parent.onclick=()=>select(blocks.findIndex(row=>row.lanes?.includes(active)));
    panel.append(parent);
  }
  if(b.lanes){
    const label=document.createElement('label'),count=document.createElement('select');
    label.textContent='Number of columns';
    count.setAttribute('aria-label','Number of columns');
    for(let n=1;n<=6;n++)count.add(new Option(n,n));
    count.value=b.lanes.length;
    count.onchange=()=>{
      const n=+count.value;
      change(()=>{
        delete b.widths;
        while(b.lanes.length<n)b.lanes.push([]);
        const moved=b.lanes.splice(n).flat();
        b.lanes[n-1].push(...moved);
      });
    };
    label.append(count);panel.append(label);
    if(b.lanes.length>1)widthControls(b);
    panel.insertAdjacentHTML('beforeend','<p>Drag blocks into each column or click a drop area and choose a block. Reducing the count moves extra blocks into the last remaining column.</p>');
    return;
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
  if(b.type==='Text'||'heading' in item){
    const title=field('Heading','heading','text',item);
    const toggle=field('Hide heading','hideHeading','checkbox',item);
    if(!b.slides)field('Use as page heading (H1)','mainHeading','checkbox',item);
    title.disabled=toggle.checked;
    toggle.onchange=()=>title.disabled=toggle.checked;
  }
  if('text' in b)field('Text','text','area');
  if('right' in b)field('Right column','right','area');
  if('button' in item)field('Button text','button','text',item);
  if(b.slides||b.type==='Image'){
    const url=field('Image URL or store path','image','text',item);
    const upload=document.createElement('input');upload.type='file';upload.accept='image/jpeg,image/png,image/webp';
    upload.onchange=async()=>{
      if(!upload.files[0])return;
      const controls=[$('publish'),$('draft'),$('reset'),$('undo'),$('redo'),$('preview')];
      const states=controls.map(btn=>btn.disabled);
      controls.forEach(btn=>btn.disabled=true);
      document.querySelector('main').inert=true;
      try{
        const data=await request('upload',upload.files[0]);
        record();item.image=data.image;
      }catch(e){alert(e.message)}
      finally{
        document.querySelector('main').inert=false;
        controls.forEach((btn,i)=>btn.disabled=states[i]);inspect();draw();
      }
    };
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
