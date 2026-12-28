/**
 * Runs before the first paint. Adds "motion" when the visitor has not asked for less movement,
 * and "scene" when the device can also draw 3D. Without them the page is a plain, complete page.
 */
export const PREFLIGHT = `(function(){var d=document.documentElement,n=navigator;
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;d.classList.add('motion');
var c=n.connection||{};if(c.saveData||/2g/.test(c.effectiveType||'')||(n.deviceMemory&&n.deviceMemory<2))return;
try{var g=document.createElement('canvas').getContext('webgl2',{failIfMajorPerformanceCaveat:true});
if(g){d.classList.add('scene');var e=g.getExtension('WEBGL_lose_context');if(e)e.loseContext()}}catch(e){}})()`;

export const has = (name: 'motion' | 'scene') => document.documentElement.classList.contains(name);
