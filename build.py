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
data='\n'.join((src/x).read_text() for x in ['materials.js','lawbase.js','data.js','lawdata.js','deadline.js','criteria.js'])
lf=root/'hazmat-law.json';law=json.loads(lf.read_text()) if lf.exists() else None  # 점검 자료가 있을 때만 내장
data=data.replace('/*__LAW_EMBED__*/null',json.dumps(law,ensure_ascii=False).replace('</','<\\/'))
app=(src/'app.js').read_text().replace('/*__LAW_REMOTE__*/','https://gurifire.github.io/hazmat/hazmat-law.json');motion=(design/'motion.js').read_text();studio=(design/'live.js').read_text()
html=(src/'index.template.html').read_text()
for key,content in [('/*__STYLE__*/',style),('/*__DATA__*/',data),('/*__APP__*/',app)]:
 assert html.count(key)==1;html=html.replace(key,content)
logo=(root/'icons/logo.svg').read_text()
for k,v in {'<!--LOGO-->':logo,'<!--ICON_SVG-->':'data:image/svg+xml;base64,'+b64encode(logo.encode()).decode(),'<!--ICON_PNG-->':'data:image/png;base64,'+b64encode((root/'icons/icon-180.png').read_bytes()).decode()}.items():
 assert html.count(k)==1;html=html.replace(k,v)
html=html.replace('</body>','<script>'+motion+'</script>\n<script>'+studio+'</script>\n</body>')
hashes=['sha256-'+b64encode(sha256(x.encode()).digest()).decode() for x in (data,app,motion,studio)]
html=html.replace("script-src 'unsafe-inline'","script-src "+" ".join("'"+h+"'" for h in hashes))
out=root/'위험물_검토도우미_V1.9.html';out.write_text(html)
(root/'design/palette.json').write_text(json.dumps(palettes,ensure_ascii=False,indent=2))
(root/'index.html').write_text(html)  # GitHub Pages 첫 화면
print(out, out.stat().st_size)
