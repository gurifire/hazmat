from pathlib import Path
from hashlib import sha256
from base64 import b64encode
import json,subprocess
root=Path(__file__).resolve().parent
src=root/'src';design=root/'design'
ds=json.loads(subprocess.check_output(['node','-e',f"console.log(JSON.stringify(require({json.dumps(str(design/'motion.js'))}).MOTION_DESIGNS))"],text=True))
palettes={
'dark':['#101113','#191c20','#f2efea','#b9bdc2','#e8c789','#282a2e','#32363b','#9ed8ba','#f1c487','#ff9c9d','#221e16','#e8c789','#231f19',12,'dark'],
'light':['#f6f3ed','#fffdf8','#29251f','#625b51','#825a25','#eee8dc','#d9d0c0','#306343','#845019','#982c37','#ffffff','#825a25','#ffffff',12,'light']}
art={'dark':dict(bg='#101113',end='#26221c',ink='#faf2df'),'light':dict(bg='#faf6ec',end='#eae1d1',ink='#29241e')}
tokens=[]
for mode,p in palettes.items():
 bg,paper,ink,muted,blue,soft,line,good,warn,bad,bi,hb,hi,r,scheme=p
 d=art[mode]
 values={'bg':bg,'paper':paper,'ink':ink,'muted':muted,'blue':blue,'deep':blue,'soft':soft,'line':line,'good':good,'warn':warn,'bad':bad,'button-ink':bi,'hero-bg':d['bg'],'hero-end':d['end'],'hero-ink':d['ink'],'hero-btn':hb,'hero-btn-ink':hi,'radius':f'{r}px','shadow':'0 3px 18px #0000000c' if scheme=='light' else '0 4px 16px #00000025','shadow-hover':'0 7px 24px #00000018' if scheme=='light' else '0 8px 24px #00000040'}
 tokens.append('[data-theme="d01"][data-appearance="'+mode+'"]{'+''.join('--'+k+':'+v+';' for k,v in values.items())+'color-scheme:'+scheme+'}')
style=(src/'style.css').read_text()+'\n'+'\n'.join(tokens)+'\n'+(design/'live.css').read_text()
d=ds[0];areas=' '.join('"'+r+'"' for r in d['areas']);cols=' '.join('minmax(0,'+str(c)+'fr)' for c in d['cols']);layout=d['layout']
style+=f'\n@media(min-width:1060px){{body[data-layout="{layout}"] .desk{{grid-template-columns:{cols};grid-template-areas:{areas}}}}}'
data='\n'.join((src/x).read_text() for x in ['materials.js','lawbase.js','data.js','lawdata.js','lawtext.js','lawtext-law.js','lawtext-ord.js','lawtext-more.js','deadline.js','criteria.js','needs.js','hints.js','penalty.js','mix.js','minor.js','xlsx.js','compare.js','hwpx.js','inspect.js','guide-text.js','guide-text2.js','guide.js','guide-flow.js','work-flow.js','manual.js','lawfind.js'])
meta=json.loads((root/'app.json').read_text());FILE=meta['name'].replace(' ','_')+'_V'+meta['version']+'.html'
assert f"APP_VERSION='{meta['version']}'" in (src/'data.js').read_text(),'app.json과 src/data.js의 버전이 다릅니다'
lf=root/'hazmat-law.json';law=json.loads(lf.read_text()) if lf.exists() else None
ups=json.loads((src/'updates.json').read_text())
if law and (law.get('app'),law.get('updates'))!=(meta['version'],ups):law['app']=meta['version'];law['updates']=ups;lf.write_text(json.dumps(law,ensure_ascii=False,indent=1))
man=root/'manual';short=lambda f:json.dumps(json.loads((man/f).read_text()),ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
from urllib.parse import quote
for k,v in {'/*__MANUAL__*/{parts:[],quick:[]}':short('content.json'),'/*__MANUAL_POS__*/{}':short('shots.json'),'/*__MANUAL_PPT__*/':meta['url']+'manual/'+quote(meta['name']+'_사용설명서.pptx')}.items():
 assert data.count(k)==1,k;data=data.replace(k,v)
# 점검 자료가 있을 때만 내장
data=data.replace('/*__UPDATES__*/[]',json.dumps(ups,ensure_ascii=False).replace('</','<\\/'))
data=data.replace('/*__LAW_EMBED__*/null',json.dumps(law,ensure_ascii=False).replace('</','<\\/'))
app=(src/'app.js').read_text().replace('/*__LAW_REMOTE__*/',meta['url']+'hazmat-law.json');motion=(design/'motion.js').read_text();studio=(design/'live.js').read_text()+'\n'+(design/'strip.js').read_text()+'\n'+(design/'nav.js').read_text()+'\n'+(design/'install.js').read_text().replace('{{QR}}',(design/'qr.svg').read_text().strip())+'\n'+(design/'updates.js').read_text()
TOK={'{{NAME}}':meta['name'],'{{SHORT}}':meta['short_name'],'{{TAGLINE}}':meta['tagline'],'{{VERSION}}':meta['version'],'{{URL}}':meta['url'],'{{FILE}}':FILE}
def fill(s):
 for k,v in TOK.items():s=s.replace(k,v)
 return s
studio=fill(studio)+"\ndocument.documentElement.classList.remove('boot','lt');";html=fill((src/'index.template.html').read_text())
for key,content in [('/*__STYLE__*/',style),('/*__DATA__*/',data),('/*__APP__*/',app)]:
 assert html.count(key)==1;html=html.replace(key,content)
logo=(root/'icons/logo.svg').read_text()
for k,v in {'<!--LOGO-->':logo,'<!--ICON_SVG-->':'data:image/svg+xml;base64,'+b64encode(logo.encode()).decode(),'<!--ICON_PNG-->':'data:image/png;base64,'+b64encode((root/'icons/icon-180.png').read_bytes()).decode()}.items():
 assert html.count(k)==(2 if k=='<!--LOGO-->' else 1);html=html.replace(k,v)
html=html.replace('</body>','<script>'+motion+'</script>\n<script>'+studio+'</script>\n</body>')
boot=(design/'boot.js').read_text();assert html.count('/*__BOOT__*/')==1;html=html.replace('/*__BOOT__*/',boot)
hashes=['sha256-'+b64encode(sha256(x.encode()).digest()).decode() for x in (boot,data,app,motion,studio)]
html=html.replace("script-src 'unsafe-inline'","script-src "+" ".join("'"+h+"'" for h in hashes))
for f in root.glob('위험물*_V*.html'):f.unlink()  # 이전 버전 배포 파일은 남기지 않는다(git 기록에 있음)
# 앱 관제 오비트 이용자 카운터: 웹 첫 화면은 오비트 track.js, PC용 파일은 design/counter.js를 쓴다. 허용 주소는 아래 두 곳뿐이다.
TRACK='https://gurifire.github.io/orbit/track.js';TRACK_DB='https://orbit-f48fe-default-rtdb.asia-southeast1.firebasedatabase.app/_orbit.json'
def counter(page,allow,tag):
 for a,b in [("; style-src 'unsafe-inline'",' '+allow+"; style-src 'unsafe-inline'"),("connect-src 'self' https://gurifire.github.io;","connect-src 'self' https://gurifire.github.io "+TRACK_DB+";"),('\n</body>','\n<!-- 앱 관제 오비트 이용자 카운터 (개인정보 없음, 실패해도 앱 동작 영향 없음) -->\n'+tag+'\n</body>')]:
  assert page.count(a)==1,a;page=page.replace(a,b)
 return page
pc=(design/'counter.js').read_text().replace('{{TRACK_DB}}',TRACK_DB)
pics=json.dumps({f.stem:'data:image/webp;base64,'+b64encode(f.read_bytes()).decode() for f in sorted((man/'shots').glob('*.webp'))})
assert html.count('/*__PICS__*/{}')==1
out=root/FILE;out.write_text(counter(html.replace('/*__PICS__*/{}',pics),"'sha256-"+b64encode(sha256(pc.encode()).digest()).decode()+"'",'<script>'+pc+'</script>'))
(root/'design/palette.json').write_text(json.dumps(palettes,ensure_ascii=False,indent=2))
(root/'index.html').write_text(counter(html.replace('/*__PICS__*/{}','{}'),TRACK,'<script async src="'+TRACK+'"></script>'))  # GitHub Pages 첫 화면
print(out, out.stat().st_size)
(root/'sw.js').write_text(fill((src/'sw.template.js').read_text()))
(root/'app.webmanifest').write_text(json.dumps({'id':'./','name':meta['name'],'short_name':meta['short_name'],'description':meta['tagline'],'lang':'ko','start_url':'./','scope':'./','display':'standalone','related_applications':[{'platform':'webapp','url':meta['url']+'app.webmanifest'}],'background_color':'#101113','theme_color':'#101113','icons':[{'src':f'icons/icon-{n}.png','sizes':f'{n}x{n}','type':'image/png','purpose':p} for n in (192,512) for p in ('any','maskable')]},ensure_ascii=False,indent=1))
