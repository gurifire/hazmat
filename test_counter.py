"""앱 관제 오비트 카운터: 집계되는지, 막히거나 늦어도 앱이 그대로 동작하는지. 사용: python3 test_counter.py <track.js 경로>"""
import sys,json,time
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent;track=Path(sys.argv[1]).read_text();bad=[]
def ok(n,v):print('PASS' if v else 'FAIL',n);bad.append(n) if not v else None
with sync_playwright() as p:
    b=p.chromium.launch()
    for pc,mode in [(x,m) for x in (False,True) for m in ('정상','차단','응답 없음','서버 오류')]:
        c=b.new_context(service_workers='block');g=c.new_page();sent=[];errs=[];csp=[]
        g.on('pageerror',lambda e:errs.append(str(e)));g.on('console',lambda m:csp.append(m.text) if 'Content Security Policy' in m.text else None)
        def h(r):
            u=r.request.url
            if u.startswith('file:'):return r.continue_()
            if 'firebasedatabase' in u:
                if pc and mode=='차단':return r.abort()
                if pc and mode=='응답 없음':return None
                if r.request.method=='OPTIONS':return r.fulfill(status=200,headers={'access-control-allow-origin':'*','access-control-allow-methods':'PATCH','access-control-allow-headers':'content-type'})
                sent.append(r.request.post_data);return r.fulfill(status=500 if mode=='서버 오류' else 200,headers={'access-control-allow-origin':'*'},body='{}')
            if u.endswith('/orbit/track.js'):
                if mode=='차단':return r.abort()
                if mode=='응답 없음':return None
                return r.fulfill(content_type='text/javascript',body=track)
            f=root/u.split('?')[0].replace('https://gurifire.github.io/hazmat/','')
            f=root/'index.html' if f==root else f
            return r.fulfill(path=str(f)) if f.is_file() else r.fulfill(status=404)
        c.route('**/*',h);t=time.time();g.goto(next(root.glob('위험물어봐_V*.html')).as_uri() if pc else 'https://gurifire.github.io/hazmat/',wait_until='commit');g.wait_for_selector('main .btn');dt=time.time()-t
        g.evaluate("newCase('enforce')");g.select_option('[data-field=disposition]','과태료');g.select_option('[data-field=violation]','f4');g.select_option('[data-field=degree]','2')
        g.wait_for_timeout(2500);ok(f'{"PC 파일" if pc else "웹"} {mode}: 앱 동작·오류 없음 ({dt:.1f}초)','350만원' in g.inner_text('#penaltyBox') and not errs and not csp and dt<5)
        if mode in('정상','서버 오류'):ok(f'{"PC 파일" if pc else "웹"} {mode}: 방문 1건 전송, 입력 내용 없음',len(sent)==1 and ('apps/hazmat~pc/v' if pc else 'apps/hazmat/v') in sent[0] and ('"apps/hazmat/v' not in sent[0] if pc else True) and all(k.split('/')[0] in('apps','daily','live') for k in json.loads(sent[0])) and '과태료' not in sent[0])
        else:ok(f'{"PC 파일" if pc else "웹"} {mode}: 전송 없음',not sent)
        if pc and mode=='정상':
            g.reload();g.wait_for_timeout(2500);k=[json.loads(x) for x in sent];ok('PC 파일 재방문: 방문만 늘고 기기 수는 그대로',len(k)==2 and 'apps/hazmat~pc/u' in k[0] and 'apps/hazmat~pc/u' not in k[1] and 'apps/hazmat~pc/v' in k[1] and [x for x in k[0] if x.startswith('live')]==[x for x in k[1] if x.startswith('live')])
        c.close()
    b.close()
sys.exit(bool(bad))
