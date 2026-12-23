// CFG=cfg.json SEG=seg.json OUT=silent.mp4 node render.js video | preview t1 t2 ...
const {chromium}=require('playwright'),{spawn,execSync}=require('child_process'),fs=require('fs');
const cfg=JSON.parse(fs.readFileSync(process.env.CFG||'cfg.json')),seg=JSON.parse(fs.readFileSync(process.env.SEG||'seg.json')),OUT=process.env.OUT||'silent.mp4';
(async()=>{const b=await chromium.launch();const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/video.html');await p.evaluate(([c,s])=>init(c,s),[cfg,seg]);await p.evaluate(()=>Promise.all(['Hand','Anton','Arch','Play','Mono','Bowl'].map(f=>document.fonts.load('40px '+f))));return p};
const p=await mk();fs.writeFileSync('eventos.json',JSON.stringify(await p.evaluate(()=>events())));const END=await p.evaluate(()=>END());console.log('dur',END);
if(process.argv[2]==='preview'){let i=0;for(const t of process.argv.slice(3).map(Number)){await p.evaluate(t=>render(t),t);await p.screenshot({path:`prev/${String(i++).padStart(2,'0')}.jpg`,type:'jpeg',quality:75})}await b.close();return}
const N=Math.ceil(END*30),W=4,per=Math.ceil(N/W);
await Promise.all([...Array(W)].map(async(_,w)=>{const q=w?await mk():p;const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-i','-','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p',`part${w}.mp4`],{stdio:['pipe','ignore','inherit']});
for(let i=w*per;i<Math.min(N,(w+1)*per);i++){await q.evaluate(t=>render(t),i/30);const f=await q.screenshot({type:'jpeg',quality:93});if(!ff.stdin.write(f))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',r))}));
fs.writeFileSync('l.txt',[0,1,2,3].map(i=>`file part${i}.mp4`).join('\n'));execSync(`ffmpeg -y -loglevel error -f concat -i l.txt -c copy ${OUT}`);await b.close()})();
