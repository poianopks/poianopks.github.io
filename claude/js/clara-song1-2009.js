/* 클라라_M_자작곡1 2009 원곡: 그날의 연주 시간 그대로 움직이는 건반·악보 + 야마하 C5 음색 + 원본 비교 */
(function(){
"use strict";
var SE=window.SE,ME=window.ME,S=JSON.parse(document.getElementById("song").textContent);
function $(i){return document.getElementById(i);}
var SOL=["도","도♯","레","레♯","미","파","파♯","솔","솔♯","라","라♯","시"];
var N=S.notes,BARS=S.bars,AN=S.anch,NB=BARS.length,off=[0];
BARS.forEach(function(b){off.push(off[off.length-1]+b.sig);});
var R=SE.parseBars(S.rh),L=SE.parseBars(S.lh),box=$("score"),ORIG=$("orig");

/* ---------- 박자와 그날의 시간 ---------- */
function b2t(g){var k=0;while(k<AN.length-2&&AN[k+1][0]<=g)k++;var a=AN[k],b=AN[k+1];return a[1]+(g-a[0])*(b[1]-a[1])/(b[0]-a[0]);}
function t2b(t){if(t<=AN[0][1])return 0;var k=0;while(k<AN.length-2&&AN[k+1][1]<=t)k++;var a=AN[k],b=AN[k+1];return Math.min(S.beats,a[0]+(t-a[1])*(b[0]-a[0])/(b[1]-a[1]));}
function barOf(g){var b=0;while(b<NB-1&&off[b+1]<=g+1e-6)b++;return b;}

var st={on:false,mode:"B",live:true,bpm:69,pos:0,t0:0,ix:0,ev:[],loop:0,bar:0,end:0,seg:null};
function isLive(){return st.mode==="O"||st.mode==="X"||st.mode==="A"||$("spd").value==="live";}
function nT(n){return st.live?n.t:n.g*60/st.bpm;}
function nD(n){return st.live?n.d:Math.max(.12,n.len*60/st.bpm*.95);}
function p2b(p){return st.live?t2b(p):p*st.bpm/60;}
function b2p(g){return st.live?b2t(g):g*60/st.bpm;}
function hears(n){return st.mode!=="R"&&st.mode!=="L"||st.mode===n.h;}

/* ---------- 야마하 C5 그랜드 (Salamander) ---------- */
var ctx=null,out=null,pianoBus=null,origBus=null,SMP={},loading=null,voices=[],kind="";
var NAME={9:"A",0:"C",3:"Ds",6:"Fs"},YDP=[31,34,37,40,43,46,49,52,55,58,61,64,67,70,73,76,79,82,85,88,91,94,97,100];
function ac(){
 if(!ctx){ctx=ME&&ME.ac?ME.ac():new(window.AudioContext||window.webkitAudioContext)();
  out=ctx.createDynamicsCompressor();out.connect(ctx.destination);
  pianoBus=ctx.createGain();pianoBus.gain.value=.9;
  var pp=ctx.createStereoPanner?ctx.createStereoPanner():null;
  if(pp){pianoBus.connect(pp);pp.connect(out);pianoBus._pan=pp;}else pianoBus.connect(out);
  try{var src=ctx.createMediaElementSource(ORIG);origBus=ctx.createGain();origBus.gain.value=1;var op=ctx.createStereoPanner?ctx.createStereoPanner():null;
   if(op){src.connect(origBus);origBus.connect(op);op.connect(ctx.destination);origBus._pan=op;}else{src.connect(origBus);origBus.connect(ctx.destination);}}catch(e){origBus=null;}}
 if(ctx.state==="suspended")ctx.resume();return ctx;}
function pan(both){if(pianoBus&&pianoBus._pan)pianoBus._pan.pan.value=both?.7:0;if(origBus&&origBus._pan)origBus._pan.pan.value=both?-.7:0;}
function dec(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(u);return r.arrayBuffer();}).then(function(b){return new Promise(function(res,rej){ctx.decodeAudioData(b,res,rej);});});}
function load(){
 if(loading)return loading;ac();var need={};
 N.forEach(function(n){need[Math.max(21,Math.min(108,Math.round(n.m/3)*3))]=1;});
 for(var m=45;m<=102;m+=3)need[m]=1;
 loading=Promise.all(Object.keys(need).map(function(s){s=+s;return dec("https://tonejs.github.io/audio/salamander/"+NAME[s%12]+(Math.floor(s/12)-1)+".mp3").then(function(b){SMP[s]=b;});}))
  .then(function(){kind="salamander";},function(){SMP={};return Promise.all(YDP.map(function(n){return dec("media/ydp/n"+n+".mp3").then(function(b){SMP[n]=b;});})).then(function(){kind="ydp";},function(){kind="basic";});});
 return loading;}
function tone(m,at,d,v){
 ac();var s=null;for(var k in SMP){k=+k;if(s===null||Math.abs(k-m)<Math.abs(s-m))s=k;}
 var g=ctx.createGain(),src;
 if(s!==null){src=ctx.createBufferSource();src.buffer=SMP[s];src.playbackRate.value=Math.pow(2,(m-s)/12);g.gain.setValueAtTime(v,at);}
 else{src=ctx.createOscillator();src.type="triangle";src.frequency.value=440*Math.pow(2,(m-69)/12);g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v*.4,at+.01);}
 g.gain.setTargetAtTime(0,at+d,.16);src.connect(g);g.connect(pianoBus);src.start(at);src.stop(at+d+1.4);
 voices.push([src,g]);if(voices.length>120)voices.splice(0,40);}
function hush(){if(!ctx)return;voices.forEach(function(v){try{v[1].gain.cancelScheduledValues(0);v[1].gain.setTargetAtTime(0,ctx.currentTime,.03);v[0].stop(ctx.currentTime+.2);}catch(e){}});voices=[];}

/* ---------- 재생 ---------- */
var MODE={B:"양손",R:"오른손 멜로디",L:"왼손 반주",O:"2009년 원본 녹음",X:"원본(왼쪽 귀) + 피아노(오른쪽 귀)",A:"이 마디 원본 → 피아노"};
function pos(){if(!st.on)return st.pos;if(st.mode==="O"||st.mode==="X")return ORIG.currentTime;if(st.mode==="A"&&st.seg)return st.seg.pos();return Math.max(0,ctx.currentTime-st.t0);}
var token=0;
function stop(){if(st.on)st.pos=pos();st.on=false;st.seg=null;ORIG.pause();hush();document.querySelectorAll("[data-p]").forEach(function(b){b.classList.remove("on");});}
function schedule(from,until,shift){
 st.ev=N.filter(function(n){return hears(n)&&nT(n)>=from-.01&&nT(n)<until-.01;}).sort(function(a,b){return nT(a)-nT(b);});
 st.ix=0;st.t0=shift;}
function start(mode,g){
 stop();var my=++token;st.mode=mode;st.live=isLive();st.bpm=+$("spd").value||69;st.loop=+$("loop").value;
 st.bar=barOf(g);var from=g<=0?0:b2p(g)-.03;st.pos=from;pan(mode==="X");
 var btn=document.querySelector('[data-p="'+mode+'"]');if(btn)btn.classList.add("on");
 st.end=(st.loop===2||mode==="A")?b2p(off[st.bar+1]):st.live?58.6:S.beats*60/st.bpm+1;
 if(mode==="O"||mode==="X"){
  ac();var go=function(){ORIG.currentTime=Math.max(0,from);return ORIG.play().then(function(){if(my!==token){ORIG.pause();return;}
   if(mode==="X")schedule(from,st.end,ctx.currentTime-ORIG.currentTime+.02);st.on=true;});};
  (mode==="X"?load().then(function(){if(my===token)return go();}):go()).catch(function(){$("now").textContent="소리를 불러오지 못했어요. 한 번 더 눌러 주세요.";stop();});
  if(mode==="X")$("now").textContent="그랜드피아노 소리를 불러오는 중이에요…";return;}
 if(mode==="A"){
  ac();$("now").textContent="그랜드피아노 소리를 불러오는 중이에요…";
  var a=b2t(off[st.bar]),b=b2t(off[st.bar+1]);
  load().then(function(){if(my!==token)return;pan(false);ORIG.currentTime=Math.max(0,a-.05);ORIG.play().then(function(){if(my!==token){ORIG.pause();return;}
   st.on=true;var part=1;st.seg={pos:function(){return part===1?ORIG.currentTime:Math.max(0,ctx.currentTime-st.t0);}};
   var w=setInterval(function(){if(my!==token||!st.on){clearInterval(w);return;}
    if(part===1&&ORIG.currentTime>=b){ORIG.pause();part=2;schedule(a,b,ctx.currentTime+.5-a);$("now").textContent="▶ "+(st.bar+1)+"마디 · 이제 피아노로 들어요";}},40);});});
  return;}
 $("now").textContent="그랜드피아노 소리를 불러오는 중이에요…";ac();
 load().then(function(){if(my!==token)return;schedule(from,st.end,ctx.currentTime+.15-from);st.on=true;});}
setInterval(function(){if(!st.on||!st.ev.length||st.mode==="O")return;var p=ctx.currentTime-st.t0;
 while(st.ix<st.ev.length&&nT(st.ev[st.ix])<p+.35){var n=st.ev[st.ix++];tone(n.m,Math.max(ctx.currentTime,nT(n)+st.t0),nD(n),n.h==="R"?.78:.5);}},50);

/* ---------- 움직이는 악보 ---------- */
var lit={},lastRow=null;
function draw(){SE.render(box,{staves:[{clef:"treble",items:R,prefix:"R",labels:$("lab").checked,ott:true},{clef:"bass",items:L,prefix:"L",labels:$("lab").checked,autoClef:"bar"}],bars:BARS,startBar:1});lit={};lastRow=null;}
function light(p,g){
 var now={};N.forEach(function(n){if(!hears(n))return;var a=nT(n);if(p>=a&&p<a+Math.max(.15,nD(n)))now[n.h+n.i]=n.h;});
 Object.keys(lit).forEach(function(k){if(!now[k]&&box._nodes&&box._nodes[k])box._nodes[k].classList.remove("onR","onL");});
 Object.keys(now).forEach(function(k){if(!lit[k]&&box._nodes&&box._nodes[k])box._nodes[k].classList.add("on"+now[k]);});lit=now;
 var b=barOf(g),B=box._bars&&box._bars[b];if(!B)return;var row=box._rows[B.row],ph=row&&row.querySelector(".ph");if(!ph)return;
 if(lastRow!==row){if(lastRow&&lastRow.querySelector(".ph"))lastRow.querySelector(".ph").style.display="none";ph.style.display="";lastRow=row;
  if(st.on)box.scrollTo({top:Math.max(0,box.scrollTop+row.getBoundingClientRect().top-box.getBoundingClientRect().top-6),behavior:"smooth"});}
 ph.setAttribute("transform","translate("+B.x(Math.min(BARS[b].sig-.001,g-off[b])).toFixed(1)+",0)");}
box.addEventListener("click",function(e){var b=SE.barFromClick(box,e);if(b!=null)start(st.mode==="O"?"B":st.mode,off[b]);});

/* ---------- 떨어지는 음표 + 건반 ---------- */
var cv=$("stage"),cx=cv.getContext("2d"),W=0,H=0,LO=43,HI=101,K={},KH=0,press={},lastSig="";
var css=getComputedStyle(document.documentElement),CR=css.getPropertyValue("--rh").trim()||"#d1495b",CL=css.getPropertyValue("--lh").trim()||"#2470c8";
function black(m){return[1,3,6,8,10].indexOf(m%12)>=0;}
function size(){var d=Math.min(2,window.devicePixelRatio||1);W=cv.clientWidth;H=W<600?400:460;cv.style.height=H+"px";cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);
 var w=0,m;for(m=LO;m<=HI;m++)if(!black(m))w++;var kw=W/w,x=0;KH=W<600?92:120;K={};
 for(m=LO;m<=HI;m++){if(black(m))K[m]={x:x-kw*.32,w:kw*.64,b:1};else{K[m]={x:x,w:kw};x+=kw;}}}
function paint(){
 var p=pos(),g=Math.max(0,p2b(p));
 if(st.on&&p>=st.end+(st.mode==="A"?.6:0)){
  if(st.mode==="A"){stop();st.pos=b2t(off[st.bar]);$("now").textContent=(st.bar+1)+"마디 비교가 끝났어요. 다른 마디를 눌러 보세요.";}
  else if(st.loop===2)start(st.mode,off[st.bar]);else if(st.loop===1)start(st.mode,0);
  else{stop();st.pos=0;p=0;g=0;$("now").textContent="끝났어요. 다시 들으려면 단추를 누르세요.";}}
 var sig=[st.on,p.toFixed(3),W,st.mode,st.live,st.bpm,Object.keys(press).join()].join("|");
 if(!st.on&&sig===lastSig){requestAnimationFrame(paint);return;}lastSig=sig;
 var top=H-KH,SP=3.2,on={};cx.fillStyle="#10131c";cx.fillRect(0,0,W,H);
 cx.strokeStyle="rgba(255,255,255,.12)";cx.fillStyle="rgba(255,255,255,.55)";cx.font="bold 12px sans-serif";cx.textAlign="left";
 BARS.forEach(function(b,i){var y=top-(b2p(off[i])-p)/SP*top;if(y>0&&y<top){cx.beginPath();cx.moveTo(0,y);cx.lineTo(W,y);cx.stroke();cx.fillText((i+1)+"마디",4,y-4);}});
 N.forEach(function(n){var a=nT(n),d=nD(n);if(a>p+SP||a+d<p-.1)return;var k=K[n.m];if(!k)return;var y1=top-(a-p)/SP*top,h=Math.max(12,d/SP*top-2),c=n.h==="R"?CR:CL,play=p>=a&&p<a+Math.max(.15,d);
  cx.save();cx.beginPath();cx.rect(0,0,W,top);cx.clip();cx.globalAlpha=hears(n)?1:.18;cx.fillStyle=c;var w=Math.max(7,k.w-2),x=k.x+k.w/2-w/2;cx.beginPath();if(cx.roundRect)cx.roundRect(x,y1-h,w,h,4);else cx.rect(x,y1-h,w,h);cx.fill();
  if((W>=600||w>11)&&h>13){cx.fillStyle="#fff";cx.font="bold 11px sans-serif";cx.textAlign="center";cx.fillText(SOL[n.m%12],x+w/2,y1-4);}cx.restore();if(play&&hears(n))on[n.m]=c;});
 for(var pass=0;pass<2;pass++)for(var m=LO;m<=HI;m++){var k=K[m];if(!!k.b!==!!pass)continue;cx.fillStyle=on[m]||(press[m]?"#f0a020":pass?"#1a1a1f":"#fbf8f1");cx.fillRect(k.x+.5,top,k.w-1,pass?KH*.62:KH);
  if(!pass&&(W>=600||m%12===0)){cx.fillStyle=on[m]?"#fff":"#777";cx.font=(W<600?9:11)+"px sans-serif";cx.textAlign="center";cx.fillText(SOL[m%12],k.x+k.w/2,H-7);}}
 cx.fillStyle="#f0a020";cx.fillRect(0,top-2,W,3);
 light(p,g);var b=barOf(g);
 if(st.on){$("now").textContent="▶ "+(b+1)+" / "+NB+"마디"+(BARS[b].ch?" · "+BARS[b].ch+" 화음":"")+" · "+MODE[st.mode];if(document.activeElement!==$("prog"))$("prog").value=Math.round(g/S.beats*1000);}
 markBar(b);requestAnimationFrame(paint);}
cv.addEventListener("pointerdown",function(e){var r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top-(H-KH);if(y<0)return;var hit=null;
 for(var m=LO;m<=HI;m++){var k=K[m];if(x>=k.x&&x<k.x+k.w&&(k.b?y<KH*.62:hit===null))hit=m;}if(hit===null)return;
 ac();load().then(function(){tone(hit,ctx.currentTime,1.2,.8);});press[hit]=1;setTimeout(function(){delete press[hit];},350);$("now").textContent="방금 누른 건반: "+SOL[hit%12]+" ("+hit+"번)";});

/* ---------- 원본 비교 막대 ---------- */
var MB=$("match"),mbars=[];
if(MB&&S.match){var mx=100;S.match.forEach(function(v,i){var d=document.createElement("button");d.className="mbar";d.title=(i+1)+"마디";
 d.innerHTML='<span class="mb" style="height:'+Math.max(6,v)+'%"></span><b>'+(i+1)+'</b>';
 d.onclick=function(){start("A",off[i]);};MB.appendChild(d);mbars.push(d);});}
var lastMark=-1;function markBar(b){if(b===lastMark||!mbars.length)return;if(mbars[lastMark])mbars[lastMark].classList.remove("cur");if(mbars[b])mbars[b].classList.add("cur");lastMark=b;}

/* ---------- 단추 ---------- */
document.querySelectorAll("[data-p]").forEach(function(b){b.onclick=function(){
 if(st.on&&st.mode===b.dataset.p){token++;stop();return;}
 var g=p2b(st.pos);start(b.dataset.p,g>=S.beats-.2?0:g);};});
$("stop").onclick=function(){token++;stop();st.pos=0;$("prog").value=0;$("now").textContent="처음으로 돌아왔어요.";};
function redo(){var g=p2b(pos()),was=st.on,m=st.mode;stop();st.live=isLive();st.bpm=+$("spd").value||69;st.pos=g<=0?0:b2p(g);if(was)start(m,g);}
$("spd").onchange=redo;$("loop").onchange=redo;$("lab").onchange=function(){draw();lastSig="";};
$("prog").onchange=function(){var g=this.value/1000*S.beats,was=st.on;this.blur();if(was)start(st.mode,g);else{st.live=isLive();st.pos=b2p(g);lastSig="";}};
var rt;addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(function(){size();draw();lastSig="";},200);});
size();draw();paint();
window.__clara={st:st,pos:pos,kind:function(){return kind;},N:N};
})();
