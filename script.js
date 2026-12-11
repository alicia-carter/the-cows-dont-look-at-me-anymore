const herd=document.querySelector('#herd'),walker=document.querySelector('#walker'),girl=document.querySelector('#girl'),words=[...document.querySelectorAll('.word')];
// Cow coordinates are hoof anchors, not top edges. Each path stays in the open pasture.
const cows=[
 // Three right-facing moving cows; all other cows graze in place.
 [68,84,8.4,72,74,4.1], [57,78,4.8,64,72,3.0], [47,76,4.2,53,70,2.7],
 // Loose groups, with two tiny cows near the distant pasture edge.
 [59,61.5,0.85], [68.5,61.8,0.95],
 [43,70.5,1.9], [46.5,66.8,1.45], [50,73,2.1],
 [55,66.5,1.65], [58.5,69.5,1.9], [62,67,1.55],
 [66,72.5,2.0], [88,69,1.8], [91.5,65,1.25],
 [95,72,2.0], [87,77,2.5], [91,79,2.65], [96,83,3.0]
];
const flipped=new Set([3,5,6,9,11,13,16,17]);
const cowEls=cows.map(()=>{const el=new Image();el.src='assets/cow.webp';el.className='piece cow';herd.append(el);return el});
const path=[[0,19.93,79.64,0],[1.65,19.93,79.64,2.3],[2.5,20.2,81,2.5],[3.5,24,94,5],[4.5,30,108,9],[6.8,34,123,12],[8,34,123,12],[10,51,105,7],[12.5,65.5,97,3.7],[20.733,65.5,97,3.7]];
const clamp=x=>Math.max(0,Math.min(1,x));const smooth=x=>x*x*(3-2*x);let elapsed=0,last=null,playing=true;const playbackRate=1.38;const intro=4.25;const duration=20.733+intro;const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const door=document.querySelector(".door-leaf");
const house=document.querySelector('.house'), trees=[...document.querySelectorAll('.tree')], doorway=document.querySelector('.doorway');
// A paper piece approaches, presses flat, then settles with its original shadow.
function glue(el,time,start,length,angle,dx,dy,flip=1,base=0){
 const p=clamp((time-start)/length), q=smooth(clamp(p/.76)), press=Math.sin(Math.PI*clamp((p-.76)/.24));
 el.style.visibility=p===0?'hidden':'visible'; el.style.opacity=clamp(p*7);
 el.style.transform=`translate(${dx*(1-q)}%,${dy*(1-q)}%) rotate(${base+angle*(1-q)}deg) scale(${(1+.12*(1-q)-.025*press)*flip},${1+.12*(1-q)-.025*press})`;
 el.style.filter=`drop-shadow(${1+8*(1-q)}px ${2+14*(1-q)}px ${1+7*(1-q)}px rgba(48,39,29,${.4+.15*(1-q)}))`;
}
function render(time){document.querySelector('.scene').classList.toggle('is-settled',time>=duration&&!reduced.matches);let t=Math.max(0,time-intro);
 glue(house,time,.35,1.05,-9,-24,13); glue(trees[0],time,.85,.9,8,-25,-8); glue(trees[1],time,1.15,1.05,-7,19,-9);
 doorway.style.visibility=time<1.4?'hidden':'visible';
const open=smooth(clamp((t-.55)/.9))*(1-smooth(clamp((t-3.1)/.8)));door.style.transform=`rotateY(${-105*open}deg)`;walker.style.visibility=t<1.65?"hidden":"visible";let i=0;while(i<path.length-2&&t>path[i+1][0])i++;let a=path[i],b=path[i+1],p=smooth(clamp((t-a[0])/(b[0]-a[0])));let [x,y,w]=[1,2,3].map(j=>a[j]+(b[j]-a[j])*p);walker.style.left=x+'%';walker.style.top=y+'%';walker.style.width=w+'%';// A rigid paper puppet rocks around its lower edge, as if held on a stick.
let walking=(t>1.65&&t<6.8)||(t>8&&t<12.5);
let local=t<7?t-1.65:t-8;
let remaining=t<7?6.8-t:12.5-t;
let envelope=walking?Math.min(1,local*4,remaining*4):0;
// Alternating lean, with a slight stop-motion cadence and almost no bounce.
let phase=Math.floor(Math.max(0,local)*18)/18*2*Math.PI*1.45;
let rock=Math.sin(phase)*4.5*envelope;
let lift=-Math.abs(Math.sin(phase))*0.4*envelope;
girl.style.transform=`translateY(${lift}%) rotate(${rock}deg)`;
cowEls.forEach((el,i)=>{let [x,y,w,ex,ey,ew]=cows[i],m=ex!==undefined,local=t-12.0-i*.35, raw=clamp(local/3.0), stepped=raw===1?1:Math.floor(raw*3*18)/(3*18), p=smooth(stepped);let cx=m?x+(ex-x)*p:x,cy=m?y+(ey-y)*p:y,cw=m?w+(ew-w)*p:w;el.style.left=(cx-cw/2)+'%';el.style.top='auto';el.style.bottom=(100-cy)+'%';el.style.width=cw+'%';el.style.zIndex=String(m ? 3 : 2);let moving=m&&!flipped.has(i)&&raw>0&&raw<1;let envelope=moving?Math.min(1,local*4,(3-local)*4):0;let phase=Math.floor(Math.max(0,local)*18)/18*2*Math.PI*1.45;let rock=Math.sin(phase)*4.0*envelope;let lift=-Math.abs(Math.sin(phase))*.55*envelope;el.style.transform=`translateY(${lift}%) rotate(${rock}deg) scaleX(${flipped.has(i)?-1:1})`});if(time<intro){cowEls.forEach((el,i)=>glue(el,time,1.85+Math.floor(i/3)*.25+(i%3)*.075,1.05,i%2?9:-8,i%2?28:-28,15,flipped.has(i)?-1:1));}else{cowEls.forEach(el=>{el.style.visibility='visible';el.style.opacity=1;el.style.filter='';});}
words.forEach((el,i)=>glue(el,t,15+i*.34,.95,i%2?10:-10,i%2?22:-22,12,1,[-5,3,-3,2,-6,4,-2][i]));}
const pause=document.querySelector('#pause');function update(){pause.textContent=playing?'Pause':'Play';pause.setAttribute('aria-label',playing?'Pause animation':'Play animation')};function tick(now){if(last!==null&&playing){elapsed=Math.min(duration,elapsed+(now-last)/1000*playbackRate);if(elapsed>=duration){playing=false;update()}}last=now;render(elapsed);requestAnimationFrame(tick)}pause.onclick=()=>{if(elapsed>=duration)elapsed=0;playing=!playing;update()};document.querySelector('#replay').onclick=()=>{elapsed=0;playing=true;update()};if(reduced.matches){elapsed=duration;playing=false}update();render(elapsed);requestAnimationFrame(tick);
