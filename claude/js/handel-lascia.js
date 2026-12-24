/* 헨델 「울게 하소서」 피아노 교실: 바장조(♭1) 3/4 + 쉬운 악보, 움직이는 악보, 전곡 듣기, 따라치기
   악보·재생 엔진 = score-engine.js(SE), 소리·건반 = music-engine.js(ME), 음색 = 야마하 C5 (Salamander Grand Piano, CC BY 3.0) */
(function(){
"use strict";
var ME=window.ME,SE=window.SE,F=window.HL,SAL=window.SAL,store=ME.store;
var salOn=false;
function useSal(){if(salOn||!SAL)return Promise.resolve();var ms=[];for(var m=33;m<=84;m+=3)ms.push(m);
  return SAL.load(ms).then(function(k){if(k==="salamander"||k==="ydp"){salOn=true;ME.piano=function(m,t,d,v){SAL.note(m,t,d,v);};}});}
function $(id){return document.getElementById(id);}
function debounce(fn,ms){var t;return function(){clearTimeout(t);t=setTimeout(fn,ms);};}

/* ---------- 테마 ---------- */
var root=document.documentElement;
var savedTheme=store("cg-theme");if(savedTheme)root.setAttribute("data-theme",savedTheme);
$("themeBtn").onclick=function(){
  var dark=root.getAttribute("data-theme")==="dark"||(!root.getAttribute("data-theme")&&matchMedia("(prefers-color-scheme: dark)").matches);
  var t=dark?"light":"dark";root.setAttribute("data-theme",t);store("cg-theme",t);
};

/* ---------- 쉬운 악보: 오른손 = 멜로디(트릴 없이), 왼손 = 베이스 한 음 ---------- */
function easyRH(bars){return bars.map(function(b){return b.map(function(t){return t.replace(/\^tr$/,"");});});}
/* ---------- 구간 ---------- */
var SECS={};F.bars.forEach(function(b,i){if(b.sec)SECS[i+1]=b.sec;});
var BARS=F.bars.map(function(b,i){return {sig:b.sig,key:b.key,bpm:b.bpm,sec:SECS[i+1]};});
/* 소리: 피아노 편곡 그대로 (왼손 베이스는 길게 울림, 트릴은 빠른 음으로) */
function rawItems(hand,b0,b1){
  var g0=b0*3,g1=b1*3;
  return F.raw.filter(function(r){return (!hand||r[3]===hand)&&r[0]>=g0-1e-6&&r[0]<g1-1e-6;}).map(function(r){
    var n=ME.noteFromMidi(r[2]);
    return {notes:[n],gpos:r[0]-g0,len:Math.min(r[1],g1-r[0]),pos:(r[0]-g0)%3};
  });
}

/* ---------- 조표 배우기 ---------- */
(function(){
  var items=SE.parseBars([["F4:e","G4:e","A4:e","Bb4:e","C5:e","D5:e"],["E5:e","F5:e","F5:h"]]),el=$("scale-f"),bars=[{sig:3,key:-1,bpm:90},{sig:3,key:-1,bpm:90}];
  var draw=function(){SE.render(el,{staves:[{clef:"treble",items:items,prefix:"SC",labels:true}],bars:bars,startBar:1});};
  draw();window.addEventListener("resize",debounce(draw,200));
  $("scaleplay").onclick=function(){
    if(SE.cur()&&SE.cur().btn===this){SE.stopAll();return;}
    var btn=this;useSal().then(function(){SE.play([{el:el,bars:bars,parts:[{items:items,prefix:"SC",vel:.5,light:true}]}],{btn:btn});});
  };
})();

/* ---------- 전곡 듣기 ---------- */
(function(){
  var fs=$("fullScore");if(!fs)return;
  var R=SE.parseBars(F.rh),L=SE.parseBars(F.lh),drawn=false;
  var draw=function(){SE.render(fs,{staves:[{clef:"treble",items:R,prefix:"FR",labels:true,ott:true,autoClef:"row"},{clef:"bass",items:L,prefix:"FL",labels:true,autoClef:"item"}],bars:BARS,startBar:1});drawn=true;};
  var ensure=function(){if(!drawn)draw();};
  if("IntersectionObserver" in window){var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){ensure();io.disconnect();}},{rootMargin:"600px"});io.observe(fs);}else ensure();
  window.addEventListener("resize",debounce(function(){if(drawn&&!(SE.cur()&&SE.cur().chunks[0].el===fs))draw();},250));
  var kb=ME.keyboard(36,96,{kw:22,kh:110});
  $("fullKb").innerHTML='<svg viewBox="0 0 '+kb.w+' '+kb.h+'" style="min-width:760px">'+kb.svg+'</svg>';
  var go=function(btn,mode,fromBar){
    ensure();useSal().then(function(){go2(btn,mode,fromBar);});};
  var go2=function(btn,mode,fromBar){
    var parts=[];
    if(mode!=="L")parts.push({items:rawItems("R",0,BARS.length),vel:.42},{items:R,prefix:"FR",audio:false,light:true});
    if(mode!=="R")parts.push({items:rawItems("L",0,BARS.length),vel:mode==="L"?.42:.32},{items:L,prefix:"FL",audio:false,light:true});
    SE.play([{el:fs,bars:BARS,parts:parts,kb:$("fullKb")}],{btn:btn,mul:+$("fullSpeed").value,fromBar:fromBar,metro:$("fullMetro").checked,scrollBox:fs,
      onBar:function(b){$("fullNow").textContent=(b+1)+" / "+BARS.length+"마디"+(SECS[b+1]?" · "+SECS[b+1]:"");}});
  };
  [].forEach.call(document.querySelectorAll("[data-full]"),function(b){
    b.onclick=function(){var m=b.dataset.full;if(m==="stop"){SE.stopAll();return;}if(SE.cur()&&SE.cur().btn===b){SE.stopAll();return;}go(b,m,null);};
  });
  [].forEach.call(document.querySelectorAll("[data-jump]"),function(b){b.onclick=function(){go($("fullBoth"),"B",+b.dataset.jump-1);};});
  fs.addEventListener("click",function(e){var b=SE.barFromClick(fs,e);if(b!=null)go($("fullBoth"),"B",b);});
})();

/* ---------- 단계별 레슨 ---------- */
var STEPS=[
  {id:1,part:"intro",from:1,to:4,bpm:56,title:"인트로 — 왼손 펼친화음",tip:"노래 없이 피아노만 4마디. 왼손이 <b>파–도–파–라–파–도</b>처럼 8분음표로 화음을 <b>펼쳐</b> 쳐요.",tip2:"🌱 쉬운 악보는 <b>낮은 베이스 한 음</b>만 길게. 3박을 '<b>하나</b>·둘·셋' 세며 눌러요."},
  {id:2,part:"A",from:5,to:8,bpm:50,title:"A ① — 「울게 하소서」",tip:"<b>라–라 · 라 | 시♭–시♭ | 솔–도 · 시♭ | 시♭ 라–라</b>. 가사 'Lascia ch'io pianga'의 첫 노래예요.",tip2:"사라방드는 <b>둘째 박</b>에 무게가 실려요. 7마디 도는 1박 반 길게 끌어요."},
  {id:3,part:"A",from:9,to:12,bpm:50,title:"A ② — 레에서 다시 올라가기",tip:"9마디 <b>레–레–미–파솔</b>: 끝의 파·솔은 <b>16분음표</b>라 빠르게 '따다'.",tip2:"12마디 <b>파</b>는 한 마디 가득(3박) 길게. 숨 쉬듯 끝내요."},
  {id:4,part:"A",from:13,to:15,bpm:50,title:"A ③ — 시♮이 나와요",tip:"14마디 <b>시</b>는 조표의 시♭이 아니라 <b>하얀 건반 시(♮)</b>예요. 잠깐 사장조 쪽으로 가요.",tip2:"15마디 <b>레–솔(길게)–미</b>. 왼손 화음이 G → C 로 바뀌어요."},
  {id:5,part:"A",from:16,to:18,bpm:50,title:"A ④ — 도에서 쉬기",tip:"<b>도–시–도 · 파 | 미–레–미–레–도 | 도</b>. 18마디 도는 3박 길게.",tip2:"A가 다장조(C)에서 쉬어 가요. 다음 A′은 처음 노래를 한 번 더."},
  {id:6,part:"B",from:27,to:30,bpm:48,title:"B ① — 어두운 노래",tip:"B는 <b>라단조·레단조</b> 쪽으로 기울어 슬퍼져요. 28마디 <b>도♯</b>(검은 건반)에 주의!",tip2:"라–레(길게)–미 모양이 두 번 나와요."},
  {id:7,part:"B",from:31,to:34,bpm:48,title:"B ② — 첫 트릴 (33마디)",tip:"33마디 <b>레 tr</b>: 레와 바로 위 미를 빠르게 번갈아 쳐요. 34마디 <b>솔♯</b>(검은 건반)!",tip2:"🌱 쉬운 악보에서는 트릴 없이 <b>레 하나만</b> 2박 길게 쳐도 괜찮아요."},
  {id:8,part:"B",from:35,to:38,bpm:48,title:"B ③ — 내려오는 계단과 두 번째 트릴",tip:"35마디 <b>파–미–레–도–시–라</b>: 8분음표로 한 계단씩 내려와요.",tip2:"37마디 <b>시 tr</b>(시와 도 번갈아). 원본 악보에는 tr 표시가 없고 이 편곡에서 넣은 꾸밈이에요."},
  {id:9,part:"end",from:50,to:53,bpm:50,title:"A″ 끝과 코다 — 조용한 마무리",tip:"A″는 A와 같은 노래예요. 50~52마디 <b>도–시–도 · 파 | 미–레–미–레–도 | 도</b>.",tip2:"53마디 코다: 높은 <b>파</b>를 길게, 왼손은 화음을 아래에서 위로 <b>굴리듯</b> 펼쳐요."}
];
var PARTS={intro:"🎬 인트로 (1~4마디)",A:"🎵 A — 가장 유명한 「울게 하소서」 노래 (5~18마디)",B:"🌙 B — 어두운 가운데 부분 (27~38마디)",end:"🕯️ A″ 끝과 코다 (50~53마디)"};
var PART_NOTE={
  intro:"피아노만 치는 4마디. 왼손 펼친화음이 노래를 기다려요.",
  A:"모두가 아는 그 선율! 오른손은 <b>한 손에 한 음씩</b>이라 원곡도 쉬운 편이에요. A′(19~26마디)은 A 앞부분을 한 번 더 불러요.",
  B:"단조로 바뀌어 슬퍼지는 부분. <b>도♯·솔♯</b> 검은 건반과 <b>트릴</b> 두 곳이 나와요.",
  end:"처음 노래(A″, 39~52마디)로 돌아와 조용히 끝나요."
};
var follow=null,followStep=null;
function isDone(id,w){return store("hl-done-"+id+"-"+w)==="1";}
function stars(id){return (isDone(id,"R")?"★":"☆")+(isDone(id,"L")?"★":"☆");}
STEPS.forEach(function(st){
  st.orig={R:SE.parseBars(F.rh.slice(st.from-1,st.to)),L:SE.parseBars(F.lh.slice(st.from-1,st.to))};
  st.easy={R:SE.parseBars(easyRH(F.rh.slice(st.from-1,st.to))),L:SE.parseBars(F.lhEasy.slice(st.from-1,st.to))};
  st.origBpm=Math.round(F.bars.slice(st.from-1,st.to).reduce(function(a,b){return a+b.bpm;},0)/(st.to-st.from+1));
});
function mode(st){var d=$("step"+st.id);return d&&d.querySelector('[data-o="ver"]').value==="orig"?"orig":"easy";}
function stepBars(st,bpm){return BARS.slice(st.from-1,st.to).map(function(b){return {sig:3,key:-1,bpm:bpm*b.bpm/66};});}
var listEl=$("lessonList"),order=[];
STEPS.forEach(function(s){if(order.indexOf(s.part)<0)order.push(s.part);});
order.forEach(function(part){
  var box=document.createElement("div");box.className="part";
  box.innerHTML='<h3 class="parth">'+PARTS[part]+'</h3><p class="lead" style="margin:0 0 8px">'+PART_NOTE[part]+'</p>';
  STEPS.filter(function(s){return s.part===part;}).forEach(function(st){box.appendChild(card(st));});
  listEl.appendChild(box);
});
function card(st){
  var d=document.createElement("details");d.className="card step";d.id="step"+st.id;
  d.innerHTML='<summary><span class="snum">'+st.id+'</span><span class="stitle">'+st.title+'</span><span class="sstar" id="star'+st.id+'" title="오른손·왼손 따라치기 완료">'+stars(st.id)+'</span></summary>'+
    '<div class="sbody">'+
    '<div class="tags"><span class="tag">바장조 (♭1: 시♭)</span><span class="tag">3/4박자 사라방드</span><span class="tag">'+st.from+'~'+st.to+'마디</span><span class="tag">원곡 빠르기 ♩≈'+st.origBpm+'</span></div>'+
    '<p class="tip">💡 '+st.tip+'</p><p class="tip">👉 '+st.tip2+'</p>'+
    '<div class="ctrls opts"><label class="chk">악보 <select data-o="ver"><option value="easy" selected>🌱 쉬운 악보 (멜로디 + 베이스 한 음)</option><option value="orig">🎼 피아노 편곡 그대로 (트릴·펼친화음)</option></select></label></div>'+
    '<div class="score" id="score'+st.id+'"></div>'+
    '<div class="beatline" id="beat'+st.id+'">'+[1,2,3].map(function(i){return '<span class="beatdot">'+i+'</span>';}).join("")+'</div>'+
    '<div class="ctrls">'+
      '<button class="btn" data-a="R">▶ 오른손(멜로디)</button>'+
      '<button class="btn" data-a="B" style="background:#6a4bc4">▶ 양손 같이</button>'+
      '<button class="btn alt" data-a="L">▶ 왼손만</button>'+
      '<button class="btn alt" data-a="stop">⏹ 멈춤</button>'+
    '</div>'+
    '<div class="ctrls opts">'+
      '<label class="chk">빠르기 <select data-o="speed"><option value="slow">🐢 아주 느리게 (♩='+Math.round(st.bpm*.7)+')</option><option value="prac" selected>🚶 연습 (♩='+st.bpm+')</option><option value="orig">🏃 원곡 (♩≈'+st.origBpm+')</option></select></label>'+
      '<label class="chk"><input type="checkbox" data-o="metro" checked> 메트로놈</label>'+
      '<label class="chk"><input type="checkbox" data-o="loop"> 반복</label>'+
    '</div>'+
    '<div class="ctrls"><button class="btn green" data-a="FR">🎹 오른손 따라치기</button><button class="btn green" data-a="FL">🎹 왼손 따라치기</button></div>'+
    '<div class="msg" id="msg'+st.id+'">파란 건반을 따라 누르면 한 음씩 넘어가요. 원곡 악보에서는 같이 누를 건반이 여러 개일 수 있어요.</div>'+
    '<div class="kb" id="kb'+st.id+'"></div>'+
    '</div>';
  var drawn=false;
  st.draw=function(){
    if(SE.cur()&&SE.cur().chunks.some(function(c){return c.el===$("score"+st.id);}))return;
    var v=st[mode(st)];
    SE.render($("score"+st.id),{staves:[{clef:"treble",items:v.R,prefix:"R"+st.id+"-",labels:true,ott:true,autoClef:"row"},{clef:"bass",items:v.L,prefix:"L"+st.id+"-",labels:true,autoClef:"item"}],bars:stepBars(st,st.bpm),startBar:st.from});
    if(!drawn){
      drawn=true;window.addEventListener("resize",debounce(function(){if(d.open)st.draw();},200));
      st.kbAll=function(){var all=[];["orig","easy"].forEach(function(k){st[k].R.concat(st[k].L).forEach(function(it){it.notes.forEach(function(n){all.push(n.midi);});});});return all;};
      SE.drawKb($("kb"+st.id),st.kbAll());
      $("kb"+st.id).addEventListener("pointerdown",function(e){var k=e.target.closest("[data-m]");if(!k)return;e.preventDefault();press(st,+k.dataset.m);});
    }
  };
  d.addEventListener("toggle",function(){if(!d.open){if(followStep===st)endFollow();return;}if(!drawn)st.draw();});
  d.addEventListener("change",function(e){if(e.target.dataset.o==="ver"){SE.stopAll();endFollow();st.draw();}});
  d.addEventListener("click",function(e){
    var b=e.target.closest("[data-a]");if(!b)return;
    var a=b.dataset.a;
    if(a==="stop"){SE.stopAll();endFollow();return;}
    if(a==="FR"||a==="FL"){startFollow(st,a==="FR"?"R":"L");return;}
    if(SE.cur()&&SE.cur().btn===b){SE.stopAll();return;}
    endFollow();
    if($("kb"+st.id)._hand){SE.drawKb($("kb"+st.id),st.kbAll());$("kb"+st.id)._hand=null;}
    var sp=d.querySelector('[data-o="speed"]').value,bpm=sp==="slow"?Math.round(st.bpm*.7):sp==="orig"?st.origBpm:st.bpm;
    var m=mode(st),v=st[m],parts=[];var a0=a,b0=b;
    var aud=function(h){return m==="orig"?rawItems(h,st.from-1,st.to):SE.audioItems(v[h]);};
    if(a!=="L")parts.push({items:aud("R"),vel:.48},{items:v.R,prefix:"R"+st.id+"-",audio:false,light:true});
    if(a!=="R")parts.push({items:aud("L"),vel:a==="L"?.48:.34},{items:v.L,prefix:"L"+st.id+"-",audio:false,light:true});
    useSal().then(function(){SE.play([{el:$("score"+st.id),bars:stepBars(st,bpm),parts:parts,kb:$("kb"+st.id),beatsEl:$("beat"+st.id)}],{btn:b0,countIn:true,
      metro:d.querySelector('[data-o="metro"]').checked,loop:function(){return d.querySelector('[data-o="loop"]').checked;}});});
  });
  return d;
}
function msg(st,t,cls){var m=$("msg"+st.id);m.textContent=t;m.className="msg"+(cls?" "+cls:"");}
function press(st,m){
  ME.ac();useSal();ME.piano(m,ME.now()+.005,.5,.45);
  if(follow&&followStep===st)follow.press(m);
  else{var k=document.querySelector('#kb'+st.id+' [data-m="'+m+'"]');if(k){k.classList.add("on");setTimeout(function(){k.classList.remove("on");},180);}}
}
function endFollow(){if(follow){follow.end(true);follow=null;followStep=null;}}
function startFollow(st,hand){
  SE.stopAll();endFollow();
  var v=st[mode(st)],items=v[hand],prefix=hand+st.id+"-";
  var steps=items.filter(function(it){return !it.rest&&!it.cont&&!it.hidden;}).map(function(it){return {it:it,prefix:prefix,midis:it.notes.map(function(n){return n.midi;})};});
  followStep=st;
  var kbEl=$("kb"+st.id),hm=[];steps.forEach(function(x){hm=hm.concat(x.midis);});
  SE.drawKb(kbEl,hm);kbEl._hand=hand;
  document.querySelectorAll('#score'+st.id+' .n.pl').forEach(function(e){e.classList.remove("pl");});
  follow=new ME.Follow(steps,{kbRoot:$("kb"+st.id),
    onShow:function(s,i,n){msg(st,"다음 → "+s.it.notes.map(function(x){return x.sol;}).join("·")+(s.midis.length>1?" (같이 누르기)":"")+"  ("+(i+1)+" / "+n+")");setTimeout(function(){SE.revealKeys(kbEl,s.midis);},30);},
    onPartial:function(s,left){msg(st,"좋아요! 나머지 파란 건반도 같이 눌러요 ("+left.length+"개 남음)");},
    onWrong:function(){var sc=$("score"+st.id);sc.classList.remove("shake");void sc.offsetWidth;sc.classList.add("shake");msg(st,"앗! 다른 건반이에요. 파란 건반을 눌러 봐요.","bad");},
    onDone:function(){follow=null;followStep=null;ME.confetti();store("hl-done-"+st.id+"-"+hand,"1");$("star"+st.id).textContent=stars(st.id);
      msg(st,"🎉 참 잘했어요! "+(hand==="R"?"오른손 멜로디":"왼손 반주")+"를 끝까지 쳤어요. 이제 ▶ 소리와 같이 쳐 봐요!","good");}});
  document.querySelectorAll('[data-i^="'+prefix+'"].done').forEach(function(e){e.classList.remove("done");});
  kbEl.scrollIntoView({behavior:"smooth",block:"center"});
}
var first=$("step2");if(first){first.open=true;STEPS[1].draw();}
})();
