import {Matrix4, Vector3, PerspectiveCamera} from '../assets/vendor/three.js';
// A rigid, open notebook. Model space is a 160 x 113 grid, origin at the hinge.
// X runs along the hinge, Y is up and +Z always points toward the typist.

const rad=Math.PI/180, tilt=15*rad, c=Math.cos(tilt),s=Math.sin(tilt);
const point=(x,y,z)=>new Vector3(x,y,z);
const face=(x,y,t=0)=>point(x,c*y+s*t,-s*y+c*t);
export const deck=(x,z,y=0)=>point(x,y,z);
const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
function cut(x,y,w,h,n){
 return [[x+n,y],[x+w-n,y],[x+w,y+n],[x+w,y+h-n],[x+w-n,y+h],[x+n,y+h],[x,y+h-n],[x,y+n]];
}
function plate(shape,plane,depth=0){return shape.map(([x,y])=>plane(x,y,depth))}
function part(arr,plane){
 return (color,shape,t=0)=>arr.push([color,plate(shape,plane,t)])
}
const bottom=[],keys=[],shell=[],panel=[],port=[],near=[],rim=[];
const top=part(keys,deck),rear=part(shell,face),front=part(panel,face);
const outer=cut(-80,0,160,113,4),lid=cut(-80,0,160,112,3);
function edges(out,shape,plane,lo,hi,colors){
 for(let i=0;i<shape.length;i++){
  const a=shape[i],b=shape[(i+1)%shape.length];
  out.push([colors[i],[plane(...a,lo),plane(...b,lo),plane(...b,hi),plane(...a,hi)]])
 }
}
edges(bottom,outer,deck,-6,0,['#0c1621','#26313b','#131e2c','#8f7e60','#1a2330','#3b4952','#101727','#14232d']);
edges(rim,lid,face,-2,0,['#1b2332','#886648','#cca772','#c3a783','#809494','#89c4b7','#4c747c','#2b4749']);
top('#0b101a',outer);
top('#4d5e68',cut(-80,1,160,111,4));
top('#263343',cut(-79,2,158,108,3));
top('#17212e',rect(-75,1,150,5));
top('#0b0f19',cut(-67,9,134,53,2));
// Six rows attached to the hinge edge. The long space bar faces the trackpad.
const rows=[
 [1.35,1,1,1,1,1,1,1,1,1,1,1,1,1.22],
 [1,1,1,1,1,1,1,1,1,1,1,1,1,1.6],
 [1.5,1,1,1,1,1,1,1,1,1,1,1,1,1.1],
 [1.7,1,1,1,1,1,1,1,1,1,1,1,2],
 [2.24,1,1,1,1,1,1,1,1,1,1,2.3],
 [1,1,1,1.24,5.2,1.24,1,1,1,1]
];
rows.forEach((row,j)=>{
 let x=-65.7;const size=131.4/row.reduce((a,b)=>a+b,0),z=10+j*8.56;
 row.forEach((u,i)=>{
  const w=size*u-.95;
  top('#405562',cut(x,z,w,7.6,.65),.23);
  top('#111825',cut(x,z+.25,w,6.55,.65),.4);
  if(u<2.2)top('#96afaa',rect(x+w*.47,z+3,1.45,1),.54);
  if(i===row.length-1&&j===0)top('#040910',cut(x+2,z+1,w-4,5,1.5),.57);
  x+=size*u;
 })
});
for(let i=0;i<23;i++)for(const side of [-1,1]){
 top('#101c29',rect(side*72-2.4,10+i*2.25,5,1.2))
}
top('#12202c',cut(-32,66,64,43,2));
top('#697d85',cut(-31,67,62,42,2));
top('#334151',cut(-31,67,62,41,2));
top('#09131d',rect(-17,110,34,3));
const side=part(port,(z,y)=>point(-80,y,z));
side('#789498',rect(5,-1,101,1));
for(const [z,w] of [[8,10],[23,6],[34,6],[47,3]])side('#02070e',cut(z,-4,w,2.5,.8));
const lip=part(near,(x,y)=>point(x,y,113));
lip('#64818a',rect(-74,-1.1,148,1));
lip('#080d17',cut(-17,-3,34,3,1));
lip('#080f19',rect(-74,-6,148,1));
rear('#050b15',lid,-2);
rear('#6b878b',cut(-79,1,158,110,3),-2);
rear('#172232',cut(-78,2,156,108,3),-2);
// Stepped moonlit planes and small clusters, all in the lid's local coordinates.
rear('#1b293a',[[-77,18],[5,23],[5,26],[52,26],[52,29],[78,29],[78,106],[75,109],[-75,109],[-77,106]],-2);
rear('#203245',[[-77,58],[-19,58],[-19,61],[8,61],[8,65],[52,65],[52,68],[77,68],[77,106],[75,109],[-75,109],[-77,106]],-2);
rear('#263c4d',[[-77,90],[-18,90],[-18,93],[29,93],[29,96],[77,96],[77,106],[75,109],[-75,109],[-77,106]],-2);
rear('#83b6b2',rect(-74,110,148,1.3),-2);
rear('#a9d4bf',rect(30,110,40,1.4),-2);
rear('#435665',rect(-77,3,154,1.6),-2);
rear('#b38861',rect(-79,15,1.2,85),-2);
rear('#76a2a6',rect(77,52,1.3,54),-2);
for(let k=0;k<72;k++){
 const x=(k*37)%146-73,y=[25,62,93][k%3]+(k%6)-(x*.052);
 if(Math.abs(x)>16)rear(k%2?'#1b2839':'#304253',rect(x,y,1.6,1.5),-2)
}
const logo=['         ###  ','        ###   ','       ###    ','              ','  ####  ####  ',' ############ ','############  ','###########   ','###########   ','###########   ','############  ','##############',' ############ ',' ############ ','  ##### ####  ','   ###   ##   '];
logo.forEach((row,i)=>{
 for(const run of row.matchAll(/#+/g)){
  rear(i<4?'#b7d5c9':i<8?'#879ba1':i<13?'#637984':'#526777',rect((7-run.index-run[0].length)*1.54,67-i*1.54,run[0].length*1.54+.1,1.85),-2)
 }
});
front('#071017',lid);
front('#62797e',cut(-79.6,.3,159.2,111.4,3));
front('#060a0f',cut(-78.5,1,157,109.8,2.6));
front('#061210',cut(-77,6,154,102,2));
front('#02060c',cut(-10,104,20,5,1));
front('#374950',rect(-.5,105,1.1,1.1));
export const seat=deck(0,55,-6),focus=face(0,56.8);
const plateMatrix=new Matrix4().makeBasis(point(1,0,0),point(0,-c,s),point(0,s,c)).setPosition(focus);
export class Notebook {
 constructor(canvas,sprite){
  this.sprite=sprite;
  this.canvas=canvas;
  this.ctx=canvas.getContext('2d');
  this.cam=new PerspectiveCamera(45,1,.1,6000);
  this.proj=new Matrix4();
 }
 frame({azimuth,elevation,range,unit,cx,cy,look}){
  const a=azimuth*rad,b=elevation*rad;
  this.cam.position.copy(look).addScaledVector(point(-Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)),range);
  this.cam.lookAt(look);
  this.cam.updateMatrixWorld();
  const focal=range*unit;
  this.proj.set(focal,0,-cx,0, 0,-focal,-cy,0, 0,0,1,0, 0,0,-1,0).multiply(this.cam.matrixWorldInverse);
  this.front=this.cam.position.dot(point(0,s,c))>0;
  this.end=this.cam.position.z>113;
  this.unit=unit;
 }
 project(v){return v.clone().applyMatrix4(this.proj)}
 screenMatrix(width,height){
  const fit=Math.min(154/width,101.5/height);
  const m=this.proj.clone().multiply(plateMatrix).scale(point(fit,fit,1));
  m.multiply(new Matrix4().makeTranslation(-width/2,-height/2,0));
  const a=m.elements,den=a[15];
  // Project the live HTML with the same perspective divide as the bezel.
  return 'matrix3d('+[a[0]/den,a[1]/den,0,a[3]/den,a[4]/den,a[5]/den,0,a[7]/den,0,0,1,0,a[12]/den,a[13]/den,0,1].join(',')+')'
 }
 draw(w,h,dot,lap,scale,handAlpha){
  const {ctx,canvas,sprite}=this;
  const corners=[...plate(outer,deck,-6),...plate(lid,face,-2)].map(p=>this.project(p));
  const xs=corners.map(v=>v.x),ys=corners.map(v=>v.y);
  const left=Math.max(0,Math.floor(Math.min(...xs)-8)),top=Math.max(0,Math.floor(Math.min(...ys)-8));
  const width=Math.ceil(Math.min(w,Math.max(...xs)+8)-left),height=Math.ceil(Math.min(h,Math.max(...ys)+8)-top);
  const ww=Math.max(2,Math.round(width/dot)),hh=Math.max(2,Math.round(height/dot));
  if(canvas.width!==ww)canvas.width=ww;
  if(canvas.height!==hh)canvas.height=hh;
  canvas.style.cssText='left:'+left+'px;top:'+top+'px;width:'+width+'px;height:'+height+'px';
  ctx.setTransform(ww/width,0,0,hh/height,-left*ww/width,-top*hh/height);
  ctx.clearRect(left-1,top-1,width+2,height+2);
  const m=this.proj.elements;
  function paint(list){
   for(const [color,poly] of list){
    ctx.fillStyle=color;ctx.beginPath();
    for(const {x,y,z} of poly){
     const iz=1/(m[3]*x+m[7]*y+m[11]*z+m[15]);
     ctx.lineTo((m[0]*x+m[4]*y+m[8]*z+m[12])*iz,(m[1]*x+m[5]*y+m[9]*z+m[13])*iz);
    }
    ctx.closePath();ctx.fill()
   }
  }
  paint(bottom);paint(keys);
  if(this.end)paint(near);
  if(this.cam.position.x<-80)paint(port);
  // Layer the original sprite's typing hand over the keys, behind the lid.
  // The knuckles and the sleeve remain on the same pixel grid as the character.
  if(handAlpha>0 && sprite.naturalWidth){
   ctx.save();
   ctx.translate(lap.x,lap.y);
   ctx.scale(scale/1024,scale/1024);
   ctx.translate(-256,-802);
   ctx.beginPath();
   for(const [x,y] of hand)ctx.lineTo(x,y);
   ctx.closePath();ctx.clip();
   ctx.globalAlpha=handAlpha;ctx.imageSmoothingEnabled=false;
   ctx.drawImage(sprite,140,560,350,255,140,560,350,255);
   ctx.restore()
  }
  paint(rim);paint(this.front?panel:shell)
 }
}

const hand=[[159,799],[159,757],[190,737],[237,722],[276,722],[312,732],[325,707],[322,665],[358,599],[403,567],[464,608],[469,689],[438,753],[392,758],[342,774],[338,784],[281,784],[279,768],[256,768],[229,793],[208,793],[203,800]];
