import os,json,base64,subprocess,shlex,re
from html.parser import HTMLParser
php=shlex.split(os.getenv('HP_PHP','php'))
def run(*args,data=None):
 p=subprocess.run(php+['tests/test.php',*args],input=data,text=True,capture_output=True)
 if p.returncode or p.stderr:raise RuntimeError(p.stdout[:900]+p.stderr[:900])
 return p.stdout
def post(action,blocks,rev=0,lang=1,**kw):
 payload=dict(action=action,layout=base64.b64encode(json.dumps(blocks).encode()).decode(),rev=str(rev),lang=lang,sessionLang=lang,securityToken='fixture')
 payload.update(kw)
 return json.loads(run('post',version,data=json.dumps(payload)))
text=[dict(type='Text',text='Café 🦆 & "quoted"')]
draft=[dict(type='Text',text='private draft')]
image=dict(type='Image',image='images/demo.png',link='shop',alt='')
cols=dict(type='Columns',lanes=[[image],[dict(type='Spacer',height=55)]],widths=[25,75])
slider=dict(type='Slider',slides=[dict(image='images/slide.png',button='Missing URL'),dict(button='Valid button',link='shop')])
grid=dict(type='Featured',count=24,columns=4)
page=text+[cols,slider,grid,dict(type='Button',button='Empty URL')]
class Images(HTMLParser):
 def handle_starttag(self,tag,attrs):
  if tag=='img':self.images.append(dict(attrs))
for mode in ['fresh','legacy']:
 print(run(mode).strip())
 version=mode
 a=post('publish',text)
 assert a['rev']==1 and a['live']==text
 b=post('draft',draft,1)
 assert b['live']==text and b['history'][0]['blocks']==text
 assert post('publish',draft,lang=2)['live']==draft
 if mode=='legacy':print(run('upgrade').strip())
 version='fresh'
 assert 'private draft' not in run('store')
 for invalid in [[],[dict(type='Text',padding=9999999999)],text*61,[dict(type='Text',text='a'*120001)],[dict(type='Slider',slides=[{}]*21)],[dict(cols,widths=[40,40])],[dict(type='Unknown')]]:
  assert 'error' in post('publish',invalid,2)
 for kw in [dict(securityToken='stale'),dict(sessionLang=2),dict(layout='bad-base64')]:
  assert 'error' in post('publish',page,2,**kw)
 assert 'error' in post('publish',page,1)
 assert 'error' in post('upload',[],2)
 assert post('publish',page,2)['live']==page
 html=run('store')
 assert 'Café 🦆 &amp;' in html and 'href="shop"><img' in html
 assert 'Missing URL' not in html and 'Empty URL' not in html and 'Valid button' in html
 assert html.index('</style>')<html.index('<section') and '{height:55px}' in html and 'minmax(0,25fr)' in html
 assert 'Item 187' not in html and html.count('class="pwh-card"')==16
 parser=Images();parser.images=[];parser.feed(html)
 name='Sample of <5m Product Typetest'
 assert any(i.get('title')==name and i.get('alt')=='(image for) '+name and i.get('loading')=='lazy' for i in parser.images)
 assert '<strong>Sample of &lt;5m Product Typetest</strong>' in html
 def preview(seed,padding):
  result=post('render',[dict(grid,padding=padding),grid],3,previewSeed=seed)['html']
  return re.findall('<strong>(.*?)</strong>',result)
 names=preview(7,0)
 assert len(names)==32 and names[:16]!=names[16:] and names==preview(7,32) and names!=preview(25,0)
 for typ in ['Specials','New Products']:
  assert post('render',[dict(grid,type=typ)])['html'].count('class="pwh-card"')==16
 for rev in range(3,13):
  data=post('draft',draft,rev)
  assert data['rev']==rev+1 and data['live']==page
 assert len(data['history'])==8
 assert post('reset',draft,13)['live']==[]
 assert not run('store','reset')
 assert post('publish',page,14)['rev']==15
 print(run('reinstall').strip())
 assert 'Sample of &lt;5m' in run('store')
 print('PASS',os.environ['ZEN_CART_ROOT'].split('/')[-1],mode)
