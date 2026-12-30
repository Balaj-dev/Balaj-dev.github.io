import {MathUtils} from '../assets/vendor/three.js';
import {Notebook, seat, focus, deck} from './notebook.js';
const q=s=>document.querySelector(s);
const scene=q('#scene'),traveler=q('#traveler'),world=q('#world'),cover=q('#cover'),theatre=q('.theatre'),journey=q('.journey'),laptop=q('#laptop'),title=q('.title');
const clamp=MathUtils.clamp,lerp=MathUtils.lerp;
function ease(t,a=0,b=1){return MathUtils.smoothstep(t,a,b)}
const prefers=matchMedia('(prefers-reduced-motion: reduce)');
let paused=prefers.matches;
let width,height,hero,x,y,end,progress=0;
const sky=q('#sky'),pen=sky.getContext('2d'),pause=q('.pause');
let seed=1868;
function rand(){return (seed=seed*16807%2147483647)/2147483647}
const stars=Array.from({length:142},()=>[rand(),rand()*.55,rand()*12,rand()>.93]);
const bugs=Array.from({length:39},()=>[rand(),rand()*.45+.46,rand()*6.28]);
function paint(t){
 const w=sky.width,h=sky.height;pen.clearRect(0,0,w,h);
 for(const [a,b,c,d] of stars){
   const strength=.5+.5*Math.sin(c*10+t*(.46+c*.05));
   const x=Math.floor(w*a),y=Math.floor(h*b);
   pen.globalAlpha=.12+.64*strength;pen.fillStyle=c>5?'#ffc065':'#c1feec';pen.fillRect(x,y,1,1);
   if(d&&strength>.65){pen.globalAlpha=(strength-.65)*1.5;pen.fillRect(x-1,y,3,1);pen.fillRect(x,y-1,1,3)}
 }
 for(const [a,b,c] of bugs){
   const u=Math.floor(w*a+Math.sin(c*6+t*.4)*9),v=Math.floor(h*b+Math.sin(c*4+t*.68)*7);
   const f=Math.max(0,Math.sin(t*.97+c));pen.globalAlpha=f*.14;pen.fillStyle='#ffcb36';pen.fillRect(u-1,v-1,4,4);
   pen.globalAlpha=f*.88;pen.fillStyle='#fff380';pen.fillRect(u,v,2,2)
 }
 const streak=(t+2)%12;
 if(streak<1.3)for(let i=0;i<16;i++){
   pen.fillStyle='#ffefc2';pen.globalAlpha=(1-i/16)*Math.sin(streak*2.4);
   pen.fillRect(Math.floor(w*(.76-streak*.18)+i*2),Math.floor(h*(.08+streak*.115)-i),2,1)
 }
}
const sprite=traveler.querySelector('img');
// Use the knee joint as a pivot, independent of the seated thigh.
const shin=sprite.cloneNode(false);
shin.alt='';shin.setAttribute('aria-hidden','true');
shin.className='shin';
traveler.appendChild(shin);
const machine=new Notebook(q('#machine'),sprite);
let target=0,stamp=0,tween=0,last=0;
function size(){
 width=theatre.clientWidth;height=theatre.clientHeight;end=Math.max(1,journey.offsetHeight-height);
 if(!height||!width)return;
 const narrow=width/height<1.12;
 const sw=narrow?Math.min(1.79*width,height*1.37):width,sh=narrow?Math.min(height,sw*.96):height;
 const left=narrow?width*.626-sw*.617:0;
 // Keep the sprite's seated pose registered to the grass in the original frame.
 const ledge=narrow?0:.035;
 const hipX=left+sw*(.617+ledge)+Math.min(width*.008,sh*.012),hipY=height-sh+sh*.732;
 // Align the mosque in the valley independently of the cliff and its sitter.
 const radio=q('#radio');
 radio.style.left=(narrow?width*.912-left:sw*.85)+'px';
 radio.style.top=(narrow?'72.2%':'71.9%');
 radio.style.width=clamp(hero*.315,41,84)+'px';
 const shift=(left+sw*.534-width*.35)/sw;
 scene.style.setProperty('--shift',shift*100+'%');
 scene.style.setProperty('--ledge',ledge*100+'%');
 Object.assign(scene.style,{width:sw+'px',height:sh+'px',left:left+'px',top:height-sh+'px',transformOrigin:(hipX-left)+'px '+sh*.732+'px'});
 hero=Math.min(sw*.189,sh*.247,width*.385);
 Object.assign(traveler.style,{width:hero+'px',height:hero*1.5+'px',left:hipX+'px',top:hipY+'px'});
 x=hipX-hero*.058;y=hipY-hero*.069;
 // Extend the wallpaper across the complete glass, even with portrait content.
 const fit=Math.min(154/width,101.5/height);
 laptop.style.setProperty('--glass-w',154/fit+'px');
 laptop.style.setProperty('--glass-h',101.5/fit+'px');
 sky.width=Math.round(width/2);sky.height=Math.round(height/2);
 paint(0);sync(true)
}
function update(p){
 progress=p;
 const t=paused?0:p,fade=paused?ease(p,.36,.61):ease(p,.02,.23);
 const dim=paused?fade:ease(p,.54,.755);
 const ready=p>=.9999;
 world.style.visibility=dim===1?'hidden':'visible';
 world.style.opacity=1-dim;
 cover.style.opacity=1-fade;cover.style.visibility=fade===1?'hidden':'visible';
 cover.inert=fade===1;
 document.body.classList.toggle('past-radio',fade===1);
 q('#radio').inert=fade===1;

 title.style.transform='translate(-50%,'+(-fade*34)+'%) scale('+(1+.14*fade)+')';
 laptop.classList.toggle('ready',ready);
 laptop.inert=p<.92;
 laptop.style.pointerEvents=p>=.92?'auto':'none';
 machine.canvas.hidden=ready||(paused&&fade===1);
 if(!machine.canvas.hidden){
   // Only the camera moves. The screen, deck, keycaps and ports share one frame.
   const base=hero*.438/160,finish=Math.max(width/154,height/101.5);
   const track=ease(t,.03,.69),orbit=ease(t,.19,.80);
   // A portrait camera needs an extra push after the turn to fill the tall viewport.
   const wideView=Math.min(finish,width/154);
   const z=Math.pow(wideView/base,ease(t+.09*Math.sin(Math.PI*t)))*Math.pow(finish/wideView,ease(t,.465,1));
   machine.frame({
    azimuth:127*(1-orbit), elevation:8+16*ease(t,.09,.5)-9*ease(t,.51,.84),
    range:lerp(1350,425,ease(t,.10,.80)),unit:base*z,
    cx:lerp(x,width/2,track),cy:lerp(y,height/2,track),
    look:seat.clone().lerp(focus,ease(t,.25,.84))
   });
   // As the lens passes the hinge, the near side of the lap comes into
   // the foreground. Follow it until the sleeve clears the edge of view.
   const around=ease(t,.45,.73);
   const lap=machine.project(seat.clone().lerp(deck(69,104,-6),around));
   if(dim<1){
    world.style.transform='translate('+(lap.x-x*z)+'px,'+(lap.y-y*z)+'px) scale('+z+')';
    scene.style.transform='scale('+(1-.11*ease(t,.05,.66))+')';
   }
   machine.draw(width,height,clamp(hero/138,1,2.35),lap,hero*z,1-ease(t,.77,.86));
   machine.canvas.style.opacity=paused?1-fade:1;
 }
 const visible=ready||paused||machine.front;
 laptop.style.visibility=visible?'visible':'hidden';
 laptop.style.opacity=paused?fade:ease(p,.392,.465);
 laptop.style.transform=visible&&!paused&&!ready?machine.screenMatrix(width,height):'none'
}
function sync(immediate=false){
 if(tween&&!immediate)return;
 target=clamp(scrollY/end,0,1);
 if(immediate||((paused||scrollY>end+height*.08)&&progress!==target))update(target)
}
function loop(now){
 const dt=Math.min(60,now-last);last=now;
 if(!tween&&progress!==target){
   const delta=target-progress;
   update(Math.abs(delta)<.00025?target:progress+delta*(1-Math.exp(-dt/66)))
 }
 if(!paused&&progress<.66&&now-stamp>46){paint(now/1000);stamp=now}
 requestAnimationFrame(loop)
}
function motionButton(){
 document.body.classList.toggle('paused',paused);
 pause.title=paused?'Play motion':'Pause motion';pause.setAttribute('aria-label',pause.title);
 pause.querySelector('path').setAttribute('d',paused?'M7 5 18 12 7 19Z':'M7 5v14M17 5v14');sync(true)
}
pause.onclick=()=>{paused=!paused;motionButton()};
prefers.onchange=()=>{paused=prefers.matches;motionButton()};
function stop(){if(tween){cancelAnimationFrame(tween);tween=0;sync()}}
function enter(instant){
 stop();
 const start=scrollY,startAt=performance.now();
 const duration=instant||paused||prefers.matches?0:2800;
 function glide(now){
   const amount=duration?clamp((now-startAt)/duration,0,1):1;
   const px=lerp(start,end,amount);
   scrollTo({top:px,behavior:'instant'});
   update(clamp(px/end,0,1));
   if(amount<1)tween=requestAnimationFrame(glide);else{tween=0;sync(true);q('.brand').focus({preventScroll:true})}
 }
 tween=requestAnimationFrame(glide)
}
for(const key of ['wheel','touchstart','pointerdown','keydown'])addEventListener(key,stop,{passive:true});
q('.bypass').onclick=()=>enter(true);
q('.enterStory').onclick=()=>enter(false);
document.addEventListener('keydown',e=>{
 if(q('dialog[open]')||progress>=.99)return;
 if(e.key==='Escape'){e.preventDefault();enter(true)}
 if(e.code==='Space'&&!e.target.closest('button,a,input')){e.preventDefault();enter(false)}
});
addEventListener('scroll',()=>sync(),{passive:true});
sprite.addEventListener('load',()=>sync(true));
new ResizeObserver(size).observe(theatre);
size();motionButton();requestAnimationFrame(loop)
