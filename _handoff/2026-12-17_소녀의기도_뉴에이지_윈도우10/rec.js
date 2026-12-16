// node rec.js <시작 프레임> <끝 프레임> <출력.mp4> [쿼리]  (마이크로소프트 엣지로 화면을 한 장씩 찍어 영상으로)
const { chromium } = require("playwright-core"), { spawn } = require("child_process");
const [A, B, OUT, QS, PG] = [+process.argv[2], +process.argv[3], process.argv[4], process.argv[5] || "data=w10", process.argv[6] || "prayer-genre5-w10-video.html"];
const FF = "C:/Users/piano/tools/ffmpeg/ffmpeg.exe";
(async () => {
  const b = await chromium.launch({ channel: "msedge", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--force-device-scale-factor=1"] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on("pageerror", e => console.log("ERR", e.message));
  await p.goto("http://localhost:8773/claude/" + PG + "?rec=1&" + QS);
  await p.waitForFunction(() => window.READY, { timeout: 120000 });
  await p.waitForTimeout(800);
  const ff = spawn(FF, ["-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", "30", "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "22", "-pix_fmt", "yuv420p", OUT]);
  for (let f = A; f < B; f++) {
    await p.evaluate(x => renderVideo(x), f / 30);
    const buf = await p.screenshot({ type: "jpeg", quality: 90 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once("drain", r));
    if (f % 300 === 0) console.log(OUT, f, "/", B);
  }
  ff.stdin.end(); await new Promise(r => ff.on("close", r)); console.log("DONE", OUT); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
