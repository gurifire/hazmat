"""법령 개정 자동 반영 — 매일 GitHub Actions에서 실행한다.

1) 국가법령정보센터 Open API에서 앱 기준일 이후의 시행본(공포된 시행예정본 포함)을 모두 읽는다.
2) 앱이 참조하는 조문·별표·서식을 직전 시행본과 비교한다.
   auto    숫자만 바뀜 → 새 값과 시행일을 기록. 앱은 시행일부터 새 값으로 판정
   hold    판정에 쓰는 조문의 구조가 바뀜 → 앱은 시행일부터 해당 판정을 보류
   wording 숫자·조건어가 그대로인 문구 정비 → 알림만
   notice  판정에 직접 쓰지 않는 조문 → 알림과 확인 항목만
3) 결과를 hazmat-law.json에 저장한다. 하나라도 조회에 실패하면 기존 파일을 그대로 둔다.
자동 반영 조건: 앱 기준 시행본에서 읽은 숫자가 앱 값과 같아야 한다(읽기 규칙 검증).
인증값은 환경변수 LAW_API_OC로만 받고 저장·출력하지 않는다. 표준 라이브러리만 사용한다.
"""
import datetime as dt, difflib, html, json, os, re, sys, time, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(os.environ.get('HAZMAT_ROOT') or Path(__file__).resolve().parent)
OUT, STATUS, SNAP = ROOT/'hazmat-law.json', ROOT/'law-status.json', ROOT/'law_snapshots'
NAMES = {'L': '위험물안전관리법', 'E': '위험물안전관리법 시행령', 'R': '위험물안전관리법 시행규칙', 'N': '경기도 위험물안전관리 조례',
         'P': '위험물 예방행정 처리규정', 'A': '행정절차법', 'M': '민원 처리에 관한 법률', 'ME': '민원 처리에 관한 법률 시행령',
         'B': '행정기본법', 'C': '민법', 'Q': '질서위반행위규제법', 'QE': '질서위반행위규제법 시행령', 'J': '형사소송법'}
KIND = {'N': 'ordin', 'O': 'ordin', 'P': 'admrul'}
# 개정을 추적하지 않는 고정본: 체크리스트 숫자를 원문과 대조하려고 한 번만 받아 둔다.
FIXED = {'O': ('경기도 위험물안전관리 조례(종전)', {'ef': '2024-03-20', 'seq': '1914049'})}
# 구조가 바뀌면 자동 판정을 보류해야 하는 조문
LOGIC = {('L', p) for p in ('제5조', '제6조', '제10조', '제11조', '제11조의2', '제15조', '제17조', '제18조')} | \
        {('E', p) for p in ('제6조', '제8조', '제15조', '제16조', '제17조', '제18조', '별표 1')} | \
        {('R', p) for p in ('제64조', '제65조', '제70조', '제73조', '별표 24')} | {('M', '제19조'), ('ME', '제19조')} | \
        {('R', '서식 '+n) for n in ('1', '2', '16', '17', '19', '20', '22', '27', '28', '29', '29의2', '32', '39', '45')}
# 앱에 원문이 없지만 기한을 안내하는 조례. 시행 중인 본문에 그 문구가 있는지만 본다.
WATCH = [('경기도 청문실시에 관한 조례', '제4조', '20일전까지', '처분 흐름도와 청문 단계의 "청문 20일 전까지"')]
class Fail(Exception): pass

# ---------- 숫자 읽기 (공백을 모두 뺀 글자에서) ----------
N = r'(\d[\d,]*(?:백만|십만|천만|만|천|백)?)'
UNIT = {'백': 100, '천': 1000, '만': 10**4, '십만': 10**5, '백만': 10**6, '천만': 10**7}
def number(s):
    m = re.fullmatch(r'(\d[\d,]*)(백만|십만|천만|만|천|백)?', s)
    return int(m.group(1).replace(',', '')) * UNIT.get(m.group(2), 1)
RULES = {
 'prevent.1': N+'배이상의위험물을(?:취급|제조)하는제조소', 'prevent.8': N+'배이상의위험물을저장하는옥외저장소', 'prevent.2': N+'배이상의위험물을저장하는옥내저장소',
 'prevent.3': N+'배이상의위험물을저장하는옥외탱크저장소', 'prevent.13': N+'배이상의위험물을취급하는일반취급소', 'prevent.exMax': N+'배이하로취급하는일반취급소',
 'prevent.exLimited': '알코올류의취급량이지정수량의'+N+'배이하', 'evaluation': '②[^①③]*?지정수량의'+N+'배이상',
 'regular': N+'리터이상의옥외탱크저장소', 'techRatio': '지정수량의'+N+'배이상의위험물을취급하는제조소또는일반취급소', 'techTank': r'옥외탱크저장소\(저장용량이'+N+'리터이상',
 'tankGround': '용량이'+N+'리터이상', 'brigade': '일반취급소에서취급하는제4류위험물의최대수량의합이지정수량의'+N+'배이상', 'brigadeTank': '옥외탱크저장소에저장하는제4류위험물의최대수량이지정수량의'+N+'배이상',
 'temp': N+'일이내의기간', 'dl.0': '날의'+N+'일전까지', 'dl.1': '승계한날부터'+N+'일이내', 'dl.2': '폐지한날부터'+N+'일이내', 'dl.3': '날의'+N+'일전까지',
 'dl.4': '퇴직한날부터'+N+'일이내', 'dl.5': '선임한날부터'+N+'일이내', 'dl.6': '점검을한날부터'+N+'일이내',
}
def rule_for(key, base):
    if key in RULES: return RULES[key]
    if key.startswith('proc.'): return r'처리기(?:간\D{0,12})?'+N+'일'  # 서식 19처럼 칸 줄바꿈으로 "처리기1일간"이 되는 경우 포함
    if key == 'mat.54': return r'제6류.{0,80}?그밖에행정안전부령으로정하는것'+N+'킬로그램'  # 같은 이름이 여러 유에 있어 제6류로 한정
    if key == 'mat.55': return r'제4호의1에해당하는\D{0,20}?'+N+'킬로그램'
    if key.startswith('mat.'):
        name = base['label'].split(' · ', 1)[1].replace(' ', ''); unit = '킬로그램' if base['unit'] == 'kg' else '리터'
        m = re.match(r'(제\d석유류)(비?수용성액체)', name)
        if m: # 제n석유류 칸 하나에 비수용성·수용성 두 줄
            return m.group(1)+(r'\D{0,20}?비수용성액체' if m.group(2)[0] == '비' else r'\D{0,20}?비수용성액체'+N.replace('(', '(?:', 1)+r'리터\D{0,12}?수용성액체')+N+unit
        short = re.split(r'[(,]', name)[0]
        return r'\d\.'+re.escape(short)+r'(?![가-힣]*염류)(?:\([^)\d]{0,40}\)?)?(?:및알칼리토금속)?[^\d가-힣]{0,6}'+N+unit
    return None
def read(key, base, text):
    """(값, 숫자 위치). 못 찾거나 서로 다른 값이 잡히면 None"""
    pat = rule_for(key, base); found = {number(m.group(1)): m.start(1) for m in re.finditer(pat, text)} if pat else {}
    return next(iter(found.items())) if len(found) == 1 else None

# ---------- 조문 정리와 비교 ----------
def norm(s):
    s = html.unescape(html.unescape(s or ''))
    s = re.sub(r'<(?:개정|신설|본조신설|전문개정|제목개정|단서|종전|삭제|시행일)[^>]*>', '', s)
    s = re.sub(r'\[(?:본조신설|전문개정|제목개정|시행일|종전|본조)[^\]]*\]', '', s)
    s = re.sub(r'</?[a-zA-Z][^>]*>', '', s)  # 조례 표의 HTML 서식
    s = re.sub(r'[\u2500-\u257f]', '', s)
    s = re.sub(r'[ㆍ․・‧∙]', '·', s)
    s = re.sub(r'["\'“”‘’]', '', s)
    return re.sub(r'\s+', '', s)
CRIT = re.compile(r'\d[\d,]*(?:백만|십만|천만|만|천|백)?|이상|이하|초과|미만|이내|전까지|부터|다만|제외|한정|한한다|면제|않|아니|없|및|또는|모두|합|옥내탱크|옥외탱크|지하탱크|간이탱크|이동탱크|암반탱크|옥내저장소|옥외저장소|이송취급소|주유취급소|판매취급소|일반취급소|제조소|[가-하]\.')
def compare(law, part, old, new, keys, ok):
    """조문 하나의 변화 → (종류, {key: 새 값})"""
    if part.startswith('서식') and old == new == '': return 'notice', {}  # API가 서식 본문을 주지 않으면 비교할 수 없다
    if old == new: return None, {}
    logic = (law, part) in LOGIC or bool(keys)
    if old is None or new is None: return ('hold' if logic else 'notice'), {}
    if not logic: return 'notice', {}
    a, b = list(CRIT.finditer(old)), list(CRIT.finditer(new))
    mask = lambda t: '#' if t[0].isdigit() else t
    if [mask(x.group()) for x in a] != [mask(x.group()) for x in b]: return 'hold', {}
    if difflib.SequenceMatcher(None, re.sub(r'\d[\d,]*', '#', old), re.sub(r'\d[\d,]*', '#', new), autojunk=False).ratio() < .85: return 'hold', {}
    moved = {x.start() for x, y in zip(a, b) if x.group() != y.group()}
    if not moved: return 'wording', {}
    vals, covered = {}, set()
    for k, base in keys.items():
        if k not in ok: continue
        p, q = read(k, base, old), read(k, base, new)
        if not p or not q: continue
        covered.add(p[1])
        if p[0] != q[0]:
            if not .05 <= q[0]/base['v'] <= 20 or q[0] < 1: return 'hold', {}
            vals[k] = q[0]
    # 바뀐 숫자가 전부 앱이 아는 값이어야 자동 반영
    return ('auto', vals) if vals and moved <= covered else ('hold', {})

# ---------- Open API ----------
class Api:
    def __init__(self, oc): self.oc = oc
    def get(self, path, **p):
        url = 'https://www.law.go.kr/DRF/'+path+'?'+urllib.parse.urlencode({'OC': self.oc, 'type': 'XML', **p})
        for n in range(3):
            try:
                with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'HazmatReview-LawUpdate/1.0'}), timeout=60) as r: raw = r.read(30*1024*1024)
                break
            except Exception as e:
                if n == 2: raise Fail('연결 실패: '+type(e).__name__) from None
                time.sleep(5*(n+1))
        try: root = ET.fromstring(raw)
        except ET.ParseError: raise Fail('법령 응답 형식이 아님(인증값·승인·점검 여부 확인)') from None
        if root.tag.lower() in ('html', 'error', 'errors', 'response'): raise Fail('법령 응답이 아님(인증값·승인 확인)')
        return root
def ymd(s):
    s = re.sub(r'\D', '', s or ''); return s[:4]+'-'+s[4:6]+'-'+s[6:8] if len(s) == 8 else ''
FIELDS = {'law': ('eflaw', './/law', '법령명한글', '법령일련번호'), 'ordin': ('ordin', './/law', '자치법규명', '자치법규일련번호'), 'admrul': ('admrul', './/admrul', '행정규칙명', '행정규칙일련번호')}
def versions(api, k, full=None):
    target, row, name, seq = FIELDS['ordin' if full else KIND.get(k, 'law')]; full = full or NAMES[k]
    p = {'target': target, 'query': full, 'display': 100}
    if target == 'eflaw': p['sort'] = 'efdes'
    best = {}
    for r in api.get('lawSearch.do', **p).findall(row):
        if re.sub(r'\s', '', r.findtext(name) or '') != full.replace(' ', ''): continue
        v = {'ef': ymd(r.findtext('시행일자')), 'seq': (r.findtext(seq) or '').strip(), 'pub': ymd(r.findtext('공포일자') or r.findtext('발령일자')), 'no': (r.findtext('공포번호') or r.findtext('발령번호') or '').strip()}
        if v['ef'] and v['seq'] and (v['ef'] not in best or (v['pub'], int(v['seq'])) > (best[v['ef']]['pub'], int(best[v['ef']]['seq']))): best[v['ef']] = v
    if not best: raise Fail(full+': 목록에서 법령을 찾지 못함')
    return best
def tidy(lines):
    """신구대비표에 쓸 띄어쓰기가 살아 있는 조문. 첫 줄은 제목, 다음부터 항·호·목이 한 줄씩"""
    out = []
    for s in lines:
        s = html.unescape(html.unescape(s or ''))
        s = re.sub(r'<(?:개정|신설|본조신설|전문개정|제목개정|단서|종전|삭제|시행일)[^>]*>|\[(?:본조신설|전문개정|제목개정|시행일|종전|본조)[^\]]*\]|</?[a-zA-Z][^>]*>', '', s)
        s = re.sub(r'\n\s*(?=[①-⑮]|\d+(?:의\d+)?\. |[가-하]\. |\d+\) )', '\x00', s).replace('ㆍ', '·')
        out += [x for x in (re.sub(r'\s+', ' ', y).strip() for y in s.split('\x00')) if x]
    if out:
        m = re.match(r'(제\s*\d+\s*조(?:의\s*\d+)?\s*\([^)]*\))\s*(.+)', out[0])
        if m: out[:1] = [m.group(1), m.group(2)]
    return '\n'.join(out)[:20000]
def add_part(out, label, title, text, lines=None):
    if label not in out: out[label] = {'t': (title or '').strip()[:80], 'x': norm(text), **({'r': tidy(lines)} if lines else {})}
def text_of(e, skip=()): return ''.join(t for c in e.iter() if c.tag not in skip for t in (c.text or '',))
def parts_of(root, k):
    out = {}; kind = KIND.get(k, 'law')
    if kind == 'law':
        for a in root.iter('조문단위'):
            if (a.findtext('조문여부') or '').strip() == '전문': continue
            no, br = (a.findtext('조문번호') or '').strip(), (a.findtext('조문가지번호') or '').strip().lstrip('0')
            pieces = [a.findtext('조문내용') or '']+[x.text or '' for x in a.iter() if x.tag in ('항내용', '호내용', '목내용')]; body = ''.join(pieces)
            if no: add_part(out, '제'+no+'조'+('의'+br if br else ''), a.findtext('조문제목'), body, pieces)
        for b in root.iter('별표단위'):
            no, br = (b.findtext('별표번호') or '').strip().lstrip('0'), (b.findtext('별표가지번호') or '').strip().lstrip('0')
            cls = {'별표': '별표', '서식': '서식'}.get((b.findtext('별표구분') or '').strip())
            if no and cls: add_part(out, cls+' '+no+('의'+br if br else ''), b.findtext('별표제목'), b.findtext('별표내용'))
    else:
        nodes = [x for x in root.iter() if x.tag in ('조내용', '조문내용') and (x.text or '').strip()]
        for x in nodes:
            for seg in re.split(r'(?=^\s*제\s*\d+\s*조(?:의\s*\d+)?\s*\()', html.unescape(x.text), flags=re.M):
                m = re.match(r'\s*제\s*(\d+)\s*조(?:의\s*(\d+))?\s*\(([^)]*)\)', seg)
                if m: add_part(out, '제'+m.group(1)+'조'+('의'+m.group(2) if m.group(2) else ''), m.group(3), seg, [seg])
    if len(out) < 2: raise Fail((NAMES.get(k) or FIXED[k][0])+': 본문 조문을 읽지 못함')
    return out
def load_parts(api, k, v):
    """본문은 한 번 읽으면 저장해 둔다. 옛 시행본이 목록에서 빠져도 비교할 수 있다."""
    f = SNAP/(k+'-'+v['ef']+'-'+v['seq']+'.json')
    if f.exists(): return json.loads(f.read_text(encoding='utf-8'))
    kind = KIND.get(k, 'law')
    q = {'target': 'eflaw', 'MST': v['seq'], 'efYd': v['ef'].replace('-', '')} if kind == 'law' else {'target': 'ordin', 'MST': v['seq']} if kind == 'ordin' else {'target': 'admrul', 'ID': v['seq']}
    p = parts_of(api.get('lawService.do', **q), k); SNAP.mkdir(exist_ok=True)
    f.write_text(json.dumps(p, ensure_ascii=False, indent=0), encoding='utf-8'); return p
def saved_base(k, ef):
    f = sorted(SNAP.glob(k+'-'+ef+'-*.json')) if SNAP.exists() else []
    return json.loads(f[-1].read_text(encoding='utf-8')) if f else None

# 「법령 찾기」에서 쓰는 전체 원문. 앱 기준 시행본마다 한 번만 받아 띄어쓰기와 줄을 살려 둔다. 민법·형사소송법은 쓰는 조문만 앱에 있어 받지 않는다.
FULL = ('L', 'E', 'R', 'N', 'O', 'P', 'A', 'M', 'ME', 'B', 'Q', 'QE')
def full_of(root, k):
    out = {}; put = lambda no, br, cls, t, x: no and out.setdefault(cls.format(no+('의'+br if br else '')), {'t': (t or '').strip(), 'x': x})
    g = lambda e, tag: (e.findtext(tag) or '').strip()
    if KIND.get(k, 'law') == 'law':
        for a in root.iter('조문단위'):
            if g(a, '조문여부') == '전문': continue
            no, br = g(a, '조문번호'), g(a, '조문가지번호').lstrip('0')
            if no: out.setdefault('제'+no+'조'+('의'+br if br else ''), {'t': g(a, '조문제목'), 'x': [a.findtext('조문내용') or '']+[x.text or '' for x in a.iter() if x.tag in ('항내용', '호내용', '목내용')]})
    else:
        for i, x in enumerate(x for x in root.iter() if x.tag in ('조내용', '조문내용') and (x.text or '').strip()): out['본문 '+str(i)] = {'t': '', 'x': [x.text]}
    for b in root.iter('별표단위'):
        no, br = g(b, '별표번호').lstrip('0'), g(b, '별표가지번호').lstrip('0')
        if no: out.setdefault(g(b, '별표구분')+' '+no+('의'+br if br else ''), {'t': g(b, '별표제목'), 'x': [b.findtext('별표내용') or '']})
    for i, x in enumerate(x for x in root.iter('부칙내용') if (x.text or '').strip()): out['부칙 '+str(i)] = {'t': '', 'x': [x.text]}
    return out
def fetch_full(api, k, v):
    kind = KIND.get(k, 'law')
    q = {'target': 'eflaw', 'MST': v['seq'], 'efYd': v['ef'].replace('-', '')} if kind == 'law' else {'target': 'ordin', 'MST': v['seq']} if kind == 'ordin' else {'target': 'admrul', 'ID': v['seq']}
    out = full_of(api.get('lawService.do', **q), k)
    if len(out) < 2: raise Fail(k+' 전체 원문: 본문을 읽지 못함')
    return out
def save_full(api, base):
    d = SNAP/'full'; d.mkdir(parents=True, exist_ok=True)
    for k in FULL:
        fixed = FIXED.get(k); ef = fixed[1]['ef'] if fixed else base['dates'][k]; f = d/(k+'-'+ef+'.json')
        if f.exists(): continue
        v = fixed[1] if fixed else versions(api, k).get(ef)
        if not v: print(k+' 전체 원문: 앱 기준 시행본을 찾지 못함'); continue
        out = fetch_full(api, k, v)
        for old in d.glob(k+'-*.json'): old.unlink()
        f.write_text(json.dumps(out, ensure_ascii=False, indent=0), encoding='utf-8')
def law_texts(api, base, data):
    """앱 기준 시행본 뒤의 시행본(시행예정 포함)마다 달라진 글. 앱은 시행일부터 이 글을 보여 주고 찾는다."""
    import make_lawmore as M  # 원문을 읽기 좋게 바꾸는 규칙은 처음 만들 때와 같다
    out, d = [], SNAP/'full'/'next'
    for k in FULL:
        if k in FIXED or k not in M.ALL: continue
        prev = M.ALL[k][:2]; keep = set()
        for v in sorted((v for e, v in versions(api, k).items() if e > base['dates'][k]), key=lambda v: v['ef']):
            f = d/(k+'-'+v['ef']+'-'+v['seq']+'.json'); keep.add(f.name)
            if not f.exists(): d.mkdir(parents=True, exist_ok=True); f.write_text(json.dumps(fetch_full(api, k, v), ensure_ascii=False, indent=0), encoding='utf-8')
            cur = M.convert(k, json.loads(f.read_text(encoding='utf-8')))[:2]
            out.append({'law': k, 'ef': v['ef'], 'parts': M.differ(prev[0], cur[0]), 'forms': M.differ(prev[1], cur[1])}); prev = cur
        if d.exists():
            for f in d.glob(k+'-*.json'):
                if f.name not in keep: f.unlink()
    # 민법·형사소송법은 앱에서 쓰는 조문만 담으므로 개정 내역의 새 조문을 쓴다
    for k in NAMES:
        if k in FULL: continue
        for ef in data['versions'][k]:
            if ef > base['dates'][k]: out.append({'law': k, 'ef': ef, 'parts': {c['part']: c.get('new', '') for c in data['changes'] if c['law'] == k and c['ef'] == ef and (c.get('new') or c.get('gone'))}, 'forms': {}})
    return out

def app_version():
    f = ROOT/'app.json'; return json.loads(f.read_text(encoding='utf-8'))['version'] if f.exists() else ''
def app_updates():
    f = ROOT/'src/updates.json'; return json.loads(f.read_text(encoding='utf-8')) if f.exists() else []
def analyse(api, base, refs, today):
    data = {'schema': 1, 'checkedAt': today, 'app': app_version(), 'updates': app_updates(), 'versions': {}, 'values': [], 'changes': []}; notes = []
    for k in NAMES:
        b0 = base['dates'][k]; vs = versions(api, k); later = sorted((v for e, v in vs.items() if e > b0), key=lambda v: v['ef'])
        data['versions'][k] = sorted(e for e in vs if e >= b0) or [b0]
        keys = {x: y for x, y in base['values'].items() if y['law'] == k}
        prev = load_parts(api, k, vs[b0]) if b0 in vs else saved_base(k, b0)
        if prev is None:
            if later or b0 <= today: notes.append(f'{NAMES[k]}: 앱 기준 시행본({b0})을 찾지 못해 비교하지 못함')
            for v in later: data['changes'] += [{'law': k, 'part': p, 'title': '', 'ef': v['ef'], 'no': v['no'], 'kind': 'hold' if (k, p) in LOGIC else 'notice', 'keys': []} for p in refs.get(k, [])]
            continue
        ok = set()
        for x, y in keys.items():
            got = read(x, y, prev.get(y['part'], {}).get('x', ''))
            if got and got[0] == y['v']: ok.add(x)
            else: notes.append(f"{y['label']}({NAMES[k]} {y['part']}): 원문에서 읽은 값 {got[0] if got else '없음'}, 앱 값 {y['v']} — 자동 반영 대상에서 제외, 조문이 바뀌면 판정 보류")
        for p in refs.get(k, []):
            if (k, p) in LOGIC and not (prev.get(p) or {}).get('x'): notes.append(f'{NAMES[k]} {p}: 본문이 제공되지 않아 개정 비교 불가. 직접 확인 필요')
        held = set()
        for v in later:
            cur = load_parts(api, k, v)
            for p in refs.get(k, []):
                kind, vals = compare(k, p, (prev.get(p) or {}).get('x'), (cur.get(p) or {}).get('x'), {x: y for x, y in keys.items() if y['part'] == p}, ok)
                if not kind: continue
                if p in held and kind in ('auto', 'wording'): kind, vals = 'hold', {}
                if kind == 'hold': held.add(p)
                c = {'law': k, 'part': p, 'title': (cur.get(p) or prev.get(p))['t'], 'ef': v['ef'], 'no': v['no'], 'kind': kind, 'keys': sorted(vals)}
                # 신구대비표용 조문. 개정 전 글이 없으면(앱 기준본) 앱에 담긴 조문을 쓴다.
                for name, x in (('old', prev.get(p)), ('new', cur.get(p))):
                    if (x or {}).get('r'): c[name] = x['r']
                if not cur.get(p): c['gone'] = True
                data['changes'].append(c)
                data['values'] += [{'key': x, 'from': v['ef'], 'v': n} for x, n in sorted(vals.items())]
            prev = cur
    return data, notes

def watch(api, today):
    notes = []
    for name, part, words, where in WATCH:
        try:
            v = max((v for e, v in versions(api, '', name).items() if e <= today), key=lambda x: x['ef'])
            x = parts_of(api.get('lawService.do', target='ordin', MST=v['seq']), 'N').get(part, {}).get('x', '')
            if words not in x: notes.append(f'{name} {part}: 시행 중인 본문({v["ef"]})에 "{words}"이 없음. 앱의 {where} 확인 필요')
        except (Fail, ValueError) as e: print(name+' 확인 실패: '+str(e))
    return notes
def form_files(api, old, today):
    """시행 중인 시행규칙·시행령의 별표·서식 파일 번호(한글, PDF). 시행본이 같으면 다시 읽지 않는다."""
    files, of = {}, {}
    for k in ('R', 'E'):
        vs = [v for e, v in versions(api, k).items() if e <= today]
        if not vs: continue
        v = max(vs, key=lambda x: x['ef']); of[k] = v['seq']
        if (old.get('filesOf') or {}).get(k) == v['seq']:
            files.update({p: a for p, a in old.get('files', {}).items() if p.startswith(k+'|')}); continue
        for b in api.get('lawService.do', target='eflaw', MST=v['seq'], efYd=v['ef'].replace('-', '')).iter('별표단위'):
            no, br = (b.findtext('별표번호') or '').strip().lstrip('0'), (b.findtext('별표가지번호') or '').strip().lstrip('0')
            cls = (b.findtext('별표구분') or '').strip(); got = [0, 0]
            # 한 별표에 한글, PDF, 쪽별 이미지 링크가 함께 있다. 이미지(별표서식이미지파일링크)는 쓰지 않는다.
            for i, tag in enumerate(('별표서식파일링크', '별표서식PDF파일링크')):
                m = re.search(r'flSeq=(\d+)', b.findtext(tag) or '')
                if m: got[i] = int(m.group(1))
            key = k+'|'+cls+' '+no+('의'+br if br else '')
            if cls in ('별표', '서식') and no and any(got) and key not in files: files[key] = got
    return files, of
def load_base(): 
    t = (ROOT/'src'/'lawbase.js').read_text(encoding='utf-8'); return json.loads(t[t.index('{'):t.rindex('}')+1])
def main():
    oc = os.environ.get('LAW_API_OC', '').strip()
    if not oc: sys.exit('LAW_API_OC가 없습니다.')
    today = dt.datetime.now(dt.timezone(dt.timedelta(hours=9))).date().isoformat()
    base, refs = load_base(), json.loads((ROOT/'law-refs.json').read_text(encoding='utf-8'))
    try: data, notes = analyse(Api(oc), base, refs, today)
    except Fail as e: sys.exit('점검 실패, 기존 자료 유지: '+str(e))
    old = json.loads(OUT.read_text(encoding='utf-8')) if OUT.exists() else {}
    try: data['files'], data['filesOf'] = form_files(Api(oc), old, today)
    except Fail as e: data['files'], data['filesOf'] = old.get('files', {}), old.get('filesOf', {}); print('서식 파일 번호를 읽지 못해 기존 자료 유지: '+str(e))
    notes += watch(Api(oc), today)
    for k, (name, v) in FIXED.items():
        try: load_parts(Api(oc), k, v)
        except Fail as e: print(name+' 고정본을 받지 못함: '+str(e))
    try: save_full(Api(oc), base)
    except Fail as e: print('전체 원문을 받지 못함, 다음에 다시 시도: '+str(e))
    # 찾는 글은 판정과 따로 다룬다. 바꾸지 못하면 지난 자료를 그대로 두고 앱은 '최신 원문을 확인하라'고 알린다.
    try: data['texts'] = law_texts(Api(oc), base, data) if (ROOT/'make_lawmore.py').exists() else old.get('texts', [])
    except Exception as e: data['texts'] = old.get('texts', []); print('::warning::새 시행본의 찾기 글을 만들지 못해 기존 자료 유지: '+type(e).__name__+' '+str(e)[:200])
    strip = lambda d: {k: v for k, v in d.items() if k != 'checkedAt'}
    changed = strip(old) != strip(data)
    age = (dt.date.fromisoformat(today)-dt.date.fromisoformat(old['checkedAt'])).days if old.get('checkedAt') else 99
    if changed or age >= 3: OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')
    st = json.loads(STATUS.read_text(encoding='utf-8')) if STATUS.exists() else {}
    ident = lambda c: '|'.join((c['law'], c['part'], c['ef'], c['kind']))
    new = [c for c in data['changes'] if ident(c) not in {ident(x) for x in old.get('changes', [])}]; new_notes = [n for n in notes if n not in st.get('notes', [])]
    if notes != st.get('notes'): STATUS.write_text(json.dumps({'notes': notes}, ensure_ascii=False, indent=1), encoding='utf-8')
    if (new or new_notes) and os.environ.get('NOTICE'):
        how = {'auto': '자동 반영', 'hold': '**판정 보류 — 앱 수정 필요**', 'wording': '문구 변경(판정 유지)', 'notice': '원문 확인'}
        lines = [f"- {c['ef']} 시행 · {NAMES[c['law']]} {c['part']} {c['title']} → {how[c['kind']]}"+''.join(f"\n  - {base['values'][x['key']]['label']}: {x['v']:,}{base['values'][x['key']]['unit']}" for x in data['values'] if x['key'] in c['keys'] and x['from'] == c['ef']) for c in new]
        Path(os.environ['NOTICE']).write_text('\n'.join((['## 개정 내역', *lines, ''] if lines else [])+(['## 점검 메모', *('- '+n for n in new_notes)] if new_notes else [])), encoding='utf-8')
    print(json.dumps({'changed': changed, 'changes': len(data['changes']), 'values': len(data['values']), 'notes': len(notes), 'files': len(data['files'])}, ensure_ascii=False))
if __name__ == '__main__': main()
