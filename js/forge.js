// Both costumes share an 887px coordinate system. Each arm pivots at
// the shoulder and elbow. The lever endpoints use the same transforms.
(() => {
  const section = document.getElementById('forge');
  const stage = section.querySelector('.forge-stage');
  const actor = stage.querySelector('button');
  const tip = stage.querySelector('.forge-tip');
  const links = stage.querySelectorAll('a');
  const panels=section.querySelector('.forge-panels');
  const canvas = actor.querySelector('canvas');
  const ink = canvas.getContext('2d');
  const gear = stage.querySelector('.forge-gear');
  const metal = gear.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const touch = matchMedia('(hover:none), (pointer:coarse)');
  const size = 887;
  const clamp = x => Math.max(0,Math.min(1,x));
  const ease = x => x*x*(3-2*x);
  const sheet = new Image();
  const buffer = () => {
    const el = document.createElement('canvas');
    el.width = el.height = size;
    return el.getContext('2d');
  };
  const base = buffer(), hero = buffer(), blend = buffer();
  const left = {joint:[341,320], elbow:[229,395], hand:[222,218],
    upper:'M263 328 L355 205 L397 321 L355 405 L165 500 L161 359Z',
    lower:'M141 147 H262 V340 L277 405 L258 450 L160 468Z'};
  const right = {joint:[564,272], elbow:[704,238], hand:[655,77],
    upper:'M552 181 L658 195 L701 184 L769 201 V301 L593 362 L546 312Z',
    lower:'M583 0 H790 V246 L714 282 L666 260 L652 179Z'};

  function drawPart(g, skin, path, matrix) {
    g.save();
    g.setTransform(matrix);
    g.clip(new Path2D(path));
    g.drawImage(sheet, -skin*size, 0);
    g.restore();
  }
  function pivot([x,y], angle) {
    return new DOMMatrix().translate(x,y).rotate(angle).translate(-x,-y);
  }
  function pose(g, skin, progress) {
    g.clearRect(0,0,size,size);
    // Keep the hips and soles locked to the platform.
    drawPart(g,skin,'M295 0 H568 L551 164 L586 219 L599 345 L650 438 H887 V887 H0 V475 H314 L359 421 L341 350 L309 283 L313 227 H288Z',new DOMMatrix());
    return [left,right].map((arm,i) => {
      const upper = pivot(arm.joint,(i ? -12 : 16)*(1-progress));
      const lower = upper.multiply(pivot(arm.elbow,(i ? 43 : -54)*(1-progress)));
      drawPart(g,skin,arm.upper,upper);
      drawPart(g,skin,arm.lower,lower);
      return lower.transformPoint(new DOMPoint(...arm.hand));
    });
  }

  // Forged links are drawn in their local frames, from pin to pin.
  function link(a,b,w,collars=false){
    const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
    metal.save();
    metal.translate(...a);
    metal.rotate(Math.atan2(dy,dx));
    if(dx<0)metal.scale(1,-1);
    function steel(x,length,h){
      for(const [offset,depth,color] of [[0,1,'#100d11'],[.075,.85,'#75412c'],[.13,.65,'#39232a'],[.22,.42,'#271b22'],[.08,.065,'#fcaa4a'],[.76,.05,'#ad5530']]){
        metal.fillStyle=color;
        metal.fillRect(x,(-.5+offset)*h,length,h*depth);
      }
    }
    steel(0,len,w);
    if(collars){
      steel(40,len-40,w*1.85);
      for(const k of [42,76,188,222,360])if(k<len-25)steel(k,24,w*2.15);
    }
    metal.restore();
  }
  function pin(at,r){
    metal.save();metal.translate(...at);
    for(const [s,c] of [[1,'#130e12'],[.88,'#cc7138'],[.76,'#472629'],[.52,'#1a1317'],[.33,'#a35a31'],[.21,'#ffcd77']]){
      metal.fillStyle=c;
      metal.beginPath();
      for(let a=0;a<8;a++)metal.lineTo(s*r*Math.cos(a*Math.PI/4+.39),s*r*Math.sin(a*Math.PI/4+.39));
      metal.fill();
    }
    metal.restore();
  }
  function handle({x,y},i){
    const ray=([a,b],degrees,len)=>{
      const t=degrees*Math.PI/180;
      return [a+len*Math.cos(t),b-len*Math.sin(t)];
    };
    const grip=[x,y],axis=i?103:268;
    const tip=ray(grip,axis+180,49);
    const end=ray(grip,axis,i?48:254);
    const corner=ray(end,i?2:174,i?185:100);
    const joint=ray(corner,i?75+5*p:190+10*p,i?92:111);
    const anchor=ray(joint,i?4:192,gear.width);
    link(joint,anchor,61,true);
    link(corner,joint,47);
    link(end,corner,40);
    link(grip,end,36);
    if(!i){
      link(ray(grip,axis,169),ray(corner,90,55),29);
      link(ray(corner,90,55),corner,24);
      link(ray(grip,axis,99),ray(grip,axis,211),47);
    }else{
      link(ray(end,270,26),ray(end,0,103),22);
    }
    link(tip,ray(grip,axis,47),39);
    for(let j=-42;j<=42;j+=14)link(ray(grip,axis,j),ray(grip,axis,j+5),46);
    pin(end,26);pin(corner,29);pin(joint,37);
  }

  // Paint each pair before masking so the light follows the correct face.
  function charge(g,skin,p){
    const power=ease(clamp((p-.39)/.49));
    if(!power)return;
    const eyes=skin?[[376,143],[418,129]]:[[405,154],[452,144]];
    g.save();
    g.globalCompositeOperation='screen';
    eyes.forEach(([x,y],i)=>{
      g.save();g.translate(x,y);g.rotate(skin?-.32:-.22);
      const bloom=g.createRadialGradient(0,0,1,0,0,33);
      bloom.addColorStop(0,'#a2ffff');bloom.addColorStop(.4,'#008fffad');bloom.addColorStop(1,'#006aff00');
      g.globalAlpha=power*.8;g.fillStyle=bloom;g.fillRect(-34,-34,68,68);
      g.globalAlpha=power;
      g.fillStyle='#49deff';g.fillRect(-10,-3,20,6);
      g.fillStyle='#efffff';g.fillRect(-8,-2,16,4);
      g.scale(i?1:-1,1);
      const flash=still()?0:Math.max(0,1-Math.abs(p-(i?.91:.82))/.1);
      if(flash){
        g.globalAlpha=flash;g.strokeStyle='#d5ffff';g.lineWidth=2;
        g.shadowBlur=5;g.shadowColor='#00bfff';
        g.stroke(new Path2D('M8 0 L23 -3 L19 3 L40 -4 L37 1 L59 -7'));
      }
      g.restore();
    });
    g.restore();
  }

  let p=-1, hovering=false, held=false, fade=0, pulse=-500, x=440, y=210;
  let visible=false, loaded=false, frame=0, changed=true, previous=0;
  const still=()=>reduced.matches || document.body.classList.contains('paused');
  let onScreen=false, timer=0, thor=false;
  const automatic=()=>touch.matches && !still();
  function syncCycle(){
    const active=automatic() && onScreen && visible && loaded && !document.hidden && !stage.inert;
    if(active && !timer){
      timer=setInterval(()=>{
        thor=!thor;
        pulse=performance.now();
        request();
      },1500);
    }else if(!active && timer){
      clearInterval(timer);
      timer=0;
      thor=false;
      fade=0;
      pulse=-500;
    }
  }
  function request(){
    if(visible && !frame)frame=requestAnimationFrame(render);
  }
  function render(now){
    frame=0;
    if(!visible)return;
    const box=section.getBoundingClientRect();
    const pin=parseFloat(getComputedStyle(stage).top);
    // Anchor targets stay in the normal flow. Only the two surfaces move.
    const travel=parseFloat(getComputedStyle(panels).paddingTop);
    const top=panels.getBoundingClientRect().top;
    const pull=top-box.top;
    const remaining=still()?0:Math.max(0,top+travel);
    const cover=travel ? ease(clamp(1-remaining/travel)) : 1;
    panels.style.setProperty('--offset',-remaining+'px');
    panels.style.setProperty('--slide',(1-cover)*100+'%');
    panels.inert=cover<.995;
    stage.inert=cover>=.995 && !still();
    stage.style.visibility=cover>=1 && !still()?'hidden':'visible';
    syncCycle();
    if(!loaded)return;
    const progress=still()?1:ease(clamp((pin-box.top+innerHeight*.15)/(pull+innerHeight*.14)));
    const show= ease(clamp((progress-.48)/.48));
    const motion=still()?0:Math.max(0,1-(now-pulse)/220);
    const auto=automatic();
    const target=Number(auto ? thor : hovering || held);
    const delta=Math.min(40,now-previous);
    previous=now;
    fade=still()?target:clamp(fade+(target?1:-1)*delta/145);
    if(changed || progress!==p){
      changed=false;
      p=progress;
      stage.style.setProperty('--p',p);
      stage.style.setProperty('--show',show);
      for(const a of links)a.inert=show<.6;
      tip.textContent=p<.65?'Scroll to pull ↓':auto?'Scroll for projects ↓':held?'Show Balaj':touch.matches?'Tap to reveal':'Hover to reveal';
      const hands=pose(base,0,p);
      pose(hero,1,p);
      charge(base,0,p);charge(hero,1,p);
      const scale=gear.clientHeight*.75/size;
      const width=Math.round(gear.clientWidth/scale);
      if(gear.width!==width){gear.width=width;gear.height=Math.round(size/.75)}
      metal.setTransform(1,0,0,1,0,0);
      metal.clearRect(0,0,gear.width,gear.height);
      metal.translate((width-size)/2,gear.height*.135);
      metal.fillStyle='#080705b0';
      metal.beginPath();metal.ellipse(440,857,383,18,0,0,Math.PI*2);metal.fill();
      hands.forEach(handle);
      // Embers travel with the scroll, reversing as the levers release.
      for(let k=0;k<105;k++){
        const a=k*73.2, f=(k*.712+p*.8)%1;
        metal.fillStyle=k%3?'#ffc450':'#fff5bd';
        metal.globalAlpha=Math.sin(f*Math.PI)*.9;
        metal.fillRect(445+Math.cos(a)*(140+f*width*.52),820-f*1040,3+k%6,5+k%12);
      }
      metal.globalAlpha=1;
    }
    ink.clearRect(0,0,size,size);
    ink.drawImage(base.canvas,0,0);
    if(fade>0){
      blend.clearRect(0,0,size,size);
      if(motion>0){
        for(let row=0;row<size;row+=8){
          const offset=Math.round(Math.sin(row*42+Math.floor(now/34))**9*motion*(auto?5:9))*4;
          blend.drawImage(hero.canvas,0,row,size,8,offset,row,size,8);
        }
      }else blend.drawImage(hero.canvas,0,0);
      // Match the soft aperture of the About portrait, with no outline.
      const mask=ink.createRadialGradient(x,y,0,x,y,size*232/640);
      for(const [offset,alpha] of [[0,1],[.38,1],[.53,.89],[.7,.46],[.89,.06],[1,0]])
        mask.addColorStop(offset,'rgba(0,0,0,'+alpha*fade+')');
      for(const [g,mode] of [[ink,'destination-out'],[blend,'destination-in']]){
        g.globalCompositeOperation=mode;
        g.fillStyle=(auto || held)?'rgba(0,0,0,'+fade+')':mask;
        g.fillRect(0,0,size,size);
        g.globalCompositeOperation='source-over';
      }
      ink.globalCompositeOperation='lighter';
      ink.drawImage(blend.canvas,0,0);
      ink.globalCompositeOperation='source-over';
    }
    if(fade!==target || motion>0)request();
  }

  function move(e){
    if(automatic() || e.pointerType!=='mouse')return;
    const box=canvas.getBoundingClientRect();
    hovering=true;
    x=(e.clientX-box.left)*size/box.width;
    y=(e.clientY-box.top)*size/box.height;
    pulse=performance.now();request();
  }
  function toggle(value){
    held=value;changed=true;
    actor.setAttribute('aria-pressed',String(held));
    actor.setAttribute('aria-label',held?'Show Balaj':'Reveal Thor');
    pulse=performance.now();request();
  }
  actor.addEventListener('pointerenter',move);
  actor.addEventListener('pointermove',move);
  actor.addEventListener('pointerleave',()=>{hovering=false;request()});
  actor.addEventListener('click',e=>{if(!automatic() && (!e.detail || !hovering))toggle(!held)});
  actor.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
  const refresh=()=>{changed=true;request()};
  addEventListener('scroll',request,{passive:true});
  new ResizeObserver(refresh).observe(stage);
  new MutationObserver(mode).observe(document.body,{attributes:true,attributeFilter:['class']});
  function mode(){
    held=hovering=false;
    actor.disabled=automatic();
    actor.style.cursor=automatic()?'default':'pointer';
    actor.setAttribute('aria-label',automatic()?'Balaj and Thor alternate at the forge':'Reveal Thor');
    if(automatic())actor.removeAttribute('aria-pressed');
    else actor.setAttribute('aria-pressed','false');
    syncCycle();
    refresh();
  }
  touch.addEventListener('change',mode);
  reduced.addEventListener('change',mode);
  document.addEventListener('visibilitychange',()=>{syncCycle();request()});
  new IntersectionObserver(([entry])=>{
    onScreen=entry.isIntersecting && entry.intersectionRatio>=.25;
    syncCycle();
    request();
  },{threshold:[0,.25]}).observe(actor);
  mode();
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    syncCycle();
    if(visible){
      if(!sheet.src)sheet.src='assets/images/forge-skins.png';
      refresh();
    }
  },{rootMargin:'450px'}).observe(section);
  sheet.onload=()=>{loaded=true;request()};
  sheet.onerror=()=>{section.classList.add('no-art');refresh()};
  section.hidden=false;
})();
