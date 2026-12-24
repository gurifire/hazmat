"""앱 안에서 여는 조문(src/lawtext-law.js)을 만든다. 사용: python3 make_lawtext.py <법령 마크다운 폴더(L.md, E.md …)>
법령 마크다운은 공개 저장소 legalize-kr(법제처 국가법령정보 공동활용 자료)에서 받는다. law_snapshots 원문과 글자가 다르면 만들지 않는다."""
import json,re,sys
from pathlib import Path
root=Path(__file__).resolve().parent;src=Path(sys.argv[1])
S={p.name.split('-')[0]:json.loads(p.read_text()) for p in (root/'law_snapshots').glob('*.json')}
refs=json.loads((root/'law-refs.json').read_text());EXTRA={'Q':['제16조','제17조','제18조','제19조','제20조','제21조','제24조'],'QE':['제5조'],'J':['제245조의10']}
flat=lambda s:re.sub(r'[\s"\'“”‘’]','',s).replace('ㆍ','·')
def articles(md):
    md=re.split(r'\n## 부칙|\n# 부칙|\n#+ 부칙',md.split('---',2)[2])[0];out={}
    for m in re.finditer(r'^#{2,6} (제\d+조(?:의\d+)?)(?: \(([^\n]*)\))?[^\n]*\n(.*?)(?=^#{1,6} |\Z)',md,re.M|re.S):
        L=[re.sub(r'\s*<(?:개정|신설|본조신설|전문개정|제목개정)[^>]*>','',re.sub(r'\*\*|\\','',l)).strip() for l in m.group(3).split('\n')]
        L=[l for l in L if l and not re.match(r'^\[(?:전문개정|본조신설|제목개정|종전|제\d+조)',l)]
        out[m.group(1)]=(m.group(1)+(f'({m.group(2)})' if m.group(2) else ''),L)
    return out
T={};bad=[]
for k in ['L','E','R','A','B','C','M','ME','Q','QE','J']:
    md=(src/(k+'.md')).read_text();A=articles(md);want=EXTRA.get(k) or [a for a in refs[k] if a.startswith('제')];T[k]={}
    ver=re.search(r'시행일자: (\S+)',md).group(1)
    for a in want:
        if a not in A:bad.append((k,a,'없음'));continue
        t,L=A[a];T[k][a]=t+'\n'+'\n'.join(L).replace('ㆍ','·')
        if k in S:
            x,y=flat(T[k][a]),flat(S[k][a]['x'])
            if x!=y:
                i=next((i for i,(p,q) in enumerate(zip(x,y)) if p!=q),min(len(x),len(y)));bad.append((k,a,x[max(0,i-15):i+45],'|',y[max(0,i-15):i+45]))
    print(k,ver,len(T[k]),sum(map(len,T[k].values())))
for b in bad:print('다름',*b)
if not bad or '--force' in sys.argv:
    q=lambda s:'`'+s.replace('\\','\\\\').replace('`','\\`').replace('${','\\${')+'`'
    (root/'src/lawtext-law.js').write_text('/* make_lawtext.py가 만든 파일. 직접 고치지 않는다. 개정 이력 표시(<개정 …>)는 뺐다. */\nObject.assign(LAW_TEXT,{\n'+',\n'.join(k+':{\n'+',\n'.join(f"'{a}':{q(v)}" for a,v in d.items())+'\n}' for k,d in T.items())+'\n});\n')
