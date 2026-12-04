// Plays an F1 team-radio style "Box, box": a key-up chirp, static, the voice
// through a narrow radio filter, then a squelch and the key-down chirp.
// The voice is made once by Windows text-to-speech in the main process.
const {ipcRenderer}=require('electron');
let ctx=null,voicePromise=null;

function arrayBuffer(bytes){const u=new Uint8Array(bytes);return u.buffer.slice(u.byteOffset,u.byteOffset+u.byteLength);}
function voice(){
 if(!voicePromise)voicePromise=ipcRenderer.invoke('box-box-voice').then(bytes=>bytes?ctx.decodeAudioData(arrayBuffer(bytes)):null).catch(()=>null);
 return voicePromise;
}
function noiseBuffer(seconds){
 const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*seconds),ctx.sampleRate),data=buffer.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 return buffer;
}
function crunch(amount){
 const curve=new Float32Array(1024);
 for(let i=0;i<curve.length;i++){const x=i*2/curve.length-1;curve[i]=(1+amount)*x/(1+amount*Math.abs(x));}
 return curve;
}
function chirp(out,at,freq,length){
 const osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.type='square';osc.frequency.value=freq;
 gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.05,at+.005);gain.gain.setValueAtTime(.05,at+length-.01);gain.gain.linearRampToValueAtTime(0,at+length);
 osc.connect(gain).connect(out);osc.start(at);osc.stop(at+length);
}
function hiss(out,from,to,level,centre){
 const src=ctx.createBufferSource(),band=ctx.createBiquadFilter(),gain=ctx.createGain();
 src.buffer=noiseBuffer(to-from);band.type='bandpass';band.frequency.value=centre;band.Q.value=.7;
 gain.gain.setValueAtTime(0,from);gain.gain.linearRampToValueAtTime(level,from+.02);gain.gain.setValueAtTime(level,to-.03);gain.gain.linearRampToValueAtTime(0,to);
 src.connect(band).connect(gain).connect(out);src.start(from);src.stop(to);
}

async function playBoxRadio(){
 try{
  ctx=ctx||new AudioContext();
  if(ctx.state==='suspended')await ctx.resume();
  const spoken=await voice();
  const out=ctx.createGain();out.gain.value=.9;out.connect(ctx.destination);
  const start=ctx.currentTime+.05,talk=start+.28,length=spoken?spoken.duration:.5,end=talk+length+.12;
  chirp(out,start,1050,.07);chirp(out,start+.09,1400,.07);
  hiss(out,start+.17,end,.05,1800);
  if(spoken){
   const src=ctx.createBufferSource(),low=ctx.createBiquadFilter(),high=ctx.createBiquadFilter(),shape=ctx.createWaveShaper(),gain=ctx.createGain();
   src.buffer=spoken;high.type='highpass';high.frequency.value=500;low.type='lowpass';low.frequency.value=2800;
   shape.curve=crunch(6);gain.gain.value=1.4;
   src.connect(high).connect(shape).connect(low).connect(gain).connect(out);src.start(talk);
  }
  hiss(out,end,end+.09,.22,2500);
  chirp(out,end+.1,1400,.06);chirp(out,end+.18,1050,.06);
 }catch(_){/* Sound is a nice-to-have; the pit stop still shows without it. */}
}

module.exports={playBoxRadio};
