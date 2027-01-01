/* 법령 찾기: 앱에서 쓰는 법령의 조문·별표·서식 전체에서 단어를 찾는다.
   원문은 LAW_TEXT(판정 근거로 쓰는 조문)와 LAW_MORE(나머지), 서식 글은 LAW_FORM에 있다. 띄어쓰기와 가운뎃점은 무시하고 찾는다. */
const LF_ORDER=()=>['L','E','R',...(TODAY()<ORDINANCE_DAY?['O','N']:['N','O']),'P','A','M','ME','B','Q','QE','C','J'];
const lfKey=s=>String(s).replace(/[\s·ㆍ]/g,'').toLowerCase();
const lfName=k=>LAW_SHORT[k]||LAW[k].name;
const lfNum=p=>{const m=p.match(/(\d+)(?:조)?(?:의(\d+))?/)||[];return ({제:0,부:1,별표:2,서식:3,별지:3}[p.match(/^(별표|서식|별지|제|부)/)?.[1]]??4)*1e6+Number(m[1]||0)*100+Number(m[2]||0)+(p.includes('부표')?.5:0)};
let lfData=null,lfDay='',lfFrom=null;
// 조문·별표마다 한 줄(표는 한 칸)을 찾는 단위로 나누고, 어디에 있는 글인지(Ⅱ 제1호 가목) 적어 둔다.
function lfBuild(){
 // 시행일이 지나거나 새 법령 자료를 받으면 다시 만든다. 그래서 시행일부터 새 글로 찾는다.
 if(lfData&&lfDay===TODAY()&&lfFrom===LAW_DATA)return lfData;lfData=[];lfDay=TODAY();lfFrom=LAW_DATA;
 for(const k of LF_ORDER()){
  const all={...LAW_TEXT[k],...LAW_MORE[k]},forms={...LAW_FORM[k]};
  for(const x of textsNow(k)){Object.assign(all,x.parts);Object.assign(forms,x.forms)}
  for(const o of [all,forms])for(const p in o)if(!o[p])delete o[p]; // 삭제된 조문
  const rows=Object.keys(all).map(p=>({k,p,text:all[p]})).concat(Object.entries(forms).map(([p,text])=>({k,p,text,form:true}))).sort((a,b)=>lfNum(a.p)-lfNum(b.p));
  for(const r of rows){
   const [title,...lines]=r.text.split('\n'),units=[];let sec='',hang='',ho='',mok='';
   lines.forEach((l,i)=>{
    if(l==='▦')return;
    if(l[0]==='▦'){gridOf(l).s.forEach(c=>c[4].split('\n').forEach(s=>{if(s.length>1)units.push({i,s,at:[sec,hang,ho].filter(Boolean).join(' ')||'표'})}));return}
    if(l[0]==='⊞'){let left=0,name='';JSON.parse(l.slice(1)).forEach(row=>{if(!left){name=row[0][0].replace(/\n/g,' ');left=row[0][2]}left--;row.forEach(c=>c[0].split('\n').forEach(s=>{if(s.length>1)units.push({i,s,at:c[0]!==name&&name.length<26&&name||'표'})}))});return}
    const s=l.match(/^([Ⅰ-Ⅻ]+(?:의\d)?)\. /),c='①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮'.indexOf(l[0]),n=l.match(/^(\d+(?:의\d+)?)\. /),m=l.match(/^([가-하])\. /);
    if(s){sec=s[1];ho=mok=''}else if(c>=0){hang='제'+(c+1)+'항';ho=mok=''}else if(n){ho='제'+n[1]+'호';mok=''}else if(m)mok=m[1]+'목';
    units.push({i,s:l.replace(/^\(표\) /,''),at:r.form?'':[sec,hang,ho,mok].filter(Boolean).join(' ')});
   });
   for(const u of units)u.q=lfKey(u.s);
   const name=title.startsWith(r.p)?title.slice(r.p.length).trim().replace(/^\((.*)\)$/,'$1'):title;
   lfData.push({...r,name,units,label:lfName(k)+(r.p==='부칙'?' 부칙':' '+r.p),tq:lfKey(name)});
  }
 }
 return lfData;
}
const lfKind=p=>/^(별표)/.test(p)?'별표':/^(서식|별지)/.test(p)?'서식':'조문';
// 붙여 쓴 말이 그대로 있거나, 띄어 쓴 낱말이 한 줄(한 칸)에 모두 있으면 찾은 것으로 본다. '규칙 별표 8', '제28조'처럼 번호로도 찾는다.
function lawFind(raw){
 const q=lfKey(raw),words=String(raw).trim().split(/\s+/).map(lfKey).filter(Boolean);if(q.length<2)return {q,words:[],list:[]};
 const num=/\d/.test(q),list=[];
 for(const r of lfBuild()){
  const lab=lfKey(r.label),own=lfKey(r.p),no=x=>x.replace('제',''),direct=num&&[lab,own,({L:'법',E:'영',R:'규칙'}[r.k]||'')+own,lfKey({E:'시행령',R:'시행규칙'}[r.k]||'')+own,lfKey(LAW[r.k].name)+own].some(x=>no(x)===no(q));
  const has=t=>t.includes(q)||words.length>1&&words.every(w=>t.includes(w)),any=u=>words.some(w=>u.q.includes(w));let hits=r.units.filter(u=>has(u.q));
  // 낱말이 '통기관' 아래 '지름'처럼 이어진 몇 줄에 나뉘어 있어도 찾는다.
  if(!hits.length&&words.length>1&&!r.form)hits=r.units.filter((u,i)=>any(u)&&[0,1,2,3].some(b=>{const near=r.units.slice(Math.max(0,i-b),i-b+4);return near.includes(u)&&words.every(w=>near.some(x=>x.q.includes(w)))}));
  if(direct||hits.length||has(r.tq))list.push({r,hits,direct});
 }
 list.sort((a,b)=>(b.direct?1:0)-(a.direct?1:0));
 const whole=list.some(x=>x.r.tq.includes(q)||x.hits.some(u=>u.q.includes(q)));
 return {q,words:whole||words.length<2?[q]:words,list};
}
const lfRe=words=>new RegExp(words.map(w=>[...w].map(c=>c.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('[\\s·]*')).join('|'),'gi');
function lfMark(s,words){let o='',at=0;for(const m of s.matchAll(lfRe(words))){o+=esc(s.slice(at,m.index))+'<mark>'+esc(m[0])+'</mark>';at=m.index+m[0].length}return o+esc(s.slice(at))}
function lfSnip(s,words){const m=lfRe(words).exec(s),i=m?m.index:0,a=Math.max(0,i-34),b=Math.min(s.length,i+90);return (a?'… ':'')+lfMark(s.slice(a,b),words)+(b<s.length?' …':'')}
const lfFiles=(k,p)=>{const [h,d]=LAW_DATA.files?.[k+'|'+p.replace(/ 부표$/,'')]||[0,0],b=(n,t)=>n?'<a class="btn small" target="_blank" rel="noopener noreferrer" href="'+fileUrl(n)+'" aria-label="'+esc(lfName(k)+' '+p+' '+t+' 파일 받기')+'">'+t+'</a>':'';return b(h,'한글')+b(d,'PDF')};
const lfUrl=(k,p)=>/^(별지|서식)/.test(p)&&!['L','E','R','QE'].includes(k)?LAW[k].url:lawLink(k,p.replace(/ 부표$/,''));
const lfOld=k=>{const d=LAW[k].fixed?'':(LAW_DATA.versions[k]||[]).filter(x=>x>textDate(k)&&x<=TODAY()).sort().pop();return d?'이 법령은 '+kday(d)+'에 개정 시행되었습니다. 앱에 담긴 글은 '+kday(textDate(k))+' 시행본이니 최신 원문을 함께 확인하세요.':''};
// 앞으로 바뀔 조문이면 언제 바뀌는지 알린다.
const lfNext=(k,p)=>{const x=LAW_DATA.texts.find(x=>x.law===k&&x.ef>TODAY()&&(p in x.parts||p in x.forms));return x?kday(x.ef)+'에 '+(x.parts[p]===''?'삭제됩니다.':'바뀝니다. 그날부터 새 글로 보입니다.'):''};
const lfWhen=k=>k==='O'?(TODAY()<ORDINANCE_DAY?'지금 시행 중':'종전 조례'):k==='N'&&TODAY()<ORDINANCE_DAY?kday(ORDINANCE_DAY)+' 시행':'';
function lfCard({r,hits},words){
 const more=hits.length>2?'<span class="lf-more">모두 '+hits.length+'곳</span>':'',body=hits.slice(0,2).map(u=>'<span class="lf-snip">'+(u.at?'<i>'+esc(u.at)+'</i> ':'')+lfSnip(u.s,words)+'</span>').join('')+more,w=lfWhen(r.k);
 const head='<strong>'+esc(r.label)+(w?' <small>'+esc(w)+'</small>':'')+'</strong><span class="lf-name">'+(r.name?lfMark(r.name,words):'')+'</span>';
 if(r.form)return '<li class="lf-card"><div class="lf-body">'+head+body+'</div><div class="form-get">'+lfFiles(r.k,r.p)+directLink('원문',lfUrl(r.k,r.p))+'</div></li>';
 return '<li class="lf-card"><button type="button" class="lf-body" data-lf="'+r.k+'|'+esc(r.p)+'" data-u="'+(hits[0]?.i??'')+'">'+head+body+'</button></li>';
}
const LF_PAGE=20;
function lfResults(){
 const s=state.lawFind,{q,words,list}=lawFind(s.q);
 if(q.length<2)return (s.q.trim()?'<p class="form-count" role="status">두 글자부터 찾습니다.</p>':'')+lfBrowse();
 const n=k=>list.filter(x=>!k||lfKind(x.r.p)===k).length,kind=s.kind&&n(s.kind)?s.kind:'',shown=list.filter(x=>!kind||lfKind(x.r.p)===kind);
 if(!list.length)return '<div class="empty" role="status">「'+esc(s.q.trim())+'」 찾은 결과가 없습니다.<br>단어를 짧게 줄이거나 법령에 나오는 말로 바꿔 보세요.</div>';
 return '<p class="form-count" role="status">「'+esc(s.q.trim())+'」 찾은 결과 '+list.length+'개</p><div class="lf-kinds" role="group" aria-label="종류">'+[['','전체'],['조문','조문'],['별표','별표'],['서식','서식']].filter(([k],i,a)=>n(k)&&(k?n(k)<list.length:a.slice(1).filter(x=>n(x[0])).length>1)).map(([k,t])=>'<button type="button" class="btn small'+(kind===k?' on':'')+'" data-lf-kind="'+k+'" aria-pressed="'+(kind===k)+'">'+t+' '+n(k)+'</button>').join('')+'</div>'+
 '<ul class="lf-list">'+shown.slice(0,s.max).map(x=>lfCard(x,words)).join('')+'</ul>'+(shown.length>s.max?'<button type="button" class="btn lf-next" data-lf-next>'+(shown.length-s.max)+'개 더 보기</button>':'');
}
// 찾는 말이 없으면 법령별 목록을 보여 준다.
function lfBrowse(){
 return '<div class="sectionhead"><h2>법령별로 보기</h2></div>'+LF_ORDER().map(k=>{
  const a=lfBuild().filter(r=>r.k===k),c=t=>a.filter(r=>lfKind(r.p)===t).length,part=['C','J'].includes(k),w=lfWhen(k);
  return '<details class="guide-row flow-stage lf-law" data-law="'+k+'"><summary><span><b>'+esc(LAW[k].name)+'</b><small>'+(part?'앱에서 쓰는 조문만 ':'')+[['조문','조문'],['별표','별표'],['서식','서식']].filter(([t])=>c(t)).map(([t,l])=>l+' '+c(t)).join(' · ')+(w?' · '+esc(w):'')+'</small></span></summary><div class="flowbody"><p class="flow-what">'+esc(LAW[k].fixed?'2024. 3. 20. 시행본':lawVersionRow(k))+'</p><a class="btn small" target="_blank" rel="noopener noreferrer" href="'+esc(LAW[k].url)+'">국가법령정보센터 '+(LAW[k].fixed?'종전 원문':'최신 원문')+' ↗</a><ul class="lf-parts">'+
   a.map(r=>r.form?'<li class="lf-form"><span><b>'+esc(r.p)+'</b> '+esc(r.name)+'</span><div class="form-get">'+(lfFiles(k,r.p)||directLink('원문',lfUrl(k,r.p)))+'</div></li>':'<li><button type="button" data-lf="'+k+'|'+esc(r.p)+'"><b>'+esc(r.p)+'</b> '+esc(r.name)+'</button></li>').join('')+'</ul></div></details>'}).join('');
}
function lawFindView(){
 const s=state.lawFind;
 main.innerHTML=head('법령 찾기','단어를 넣으면 그 말이 있는 조문·별표·서식을 찾아 줍니다. 누르면 그 부분이 열립니다.')+'<div class="card guide-pick"><label class="field">찾을 단어<input id="lawSearch" type="search" enterkeyhint="search" autocomplete="off" value="'+esc(s.q)+'" placeholder="예: 인화방지망, 통기관 지름, 별표 17"></label></div><div id="lawFound">'+lfResults()+'</div>'+note('오늘 시행 중인 본칙·별표·서식에서 찾습니다. 법이 바뀌면 시행일부터 새 글로 찾습니다. 오래된 부칙은 빠져 있습니다. 그림과 복잡한 표는 한글·PDF 파일로 확인하세요.');
 let t=0;$('#lawSearch').addEventListener('input',e=>{s.q=e.target.value;s.max=LF_PAGE;s.kind='';clearTimeout(t);t=setTimeout(()=>{const b=$('#lawFound');if(b)b.innerHTML=lfResults()},140)});
}
// 찾은 글을 여는 창. 찾은 말은 모두 색으로 표시하고 '다음'으로 옮겨 다닌다.
// 칸으로 되살리기 어려운 표는 원문의 줄을 그대로 그린다. 한글 한 글자는 숫자 두 글자 폭이고, 표의 선은 글자 대신 선으로 그린다.
const gridOf=l=>JSON.parse(l.slice(1)),okGrid=l=>{const o=gridOf(l);return Array.isArray(o.g)&&o.g.length<2000&&o.g.every(x=>typeof x==='string')&&Array.isArray(o.s)&&o.s.every(c=>c.length===5&&c.slice(0,4).every(Number.isInteger)&&typeof c[4]==='string')};
const boxArm=c=>{const n=c.charCodeAt(0),r=(a,b)=>n>=a&&n<=b;if(!r(0x2500,0x257f))return '';if(n<0x2502)return 'lr';if(n<0x2504)return 'ud';return r(0x250c,0x250f)?'dr':r(0x2510,0x2513)?'dl':r(0x2514,0x2517)?'ur':r(0x2518,0x251b)?'ul':r(0x251c,0x2523)?'udr':r(0x2524,0x252b)?'udl':r(0x252c,0x2533)?'dlr':r(0x2534,0x253b)?'ulr':r(0x253c,0x254b)?'udlr':'lr'};
function gridHTML(l,i,words,h,at){
 const o=gridOf(l),rows=o.g.map(s=>{let p=0;return [...s].map(c=>{const q={c,p,w:c.charCodeAt(0)>0x7e?2:1,a:boxArm(c)};p+=q.w;return q})});
 // 찾은 말은 칸 안에서 줄이 바뀌어도 이어서 찾는다.
 for(const [a,b,x,z] of words.length?o.s:[]){const q=rows.slice(a,b+1).flatMap(r=>r.filter(c=>!c.a&&c.p>x&&c.p<z&&!/[\s·ㆍ]/.test(c.c))),t=q.map(c=>c.c.toLowerCase()).join('');for(const k of words)for(let n=t.indexOf(k);k&&n>=0;n=t.indexOf(k,n+k.length))for(let j=0;j<k.length;j++)if(q[n+j])q[n+j].m=q[n+j].m||(j?2:1)}
 // 글은 원문의 자리(왼쪽에서 몇 칸째)에 놓는다. 그래야 글꼴이 달라도 세로줄과 칸이 맞는다.
 const row=r=>{let o='',n=0;const put=(x,body)=>{o+='<s style="left:calc(var(--k)*'+x+')">'+body+'</s>'};
  while(n<r.length){const q=r[n];if(q.a){let e=n+1;if(q.a==='lr')while(r[e]?.a==='lr')e++;o+='<i class="'+q.a+'" style="left:calc(var(--k)*'+q.p+');width:calc(var(--k)*'+(r[e-1].p+r[e-1].w-q.p)+')"></i>';n=e;continue}
   if(q.c===' '){n++;continue}let e=n;while(e<r.length&&!r[e].a&&!(r[e].c===' '&&(r[e+1]?.c??' ')===' '))e++;
   let s='';for(let j=n;j<e;j++){const c=r[j];if(c.m===1)s+='<mark>';else if(c.m===2&&!r[j-1]?.m||c.m===2&&j===n)s+='<mark class="gm">';s+=esc(c.c);if(c.m&&(j===e-1||r[j+1].m!==2))s+='</mark>'}put(q.p,s);n=e}
  return o},wide=Math.max(...rows.map(r=>r.length?r.at(-1).p+r.at(-1).w:0));
 return '<div class="lf-table lf-grid" data-i="'+i+'" tabindex="0" role="region" aria-label="표. 옆으로 밀어서 볼 수 있습니다"><div style="width:calc(var(--k)*'+wide+' + 20px)">'+rows.map((r,n)=>'<p'+(h===true||h?.has?.(n)?' class="hitr"':'')+(at?.start.has(i+':'+n)?' data-hs':'')+'>'+row(r)+'</p>').join('')+'</div></div>';
}
// 법령 글은 한 글자도 빼거나 흐리게 하지 않는다. 표시는 법령이 묶은 줄·칸 단위로만 한다.
function lfReader(k,p,words,at=null){
 const r=lfBuild().find(r=>r.k===k&&r.p===p),lines=r.text.split('\n').slice(1),law=LAW[k],m=s=>words.length?lfMark(s,words):esc(s);let ho='',hang='';
 const body=lines.map((l,i)=>{const h=at?.hit.get(i),st=at?.start.has(i)?' data-hs':'';
  if(l==='▦')return '';
  if(l[0]==='▦')return gridHTML(l,i,words,h,at);
  if(l[0]==='⊞')return '<div class="lf-table" data-i="'+i+'" tabindex="0" role="region" aria-label="표. 옆으로 밀어서 볼 수 있습니다"><table><tbody>'+JSON.parse(l.slice(1)).map((row,n)=>'<tr'+(h===true||h?.has?.(n)?' class="hit"'+(at.start.has(i+':'+n)?' data-hs':''):'')+'>'+row.map(c=>'<td'+(c[1]>1?' colspan="'+c[1]+'"':'')+(c[2]>1?' rowspan="'+c[2]+'"':'')+(c[0].length<3?' class="mk"':'')+'>'+c[0].split('\n').map(m).join('<br>')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  let cls='hang';if(/^[Ⅰ-Ⅻ]+(?:의\d)?\. /.test(l)){cls='annex-sec';ho=''}else if('①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮'.includes(l[0])){hang='1';ho=''}else if(/^\d+(?:의\d+)?\. /.test(l)){cls='ho';ho='1'}else if(/^[가-하]\. /.test(l))cls='mok';else if(/^[\d가-하]+\) |^\(\d+\) /.test(l))cls='mok deep';else if(ho&&p.startsWith('제'))cls='ho';
  return '<p class="'+cls+(l.startsWith('(표) ')?' annex-table':'')+(h?' hitp':'')+'"'+st+' data-i="'+i+'">'+m(l.replace(/^\(표\) /,'▪ '))+'</p>'}).join('');
 return lawHead(law.name,r.p==='부칙'?'부칙':r.p+(r.name?p.startsWith('제')?'('+r.name+')':' '+r.name:''),at?.spot||'',lfUrl(k,p))+'<div class="lawtext" id="lawScroll" tabindex="0">'+(lfOld(k)?note(lfOld(k),'warn'):'')+(lfNext(k,p)?note(lfNext(k,p)):'')+body+'<p class="muted">'+esc(kday(textDate(k))+' 시행본 기준. 글자는 원문과 같고 별표의 띄어쓰기와 줄은 읽기 좋게 나눴습니다.')+'</p></div><footer class="lawfoot lf-foot">'+(words.length||at?.start.size>1?'<div class="lf-move"><button type="button" class="btn small" data-lf-go="-1" aria-label="이전 찾은 곳">↑</button><span id="lfPos" role="status"></span><button type="button" class="btn small" data-lf-go="1" aria-label="다음 찾은 곳">↓</button></div>':'')+'<div class="form-get">'+(p.startsWith('별표')?lfFiles(k,p):'')+'</div></footer>';
}
let lfAt=0;
function lfGo(n,first){
 const box=$('#lawScroll'),a=[...box.querySelectorAll(box.querySelector('mark')?'mark:not(.gm)':'[data-hs]')],pos=$('#lfPos');if(!pos)return;if(!a.length){pos.textContent='제목에 있음';pos.parentElement.querySelectorAll('button').forEach(b=>b.disabled=true);return}
 lfAt=((first?n:lfAt+n)+a.length)%a.length;a.forEach((x,i)=>x.classList.toggle('now',i===lfAt));pos.textContent=(lfAt+1)+' / '+a.length;
 const m=a[lfAt],y=m.getBoundingClientRect().top-box.getBoundingClientRect().top+box.scrollTop;box.scrollTop=Math.max(0,y-box.clientHeight*.3);
 const t=m.closest('.lf-table');if(t)t.scrollLeft=Math.max(0,m.getBoundingClientRect().left-t.getBoundingClientRect().left+t.scrollLeft-60);
}
function openLawFind(k,p,u,q=state.lawFind.q){
 const words=q?lawFind(q).words:[],d=$('#lawDialog');$('#lawBody').innerHTML=lfReader(k,p,words);if(!d.open)d.showModal();const box=$('#lawScroll');box.scrollTop=0;box.focus({preventScroll:true});
 if(words.length){const a=[...box.querySelectorAll('mark:not(.gm)')],i=u===''||u===undefined?-1:a.findIndex(x=>x.closest('[data-i]')?.dataset.i===String(u));lfGo(Math.max(0,i),true)}
}
// 근거를 누른 자리의 제목. 별표에서 어느 줄을 보여 줄지 고를 때 쓴다.
function nearText(b){const box=b.closest('.check,.flowstep,.fd,.listitem,li,tr,.guide-part,.fg,.guide-row,section')||b,h=box.querySelector('b,strong,h2,h3,h4,h5');return (h||box).textContent.slice(0,120)}
// 지금 보고 있는 시설과 위반사항
function lawCtx(){const c=state.view==='case'?active():null,g=state.guide;return {fac:c?c.facility:state.view==='calc'||state.view==='tools'?state.standalone.facility:g.facility==='0'?g.from||'':g.facility,task:c?c.task:state.view==='guide'?g.work:'',V:c?.violation?violation(c.violation):null,mats:(c||state.standalone).materials||[]}}
const FEE_LINE={temporary:/^1\. 법 /,install:/^2\. 법 /,change:/^나\. 제조소등의 변경허가/,tanktest:/^3\. 법 /,complete:/^4\. 법 /,succession:/^5\. 법 /,education:/^10\. 법 /};
// 별표마다 보여 줄 곳: part에 부·호·목이 있으면 그곳, 없으면 시설·업무·위반사항에 맞는 줄. words는 표의 칸이나 짧은 줄에서 찾는 말이다.
function lawWhere(key,part,near,x){
 const p=lawPart(part),id=key+'|'+p,w={...annexSpot(part),words:[],re:null},n=x.fac&&x.fac!=='0'?f(x.fac)?.name:'',V=x.V;
 if(!p.startsWith('별표'))return {...lawSpot(part.replace(p,'')),sec:'',mok:[],words:[],re:null};
 if(id==='E|별표 1')w.words=x.mats.map(m=>(material(m.mid)?.name||'').split(/[ (]/)[0]).filter(s=>s.length>1);
 else if(id==='E|별표 2')w.words=[x.task==='temporary'?'옥외저장소':n].filter(Boolean);
 else if(id==='E|별표 3')w.words=[n].filter(Boolean);
 else if(id==='E|별표 4')w.words=[[/기초|지반/,'기초·지반검사'],[/충수|수압/,'충수·수압검사'],[/용접/,'용접부검사'],[/암반/,'암반탱크검사']].filter(([r])=>r.test(near)).map(a=>a[1]);
 else if(id==='E|별표 6'&&n)w.words=[n,...({'9':['해당하지 아니하는 저장소'],'12':['해당하지 아니하는 취급소'],'13':['해당하지 아니하는 취급소']})[x.fac]||[]];
 else if(id==='E|별표 9'&&V?.kind==='과태료'&&V.no){w.ho=['2'];w.mok=[V.no]}
 else if(id==='R|별표 1의2'&&n)w.words=['1','13'].includes(x.fac)?['제조소 또는 일반취급소']:[n];
 else if(id==='R|별표 2'&&V?.kind==='행정처분'&&V.no){w.ho=['2'];w.mok=[{[G1]:'가',[G2]:'나',[G3]:'다'}[V.g]];w.words=['('+V.no+') ']}
 else if(id==='R|별표 17'&&x.task==='temporary'&&!w.sec){w.sec='Ⅰ';w.ho=['4']}
 else if(id==='R|별표 17'){if(!w.sec){const a=/경보|탐지/.test(near),b=/피난|유도등/.test(near),c=/소화(?!난)/.test(near);if(a+b+c===1)w.sec=a?'Ⅱ':b?'Ⅲ':'Ⅰ'}
  if(!w.mok.length&&n&&!(w.sec==='Ⅰ'&&['4','5'].includes(w.ho[0]))&&!(w.sec==='Ⅱ'&&w.ho[0]==='2'))w.words=[n,...(['5','6','8','9','11'].includes(x.fac)?['해당하지 않는 제조소등']:[])]}
 else if(id==='R|별표 19'&&/혼재|함께|혼합/.test(near))w.re=/^유별을 달리하는 위험물의 혼재기준/;
 else if(id==='R|별표 25')w.re=FEE_LINE[x.task]||null;
 return w;
}
// 보여 줄 줄을 찾는다. hit: 줄 번호 → 줄 전체(true) 또는 표의 행, start: 이어진 묶음의 첫 줄, spot: 제목 아래에 적는 위치
function lawHits(r,w){
 const lines=r.text.split('\n').slice(1),hit=new Map(),start=new Set(),range=[],any=w.sec||w.ho.length||w.mok.length||w.hang?.length;let sec='',ho='',mok='',hang='',weak=false,run=false,name='',note=0,found=false;
 const own=w.words.filter(x=>x[0]!=='('&&!/해당하지/.test(x));
 const has=s=>{const t=String(s).replace(/\(이송취급소는 제외한다\)/g,'').replace(/제조소등(?!의 )/g,'□').replace(/제조소등의/g,'□');return w.words.some(x=>x.includes('제조소등')?String(s).includes(x):x[0]==='('?String(s).startsWith(x):t.includes(x))};
 lines.forEach((l,i)=>{
  // 비고 안의 1. 2. 3.은 호가 아니다. 번호가 이어지는 문장까지만 비고로 본다.
  if(/^비 ?고$/.test(l))note=1;
  const s=l.match(/^([Ⅰ-Ⅻ]+(?:의\d)?)\. /),c='①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮'.indexOf(l[0]),n=l.match(/^(\d+(?:의\d+)?)\. /),m=l.match(/^([가-하])\. /);
  if(s||m)note=0;
  if(note&&n){if(n[1]===String(note)&&(/[.]$/.test(l)||l.length>60))note++;else note=0}
  if(s){sec=s[1].replace('Ⅺ','ⅩⅠ').replace('Ⅻ','ⅩⅡ');ho=mok='';weak=false}else if(c>=0&&r.p.startsWith('제')){hang=String(c+1);ho=mok=''}else if(n&&!note){ho=n[1];mok='';weak=false}else if(m){mok=m[1];weak=weak&&r.k==='E'}
  if(l==='▦'){weak=true;run=false;return}
  if(l[0]==='▦'){
   const S=gridOf(l).s,left=Math.min(...S.map(c=>c[2])),set=new Set(),add=(a,b)=>{for(let n=a;n<=b;n++)set.add(n)},first=S.filter(c=>c[2]===left);
   if((!w.sec||sec===w.sec)&&(!w.ho.length||w.ho.includes(ho))){
    if(w.mok.length)first.forEach((c,n)=>{const m=c[4].match(/^([가-하])\. /);if(!m||!w.mok.includes(m[1]))return;const e=first.slice(n+1).find(x=>/^[가-하]\. /.test(x[4]));add(c[0],Math.max(c[1],e?e[0]-2:c[1]));if(!name)name=c[4].split('\n')[0]});
    else if(w.words.length)first.forEach(c=>{const t=c[4].replace(/\n/g,' ');if(t.length<60&&/(제조소|저장소|취급소)$/.test(t)&&has(t)){add(c[0],c[1]);found=true}});
   }
   if(set.size){hit.set(i,set);return}
  }
  const ok=(!w.sec||sec===w.sec)&&(!w.hang?.length||w.hang.includes(hang))&&(!w.ho.length||w.ho.includes(ho))&&(!w.mok.length||w.mok.includes(mok));
  if(any&&ok){if(!range.length)name=/[⊞▦]/.test(l[0])?'':l;if(!(note||/^비 ?고/.test(l))||own.length&&own.some(x=>l.includes(x)))range.push(i)}
  if(w.re?.test(l))hit.set(i,true);
  if(!w.words.length||!ok||l[0]==='▦')return;
  if(l[0]==='⊞'){const rows=JSON.parse(l.slice(1)),set=new Set();rows.forEach((row,a)=>{if(a)row.forEach(c=>{if(c[0].length<400&&has(c[0]))for(let b=0;b<c[2];b++)if(a+b<rows.length)set.add(a+b)})});if(set.size){hit.set(i,set);found=true}return}
  // 글만 옮긴 표는 시설 이름 줄부터 다음 시설 이름 앞까지가 한 칸이다.
  if(weak){if(l.length<26&&/(제조소|저장소|취급소)$/.test(l))run=has(l);if(run){hit.set(i,true);found=true}}
 });
 // 칸을 못 찾으면 부·호·목 전체. 너무 길면 첫 줄만 표시한다.
 // 시설마다 나눈 표가 들어 있으면 시설을 모를 때 표 전체를 칠하지 않고 제목만 표시한다.
 const byFac=range.some(i=>lines[i][0]==='▦'||lines[i].startsWith('⊞[[["제조소등의'));
 const noted=range.filter(i=>/^비 ?고/.test(lines[i]));
 if(!hit.size)(noted.length&&byFac?noted:range.length>45||byFac?range.slice(0,1):range).forEach(i=>hit.set(i,true));
 let prev=-9;[...hit].sort((a,b)=>a[0]-b[0]).forEach(([i,v])=>{if(v===true){if(prev!==i-1)start.add(i);prev=i}else{let q=-9;[...v].sort((a,b)=>a-b).forEach(n=>{if(q!==n-1)start.add(i+':'+n);q=n})}});
 const where=[w.sec,w.hang?.length?'제'+w.hang.join('·')+'항':'',w.ho.length?'제'+w.ho.join('·')+'호':'',w.mok.length?w.mok.join('·')+'목':''].filter(Boolean).join(' ');
 return {hit,start,spot:[where&&name.length<60&&!w.words.length?where+' · '+name.replace(/^(?:[Ⅰ-Ⅻ]+|\d+|[가-하])\. /,'').split(/[가-하]\. /)[0].trim():where,found?w.words.filter(x=>x[0]!=='('&&!/해당하지/.test(x)).join(', '):''].filter(Boolean).join(' · ')};
}
function openLawPart(k,part,near=''){
 const p=lawPart(part),r=lfBuild().find(r=>r.k===k&&r.p===p),at=lawHits(r,lawWhere(k,part,near,lawCtx())),d=$('#lawDialog');if(!at.hit.size)at.spot='';
 $('#lawBody').innerHTML=lfReader(k,p,[],at);if(!d.open)d.showModal();const box=$('#lawScroll');box.scrollTop=0;box.focus({preventScroll:true});
 const a=box.querySelector('[data-hs]')||box.querySelector('tr.hit,.hitp,.hitr');if(!a)return;if($('#lfPos'))lfGo(0,true);else box.scrollTop=Math.max(0,a.getBoundingClientRect().top-box.getBoundingClientRect().top+box.scrollTop-14);
}
document.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-lf],[data-lf-kind],[data-lf-next],[data-lf-go]');if(!b)return;const s=state.lawFind,draw=()=>{$('#lawFound').innerHTML=lfResults()};
 if(b.dataset.lf){const [k,p]=b.dataset.lf.split('|');openLawFind(k,p,b.dataset.u,b.dataset.lfQ)}
 else if(b.dataset.lfGo)lfGo(Number(b.dataset.lfGo));
 else if(b.dataset.lfKind!==undefined){s.kind=b.dataset.lfKind;s.max=LF_PAGE;draw()}
 else{s.max+=LF_PAGE;draw()}
});
// 별표·서식 화면의 검색 결과: 찾은 말이 있는 글을 한 줄 보여 준다. 별표는 누르면 그 자리가 열린다.
function formSnip(k,p,q,words){
 const r=lfBuild().find(r=>r.k===k&&r.p===p),u=r?.units.filter(u=>u.q.includes(lfKey(q))||words.length>1&&words.every(w=>u.q.includes(w)))||[];if(!u.length)return '';
 const s=(u[0].at?'<i>'+esc(u[0].at)+'</i> ':'')+lfSnip(u[0].s,words)+(u.length>1?' <small>모두 '+u.length+'곳</small>':'');
 return r.form?'<span class="lf-snip">'+s+'</span>':'<button type="button" class="lf-snip" data-lf="'+k+'|'+esc(p)+'" data-u="'+u[0].i+'" data-lf-q="'+esc(q)+'">'+s+'</button>';
}
