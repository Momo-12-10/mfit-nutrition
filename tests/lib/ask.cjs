/* answers the questions of the app (mfitAsk): require('./lib/ask.cjs')(page) says yes, with a function its result decides */
module.exports=async(p,yes=()=>true)=>{
 const watch=()=>new MutationObserver(async()=>{const d=document.getElementById('mfitAsk');if(!d||d.dataset.seen)return;d.dataset.seen='1';const y=await window.__askYes();d.querySelector(y?'[data-yes]':'[data-no]')?.click();}).observe(document,{childList:true,subtree:true});
 await Promise.all([p.exposeFunction('__askYes',()=>!!yes()),p.addInitScript(watch)]);if(p.url()!=='about:blank')await p.evaluate(watch);
};
