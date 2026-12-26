// Voices and the station band. With a Sarvam key the voices are Bulbul clips from the server. Without one they are silly made-up sounds.
import {VERSION} from '../version.js';import {MOODS as WAY,SPEAKERS} from './lines.js';
let ac,out,mus,on=true;const now=()=>ac.currentTime;
const nz=s=>{const b=ac.createBuffer(1,ac.sampleRate*s|0,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b};
let N;export function wake(){if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();out=ac.createDynamicsCompressor();const m=ac.createGain();out.connect(m);m.connect(ac.destination);out.m=m;m.gain.value=on?.9:0;mus=ac.createGain();mus.gain.value=.5;mus.connect(out);N=nz(2)}ac.resume()}
export const mute=v=>{on=!v;if(out)out.m.gain.value=on?.9:0};
const env=(g,t,a,d,v)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
const VOW=[[750,1150],[720,1300],[700,1100],[380,2100],[760,1200]];
// each mood: [relative pitch, start, length] for the five syllables of "kha-na-kha-li-ya", plus extras
const MOOD={
 laughing:{s:[[1.1,0,.1],[1.4,.13,.1],[1.2,.26,.1],[1.6,.39,.12],[1.9,.54,.2]],laugh:1,v:.8,len:1.5},
 sad:{s:[[1.05,.2,.17],[.98,.41,.17],[.92,.62,.17],[.84,.83,.2],[.7,1.08,.42]],wob:13,v:.6,sniff:1,len:1.55},
 angry:{s:[[1,0,.09],[1.25,.12,.09],[1.1,.24,.09],[1.35,.36,.1],[.95,.5,.3]],grit:1,v:1.1,len:.95},
 worried:{s:[[1.5,0,.05],[1.5,.1,.05],[1.55,.2,.07],[1.6,.34,.1],[1.7,.5,.1],[1.9,.66,.12],[2.15,.84,.35]],trem:19,v:.6,len:1.35},
 loving:{s:[[1.15,0,.2],[1.35,.22,.23],[1.25,.48,.2],[1.1,.71,.21],[.95,.95,.5]],soft:1,v:.6,len:1.5}};
/* shouts that are not part of the test */
const SHOUT={yay:{s:[[1.2,0,.08],[1.5,.1,.08],[2,.2,.28]],v:.75,len:.5},grr:{s:[[1,0,.08],[.8,.1,.08],[1.1,.2,.1],[.7,.32,.25]],grit:1,v:.9,len:.6},hype:{s:[[1,0,.08],[1.1,.1,.08],[1.25,.2,.08],[1.4,.3,.09],[1.6,.41,.45]],grit:1,v:.8,len:.9},eek:{s:[[2,0,.06],[2.6,.09,.06],[2,.18,.06],[2.7,.27,.1]],trem:24,v:.7,len:.4}};
/* your own recordings, one per mood; decoded in this browser and never uploaded */
export const pack={};export const packed=()=>Object.keys(MOOD).every(k=>pack[k]);
/* Bulbul's clips: clips[language][mood][m or f]. A stop uses them only when all of its clips have arrived, so the voice itself never gives a mood away. */
const clips={},coming={};let now_=null;export let live=false;export const cur=()=>now_;
export async function check(){try{const r=await fetch('../api/health');live=r.ok&&(r.headers.get('content-type')||'').includes('json')&&(await r.json()).sarvam===true}catch{live=false}return live}
/* cut the silence before and after the words */
const trim=b=>{const d=b.getChannelData(0);let m=0;for(const v of d)m=Math.max(m,Math.abs(v));if(m<.005)throw Error('silent');let i=0,j=d.length-1;while(Math.abs(d[i])<m*.04)i++;while(Math.abs(d[j])<m*.04)j--;i=Math.max(0,i-b.sampleRate*.03|0);j=Math.min(d.length,j+b.sampleRate*.12|0,i+4*b.sampleRate);const o=ac.createBuffer(1,j-i,b.sampleRate),q=o.getChannelData(0);for(let n=0;n<q.length;n++)q[n]=d[i+n]*.9/m;return o};
export function fetchAll(code){return coming[code]||(coming[code]=(async()=>{wake();const got=clips[code]=clips[code]||{},list=Object.keys(MOOD).flatMap(k=>Object.keys(SPEAKERS).map(s=>[k,s])).filter(([k,s])=>!got[k]?.[s]);
 const one=async()=>{for(let q;q=list.shift();){const r=await fetch(`../api/mood/${code}/${q[0]}/${q[1]}?v=${VERSION}`,{signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('no voice');(got[q[0]]=got[q[0]]||{})[q[1]]=trim(await ac.decodeAudioData(await r.arrayBuffer()))}};
 try{await Promise.all([one(),one(),one()]);return true}catch{list.length=0;delete coming[code];return false}})())}
export async function use(code){now_=null;const ok=live&&await fetchAll(code);now_=ok?code:null;return ok}
const long=()=>Math.max(...Object.entries(clips[now_]).flatMap(([k,c])=>Object.values(c).map(b=>b.duration/WAY[k].rate)));
function clip(mood,base,pan,vol,o){const v=WAY[mood],b=ac.createBufferSource(),g=ac.createGain(),p=ac.createStereoPanner(),t=now()+.02+(o.extra==='sigh'?.55:0);b.buffer=clips[now_][mood][base<180?'m':'f'];b.playbackRate.value=v.rate*(base===118?1:base>240?1.12:base>180?1+(base-215)/500:1+(base-140)/400)*Math.sqrt(o.rate||1);
 const len=b.buffer.duration/b.playbackRate.value;p.pan.value=Math.max(-.7,Math.min(.7,pan));g.gain.value=vol*{angry:1.5,sad:.8,loving:.85,worried:1,laughing:1.2}[mood]*(o.extra==='whisper'?.5:1);let last=b;const via=n=>{last.connect(n);last=n};
 if(mood==='angry'){const w=ac.createWaveShaper(),c=new Float32Array(257);for(let i=0;i<257;i++)c[i]=Math.tanh((i/128-1)*2.6);w.curve=c;via(w)}
 if(mood==='loving'){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=3400;via(f)}
 if(o.extra==='whisper'){const f=ac.createBiquadFilter();f.type='highpass';f.frequency.value=900;via(f)}
 const wave=(hz,amt,to)=>{const l=ac.createOscillator(),a=ac.createGain();l.frequency.value=hz;a.gain.value=amt;l.connect(a).connect(to);l.start(t);l.stop(t+len+.1)};
 if(mood==='sad')wave(5,45,b.detune);if(mood==='worried'){wave(11,g.gain.value*.35,g.gain);wave(8,40,b.detune)}
 last.connect(g).connect(p).connect(out);b.start(t);
 const air=(at,d,f,a)=>{const k=ac.createBufferSource(),e=ac.createGain(),q=ac.createBiquadFilter();k.buffer=N;q.type='bandpass';q.frequency.value=f;env(e,at,a,d,.4*vol);k.connect(q).connect(e).connect(p);k.start(at);k.stop(at+a+d+.05)};
 if(mood==='sad')for(const s of[0,.13])air(t+len+s,.06,2600,.05);if(o.extra==='sigh')air(t-.55,.3,800,.16);
 mus.gain.setTargetAtTime(.1,now(),.04);mus.gain.setTargetAtTime(.5,t+len,.2);return t-now()+len}
export const slot=()=>now_&&!packed()?Math.min(3.4,long()+.25):packed()?Math.min(4,Math.max(...Object.values(pack).map(b=>b.duration))*1.08)+.1:1.6;
/* Recorded voices: real people only. Several takes per word, silence trimmed, levels evened out. */
const W={sit:{s:[[1,0,.12],[1.2,.16,.12],[.9,.32,.3]]},dance:{s:[[1.1,0,.1],[1.4,.12,.1],[1.1,.24,.1],[1.5,.36,.3]]},stop:{s:[[1.3,0,.1],[1.3,.13,.12],[1,.29,.35]]},water:{s:[[1.2,0,.24],[1,.32,.12],[1.15,.48,.3]]},laugh:{s:[[1.5,0,.09],[1.3,.11,.09],[1.5,.22,.09],[1.7,.33,.32]]}};for(const k in W)SHOUT['t_'+k]={...W[k],v:.9,len:.8};
export const tulu={};export const tuluLen=k=>tulu[k]?.length?Math.min(4,Math.max(...tulu[k].map(b=>b.duration))):.8;
export async function loadTulu(k,file){wake();const b=await ac.decodeAudioData(await file.arrayBuffer()),d=b.getChannelData(0);let m=0;for(const v of d)m=Math.max(m,Math.abs(v));if(m<.005)throw Error('silent');let i=0,j=d.length-1;while(Math.abs(d[i])<m*.06)i++;while(Math.abs(d[j])<m*.06)j--;i=Math.max(0,i-b.sampleRate*.04|0);j=Math.min(d.length,j+b.sampleRate*.12|0,i+4*b.sampleRate);const o=ac.createBuffer(1,j-i,b.sampleRate),q=o.getChannelData(0);for(let n=0;n<q.length;n++)q[n]=d[i+n]*.9/m;(tulu[k]=tulu[k]||[]).push(o)}
export function sayTulu(k){const l=tulu[k];if(!l?.length)return say('t_'+k,205,-.2,1.1);const b=ac.createBufferSource();b.buffer=l[Math.random()*l.length|0];b.connect(out);b.start();const n=b.buffer.duration;mus.gain.setTargetAtTime(.1,ac.currentTime,.04);mus.gain.setTargetAtTime(.5,ac.currentTime+n,.2);return n}
export async function load(mood,file){wake();pack[mood]=await ac.decodeAudioData(await file.arrayBuffer())}
export function say(mood,base=150,pan=0,vol=1,o={}){let M=MOOD[mood]||SHOUT[mood];if(o.rate||o.extra){const k=1/(o.rate||1),q=o.extra==='sigh'?.5:0;M={...M,s:M.s.map(([r,s,l])=>[r,s*k+q,l*k]),len:M.len*k+q,whisper:o.extra==='whisper',sigh:q};if(M.laugh)M.lz=k}if(!ac)return M.len;if(now_&&!packed()&&MOOD[mood])return clip(mood,base,pan,vol,o);if(packed()&&MOOD[mood]){const b=ac.createBufferSource(),p=ac.createStereoPanner(),g=ac.createGain();b.buffer=pack[mood];b.playbackRate.value=base===118?1:.93+(base-100)/200*.2;p.pan.value=Math.max(-.7,Math.min(.7,pan));g.gain.value=vol*1.3;b.connect(g).connect(p).connect(out);b.start();const l=Math.min(4,b.buffer.duration/b.playbackRate.value);mus.gain.setTargetAtTime(.12,ac.currentTime,.04);mus.gain.setTargetAtTime(.5,ac.currentTime+l,.2);return l}const t0=now()+.02,p=ac.createStereoPanner(),G=ac.createGain();p.pan.value=Math.max(-.8,Math.min(.8,pan));G.gain.value=vol*M.v*.8;G.connect(p).connect(out);
 mus.gain.setTargetAtTime(.2,t0,.04);mus.gain.setTargetAtTime(.5,t0+M.len,.2);
 const syl=(hz,t,l,vw,amp)=>{const e=ac.createGain();env(e,t,M.soft?.05:.018,l,amp*(M.soft?2.2:1)*(M.whisper?1.5:1));let src;if(M.whisper){src=ac.createBufferSource();src.buffer=N;src.loop=true}else{src=ac.createOscillator();src.type=M.soft?'triangle':'sawtooth';src.frequency.setValueAtTime(hz*.94,t);src.frequency.linearRampToValueAtTime(hz,t+l*.35);src.frequency.linearRampToValueAtTime(hz*(mood==='sad'?.9:1.03),t+l);
   if(M.wob||M.trem){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=M.wob?6:M.trem;g.gain.value=hz*(M.wob?.05:.06);o.connect(g).connect(src.frequency);o.start(t);o.stop(t+l+.1)}}
  let last=src;if(M.grit){const w=ac.createWaveShaper(),c=new Float32Array(257);for(let i=0;i<257;i++)c[i]=Math.tanh((i/128-1)*7);w.curve=c;src.connect(w);last=w}
  vw.forEach((f,i)=>{const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=f*(base>210?1.2:1);b.Q.value=i?8:5;last.connect(b).connect(e)});e.connect(G);src.start(t);src.stop(t+l+.12);
  const k=ac.createBufferSource(),kg=ac.createGain(),kf=ac.createBiquadFilter();k.buffer=N;kf.type='highpass';kf.frequency.value=2200;env(kg,t-.006>0?t-.006:t,.003,.025,.12);k.connect(kf).connect(kg).connect(G);k.start(t);k.stop(t+.05)};
 M.s.forEach(([r,s,l],i)=>syl(base*r,t0+s,l,VOW[M.s.length>5?Math.max(0,i-2):i],1.5));
 if(M.sigh){const k=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();k.buffer=N;f.type='bandpass';f.frequency.value=800;f.Q.value=.6;env(g,t0,.16,.3,.5);k.connect(f).connect(g).connect(G);k.start(t0);k.stop(t0+.6)}
 if(M.laugh)for(let i=0;i<5;i++)syl(base*(1.9-i*.13),t0+(M.sigh||0)+.82*(M.lz||1)+i*.13,.075,VOW[0],1.3-i*.12);
 if(M.sniff)for(const s of[0,.12]){const k=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();k.buffer=N;f.type='bandpass';f.frequency.value=2600;env(g,t0+s,.05,.05,.3);k.connect(f).connect(g).connect(G);k.start(t0+s);k.stop(t0+s+.2)}
 return M.len}
const tone=(f,t,d,v,type='sine',to,dst=out)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);env(g,t,.005,d,v);o.connect(g).connect(dst);o.start(t);o.stop(t+d+.05)};
const hit=(t,d,v,f,q=1,dst=out,type='bandpass')=>{const k=ac.createBufferSource(),g=ac.createGain(),b=ac.createBiquadFilter();k.buffer=N;b.type=type;b.frequency.value=f;b.Q.value=q;env(g,t,.003,d,v);k.connect(b).connect(g).connect(dst);k.start(t,Math.random());k.stop(t+d+.05)};
export const fx={brake(){ac&&(tone(1500,now(),.5,.12,'sawtooth',500),hit(now(),.4,.4,2400,2))},throw(){ac&&tone(280,now(),.2,.16,'triangle',900)},good(n=1){if(!ac)return;[0,4,7,12].forEach((s,i)=>tone(523*2**((s+Math.min(n,8))/12),now()+i*.06,.22,.17,'triangle'));tone(1900,now(),.5,.07)},bad(){if(!ac)return;const t=now();for(let i=0;i<4;i++)tone(1100*(1+i*.31),t,.4,.1,'square');hit(t,.25,.6,900,.6);tone(190,t+.18,.4,.3,'sawtooth',70)},splat(){ac&&(hit(now(),.22,.9,420,.8),tone(150,now(),.18,.4,'sine',50))},bark(){if(ac)for(const i of[0,.17])tone(420,now()+i,.09,.3,'sawtooth',230)},tick(){ac&&tone(880,now(),.06,.1)},
 whistle(){if(!ac)return;const t=now();for(const f of[620,740,930]){const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(f*.96,t);o.frequency.linearRampToValueAtTime(f,t+.12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+.06);g.gain.setValueAtTime(.12,t+.75);g.gain.linearRampToValueAtTime(0,t+1);o.connect(g).connect(out);o.start(t);o.stop(t+1.1)}},win(){if(ac)[0,2,4,7,9,12,16].forEach((s,i)=>tone(392*2**(s/12),now()+i*.09,.3,.18,'triangle'))}};
// a small dhol-and-harmonium loop; call often, it schedules ahead
let nx=0,st=0;const TUNE=[0,null,4,5,7,null,5,4,0,null,-3,0,2,4,2,null,0,null,4,5,7,9,7,null,12,null,9,7,5,4,2,null];
export function band(bpm){if(!ac)return;const s=60/bpm/2;if(nx<now())nx=now()+.05;while(nx<now()+.2){const t=nx,i=st%16;if([0,3,6,10].includes(i))tone(120,t,.2,.62,'sine',52,mus);if([2,4,7,8,12,14].includes(i))tone(i%4?410:330,t,.07,.22,'triangle',i%4?380:300,mus);if(i%4===2)hit(t,.05,.24,1900,1,mus);hit(t,.02,i%2?.05:.1,7000,1,mus,'highpass');const n=TUNE[st%32];if(n!==null){tone(294*2**(n/12),t,s*1.5,.08,'square',0,mus);tone(588*2**(n/12),t,s*1.2,.035,'sawtooth',0,mus)}if(i%8===0)tone(st%32<16?73.4:98,t,s*5,.24,'triangle',0,mus);nx+=s;st++}}
