// A slow, quiet chord with a different upper note at each destination.
let ac,master,on=false,pulse,stopTimer
const frequencies=[196,293.665,369.994,440,493.883,587.33]
function note(freq,delay,duration,gain) {
  const osc=ac.createOscillator(), envelope=ac.createGain(), start=ac.currentTime+delay
  osc.frequency.value=freq
  envelope.gain.setValueAtTime(0,start)
  envelope.gain.linearRampToValueAtTime(gain,start+Math.min(1.3,duration*.18))
  envelope.gain.exponentialRampToValueAtTime(.0001,start+duration)
  osc.connect(envelope).connect(master)
  osc.onended=()=>{osc.disconnect();envelope.disconnect()}
  osc.start(start);osc.stop(start+duration+.01)
}
export function ring(n) {
  if(!on||document.hidden)return
  const root=frequencies[(n+frequencies.length)%frequencies.length]
  note(root,0,2.4,.085)
  note(root*2,.115,1.56,.024)
  note(root*1.501,.32,2.3,.019)
}
export function setupAudio(control) {
  const Context=window.AudioContext||window.webkitAudioContext
  if(!Context){control.hidden=true;return}
  let beat=0
  function breathe(){
    if(!on||document.hidden)return
    const seq=[0,1,2,1,4,0,3,1]
    const f=frequencies[seq[beat++%seq.length]]/2
    note(f,0,10,.065)
    note(f*2.002,.28,9,.03)
    if(beat%2===0)note(196,1.5,10,.041)
  }
  control.onclick=async()=>{
    try {
      if(!ac){ac=new Context();master=ac.createGain();master.gain.value=0;master.connect(ac.destination)}
      clearTimeout(stopTimer)
      clearInterval(pulse)
      if(!on)await ac.resume()
      on=!on
      master.gain.cancelScheduledValues(ac.currentTime)
      master.gain.setTargetAtTime(on?.55:0,ac.currentTime,.12)
      if(on){ring(1);breathe();pulse=setInterval(breathe,4150)}
      else stopTimer=setTimeout(()=>{if(!on)ac.suspend()},730)
      control.setAttribute('aria-pressed',String(on))
      control.lastElementChild.textContent=on?'Sound on':'Sound off'
    } catch {control.hidden=true}
  }
  document.addEventListener('visibilitychange',()=>{
    if(!on||!ac)return
    if(document.hidden)ac.suspend()
    else ac.resume().catch(()=>{})
  })
}