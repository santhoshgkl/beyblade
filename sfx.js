/* Beyblade Colour Draw – sound pack.
   All sounds are synthesised with the Web Audio API (no audio files).
   Uses the page's audio() function, which returns null when sound is off. */
(function(){
  let out=null;
  function ctx(){const a=(typeof audio==="function")?audio():null;if(!a)return null;
    if(!out||out.context!==a){const comp=a.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=6;
      const g=a.createGain();g.gain.value=.9;comp.connect(g).connect(a.destination);out=comp}
    return a}
  function noise(a,dur){const b=a.createBuffer(1,Math.ceil(a.sampleRate*dur),a.sampleRate),d=b.getChannelData(0);
    for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=a.createBufferSource();s.buffer=b;return s}
  function env(a,t,peak,att,dec){const g=a.createGain();g.gain.setValueAtTime(.0001,t);
    g.gain.exponentialRampToValueAtTime(peak,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+att+dec);return g}
  function osc(a,type,f,t,dur,peak,att,dec,f2){const o=a.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);
    if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);const g=env(a,t,peak,att,dec);o.connect(g).connect(out);o.start(t);o.stop(t+att+dec+.05);return o}

  window.SFX={
    /* ripcord launch: rising whoosh + spinning motor whine */
    launch(){const a=ctx();if(!a)return;const t=a.currentTime;
      const n=noise(a,1.1),bp=a.createBiquadFilter();bp.type="bandpass";bp.Q.value=1.4;
      bp.frequency.setValueAtTime(350,t);bp.frequency.exponentialRampToValueAtTime(4200,t+.45);bp.frequency.exponentialRampToValueAtTime(1800,t+1);
      n.connect(bp).connect(env(a,t,.32,.04,.95)).connect(out);n.start(t);n.stop(t+1.1);
      const o=a.createOscillator();o.type="sawtooth";o.frequency.setValueAtTime(90,t);o.frequency.exponentialRampToValueAtTime(820,t+.5);o.frequency.exponentialRampToValueAtTime(640,t+1.3);
      const lp=a.createBiquadFilter();lp.type="lowpass";lp.frequency.value=1400;o.connect(lp).connect(env(a,t,.09,.08,1.25)).connect(out);o.start(t);o.stop(t+1.45)},
    /* metal-on-metal clash between tops */
    clash(){const a=ctx();if(!a)return;const t=a.currentTime;
      const n=noise(a,.08),hp=a.createBiquadFilter();hp.type="highpass";hp.frequency.value=2500;n.connect(hp).connect(env(a,t,.35,.002,.06)).connect(out);n.start(t);
      const base=900+Math.random()*500;for(const m of [1,1.52,2.21,2.93])osc(a,"sine",base*m,t,.3,.06/m,.002,.22+Math.random()*.1)},
    /* ripcord ratchet click while pulling */
    tick(i){const a=ctx();if(!a)return;const t=a.currentTime;
      const n=noise(a,.02),bp=a.createBiquadFilter();bp.type="bandpass";bp.frequency.value=2200+(i||0)*60;bp.Q.value=6;
      n.connect(bp).connect(env(a,t,.25,.001,.018)).connect(out);n.start(t)},
    /* colour reveal: bright bell chime, rising a little each time */
    reveal(i){const a=ctx();if(!a)return;const t=a.currentTime;const f=660*Math.pow(2,((i||0)%7)*2/12);
      osc(a,"sine",f,t,1,.16,.004,.9);osc(a,"sine",f*2.76,t,.6,.05,.004,.5);osc(a,"sine",f*5.4,t,.3,.025,.003,.25);
      osc(a,"triangle",f/2,t,.4,.05,.005,.35)},
    /* round complete: short victory fanfare */
    fanfare(){const a=ctx();if(!a)return;const t=a.currentTime;const notes=[523.25,659.25,783.99,1046.5];
      notes.forEach((f,k)=>{const s=t+k*.11;osc(a,"square",f,s,.25,.05,.01,.2);osc(a,"triangle",f,s,.3,.08,.01,.28)});
      const e=t+.48;for(const f of [523.25,659.25,783.99,1046.5])osc(a,"triangle",f,e,1.2,.06,.02,1.1);
      osc(a,"sine",1568,e,1,.03,.02,.9);
      const n=noise(a,.6),hp=a.createBiquadFilter();hp.type="highpass";hp.frequency.value=6000;n.connect(hp).connect(env(a,e,.08,.01,.5)).connect(out);n.start(e)},
    /* countdown beep; last=true for "Let it rip!" */
    beep(last){const a=ctx();if(!a)return;const t=a.currentTime;
      if(!last){osc(a,"square",740,t,.18,.07,.005,.15);osc(a,"sine",1480,t,.18,.03,.005,.12)}
      else{osc(a,"square",988,t,.4,.08,.005,.35);osc(a,"sawtooth",494,t,.6,.05,.01,.5,1976)}},
    /* someone joined / small positive */
    pop(){const a=ctx();if(!a)return;const t=a.currentTime;osc(a,"sine",520,t,.12,.12,.004,.12,980);osc(a,"triangle",1040,t+.06,.12,.05,.004,.1)},
    /* gentle "down" sound for leaving / removed / errors */
    down(){const a=ctx();if(!a)return;const t=a.currentTime;osc(a,"triangle",523,t,.2,.08,.01,.18);osc(a,"triangle",392,t+.15,.3,.08,.01,.28)},
    /* host tapped a button */
    tap(){const a=ctx();if(!a)return;const t=a.currentTime;osc(a,"sine",880,t,.05,.05,.002,.05)}
  };
})();
