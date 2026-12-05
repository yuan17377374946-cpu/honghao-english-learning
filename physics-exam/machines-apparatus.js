import {reading, cm} from "./machines-models.js?v=1";

const W=740,H=350;
const ink="#223743", ice="#e1f1f3", muted="#a7c9d5", aqua="#8ff0e8", warm="#ffd28c";
const rope="#edbe76", measuredRope="#83f2e8";
const defs=`<defs>
  <radialGradient id="room" cx=".47" cy=".43" r=".73"><stop stop-color="#335365"/><stop offset="1" stop-color="#091622"/></radialGradient>
  <linearGradient id="steel"><stop stop-color="#496678"/><stop offset=".25" stop-color="#a9c0cd"/><stop offset=".52" stop-color="#e4ebe7"/><stop offset=".78" stop-color="#8199a7"/><stop offset="1" stop-color="#365268"/></linearGradient>
  <linearGradient id="iron" x2="0" y2="1"><stop stop-color="#7e98a6"/><stop offset=".46" stop-color="#436071"/><stop offset="1" stop-color="#21394a"/></linearGradient>
  <linearGradient id="brass"><stop stop-color="#85633d"/><stop offset=".3" stop-color="#cdb17a"/><stop offset=".58" stop-color="#efcf99"/><stop offset="1" stop-color="#805737"/></linearGradient>
  <linearGradient id="wood" x2="0" y2="1"><stop stop-color="#d8b27b"/><stop offset="1" stop-color="#8e6547"/></linearGradient>
  <linearGradient id="dial"><stop stop-color="#f4f7e9"/><stop offset="1" stop-color="#bacdcd"/></linearGradient>
  <radialGradient id="bob" cx=".31" cy=".25" r=".76"><stop stop-color="#ffdfae"/><stop offset=".37" stop-color="#d7a56b"/><stop offset="1" stop-color="#86502f"/></radialGradient>
  <filter id="shadow" x="-.32" y="-.9" width="1.64" height="2.8"><feGaussianBlur stdDeviation="6"/></filter>
</defs>`;

function r(x,y,w,h,c,rx=0,a=""){return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}" ${a}/>`;}
function l(x,y,x1,y1,c=muted,w=1,a=""){return `<line x1="${x}" y1="${y}" x2="${x1}" y2="${y1}" stroke="${c}" stroke-width="${w}" ${a}/>`;}
function e(x,y,rx,ry,c,a=""){return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${a}/>`;}
function p(d,c,s="none",a=""){return `<path d="${d}" fill="${c}" stroke="${s}" ${a}/>`;}
function label(x,y,value,{size=18,color=ice,anchor="middle"}={}){
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${value}</text>`;
}
function arrow(x,y,x1,y1,c){
  const a=Math.atan2(y1-y,x1-x)*180/Math.PI;
  return l(x,y,x1,y1,"#1c3443",5)+l(x,y,x1,y1,c,2.8)+
    p("M0 0L-11 -6L-8 0L-11 6Z",c,"#1c3443",`transform="translate(${x1} ${y1}) rotate(${a})"`);
}
function shadow(x,y,w){return e(x,y,w,10,"#07141dcc",'filter="url(#shadow)"');}
function svg(a,art){
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${a}">${defs}
    ${r(0,0,W,H,"url(#room)")}${r(0,300,W,50,"#142937")}${l(0,300,W,300,"#6d99a540")}${art}</svg>`;
}

export function pendulumScene(m){
  const x0=251,y0=63,R=191;
  const pos=a=>[x0+R*Math.sin(a),y0+R*Math.cos(a)];
  const [x,y]=pos(m.theta),left=pos(-m.amplitude),right=pos(m.amplitude);
  const bar=(cx,value,c,name)=>{
    const h=136*value/100;
    return r(cx-24,110,48,136,"#2c4a59",5)+
      r(cx-24,246-h,48,h,c,4)+label(cx,93,value+"%",{color:c,size:22})+label(cx,276,name,{size:19});
  };
  const track=p(`M${left.join(" ")}A${R} ${R} 0 0 0 ${right.join(" ")}`,"none","#b0e4e482",'stroke-width="2" stroke-dasharray="6 5"')+
    l(84,y0+R,415,y0+R,"#90d6d36a",1.3,'stroke-dasharray="4 5"')+
    l(x0,y0,x0,y0+R,"#90d3d56b",1.4,'stroke-dasharray="5 5"')+
    e(x0,y0+R,4.7,4.7,aqua)+label(x0,281,"最低点",{color:aqua,size:17});
  const frame=shadow(245,325,152)+r(105,313,268,13,"url(#iron)",5)+
    r(117,42,11,276,"url(#steel)",4)+r(122,42,207,12,"url(#iron)",4)+
    r(222,45,58,16,"url(#steel)",5)+e(x0,y0,8,7,"url(#brass)",'stroke="#daf0ee"');
  const forceLen=m.speed*28;
  const velocity=forceLen>.15?arrow(x+18,y,x+18+forceLen*Math.cos(m.theta),y-forceLen*Math.sin(m.theta),aqua):"";
  const bob=e(x,y,22,22,"url(#bob)",'stroke="#f0c68b" stroke-width="2"');
  return svg("摆球在释放点和最低点之间摆动，两条柱显示动能和重力势能占比",
    frame+track+l(x0,y0,x,y,"#e1ebe8",2.5)+e(x0,y0,3.5,3.5,"#293c45")+
    bob+velocity+r(438,49,251,249,"#142c39",14,'stroke="#557784"')+
    bar(512,m.percent,aqua,"动能")+bar(615,100-m.percent,warm,"重力势能")+
    label(561,325,"浅蓝箭头表示运动方向",{size:17,color:aqua}));
}

function beamHook(x,y,n,c="url(#brass)"){
  let shape=e(x,y+4,5,5,"#4b646f",'stroke="#a8c0c5"');
  if(!n)return shape;
  shape+=l(x,y+5,x,y+17,ice,2);
  for(let i=0;i<n;i++)shape+=r(x-14,y+17+i*11,28,10,c,2,'stroke="#ddc18f"');
  return shape;
}
export function leverScene(m){
  const x0=370,y0=143,dx=36,a=m.position*Math.PI/180;
  const at=position=>[x0+position*dx*Math.cos(a),y0+position*dx*Math.sin(a)];
  let marks="";
  for(let i=-6;i<=6;i++){
    const x=x0+i*dx;
    marks+=e(x,y0,4.3,4.3,i===0?warm:"#2b4553",'stroke="#a1bdc4"')+
      label(x,y0-20,String(Math.abs(i)*2),{size:15});
  }
  const stand=shadow(x0,303,108)+r(270,288,200,14,"url(#iron)",5)+
    p("M370 141L327 286H413Z","url(#steel)","#9db9c2");
  const beam=`<g transform="rotate(${m.position} ${x0} ${y0})">
  ${r(x0-234,y0-7,470,16,"url(#iron)",4,'stroke="#a6cbd3" stroke-width="2"')}
  ${marks}${r(x0+206+3*m.trim,y0-13,11,25,"url(#brass)",3)}</g>`;
  return svg("带有调平螺母的杠杆，两侧钩码挂孔相邻间隔 2 厘米",
    stand+beam+beamHook(...at(-m.left),m.nl)+beamHook(...at(m.right),m.nr)+
    e(x0,y0,8,8,"url(#brass)",'stroke="#efcea1"')+
    l(127,y0,608,y0,"#88c8cc6e",1,'stroke-dasharray="4 6"')+
    label(x0,57,"相邻挂孔间距 2 cm · 每个钩码重 1 N",{size:19})+
    label(210,285,m.nl+" N × "+m.leftArm+" cm",{color:warm})+
    label(535,285,m.nr+" N × "+m.rightArm+" cm",{color:aqua}));
}

export const riderScale=42;
export function scaleScene(m){
  const px=255,py=139,s=riderScale;
  const a=m.tilt*Math.PI/180;
  const anchor=offset=>[px+offset*Math.cos(a),py+offset*Math.sin(a)];
  const [cx,cy]=anchor(m.rider*s),[hx,hy]=anchor(-78);
  let scaleMarks="";
  for(let i=0;i<=14;i++){
    const x=px+i*s/2;
    scaleMarks+=l(x,py-7,x,py-(i%2?15:21),ice,1.3);
    if(i%2===0)scaleMarks+=label(x,py-29,i/2,{size:15});
  }
  const masses={empty:0,a:100,b:200};
  for(const [key,point] of m.marks){
    const x=px+point*s;
    scaleMarks+=l(x,py+7,x,py+21,warm,2)+label(x,py+41,masses[key]+" g",{color:warm,size:17});
  }
  const scale=`<g transform="rotate(${m.tilt} ${px} ${py})">
    ${r(px-89,py-7,411,16,"url(#wood)",5,'stroke="#d9b583" stroke-width="2"')}${scaleMarks}</g>`;
  const rider=`<g class="rider-handle">
    ${e(cx,cy+3,8,8,"none",'stroke="#dcefe7" stroke-width="2.5"')}${l(cx,cy+8,cx,cy+29,ice,2.1)}
    ${r(cx-16,cy+27,32,40,"url(#steel)",6,'stroke="#a1b9c8" stroke-width="1.6"')}
    ${e(cx,cy+28,15,5,"#b9cbd3")}${r(cx-26,cy+1,52,75,"transparent",5)}</g>`;
  const load=e(hx,hy+2,6,6,"none",'stroke="#c7d9da" stroke-width="2"')+l(hx,hy+4,hx,hy+40,ice,2)+
    (m.item==="empty"?p(`M${hx} ${hy+38}q-11 9 1 14q7 1 7-6`,"none",ice,'stroke-width="2"'):
      r(hx-23,hy+39,46,39,"url(#brass)",6,'stroke="#d5b77d"'));
  const result=r(550,221,156,91,"#132c37",10,'stroke="#6895a4"')+
    label(628,249,"秤砣距提绳",{size:17})+label(628,284,cm(m.rider),{size:24,color:aqua});
  return svg("提绳固定在杆秤支点，待测物挂在左侧，右侧秤砣可以沿秤杆拖动",
    r(87,47,453,14,"url(#iron)",4)+l(px,57,px,py,"#d5caba",4)+
    l(137,py,578,py,"#a3d2d16b",1.15,'stroke-dasharray="5 6"')+
    scale+load+rider+e(px,py,6,6,"url(#brass)",'stroke="#e8d7b6"')+result+
    label(177,259,m.name,{size:18})+label(255,36,"提绳支点",{size:17})+
    label(610,83,"杆上长度 / cm",{size:16}));
}

function wheel(x,y,radius,a){
  const spokes=Array.from({length:5},(_,i)=>{
    const angle=i*2*Math.PI/5+a;
    return l(x,y,x+(radius-5)*Math.sin(angle),y+(radius-5)*Math.cos(angle),"#9db6c2",4);
  }).join("");
  return e(x,y,radius+2,radius+2,"url(#steel)",'stroke="#c6dbe1" stroke-width="1.8"')+
    e(x,y,radius-4,radius-4,"#294959",'stroke="#7595a7" stroke-width="2"')+
    spokes+e(x,y,8,8,"url(#brass)",'stroke="#ddc793" stroke-width="1.6"');
}
function rail(x,y){
  return shadow(252,320,201)+r(61,308,419,17,"url(#iron)",6)+
    r(83,42,14,270,"url(#steel)",5)+r(90,43,x-59,14,"url(#iron)",5)+
    (y?l(x,y-45,x,y,"#adbec6",5):"");
}
function weight(x,y,load,names){
  return l(x,y-22,x,y,"#cadae1",2.8)+r(x-25,y,50,31,"url(#brass)",5,'stroke="#ddc493" stroke-width="1.3"')+
    p(`M${x-25} ${y}l12 -8h47l-9 8Z`,"#dac190","#e6d5ad")+
    label(x,y+22,load+" N",{color:ink,size:16})+(names?label(x,y+54,names,{size:16}):"");
}
function pulleyReadout(m,phase,highlights){
  let ticks="";
  for(let i=0;i<=12;i++){
    const x=500+i*12;
    ticks+=l(x,124,x,i%3?132:139,ink,i%3?1:1.7);
    if(i%3===0)ticks+=label(x,160,i,{color:ink,size:13});
  }
  const markX=500+(phase==="ready"?0:m.tension)*12;
  return r(467,65,226,233,"#142c3a",12,'stroke="#769ba86b"')+
    label(581,98,"绳端测力计",{size:20})+
    r(487,114,173,55,"url(#dial)",6)+ticks+label(654,130,"N",{size:12,color:ink})+
    p(`M${markX-5} 117h10l-5 13Z`,"#b7423d")+
    label(579,194,phase==="ready"?"拉力待测":reading(m.tension,"N"),{size:22,color:warm})+
    label(579,227,"重物上升 "+cm(m.raised),{size:17})+
    label(579,257,"绳端移动 "+cm(m.traveled),{size:17,color:aqua})+
    (m.pulleyWeight?label(579,285,"动滑轮重 "+reading(m.pulleyWeight,"N"),{size:16,color:aqua}):
      highlights?label(579,285,"高亮 "+m.segments+" 段承重绳",{size:16,color:aqua}):"");
}

function singleRig(m){
  const cx=233,R=34,d=m.raised*2.04,fy=93,my=208-d;
  const moving=m.moving,y=moving?my:fy;
  const left=cx-R,right=cx+R,start=moving?162:133;
  const end=start+(m.downward?1:-2)*d;
  const loadY=moving?y+56:235-d,loadX=moving?cx:left;
  const route=moving?`M${left} 60V${y}A${R} ${R} 0 0 0 ${right} ${y}V${end}`:
    `M${left} ${loadY-22}V${y}A${R} ${R} 0 0 1 ${right} ${y}V${end}`;
  return rail(327,moving?null:fy)+
    (moving?e(left,60,6,6,aqua,'stroke="#bbf5eb"'):l(cx,55,cx,fy,muted,6))+
    wheel(cx,y,R,m.t*(moving?1.7:-1.7))+
    p(route,"none",rope,'stroke-width="4" stroke-linecap="round"')+
    weight(loadX,loadY,m.load)+e(right,end,6,6,aqua)+
    l(right+10,start,right+99,start,"#a7c9d594",1.15,'stroke-dasharray="4 5"')+
    l(right+10,end,right+99,end,aqua,1.5)+arrow(right+69,end,right+69,end+(m.downward?29:-29),aqua)+
    label(400,start-9,"绳端起点",{size:14})+label(195,338,moving?"动滑轮随重物上升":"定滑轮的位置固定",{size:18});
}

function blockRig(m,highlights){
  const onTop=m.kind==="top",R=31;
  const cx=onTop?235:297, fx=onTop?297:235;
  const y=226-m.raised*1.74,fy=91;
  const first=onTop?cx-R:fx-R,middle=onTop?cx+R:fx+R,tail=onTop?fx+R:cx+R;
  const start=onTop?149:199,end=start+(onTop?1:-1)*m.traveled*1.74;
  const route=onTop?`M${first} 60V${y}A${R} ${R} 0 0 0 ${middle} ${y}V${fy}A${R} ${R} 0 0 1 ${tail} ${fy}V${end}`:
    `M${first} ${y}V${fy}A${R} ${R} 0 0 1 ${middle} ${fy}V${y}A${R} ${R} 0 0 0 ${tail} ${y}V${end}`;
  const support=highlights?
    l(first,onTop?61:fy,first,y,measuredRope,5.2)+l(middle,fy,middle,y,measuredRope,5.2)+
    (!onTop?l(tail,end,tail,y,measuredRope,5.2):""):"";
  const fixed=onTop?e(first,60,6,6,aqua,'stroke="#d6f4f6"'):
    l(first,y,cx-7,y,"#b5cada",4)+e(first,y,6,6,aqua,'stroke="#d6f4f6"');
  return rail(359,null)+l(fx,53,fx,fy,"#c4d1d3",6)+
    wheel(fx,fy,R,m.t*-1.7)+wheel(cx,y,R,m.t*1.7)+fixed+
    p(route,"none",rope,'stroke-width="4" stroke-linecap="round"')+support+
    weight(cx,y+44,m.load)+e(tail,end,6,6,aqua)+
    (m.pulleyWeight?label(cx-61,y+25,m.pulleyWeight+" N",{size:14,color:aqua}):"")+
    l(tail+11,start,tail+77,start,"#a0bfc78c",1.1,'stroke-dasharray="4 5"')+
    l(tail+11,end,tail+77,end,aqua,1.4)+arrow(tail+45,end,tail+45,end+(onTop?31:-31),aqua)+
    label(219,341,onTop?"绳头固定在上方支架":"绳头固定在动滑轮架",{size:18})+
    label(tail+78,start-7,"起点",{size:14});
}
export function pulleyScene(m,phase,highlights=false){
  const compound=m.kind==="top"||m.kind==="bottom";
  return svg("滑轮和完整绳路，蓝点标出绳头和自由绳端，箭头指向拉动方向",
    (compound?blockRig(m,highlights):singleRig(m))+pulleyReadout(m,phase,highlights));
}
