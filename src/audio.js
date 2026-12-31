// All sound is made here from oscillators and noise. No recordings are used.
let ac,mg,mu,amb,noiseB;export const A={vol:.7,music:true,voice:false};
export function initAudio(){if(ac)return ac.resume();ac=new(window.AudioContext||window.webkitAudioContext)();mg=ac.createGain();mg.gain.value=A.vol;mg.connect(ac.destination);mu=ac.createGain();mu.gain.value=.13;mu.connect(mg);amb=ac.createGain();amb.gain.value=.5;amb.connect(mg);
 noiseB=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 // wind bed
 const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseB;s.loop=true;f.type='lowpass';f.frequency.value=420;g.gain.value=.05;s.connect(f).connect(g).connect(amb);s.start();A.wind=g;A.windF=f;loop()}
export const setVol=v=>{A.vol=v;if(mg)mg.gain.value=v};export const setMusic=b=>{A.music=b;if(mu)mu.gain.value=b?.13:0};
function tone(f,t,d,type='sine',v=.3,f2,out=mg,att=.008){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.exponentialRampToValueAtTime(.0006,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.03)}
function nz(t,d,v,f,q=1,type='bandpass',f2,out=mg){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseB;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0006,t+d);s.connect(b).connect(g).connect(out);s.start(t,Math.random());s.stop(t+d+.02)}
export function sfx(n,p=0,vol=1){if(!ac)return;const t=ac.currentTime,V=vol;
 ({bell(){const f=p||620;[1,2.01,2.76,4.07,5.4].forEach((k,i)=>tone(f*k,t,3.2/(1+i*.5),'sine',.3*V/(i+1)))},step(){nz(t,.035,.05*V,p?2600:1100,1.5)},
  jump(){tone(300,t,.12,'sine',.12*V,520)},land(){nz(t,.07,.14*V,500,1)},nut(){nz(t,.05,.3*V,3200,3);nz(t+.07,.05,.25*V,2600,3);tone(1300,t+.1,.15,'triangle',.15*V,1900)},
  chirp(){for(let i=0;i<5;i++)tone(3400+Math.random()*300,t+i*.07,.045,'square',.07*V,2600)},splash(){nz(t,.45,.35*V,1500,.6,'lowpass',280)},
  cp(){tone(880,t,.18,'triangle',.22*V);tone(1320,t+.09,.25,'triangle',.2*V)},start(){[392,523,659].forEach((f,i)=>tone(f,t+i*.11,.3,'triangle',.2*V));tone(196,t,.5,'sawtooth',.06*V)},
  win(){[523,659,784,1047,1319].forEach((f,i)=>tone(f,t+i*.1,.5,'triangle',.22*V));for(let i=0;i<3;i++)tone(131*(i+1),t+.5,1.2,'sine',.12*V)},fail(){[330,262,196].forEach((f,i)=>tone(f,t+i*.2,.4,'sawtooth',.06*V))},
  hawk(){tone(2300,t,.7,'sawtooth',.1*V,1500);tone(2500,t+.05,.6,'sine',.12*V,1400)},hit(){nz(t,.2,.4*V,300,1);tone(160,t,.25,'sine',.3*V,60)},
  click(){tone(700,t,.05,'triangle',.1*V)},discover(){[587,880,1175].forEach((f,i)=>tone(f,t+i*.14,.9,'sine',.16*V));tone(147,t,1.6,'sine',.12*V)},
  peacock(){tone(900,t,.35,'sawtooth',.05*V,1500);tone(1500,t+.33,.5,'sawtooth',.05*V,800)},conch(){tone(233,t,2.2,'sawtooth',.09*V,247,mg,.5);tone(466,t,2.2,'sine',.08*V,494,mg,.6)}}[n]||(()=>{}))()}
// a slow drone with a wandering flute line in an evening pentatonic; and birds
const SC=[0,2,4,7,9,12,14,16,19];let nt=0,deg=3,bird=0;
function loop(){setInterval(()=>{if(!ac||ac.state!='running')return;const t=ac.currentTime;
 if(A.music&&nt<t+.5){if(nt<t)nt=t+.1;for(const f of[110,164.8,220])tone(f,nt,7,'sine',.16,0,mu,2.5);tone(110.4,nt,7,'sawtooth',.03,0,mu,3);
  let tt=nt+.4;for(let i=0;i<4;i++){if(Math.random()<.72){deg=Math.max(0,Math.min(8,deg+((Math.random()*5|0)-2)));const d=[.9,1.4,1.9][Math.random()*3|0];tone(440*2**(SC[deg]/12),tt,d,'sine',.2,0,mu,.12);tone(880*2**(SC[deg]/12),tt,d*.6,'sine',.03,0,mu,.1)}tt+=1.5}nt+=6}
 if(t>bird&&!A.nightQuiet){bird=t+1.2+Math.random()*5;const b=2600+Math.random()*2200,n=2+(Math.random()*5|0),v=.02+Math.random()*.035;for(let i=0;i<n;i++)tone(b*(1+Math.random()*.15),t+i*(.07+Math.random()*.05),.06,'sine',v,b*(.8+Math.random()*.5),amb)}},400)}
let vs=[];const lv=()=>vs=speechSynthesis.getVoices();if(window.speechSynthesis){lv();speechSynthesis.onvoiceschanged=lv}
export function say(text){if(!A.voice||!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);const v=vs.find(v=>v.lang.replace('_','-')=='en-IN')||vs.find(v=>v.lang.startsWith('en'));if(v)u.voice=v;u.lang='en-IN';u.rate=.96;u.volume=A.vol;speechSynthesis.speak(u)}
export const hush=()=>window.speechSynthesis&&speechSynthesis.cancel();
