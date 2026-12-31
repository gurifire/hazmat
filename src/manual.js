/* 사용설명서 화면. 글과 번호 자리는 manual/content.json, manual/shots.json이고 PPT(manual/make_ppt.cjs)와 같은 자료를 쓴다. */
const MANUAL=/*__MANUAL__*/{parts:[],quick:[]},MANUAL_POS=/*__MANUAL_POS__*/{},MANUAL_PPT='/*__MANUAL_PPT__*/';
// PC용 파일은 그림을 품고 있고, 웹은 열 때 받는다.
let manualPics=null;
function manualPic(id){if(!manualPics){try{manualPics=JSON.parse($('#manualPics').textContent)}catch(e){manualPics={}}}return manualPics[id]||'manual/shots/'+id+'.webp'}
const manualLine=s=>esc(s.split('\n').map((l,i,a)=>i<a.length-1&&/(니다|세요)$/.test(l)?l+'.':l).join(' '));
function manualBody(c){
 if(c.table)return '<ul class="man-menu">'+c.table.map(([t,d,to])=>'<li>'+(to==='manual'?'<div><b>'+esc(t)+'</b><span>'+esc(d)+'</span></div>':'<button type="button" data-action="manual-go" data-to="'+to+'"><b>'+esc(t)+'</b><span>'+esc(d)+'</span></button>')+'</li>').join('')+'</ul>';
 if(c.defs)return '<dl class="man-defs">'+c.defs.map(([t,d])=>'<div><dt>'+esc(t)+'</dt><dd>'+esc(d)+'</dd></div>').join('')+'</dl>';
 const pic=c.img==='qr'?'':'<div class="man-pic"><img src="'+manualPic(c.id)+'" width="780" height="1600" loading="lazy" alt="'+esc(c.t.replace(/^[①-④] /,''))+' 화면">'+(MANUAL_POS[c.id]||[]).map(([x,y],i)=>'<i style="left:'+x+'%;top:'+y+'%" aria-hidden="true">'+(i+1)+'</i>').join('')+'</div>';
 return '<div class="man-body'+(pic?'':' one')+'">'+pic+'<div><ol class="man-steps">'+c.steps.map(([t,d],i)=>'<li><i aria-hidden="true">'+(i+1)+'</i><div><b>'+esc(t)+'</b><span>'+manualLine(d)+'</span></div></li>').join('')+'</ol>'+(c.img==='qr'?'<button type="button" class="btn primary" data-install="share">앱 설치·공유 열기</button>':'')+'</div></div>';
}
// 메뉴 순서대로 펼치고, 그 안의 설명은 가지처럼 이어진다. 메뉴 그림은 위 메뉴(FIELD_MENU)와 같다.
function manualView(){
 const icon=k=>(FIELD_MENU.find(x=>x[0]===k)||[])[1]||'';
 main.innerHTML=head('사용설명서',MANUAL.lead,'<a class="btn" href="'+esc(MANUAL_PPT)+'" download target="_blank" rel="noopener noreferrer">PPT로 받기</a>')+
 '<section class="card man-quick"><h2>검토는 네 단계로 끝납니다</h2><ol>'+MANUAL.quick.map(([t,d],i)=>'<li><i aria-hidden="true">'+(i+1)+'</i><b>'+esc(t)+'</b><span>'+esc(d)+'</span></li>').join('')+'</ol>'+button('새 검토 시작','new-menu','primary')+'</section>'+
 '<h2 class="wf-g">메뉴별 설명</h2><div class="man-list">'+MANUAL.parts.map(p=>'<details class="guide-row flow-stage man" data-man="'+p.menu+'"><summary><span class="ticon" aria-hidden="true">'+icon(p.menu)+'</span><span><b>'+esc(p.t)+'</b><small>'+esc(p.lead)+'</small></span></summary>'+
  '<div class="man-tree">'+p.chapters.map(c=>'<details class="man-sub" data-sub="'+c.id+'"><summary><b>'+esc(c.t)+'</b><small>'+esc(c.lead)+'</small></summary>'+manualBody(c)+'</details>').join('')+'</div>'+
  (p.menu==='manual'?'':button('이 메뉴 열기','manual-go','small man-open','data-to="'+p.menu+'"'))+'</details>').join('')+'</div>';
}
