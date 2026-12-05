import {reading,signMark} from "./electric-basics-models.js?v=1";

const W=740,H=350;
const ink="#233947", ice="#e7f4f8", muted="#aac9d2", cyan="#91efe9", gold="#ffd193";
const pos="#ffd7a0",neg="#a1e9ff";
const defs=`<defs>
  <radialGradient id="room" cx=".43" cy=".38" r=".76"><stop stop-color="#36586d"/><stop offset="1" stop-color="#0a1825"/></radialGradient>
  <linearGradient id="metal"><stop stop-color="#47657a"/><stop offset=".27" stop-color="#adc7d3"/><stop offset=".53" stop-color="#e6f0ed"/><stop offset=".86" stop-color="#74919f"/><stop offset="1" stop-color="#38546a"/></linearGradient>
  <linearGradient id="case" x2="0" y2="1"><stop stop-color="#7694a4"/><stop offset=".41" stop-color="#3d6074"/><stop offset="1" stop-color="#1a3345"/></linearGradient>
  <linearGradient id="brass"><stop stop-color="#876441"/><stop offset=".38" stop-color="#e7c38c"/><stop offset=".64" stop-color="#d6ae75"/><stop offset="1" stop-color="#7a5238"/></linearGradient>
  <linearGradient id="glass" x2="0" y2="1"><stop stop-color="#d5f2f0" stop-opacity=".75"/><stop offset=".31" stop-color="#a0d0d6" stop-opacity=".31"/><stop offset=".69" stop-color="#7fb5c3" stop-opacity=".18"/><stop offset="1" stop-color="#c3e3e7" stop-opacity=".55"/></linearGradient>
  <linearGradient id="rubber" x2="0" y2="1"><stop stop-color="#546669"/><stop offset=".32" stop-color="#2d3c47"/><stop offset="1" stop-color="#16232d"/></linearGradient>
  <linearGradient id="silk" x2=".65" y2="1"><stop stop-color="#dca5b8"/><stop offset=".38" stop-color="#a8748d"/><stop offset="1" stop-color="#755465"/></linearGradient>
  <linearGradient id="fur" x2="0" y2="1"><stop stop-color="#e1b184"/><stop offset="1" stop-color="#917057"/></linearGradient>
  <radialGradient id="sphere" cx=".31" cy=".24" r=".8"><stop stop-color="#eff7e8"/><stop offset=".45" stop-color="#b7cac6"/><stop offset="1" stop-color="#647e89"/></radialGradient>
  <radialGradient id="redBall" cx=".25" cy=".25" r=".82"><stop stop-color="#e6b391"/><stop offset=".43" stop-color="#ba7452"/><stop offset="1" stop-color="#6c3b3c"/></radialGradient>
  <radialGradient id="blueBall" cx=".31" cy=".24" r=".8"><stop stop-color="#a6d8e3"/><stop offset=".45" stop-color="#528ba6"/><stop offset="1" stop-color="#2e4e69"/></radialGradient>
  <filter id="shadow" x="-.3" y="-.8" width="1.6" height="2.6"><feGaussianBlur stdDeviation="6"/></filter>
</defs>`;
function r(x,y,w,h,color,rx=0,a=""){return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${color}" ${a}/>`;}
function l(x,y,x1,y1,color=muted,w=1,a=""){return `<line x1="${x}" y1="${y}" x2="${x1}" y2="${y1}" stroke="${color}" stroke-width="${w}" ${a}/>`;}
function e(x,y,rx,ry,color,a=""){return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}" ${a}/>`;}
function p(d,color,stroke="none",a=""){return `<path d="${d}" fill="${color}" stroke="${stroke}" ${a}/>`;}
function text(x,y,label,{size=18,color=ice,anchor="middle"}={}){
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${label}</text>`;
}
function arrow(x,y,x1,y1,color){
  const a=Math.atan2(y1-y,x1-x)*180/Math.PI;
  return l(x,y,x1,y1,"#1b3746",5.2)+l(x,y,x1,y1,color,2.8)+
    p("M0 0L-10 -6L-7 0L-10 6Z",color,"#1b3746",`transform="translate(${x1} ${y1}) rotate(${a})"`);
}
function shadow(x,y,w){return e(x,y,w,9,"#071421bd",'filter="url(#shadow)"');}
function svg(name,contents){
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${name}">${defs}
    ${r(0,0,W,H,"url(#room)")}${r(0,299,W,51,"#152a39")}${l(0,299,W,299,"#639aa455")}${contents}</svg>`;
}
const chargeColor=q=>q>0?pos:q<0?neg:ice;
const kj=value=>reading(Math.round(value),"kJ");

export function energyFlow(m,phase){
  const entries=[
    {name:"有用功",value:m.useful,color:"#7bded2",center:76},
    {name:"排气带走",value:m.exhaust,color:"#d9ae79",center:171},
    {name:"散热等损失",value:m.loss,color:"#c98eae",center:266},
  ];
  let posY=93;
  const streams=entries.map(({name,value,color,center})=>{
    const width=149*value/m.input;
    const top=center-width/2;
    const curve=`M263 ${posY}C348 ${posY},412 ${top},519 ${top}V${top+width}
      C412 ${top+width},348 ${posY+width},263 ${posY+width}Z`;
    const lineY=posY+width/2;
    posY+=width;
    return p(curve,color,"none",`opacity="${phase==="ready"?.22:(.45+m.t*.40)}"`)+
      (phase==="running"?p(`M263 ${lineY}C348 ${lineY},412 ${center},516 ${center}`,"none","#ffffff66",
        `stroke-width="1.7" stroke-dasharray="8 9" stroke-dashoffset="${-m.t*160}"`):"")+
      r(520,center-36,174,72,"#193444",8,'stroke="#88adba7a"')+
      r(519,center-35,5,70,color,2)+text(606,center-3,name,{size:17})+
      text(606,center+21,phase==="ready"?"待运行":kj(value*m.t),{size:18,color});
  }).join("");
  const wheelSpeed=m.t*4*Math.PI;
  const rotor=Array.from({length:5},(_,i)=>{
    const a=wheelSpeed+i*2*Math.PI/5;
    return l(200,171,200+38*Math.cos(a),171+38*Math.sin(a),"#ded6ba",5);
  }).join("");
  const machine=shadow(196,267,81)+r(144,98,113,145,"url(#case)",13,'stroke="#a3c4d1" stroke-width="2"')+
    r(161,83,79,15,"url(#metal)",4)+e(200,171,47,47,"url(#metal)")+
    e(200,171,41,41,"#294754",'stroke="#9fb5bb"')+rotor+e(200,171,9,9,"url(#brass)")+
    r(251,93,16,149,"url(#metal)",3)+text(200,266,"热机",{size:17});
  const fuel=r(20,108,111,114,"#15313e",9,'stroke="#90aebb74"')+
    text(75,139,"燃料放热",{size:17})+text(75,175,kj(m.input),{size:21,color:gold})+
    arrow(91,204,133,204,gold);
  return svg("燃料放出的能量经热机分为有用功、排气带走的能量和其他损失，色带宽度表示份额",
    streams+machine+fuel+text(398,327,"色带宽度表示各项占燃料放热的比例",{size:18}));
}

function chargeBall(x,y,q,radius=29){
  const color=q>0?"url(#redBall)":q<0?"url(#blueBall)":"url(#sphere)";
  return e(x,y,radius,radius,color,'stroke="#dde6df" stroke-width="1.5"')+
    text(x,y+8,signMark(q),{size:24,color:q?chargeColor(q):ink});
}
function hangingStand(x,y,wide=135){
  return shadow(x-37,311,101)+r(x-143,301,201,13,"url(#case)",5)+
    r(x-118,y-14,9,256,"url(#metal)",4)+r(x-115,y-13,wide,12,"url(#case)",3)+
    e(x,y,6,6,"url(#brass)",'stroke="#c7d9d9"');
}
function rod(x,y,type,charge){
  const glass=type==="glass",body=glass?"url(#glass)":"url(#rubber)";
  const labels=charge?[-36,0,36].map(offset=>text(x+offset,y+6,signMark(charge),{color:chargeColor(charge),size:20})).join(""):"";
  return r(x-74,y-10,148,20,body,9,'stroke="#b4d0d5" stroke-width="1.7"')+
    (glass?l(x-61,y-5,x+57,y-5,"#e6f8f0b4",2):"")+labels;
}
function cloth(x,y,type,charge){
  const glass=type==="glass";
  const body=p(`M${x-48} ${y-13}l30 3l15 -6l40 3l14 18l-38 4l-21 -4l-45 3Z`,
    glass?"url(#silk)":"url(#fur)",glass?"#e0afbf":"#ddbb94",'stroke-width="1.6"');
  const folds=[-31,-9,16,35].map(a=>l(x+a,y-6,x+a-9,y+6,glass?"#e9b8cb81":"#eac09881",1.5)).join("");
  return body+folds+(charge?text(x,y+5,signMark(charge),{size:20,color:chargeColor(charge)}):"");
}
export function rubScene(m){
  const x0=227,y0=60,length=131,tilt=m.tilt*Math.PI/180;
  const x=x0+length*Math.sin(tilt),y=y0+length*Math.cos(tilt),rightX=585-117*m.near;
  const rubbing=m.stage==="rubbing";
  const swipe=rubbing?Math.sin(m.t*Math.PI*7)*36:0;
  const clothY=rubbing?175:134;
  const transfer=(cx,type)=>{
    if(!rubbing||m.t<.25||m.t>.85)return "";
    return arrow(cx+64,type==="glass"?189:153,cx+64,type==="glass"?151:190,neg)+
      text(cx+77,174,"e⁻",{color:neg,anchor:"start",size:15});
  };
  const outcome=m.near>.99?m.outcome:rubbing?"压住并沿棒来回摩擦":"观察悬棒相对虚线的位置";
  return svg("用丝绸或毛皮摩擦玻璃棒或橡胶棒，再把两棒靠近，观察悬棒偏转",
    hangingStand(x0,y0)+l(x0,y0,x,y,ice,2.3)+l(x0,y0+7,x0,224,"#a8d3db67",1.3,'stroke-dasharray="5 5"')+
    rod(x,y,m.left,m.leftCharge)+rod(rightX,191,m.right,m.rightCharge)+
    cloth(x+(rubbing?swipe:-67),clothY,m.left,-m.leftCharge)+
    cloth(rightX+(rubbing?-swipe:45),clothY,m.right,-m.rightCharge)+
    transfer(x+swipe,m.left)+transfer(rightX-swipe,m.right)+
    text(x-56,clothY-27,m.leftRod.cloth,{size:15})+text(rightX+29,clothY-27,m.rightRod.cloth,{size:15})+
    text(228,240,"悬棒 · "+m.leftRod.name,{size:18})+text(528,240,"靠近棒 · "+m.rightRod.name,{size:18})+
    text(369,326,outcome,{size:20,color:cyan}));
}

export function ballsScene(m){
  const x0=243,y0=57,length=145,theta=m.tilt*Math.PI/180;
  const x=x0+length*Math.sin(theta),y=y0+length*Math.cos(theta);
  const initial=x0+m.distance*10;
  const probe=565+(initial-565)*m.t;
  const motion=m.t>.6?arrow(x,y+47,x+m.direction*49,y+47,cyan):"";
  const holder=r(probe+23,195,114,13,"url(#rubber)",5,'stroke="#94b6bd"')+
    l(probe+41,199,probe+125,199,"#b4c2ba",1.3);
  return svg("绝缘细线悬挂小球，右侧试探球靠近时带电悬球偏离初始虚线",
    hangingStand(x0,y0)+l(x0,y0,x,y,ice,2.6)+l(x0,y0+6,x0,255,"#93d9d784",1.5,'stroke-dasharray="5 5"')+
    holder+chargeBall(x,y,m.left,25)+chargeBall(probe,202,m.right,26)+motion+
    l(x0,281,initial,281,"#90ced0ad",1.4,'stroke-dasharray="5 5"')+
    l(x0,273,x0,287,muted)+l(initial,273,initial,287,muted)+
    text((x0+initial)/2,309,"基准间距 "+reading(m.distance,"cm"),{size:18,color:cyan})+
    text(194,117,"悬球",{size:16})+text(probe+14,156,"试探球",{size:17})+
    text(probe+90,227,"绝缘柄",{size:14}));
}

export function scopeScene(m){
  const cx=289,topY=108,h=117,origin=191;
  const sphereX=561-m.approach*(m.contact?226:192);
  const a=m.angle*Math.PI/360;
  const leaf=(side)=>{
    const x=cx+side*h*Math.sin(a),y=origin+h*Math.cos(a);
    return p(`M${cx-3} ${origin}L${x-5} ${y}L${x+5} ${y-3}L${cx+3} ${origin}Z`,
      "url(#brass)","#f2d293",'stroke-width="1.2"')+
      (m.leafCharge?text(cx+side*(14+72*Math.sin(a)),origin+79,signMark(m.leafCharge),
      {size:19,color:chargeColor(m.leafCharge)}):"");
  };
  const interior=shadow(cx,318,102)+r(cx-94,158,188,153,"#668a9c35",12,'stroke="#a4d2dc" stroke-width="2"')+
    l(cx-84,174,cx-84,294,"#d5f7f17c",3)+r(cx-75,143,150,15,"url(#case)",4)+
    r(cx-12,143,24,18,"url(#rubber)",3)+l(cx,topY+13,cx,origin+1,"#dce8e1",5);
  const transfer=m.touching?
    arrow(m.charge<0?sphereX-4:cx,78,m.charge<0?cx:sphereX-4,78,neg)+text(318,66,"e⁻",{size:16,color:neg}):"";
  const inducedTop=m.approach>.4&&!m.transferred?-m.charge:m.netCharge;
  const scopeHead=e(cx,topY,23,23,"url(#sphere)",'stroke="#cadce0"')+
    (inducedTop?text(cx,topY+7,signMark(inducedTop),{color:ink,size:21}):"");
  const right=r(499,188,188,108,"#132d3b",11,'stroke="#7195a4"')+
    text(593,215,"箔片夹角",{size:16})+text(593,246,m.angle.toFixed(0)+"°",{size:29,color:cyan})+
    text(593,275,m.t===0?"初始状态":m.stage,{size:17});
  return svg("带电金属球靠近或接触验电器金属球，两片金属箔同步张开或合拢",
    interior+leaf(-1)+leaf(1)+scopeHead+transfer+
    r(sphereX+16,topY-6,118,12,"url(#rubber)",5,'stroke="#91a8ad"')+chargeBall(sphereX,topY,m.charge,23)+
    right+text(281,51,"验电器金属球",{size:17})+text(559,160,"绝缘柄上的带电球",{size:17}));
}
