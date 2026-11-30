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
    /* ripcord launch: the "zzzip" of the ripcord, then the top bites the stadium floor */
    launch(){const a=ctx();if(!a)return;const t=a.currentTime;
      // zip: fast ratchet of tiny clicks rising in pitch
      for(let k=0;k<14;k++){const s=t+k*.022,n=noise(a,.012),bp=a.createBiquadFilter();bp.type="bandpass";bp.frequency.value=1800+k*160;bp.Q.value=5;
        n.connect(bp).connect(env(a,s,.22,.001,.012)).connect(out);n.start(s)}
      // release whoosh
      const e=t+.32,w=noise(a,.5),hp=a.createBiquadFilter();hp.type="bandpass";hp.Q.value=.8;hp.frequency.setValueAtTime(900,e);hp.frequency.exponentialRampToValueAtTime(5000,e+.25);
      w.connect(hp).connect(env(a,e,.18,.02,.35)).connect(out);w.start(e);
      // landing: hard plastic tap on the stadium floor
      const l=e+.18,n=noise(a,.05),lp=a.createBiquadFilter();lp.type="lowpass";lp.frequency.value=1400;n.connect(lp).connect(env(a,l,.4,.001,.05)).connect(out);n.start(l);
      osc(a,"sine",180,l,.08,.18,.002,.07,90)},
    /* top-on-top hit: short, bright metal "ting" with a plastic click (louder for harder hits) */
    clash(power){const a=ctx();if(!a)return;const t=a.currentTime,p=Math.max(.35,Math.min(1,power||.7));
      const n=noise(a,.03),hp=a.createBiquadFilter();hp.type="highpass";hp.frequency.value=3500;n.connect(hp).connect(env(a,t,.8*p,.0008,.03)).connect(out);n.start(t);
      const base=2600+Math.random()*1400;
      osc(a,"sine",base,t,.2,.42*p,.0008,.16+Math.random()*.06);
      osc(a,"sine",base*1.48,t,.14,.22*p,.0008,.1);
      osc(a,"sine",base*2.31,t,.08,.12*p,.0008,.06);
      osc(a,"triangle",base*.5,t,.06,.1*p,.001,.05)},
    /* top hits the stadium wall: duller plastic "tok" with a little rattle */
    wall(power){const a=ctx();if(!a)return;const t=a.currentTime,p=Math.max(.3,Math.min(1,power||.6));
      const n=noise(a,.07),bp=a.createBiquadFilter();bp.type="bandpass";bp.frequency.value=900+Math.random()*300;bp.Q.value=2.5;
      n.connect(bp).connect(env(a,t,2.2*p,.001,.08)).connect(out);n.start(t);
      osc(a,"sine",320+Math.random()*60,t,.1,.7*p,.001,.09,180);
      const r=noise(a,.06),bp2=a.createBiquadFilter();bp2.type="bandpass";bp2.frequency.value=2400;bp2.Q.value=4;r.connect(bp2).connect(env(a,t+.03,.25*p,.002,.06)).connect(out);r.start(t+.03)},
    /* two tops rubbing: short scraping rasp */
    grind(){const a=ctx();if(!a)return;const t=a.currentTime;
      const n=noise(a,.16),bp=a.createBiquadFilter();bp.type="bandpass";bp.Q.value=3;bp.frequency.setValueAtTime(3200,t);bp.frequency.linearRampToValueAtTime(2200,t+.14);
      const am=a.createGain();am.gain.value=.6;const lfo=a.createOscillator();lfo.frequency.value=70;const lg=a.createGain();lg.gain.value=.5;lfo.connect(lg).connect(am.gain);
      n.connect(bp).connect(am).connect(env(a,t,1.6,.01,.16)).connect(out);n.start(t);lfo.start(t);lfo.stop(t+.2)},
    /* the high-pitched whirr of spinning tops, for the length of a battle.
       whirr.start(count) · whirr.level(0..1 average spin) · whirr.stop() */
    whirr:(()=>{let nodes=null;
      return {
        start(count){const a=ctx();if(!a)return;this.stop(true);const t=a.currentTime;
          const master=a.createGain();master.gain.setValueAtTime(.0001,t);master.gain.exponentialRampToValueAtTime(Math.min(.16,.06+.012*(count||2)),t+.25);master.connect(out);
          const lp=a.createBiquadFilter();lp.type="lowpass";lp.frequency.value=6000;lp.connect(master);
          // a few detuned voices, one per top up to 4, wobbling like spinning plastic
          const voices=[];for(let k=0;k<Math.min(4,Math.max(2,count||2));k++){
            const o=a.createOscillator();o.type="sawtooth";const f=1500+k*230+Math.random()*80;o.frequency.setValueAtTime(f*.6,t);o.frequency.exponentialRampToValueAtTime(f,t+.35);
            const bp=a.createBiquadFilter();bp.type="bandpass";bp.frequency.value=f*1.02;bp.Q.value=9;
            const g=a.createGain();g.gain.value=.5;const lfo=a.createOscillator();lfo.frequency.value=14+k*3.7;const lg=a.createGain();lg.gain.value=.35;lfo.connect(lg).connect(g.gain);
            o.connect(bp).connect(g).connect(lp);o.start(t);lfo.start(t);voices.push({o,f,lfo})}
          // airy hiss of the tops cutting through air
          const h=noise(a,4),hb=a.createBiquadFilter();hb.type="bandpass";hb.frequency.value=4200;hb.Q.value=1.2;const hg=a.createGain();hg.gain.value=.35;
          h.loop=true;h.connect(hb).connect(hg).connect(lp);h.start(t);
          nodes={a,master,voices,h}},
        level(v){if(!nodes)return;const {a,master,voices}=nodes,t=a.currentTime,x=Math.max(.3,Math.min(1,v));
          for(const vo of voices)vo.o.frequency.setTargetAtTime(vo.f*(.65+.35*x),t,.25);
          master.gain.setTargetAtTime(Math.max(.0001,.11*x),t,.3)},
        stop(now){if(!nodes)return;const {a,master,voices,h}=nodes,t=a.currentTime,d=now?.05:.9;
          master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(Math.max(.0001,master.gain.value),t);master.gain.exponentialRampToValueAtTime(.0001,t+d);
          for(const vo of voices){vo.o.frequency.setTargetAtTime(vo.f*.4,t,d/2);vo.o.stop(t+d+.05);vo.lfo.stop(t+d+.05)}h.stop(t+d+.05);nodes=null}
      }})(),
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
