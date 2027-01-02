from pathlib import Path
import re,base64,hashlib,json
p=Path(__file__).parent
web=(p/'index.html').read_text();s=next(p.glob('위험물어봐_V*.html')).read_text()  # s: PC용 파일, web: 웹 첫 화면
r=[]
def test(n,b):r.append({'name':n,'pass':bool(b)})
scripts=re.findall(r'<script>(.*?)</script>',s,re.S)
h=lambda v:"'sha256-"+base64.b64encode(hashlib.sha256(v.encode()).digest()).decode()+"'"
T='https://gurifire.github.io/orbit/track.js';DB='https://orbit-f48fe-default-rtdb.asia-southeast1.firebasedatabase.app/_orbit.json'
webscripts=re.findall(r'<script>(.*?)</script>',web,re.S)
test('스크립트 해시 CSP 허용(앱 5개, PC 카운터 1개)',len(scripts)==6 and all(h(v) in s for v in scripts) and webscripts==scripts[:5] and all(h(v) in web for v in webscripts))
test('연결 주소는 앱 주소와 오비트 집계 저장소뿐',all(f"connect-src 'self' https://gurifire.github.io {DB};" in x for x in (s,web)))
test('PC용 파일: 외부 코드 없음',not re.search(r'<script[^>]+src=|<link[^>]+href="(?!data:)',s,re.I))
pics=re.search(r'<script type="application/json" id="manualPics">(.*?)</script>',s).group(1)
test('PC용 파일은 설명서 그림을 모두 품고 있음',len(json.loads(pics))==len(list((p/'manual/shots').glob('*.webp')))>=16)
test('웹 첫 화면: PC 파일과 카운터·설명서 그림만 다름',re.findall(r'<script[^>]+src="([^"]+)"',web)==[T] and web.replace(' '+T+';',' '+h(scripts[5])+';').replace('<script async src="'+T+'"></script>','<script>'+scripts[5]+'</script>').replace('id="manualPics">{}<','id="manualPics">'+pics+'<')==s)
test('별도 임의 폰트·웹폰트 없음','@font-face' not in s and 'Desk Serif KR' not in s and 'Noto Sans KR' in s and 'Noto Serif KR' in s)
test('소스와 배포본 일치',(p/'src/criteria.js').read_text() in scripts[1] and (p/'src/deadline.js').read_text() in scripts[1])
def lum(h):
 v=[int(h[i:i+2],16)/255 for i in (1,3,5)]
 return sum(a*b for a,b in zip([.2126,.7152,.0722],[x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4 for x in v]))
pairs=[('ink','paper'),('muted','paper'),('blue','paper'),('hero-ink','hero-bg'),('hero-ink','hero-end'),('button-ink','blue'),('hero-btn-ink','hero-btn'),('good','soft'),('warn','soft'),('bad','soft')]
count=0
for name,vals in re.findall(r'\[data-theme="d01"\]\[data-appearance="(dark|light)"\]\{([^}]+)\}',s):
 c=dict(re.findall(r'--([\w-]+):([^;]+);',vals))
 if len(c)<10:continue
 count+=1
 for a,b in pairs:
  x,y=sorted([lum(c[a]),lum(c[b])]);contrast=(y+.05)/(x+.05)
  test(f'{name} {a}/{b} {contrast:.2f}:1',contrast>=4.5)
test('D01 어두운·밝은 화면 토큰',count==2)
o={'passed':sum(x['pass'] for x in r),'total':len(r),'results':r}
(p/'design-test-results.json').write_text(json.dumps(o,ensure_ascii=False,indent=2))
print(o['passed'],'/',o['total'])
assert o['passed']==o['total']
