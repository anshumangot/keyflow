(function(root){
function streaks(text, target){let current=0,best=0;for(let i=0;i<text.length;i++){current=text[i]===target[i]?current+1:0;best=Math.max(best,current);}return {current,best};}
function ghostDistance(wpm,seconds){return Math.max(0,Math.floor(wpm*5*seconds/60));}
function dailySeed(day){let n=2166136261;for(const c of day)n=Math.imul(n^c.charCodeAt(0),16777619);return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
const api={streaks,ghostDistance,dailySeed};if(typeof module!=='undefined')module.exports=api;else root.Arcade=api;
})(globalThis);
