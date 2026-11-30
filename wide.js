/* Beyblade Colour Draw – TV / tablet / laptop layout.
   On screens 900px and wider, the game screen splits into two columns:
   the stadium and bladers on the left, everything else on the right.
   Phones keep the single column. Elements are moved, not copied, so
   everything keeps working. */
window.wideLayout=function(gameId,leftIds){
  const game=document.getElementById(gameId);if(!game)return;
  const orig=[...game.children];
  const L=document.createElement("div");L.className="colL";
  const R=document.createElement("div");R.className="colR";
  const mq=matchMedia("(min-width: 900px)");
  function apply(){
    if(mq.matches){game.classList.add("wide");for(const el of orig)(leftIds.includes(el.id)?L:R).appendChild(el);game.append(L,R)}
    else{game.classList.remove("wide");for(const el of orig)game.appendChild(el);L.remove();R.remove()}
    window.dispatchEvent(new Event("resize"));
  }
  if(mq.addEventListener)mq.addEventListener("change",apply);else mq.addListener(apply);
  apply();
};
