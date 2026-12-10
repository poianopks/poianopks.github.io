const {chromium}=require('playwright');const {spawn}=require('child_process');
const [mode,A,B,OUT]=[process.argv[2],+process.argv[3],+process.argv[4],process.argv[5]];const W=mode==='short'?1080:1920,H=mode==='short'?1920:1080;
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:W,height:H}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8773/claude/schubert-serenade-video.html?rec=1&mode='+mode);await p.waitForFunction(()=>window.READY,{timeout:120000});
const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','21','-pix_fmt','yuv420p',OUT]);
for(let f=A;f<B;f++){await p.evaluate(x=>renderVideo(x),f/30);const buf=await p.screenshot({type:'jpeg',quality:88});
 if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(f%600===0)console.log(OUT,f,'/',B);}
ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log('DONE',OUT);await b.close();})();
