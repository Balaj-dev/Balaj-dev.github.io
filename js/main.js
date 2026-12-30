const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Karachi',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
function tick(){ $('time').textContent=clock.format(new Date()) }
tick();setInterval(tick,1000);
const header=$('header'), menu=$('#nav'), toggle=$('.hamb');
function showMenu(show){
  header.classList.toggle('menu',show); 
  toggle.setAttribute('aria-expanded',String(show))
}
toggle.onclick=()=>showMenu(!header.classList.contains('menu'));
document.addEventListener('click',e=>{if(header.classList.contains('menu')&&!toggle.contains(e.target))showMenu(false)});
matchMedia('(max-width:610px)').onchange=()=>showMenu(false);

if(!reduced.matches&&'IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(e.isIntersecting){e.target.classList.remove('waiting');observer.unobserve(e.target)}
 }),{rootMargin:'0px 0px -4% 0px'});
 all('.reveal').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('waiting');observer.observe(el)}})
}
const term=$('#console'),command=$('#command'),output=$('#output');
function openTerminal(){showMenu(false);term.showModal();command.focus()}
all('.launch').forEach(b=>b.onclick=()=>{$('.rig').classList.remove('off');powerLabel();openTerminal()});

document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&header.classList.contains('menu')){showMenu(false);toggle.focus()}
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!$('#certificate').open&&!$('#viewer').open){
   e.preventDefault();term.open?term.close():openTerminal()
 }
});
all('dialog').forEach(d=>{
 d.querySelector('.dismiss').onclick=()=>d.close();
 d.onclick=e=>{if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}
});
// The shell reads an in-memory portfolio. Commands never leave the dialog.
const files={
 about:'Balaj Mubeen · Islamabad, PK\nstudent — DAE in ICT, CTTI Islamabad\nfocus — Python, backend engineering, cybersecurity\nnext — AI systems, fine-tuning, RAG and personalization',
 skills:'Python / Flask / Linux / networking\nLearning Flutter, Firebase and Node.js.\nResearch interests — network defence and personal AI.',
 contact:'Open to research collaborations.\nmbalajmubeen@gmail.com\ngithub.com/Balaj-dev\nlinkedin.com/in/balaj-mubeen-553242216',
 roadmap:'Base   Linux, networking, OS, Python\nNow    RizqLink, Flutter, Firebase, Node.js\nNext   Docker, system design, Rust, Kubernetes\nAI     ML fundamentals, fine-tuning and RAG\nGoal   Personal AI with user-controlled data',
 'projects/rizqlink':'RizqLink · ~80% complete · team lead\nFlutter + Firebase. Share surplus food with nearby families and institutions.',
 'projects/esp32':'ESP32 handheld · OLED + keypad\nSnake, Tetris and persistent save states.',
 'projects/crypto-toolkit':'Crypto Toolkit · Python + Flask\nOne processing engine behind a CLI and a local web app.',
 'projects/home-lab':'Linux home lab · networking on a repurposed PC.',
 'projects/password-analyzer':'Password Analyzer · local password checks with Flask.',
 'projects/blip-link':'Blip Link · planned\nRocky, a desktop companion using Electron and Python.'
};
const projects=Object.keys(files).filter(k=>k.startsWith('projects/')).map(k=>k.split('/')[1]);
const listing='rizqlink         in progress (~80%)\nesp32            handheld console\ncrypto-toolkit   CLI + web\nhome-lab         Linux\npassword-analyzer\nblip-link        planned';
const aliases={work:'ls projects',projects:'ls projects',roadmap:'cat roadmap',contact:'cat contact','contact me':'cat contact',home:'cat about',about:'cat about',skills:'cat skills',email:'cat contact',time:'date',rizqlink:'cat projects/rizqlink','blip link':'cat projects/blip-link','ls -l':'ls', 'ls -la':'ls'};
let historyList=[],pos=0,cwd='';
function shell(cmd){
 const [op,...args]=(Object.hasOwn(aliases,cmd)?aliases[cmd]:cmd).split(' ');
 const arg=args.join(' ');
 const path=arg.replace(/^\/home\/balaj\/?/,'').replace(/^(~|\.)\//,'').replace(/\/$/,'').replace(/\.txt$/,'');
 const name=path==='work'?'projects':path;
 if(op==='help')return 'whoami   pwd   date   history\nls [projects]   cd projects   cd ..\ncat about | skills | roadmap | contact\ncat projects/rizqlink   ping rocky\nclear   exit   ↑/↓ history';
 if(op==='whoami')return files.about;
 if(op==='date')return clock.format(new Date())+' PKT · Islamabad';
 if(op==='pwd')return '/home/balaj'+cwd;
 if(op==='history')return historyList.slice(-12).map((v,i,a)=>(historyList.length-a.length+i+1)+'  '+v).join('\n');
 if(cmd==='ping rocky')return 'PING rocky\nRocky is still on the drawing board. Try cat projects/blip-link.';
 if(op==='cd'){
  if(['','~','..','home'].includes(name))cwd='';
  else if(name==='projects')cwd='/projects';
  else if(name!=='.')return 'cd: '+name+': no such directory';
  return '/home/balaj'+cwd;
 }
 if(op==='ls'){
  if(name==='projects'||(cwd&&(!name||name==='.')))return listing;
  if(['','~','.','..','home'].includes(name))return 'about  contact  projects/  roadmap  skills';
  return Object.hasOwn(files,name)||projects.includes(name)?name:'ls: '+name+': no such file';
 }
 if(op==='cat'){
  const key=projects.includes(name)?'projects/'+name:name;
  return Object.hasOwn(files,key)?files[key]:'cat: '+(name||'missing file')+' — try ls';
 }
 return op+': command not found. Try help.'
}
function runCommand(raw){
 raw=raw.trim();if(!raw)return;
 historyList.push(raw);pos=historyList.length;command.value='';
 const cmd=raw.toLowerCase().replace(/\s+/g,' ');
 if(cmd==='exit'){term.close();return}
 if(cmd==='clear')output.replaceChildren();
 else{
  const line=document.createElement('div'),label=document.createElement('b');
  label.textContent='~'+cwd+' $ '+raw;
  line.append(label,shell(cmd));output.append(line)
 }
 $('label[for=command]').textContent='~'+cwd+' $';
 command.focus({preventScroll:true});output.scrollTop=output.scrollHeight;
}
for(const name of ['whoami','ls projects','cat roadmap','cat contact','ping rocky','clear']){
 let b=document.createElement('button');b.textContent=name;b.onclick=()=>runCommand(name);$('.shortcuts').append(b)
}
$('form').onsubmit=e=>{e.preventDefault();runCommand(command.value)};
command.onkeydown=e=>{
 if(['ArrowUp','ArrowDown'].includes(e.key)){
 e.preventDefault();pos=Math.max(0,Math.min(historyList.length,pos+(e.key==='ArrowUp'?-1:1)));command.value=historyList[pos]||''
 }
};
all('[data-cert]').forEach(b=>b.onclick=()=>{
 const dialog=$('#certificate'),image=dialog.querySelector('img');
 image.src='assets/certificates/cert_'+b.dataset.cert+'.jpg';image.alt=b.firstChild.nodeValue;
 dialog.querySelector('span').textContent=b.dataset.cert==='ibm'?'IBM Linux System Administration':'Google Cybersecurity';
 dialog.showModal()
});
let timer;
$('.copy').onclick=async()=>{
 const email=$('.address a');
 try{await navigator.clipboard.writeText(email.textContent);$('#toast').textContent='Email copied'}
 catch{const r=document.createRange();r.selectNodeContents(email);getSelection().removeAllRanges();getSelection().addRange(r);$('#toast').textContent='Email selected. Use Copy to save it.'}
 clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',2300)
};
function powerLabel(){
 const label=$('.rig').classList.contains('off')?'Switch monitor on':'Switch monitor off';
 $('.power').title=label;$('.power').setAttribute('aria-label',label)
}
$('.power').onclick=()=>{$('.rig').classList.toggle('off');powerLabel()};
$('.ping').onclick=()=>{openTerminal();runCommand('ping rocky')};
$('.try').onclick=e=>{
 const area=$('#base64');area.hidden=!area.hidden;
 e.currentTarget.setAttribute('aria-expanded',String(!area.hidden));e.currentTarget.textContent=area.hidden?'Try Base64':'Close demo';
 if(!area.hidden)$('#plain').focus()
};
function encodeDemo(){
 const bytes=new TextEncoder().encode($('#plain').value);
 $('#encoded').textContent=btoa(String.fromCharCode(...bytes))||'…'
}
$('#plain').oninput=encodeDemo;encodeDemo();
const crests={
 play:'M18 2 22 13 34 18 22 23 18 34 14 23 2 18 14 13Z M18 12 21 18 18 24 15 18Z M6 5v6m-3-3h6m18 21h5m-2.5-2.5v5',
 arch:'M18 3 33 11 18 19 3 11Z M3 18l15 8 15-8 M3 25l15 8 15-8 M18 19v14 M11 7l14 8M25 7l-14 8',
 ai:'M18 1l15 17-15 17L3 18Z M18 8l8 10-8 10-8-10Z M3 18h7m16 0h7M18 1v7m0 20v7 M18 16l2 2-2 2-2-2Z',
 net:'M18 2l5 5-5 5-5-5ZM8 21l5 5-5 5-5-5Zm20 0 5 5-5 5-5-5ZM18 12v5m-10 4v-4h20v4M13 26h10',
 shield:'M18 2Q23 7 31 7v9q0 10-13 18Q5 26 5 16V7Q13 7 18 2Z M18 8v19 M11 14l7 7 7-7'
};
const nations=all('[data-crest]');
nations.forEach(a=>a.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 36 36" aria-hidden="true"><path d="'+crests[a.dataset.crest]+'"/></svg>'));
function markNation(){
 const current=nations.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.42).pop()||nations[0];
 nations.forEach(a=>a===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
}
addEventListener('scroll',markNation,{passive:true});markNation();
$('.station').onpointermove=e=>{
 if(reduced.matches||document.body.classList.contains('paused'))return;
 const r=e.currentTarget.getBoundingClientRect();
 $('.rig').style.setProperty('--yaw',((e.clientX-r.left)/r.width-.5)*16+'deg');
 $('.rig').style.setProperty('--pitch',(.5-(e.clientY-r.top)/r.height)*12+'deg')
};
$('.station').onpointerleave=()=>{$('.rig').style.removeProperty('--yaw');$('.rig').style.removeProperty('--pitch')};
// A tiny save-state demo, independent of the real ESP32 firmware.
const board=$('#oled'),pen=board.getContext('2d'),saved=$('#saved'),slot='balaj.handheld.slot';
let posX=1,posY=2,state;
try{const data=JSON.parse(localStorage.getItem(slot));if(Array.isArray(data)&&data.length===2&&data.every((v,i)=>Number.isInteger(v)&&v>=0&&v<(i?5:8)))state=data}catch{}
$('#load').disabled=!state;
function draw(){
 pen.fillStyle='#071812';pen.fillRect(0,0,128,80);
 pen.fillStyle='#2e533b';for(let i=0;i<128;i+=16)for(let j=0;j<80;j+=16)pen.fillRect(i+7,j+7,2,2);
 pen.fillStyle='#eed574';pen.fillRect(118,49,4,14);pen.fillRect(113,54,14,4);pen.fillRect(116,52,8,8);
 pen.fillStyle='#adf59e';pen.fillRect(posX*16+2,posY*16+2,12,12);
 pen.fillStyle='#08200e';pen.fillRect(posX*16+4,posY*16+5,2,4);pen.fillRect(posX*16+10,posY*16+5,2,4);
}
function moveSquare(dir){
 const [x,y]={Left:[-1,0],Right:[1,0],Up:[0,-1],Down:[0,1]}[dir];
 posX=Math.min(7,Math.max(0,posX+x));posY=Math.min(4,Math.max(0,posY+y));draw();
 saved.textContent=posX===7&&posY===3?'Star reached!':''
}
all('[data-go]').forEach(b=>b.onclick=()=>moveSquare(b.dataset.go));
$('.device').onkeydown=e=>{
 const dir=e.key.startsWith('Arrow')?e.key.slice(5):({a:'Left',d:'Right',w:'Up',s:'Down'})[e.key.toLowerCase()];
 if(dir){e.preventDefault();moveSquare(dir)}
};
$('#save').onclick=()=>{
 state=[posX,posY];$('#load').disabled=false;saved.textContent='Position saved.';
 try{localStorage.setItem(slot,JSON.stringify(state))}catch{saved.textContent='Saved for this visit.'}
};
$('#load').onclick=()=>{if(state){[posX,posY]=state;draw();saved.textContent='Position restored.'}};
draw();
// The original ASCII image is already a grid. Displace its individual glyphs on hover.
const portrait=$('.screen img'),surface=$('#matrix'),ink=surface.getContext('2d');
let mx=-999,my=-999,power=0,goal=0,raf=0;
function scatter(){
 raf=0;power+=(goal-power)*.24;
 if(power<.01){$('.screen').classList.remove('scatter');return}
 $('.screen').classList.add('scatter');ink.clearRect(0,0,922,922);
 const size=10;
 for(let y=0;y<922;y+=size)for(let x=0;x<922;x+=size){
   let dx=x-mx,dy=y-my,d=Math.max(1,Math.hypot(dx,dy));
   const f=power*(Math.max(0,1-d/184)**2)*100/d;
   ink.drawImage(portrait,x,y,size,size,x+dx*f,y+dy*f,size,size);
 }
 if(Math.abs(goal-power)>.01)raf=requestAnimationFrame(scatter)
}
$('.screen').addEventListener('pointermove',e=>{
 if(!portrait.naturalWidth||reduced.matches||document.body.classList.contains('paused')||e.pointerType==='touch')return;
 const box=surface.getBoundingClientRect();
 const scale=922/Math.max(box.width,box.height);
 mx=461+(e.clientX-box.left-box.width/2)*scale;
 my=(e.clientY-box.top+.26*(Math.max(box.width,box.height)-box.height))*scale;
 goal=1;if(!raf)raf=requestAnimationFrame(scatter)
});
$('.screen').addEventListener('pointerleave',()=>{goal=0;if(!raf)raf=requestAnimationFrame(scatter)});

// RizqLink prototype. Scroll in pairs or open a screen at reading size.
const gallery=$('.gallery'),strip=$('.shots'),viewer=$('#viewer'),shots=all('.shots button');
let picture=0;
function galleryPosition(){
 const step=shots[1].offsetLeft-shots[0].offsetLeft;
 if(!step)return;
 const i=Math.max(0,Math.min(shots.length-2,Math.round(strip.scrollLeft/step)));
 gallery.querySelector('.counter').textContent='Screens '+(i+1)+'–'+(i+2)+' / '+shots.length;
 gallery.querySelector('.prev').disabled=i===0;
 gallery.querySelector('.next').disabled=i>=shots.length-2
}
function viewPicture(i){
 picture=(i+shots.length)%shots.length;
 const img=shots[picture].querySelector('img');
 const target=viewer.querySelector('img');
 target.src=img.getAttribute('src');target.alt=img.alt;
 viewer.querySelector('.counter').textContent=(picture+1)+' / '+shots.length+' · '+img.alt;
 if(!viewer.open)viewer.showModal()
}
shots.forEach((btn,i)=>btn.onclick=()=>viewPicture(i));
for(const [c,d] of [['.prev',-1],['.next',1]]){
 viewer.querySelector(c).onclick=()=>viewPicture(picture+d);
 gallery.querySelector(c).onclick=()=>strip.scrollBy({left:d*(shots[1].offsetLeft-shots[0].offsetLeft),behavior:reduced.matches?'instant':'smooth'})
}
strip.addEventListener('scroll',galleryPosition,{passive:true});
new ResizeObserver(galleryPosition).observe(strip);galleryPosition();
viewer.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();viewPicture(picture+(e.key==='ArrowLeft'?-1:1))}
});
let touchX=0;
viewer.ontouchstart=e=>{touchX=e.touches[0].clientX};
viewer.ontouchend=e=>{
 const dx=e.changedTouches[0].clientX-touchX;
 if(Math.abs(dx)>48)viewPicture(picture+(dx>0?-1:1))
};
