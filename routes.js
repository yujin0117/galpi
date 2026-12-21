/* Existing learning routes remain usable; the retired numeric lab opens government roles. */
(()=>{
 const routes={capitalism:['.capitalism',()=>window.GalpiCapitalism.open()],toolkit:['.toolkit',()=>window.GalpiToolkit.open()],ripple:['.ripple',()=>window.GalpiRipple.open()],finance:['.finance',()=>window.GalpiFinance.open()],intervention:[null,()=>window.GalpiRipple.openGovernment()],trade:['.trade',()=>window.GalpiTrade.open()]};
 function openRoute(){
  if(window.GalpiModern.openRoute(location.hash))return;
  if(window.GalpiHistory.openRoute(location.hash))return;
  const value=location.hash.slice(1);
  if(!value && document.querySelector('#content .history-lab[data-history-unified], #modern-panel')){goHome('history');return;}
  const route=routes[value];if(route&&(!route[0]||!document.querySelector('#content '+route[0])))route[1]();
 }
 window.addEventListener('hashchange',openRoute);
 document.addEventListener('DOMContentLoaded',openRoute);
})();
