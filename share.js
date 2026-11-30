/* Beyblade Colour Draw – shareable result card.
   shareResult({mode, rounds, rows:[{name,total,hex,colour}]})
   draws a 1080×1350 image and opens the share sheet (phones) or saves it (laptops). */
(function(){
  const css=`
  .rc-over{position:fixed;inset:0;z-index:60;background:rgba(5,7,16,.82);backdrop-filter:blur(4px);display:grid;place-items:center;padding:20px max(16px,env(safe-area-inset-right,0px)) calc(20px + env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px));animation:rcIn .25s ease-out}
  @keyframes rcIn{from{opacity:0}to{opacity:1}}
  .rc-box{width:min(420px,100%);display:flex;flex-direction:column;gap:12px;max-height:100%}
  .rc-box img{width:100%;height:auto;border-radius:18px;box-shadow:0 20px 50px -10px rgba(0,0,0,.8);min-height:0;object-fit:contain;max-height:70vh}
  .rc-row{display:flex;gap:8px}
  .rc-row button{flex:1;font:inherit;font-weight:700;border-radius:14px;padding:13px 14px;cursor:pointer;border:1px solid #2B3463;background:#1F2647;color:#EEF1FF}
  .rc-row button.rc-go{border:none;color:#1A1300;background:linear-gradient(180deg,#FFD45C,#FFC233 55%,#F0A400);font-family:"Russo One","Arial Black",system-ui,sans-serif;text-transform:uppercase;letter-spacing:.04em}
  .rc-note{color:#9099BE;font-size:.82rem;text-align:center;min-height:1.2em}`;
  const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

  function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
  function top(c,x,y,r,hex){const g=c.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r);g.addColorStop(0,"#FFFFFF");g.addColorStop(.25,hex);g.addColorStop(1,"rgba(0,0,0,.55)");
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=hex;c.fill();c.fillStyle=g;c.globalAlpha=.55;c.fill();c.globalAlpha=1;
    for(let k=0;k<3;k++){const a=k*Math.PI*2/3+.4;c.beginPath();c.moveTo(x+Math.cos(a)*r*.3,y+Math.sin(a)*r*.3);c.lineTo(x+Math.cos(a+.35)*r*.95,y+Math.sin(a+.35)*r*.95);c.lineTo(x+Math.cos(a+.7)*r*.85,y+Math.sin(a+.7)*r*.85);c.closePath();c.fillStyle="rgba(255,255,255,.28)";c.fill()}
    c.beginPath();c.arc(x,y,r*.3,0,Math.PI*2);c.fillStyle="#E8ECF8";c.fill();c.lineWidth=3;c.strokeStyle="rgba(0,0,0,.3)";c.stroke()}
  function fit(c,text,max,size,font){let s=size;c.font=font.replace("{s}",s);while(c.measureText(text).width>max&&s>18){s-=2;c.font=font.replace("{s}",s)}return s}

  async function draw(o){
    try{await document.fonts.load('80px "Russo One"');await document.fonts.load('700 40px Inter')}catch(e){}
    const W=1080,H=1350,cv=document.createElement("canvas");cv.width=W;cv.height=H;const c=cv.getContext("2d");
    const bg=c.createRadialGradient(W/2,0,50,W/2,0,H*1.05);bg.addColorStop(0,"#25306B");bg.addColorStop(.55,"#121633");bg.addColorStop(1,"#0A0C1C");c.fillStyle=bg;c.fillRect(0,0,W,H);
    // stadium rings
    c.strokeStyle="rgba(255,194,51,.12)";c.lineWidth=3;for(const r of [420,560,700]){c.beginPath();c.arc(W/2,330,r,0,Math.PI*2);c.stroke()}
    const D='"Russo One","Arial Black",sans-serif',B='Inter,system-ui,sans-serif';
    // header
    c.textAlign="center";c.textBaseline="alphabetic";
    c.font='40px '+D;const w1=c.measureText("COLOUR ").width,w2=c.measureText("DRAW").width,sx=W/2-(w1+w2)/2;
    c.textAlign="left";c.fillStyle="#EEF1FF";c.fillText("COLOUR ",sx,112);c.fillStyle="#FFC233";c.fillText("DRAW",sx+w1,112);c.textAlign="center";
    c.font='600 30px '+B;c.fillStyle="#9099BE";c.fillText((o.mode||"Beyblade")+" · "+o.rounds+" round"+(o.rounds===1?"":"s")+" · "+new Date().toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"}),W/2,162);
    c.font='86px '+D;c.fillStyle="#FFC233";c.shadowColor="rgba(255,194,51,.45)";c.shadowBlur=30;c.fillText("FINAL STANDINGS",W/2,272);c.shadowBlur=0;
    // podium-style rows
    const rows=o.rows.slice().sort((a,b)=>b.total-a.total);let place=0,prevT=null;
    const n=rows.length,avail=H-330-150,rowH=Math.min(150,Math.max(64,avail/Math.max(1,n)-14)),gap=Math.min(18,(avail-rowH*n)/Math.max(1,n-1));
    const top0=330+Math.max(0,(avail-(rowH*n+gap*(n-1)))/2);            // centre the list
    rows.forEach((r,i)=>{if(r.total!==prevT){place=i;prevT=r.total}
      const y=top0+i*(rowH+gap),x=80,w=W-160;
      rr(c,x,y,w,rowH,28);c.fillStyle=place===0?"rgba(255,194,51,.16)":"rgba(255,255,255,.06)";c.fill();
      if(place===0){c.lineWidth=4;c.strokeStyle="rgba(255,194,51,.7)";c.stroke()}
      const cy=y+rowH/2,s=Math.min(1,rowH/130);
      c.textAlign="center";c.textBaseline="middle";
      const mx=x+70*Math.max(.7,s),mr=Math.round(34*s);
      if(place<3){const mc=[["#FFE27A","#E0A800","#8A6500"],["#F2F4FA","#B9C0D0","#6E7690"],["#F2B48A","#C47A42","#7A4520"]][place];
        c.beginPath();c.moveTo(mx-mr*.55,cy-mr*.6);c.lineTo(mx-mr*.95,cy-mr*1.55);c.lineTo(mx-mr*.25,cy-mr*1.55);c.lineTo(mx,cy-mr*.7);c.lineTo(mx+mr*.25,cy-mr*1.55);c.lineTo(mx+mr*.95,cy-mr*1.55);c.lineTo(mx+mr*.55,cy-mr*.6);c.closePath();
        c.fillStyle=["#2C55F0","#D23A4A","#1E9A5A"][place];c.fill();
        const mg=c.createRadialGradient(mx-mr*.35,cy-mr*.2,mr*.1,mx,cy+mr*.2,mr);mg.addColorStop(0,mc[0]);mg.addColorStop(.6,mc[1]);mg.addColorStop(1,mc[2]);
        c.beginPath();c.arc(mx,cy+mr*.25,mr,0,Math.PI*2);c.fillStyle=mg;c.fill();c.lineWidth=3;c.strokeStyle=mc[2];c.stroke();
        c.font=Math.round(38*s)+'px '+D;c.fillStyle=mc[2];c.fillText(String(place+1),mx,cy+mr*.3)}
      else{c.font=Math.round(46*s)+'px '+D;c.fillStyle="#9099BE";c.fillText(String(place+1),mx,cy)}
      top(c,x+170*Math.max(.75,s),cy,Math.round(44*s),r.hex||"#7C849E");
      c.textAlign="left";const nx=x+235*Math.max(.8,s);
      const fs=fit(c,r.name,w-nx+x-230,Math.round(54*s),'700 {s}px '+B);c.fillStyle="#EEF1FF";c.fillText(r.name,nx,cy-(r.colour?14*s:0));
      if(r.colour){c.font='600 '+Math.round(30*s)+'px '+B;c.fillStyle="#9099BE";c.fillText(r.colour,nx,cy+26*s)}
      c.textAlign="right";c.font=Math.round(72*s)+'px '+D;c.fillStyle=place===0?"#FFC233":"#EEF1FF";c.fillText(String(r.total),x+w-40,cy+4)});
    // footer
    c.textAlign="center";c.textBaseline="alphabetic";c.font='600 28px '+B;c.fillStyle="#6E78A0";c.fillText(location.host+location.pathname.replace(/[^/]*$/,""),W/2,H-60);
    return cv;
  }

  window.shareResult=async function(o){
    const cv=await draw(o);
    const blob=await new Promise(r=>cv.toBlob(r,"image/png"));
    const name="beyblade-final-standings.png",file=new File([blob],name,{type:"image/png"}),url=URL.createObjectURL(blob);
    const over=document.createElement("div");over.className="rc-over";over.setAttribute("role","dialog");over.setAttribute("aria-label","Result card");
    const box=document.createElement("div");box.className="rc-box";
    const img=document.createElement("img");img.src=url;img.alt="Final standings card";
    const row=document.createElement("div");row.className="rc-row";
    const canShare=!!(navigator.canShare&&navigator.canShare({files:[file]}));
    const go=document.createElement("button");go.className="rc-go";go.type="button";go.textContent=canShare?"Share":"Save image";
    const close=document.createElement("button");close.type="button";close.textContent="Close";
    const note=document.createElement("div");note.className="rc-note";note.textContent=canShare?"Send it to your group chat.":"Saves a picture you can post anywhere.";
    row.append(go,close);box.append(img,row,note);over.appendChild(box);document.body.appendChild(over);
    const done=()=>{over.remove();URL.revokeObjectURL(url)};
    close.onclick=done;over.onclick=e=>{if(e.target===over)done()};
    go.onclick=async()=>{
      if(canShare){try{await navigator.share({files:[file],title:"Beyblade final standings"});note.textContent="Shared!"}catch(e){if(e&&e.name!=="AbortError")note.textContent="Couldn't open sharing. Try Save image."}}
      else{const a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();note.textContent="Saved to your downloads."}
    };
    go.focus();
  };
})();
