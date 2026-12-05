import {clamp,degrees,reading,heatPower} from "./thermal-models.js?v=1";

const W=740,H=348;
const ink="#223a44", ice="#e9f7f7", muted="#aecad0", aqua="#97eee8", warm="#ffd18d";
const defs=`<defs>
  <radialGradient id="room" cx=".45" cy=".4" r=".78"><stop stop-color="#38596c"/><stop offset="1" stop-color="#0c1825"/></radialGradient>
  <linearGradient id="steel"><stop stop-color="#3f6175"/><stop offset=".3" stop-color="#b3ccd4"/><stop offset=".52" stop-color="#e8efeb"/><stop offset=".81" stop-color="#819ba7"/><stop offset="1" stop-color="#39566a"/></linearGradient>
  <linearGradient id="shell" x2="0" y2="1"><stop stop-color="#7394a4"/><stop offset=".5" stop-color="#466479"/><stop offset="1" stop-color="#263d50"/></linearGradient>
  <linearGradient id="dial"><stop stop-color="#f4f6e7"/><stop offset="1" stop-color="#bcd1d0"/></linearGradient>
  <linearGradient id="glass"><stop stop-color="#c7e8ed" stop-opacity=".56"/><stop offset=".22" stop-color="#98bfc8" stop-opacity=".17"/><stop offset=".7" stop-color="#9eced0" stop-opacity=".08"/><stop offset="1" stop-color="#cce7e7" stop-opacity=".5"/></linearGradient>
  <linearGradient id="water" x2=".12" y2="1"><stop stop-color="#68d4ea" stop-opacity=".62"/><stop offset="1" stop-color="#296484" stop-opacity=".79"/></linearGradient>
  <linearGradient id="oil" x2=".16" y2="1"><stop stop-color="#f7d580" stop-opacity=".85"/><stop offset="1" stop-color="#a46e32" stop-opacity=".78"/></linearGradient>
  <linearGradient id="silver"><stop stop-color="#857958"/><stop offset=".45" stop-color="#eed09e"/><stop offset="1" stop-color="#876548"/></linearGradient>
  <radialGradient id="hotGas"><stop stop-color="#f1ab65" stop-opacity=".76"/><stop offset="1" stop-color="#ad684f" stop-opacity=".45"/></radialGradient>
  <radialGradient id="coolGas"><stop stop-color="#81c3e2" stop-opacity=".56"/><stop offset="1" stop-color="#3e789b" stop-opacity=".39"/></radialGradient>
  <filter id="shadow" x="-.32" y="-.9" width="1.64" height="2.8"><feGaussianBlur stdDeviation="6"/></filter>
</defs>`;
function r(x,y,w,h,c,rx=0,a=""){return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}" ${a}/>`;}
function l(x,y,x1,y1,c=muted,w=1,a=""){return `<line x1="${x}" y1="${y}" x2="${x1}" y2="${y1}" stroke="${c}" stroke-width="${w}" ${a}/>`;}
function e(x,y,rx,ry,c,a=""){return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${a}/>`;}
function p(d,c,s="none",a=""){return `<path d="${d}" fill="${c}" stroke="${s}" ${a}/>`;}
function label(x,y,text,{size=18,color=ice,anchor="middle"}={}){
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${text}</text>`;
}
function arrow(x,y,x1,y1,color){
  const angle=Math.atan2(y1-y,x1-x)*180/Math.PI;
  return l(x,y,x1,y1,"#233a45",5.5)+l(x,y,x1,y1,color,2.8)+
    p("M0 0L-11 -6L-8 0L-11 6Z",color,"#213c47",`transform="translate(${x1} ${y1}) rotate(${angle})"`);
}
function shadow(x,y,w){return e(x,y,w,10,"#08121acc",'filter="url(#shadow)"');}
function svg(name,contents){
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${name}">${defs}
    ${r(0,0,W,H,"url(#room)")}${r(0,292,W,56,"#142a39")}${l(0,292,W,292,"#6794aa55")}${contents}</svg>`;
}
function digital(x,y,width,title,value,accent=aqua){
  return r(x,y,width,72,"url(#shell)",9,'stroke="#94b3b9" stroke-width="1.6"')+
    r(x+7,y+26,width-14,36,"#152f3b",5)+label(x+width/2,y+20,title,{size:15})+
    label(x+width/2,y+52,value,{size:23,color:accent});
}

function thermometer(x,y,value){
  const upper=y+13,base=y+167;
  const level=base-(base-upper)*value/50;
  let ticks="";
  for(let i=0;i<=50;i++){
    const yy=base-i*(base-upper)/50;
    ticks+=l(x+22,yy,x+(i%10?29:38),yy,ink,i%10?1:1.7);
    if(i%10===0)ticks+=label(x+45,yy+5,String(i),{color:ink,anchor:"start",size:13});
  }
  return r(x,y-5,72,184,"url(#dial)",7,'stroke="#9eb9c2" stroke-width="1.5"')+
    l(x+15,upper,x+15,base,"#9fb8ba",5)+l(x+15,level,x+15,base,"#bb5247",4)+
    e(x+15,base,6,6,"#b94841")+ticks+label(x+62,y+7,"°C",{size:12,color:ink});
}
function beaker(x,mass,name,value,isOil,running){
  const y=104,w=165,bottom=252,density=isOil?.92:1;
  const level=bottom-mass/density*.52,gx=x+66;
  const shell=shadow(x+w/2,bottom+10,96)+p(`M${x} ${y}H${x+w}V${bottom-6}Q${x+w/2} ${bottom+13} ${x} ${bottom-6}Z`,
    "url(#glass)","#b3d6dd",'stroke-width="2"');
  const fluid=p(`M${x+3} ${level}Q${x+w/2} ${level+10} ${x+w-3} ${level}V${bottom-7}
    Q${x+w/2} ${bottom+8} ${x+3} ${bottom-7}Z`,isOil?"url(#oil)":"url(#water)")+
    e(x+w/2,level,w/2-3,6,isOil?"#efd2798a":"#88dfeb70",'stroke="#ceeaea84"');
  const coil=p(`M${gx-30} 91V${bottom-20}Q${gx-20} ${bottom-12} ${gx-10} ${bottom-19}T${gx+10} ${bottom-19}
    T${gx+34} ${bottom-19}V91`,"none",running?"#ffd189":"#9caba5",'stroke-width="4" stroke-linecap="round"');
  const edges=e(x+w/2,y,w/2,7,"#8ed3da39",'stroke="#d4ebed"')+
    l(x+9,y+10,x+9,bottom-11,"#d5eaed99",2);
  const probe=r(x+119,87,6,bottom-99,"url(#steel)",3)+e(x+122,bottom-13,6,6,"#a8babd");
  return shell+fluid+coil+edges+probe+thermometer(x+188,79,value)+
    label(x+81,49,name,{size:22,color:isOil?warm:aqua})+
    label(x+80,280,heatPower+" W 加热器",{size:17})+label(x+224,279,degrees(value),{size:17,color:isOil?warm:aqua});
}
export function heatScene(m,phase){
  return svg("等质量的水和食用油分别放在透明烧杯内，电热器和温度计同步显示变化",
    beaker(57,m.mass,"水",m.water,false,phase==="running")+beaker(420,m.mass,"食用油",m.oil,true,phase==="running")+
    label(370,324,"模拟加热 "+m.elapsed.toFixed(0)+" s　·　每杯吸收 "+m.heat.toFixed(0)+" J",{size:20}));
}

function pointsPath(points,x,y,sx,sy){
  return points.map(([u,v])=>{
    const px=(x+u*sx).toFixed(1),py=(y+v*sy).toFixed(1);
    return `M${px} ${py}h.1`;
  }).join("");
}
function diffusionTank(x,top,title,temperature,points,count,t){
  const w=265,h=147,half=x+w/2,bottom=top+h;
  const lift=clamp(t*12,0,1)*36;
  const bath=shadow(x+w/2,bottom+13,140)+
    p(`M${x} ${top}l18 -14h${w}l-18 14Z`,"#b1f0f03d","#a2cfdb")+
    p(`M${x+w} ${top}l18 -14v${h}l-18 14Z`,"#8bbec544","#aadfe3")+
    r(x,top,w,h,"url(#glass)",6,'stroke="#a8dbe2" stroke-width="2"')+
    r(x+2,top+3,w-4,h-4,"#1e526a",3)+l(x+5,top+6,x+w-4,top+6,"#b3ede8",2.5)+
    l(x+6,top+5,x+6,bottom-4,"#a9e0df8d",2.2);
  const dots=p(pointsPath(points,x+5,top+7,(w-10)/150,(h-13)/100),"none","#99e9dc",'stroke-width="3.4" stroke-linecap="round"');
  const divider=lift<36?r(half-2,top-lift,4,h,"#e9b878",2):
    l(half,top+6,half,bottom-4,"#c5e9e7a1",1.8,'stroke-dasharray="5 4"');
  return bath+dots+divider+label(x+w/2,56,title+"　"+degrees(temperature,0),{size:21,color:temperature>20?warm:aqua})+
    label(x+w/2,bottom+39,"右半区 "+count+" 个",{size:19})+
    label(half+17,top-8,"分界",{size:13,anchor:"start"});
}
export function diffusionScene(m){
  return svg("甲乙两水槽的示踪粒子从同样分布开始，虚线标出左右分区",
    diffusionTank(53,103,"甲池",20,m.left,m.leftCount,m.t)+
    diffusionTank(414,103,"乙池",m.temperature,m.right,m.rightCount,m.t)+
    label(367,327,"经过 "+m.elapsed.toFixed(1)+" s · 粒子运动放大示意",{size:18}));
}

export function gasScene(m,phase){
  const y=160,start=105,right=445,h=124,px=start+2.58*m.volume,baseY=y-5;
  const motion=phase!=="ready";
  const gas=m.change>.04?"url(#hotGas)":"url(#coolGas)";
  const chamber=shadow(279,253,211)+r(start-10,y-h/2-7,right-start+26,h+14,"url(#steel)",16,
      'stroke="#a2bac6" stroke-width="2"')+
    r(start,y-h/2,right-start,h,"#173441",11)+
    r(start+5,y-h/2+4,px-start-8,h-8,gas,7)+
    r(start,y-h/2,right-start,h,"url(#glass)",11,'stroke="#c3dade"');
  let dots="";
  const speed=Math.sqrt((m.temperature+273.15)/(m.initial+273.15));
  for(let i=0;i<44;i++){
    const phase=m.t*speed*4+i*.618;
    const xx=start+12+(px-start-24)*Math.abs(Math.sin(phase*2.71+i));
    const yy=y-53+106*Math.abs(Math.cos(phase*2.11+i*5));
    dots+="M"+xx.toFixed(1)+" "+yy.toFixed(1)+"h.1";
  }
  const piston=r(px-7,y-h/2+4,15,h-8,"url(#silver)",5,'stroke="#e1d7b8" stroke-width="1.5"')+
    r(px+7,baseY,95,11,"url(#steel)",4)+r(px+99,y-21,10,43,"url(#steel)",4);
  let marks="";
  for(let i=80;i<=120;i+=5){
    const x=start+i*2.58;
    marks+=l(x,243,x,i%10===0?254:248,muted)+
      (i%10===0?label(x,272,String(i),{size:13}):"");
  }
  const sense=l(start+42,y+39,start+42,66,"#d9ebe9",2.2)+e(start+42,y+39,5,5,"#bed0ac")+
    p("M147 66Q147 44 185 44H602V75","none","#94b2b7",'stroke-width="2"');
  const direction=motion?arrow(px+58,y-42,px+58+(m.compress?-42:42),y-42,m.compress?warm:aqua):"";
  return svg("透明气缸的活塞移动，气体体积刻度和电子温度探头同步读数",
    chamber+p(dots,"none","#def0e6bc",'stroke-width="3.3" stroke-linecap="round"')+piston+sense+marks+
    l(start+80*2.58,243,start+120*2.58,243)+direction+
    digital(546,76,156,"气体温度",degrees(m.temperature),m.change>.04?warm:aqua)+
    digital(546,174,156,"体积",reading(m.volume,"mL",1))+
    label(288,316,"气体与外界的热交换忽略",{size:18})+label(441,273,"mL",{size:14}));
}

export function engineScene(m){
  const cx=259,cy=264,a=m.rotation*Math.PI/180;
  const crankX=cx+31*Math.sin(a),crankY=cy-31*Math.cos(a);
  const wrist=crankY-Math.sqrt(96**2-(crankX-cx)**2),crown=wrist-15;
  const tint=m.stroke===2?"#de92617a":m.exhaust?"#b5b7ba65":"#7dc7e58a";
  const head=p("M191 85H330V69H191Z","url(#steel)","#afc8d1");
  const casing=shadow(cx,325,116)+r(139,307,244,13,"url(#shell)",5)+
    r(188,68,145,172,"url(#shell)",11,'stroke="#b1cbd5" stroke-width="1.8"')+
    r(207,83,107,149,"#1a3444",3)+
    r(207,83,107,crown-83,tint,3)+
    l(206,89,206,233,"#b3d6de",3)+l(315,87,315,234,"#bbd9e0",3);
  const ports=p("M83 50H159Q200 51 228 79","none","#81a9b9",'stroke-width="20" stroke-linecap="round"')+
    p("M432 50H369Q326 52 292 79","none","#8cabb7",'stroke-width="20" stroke-linecap="round"');
  const valve=(x,open)=>{
    const y=open?98:82;
    return l(x,49,x,y,"#c0d3d6",4)+e(x,y,13,4,open?"#dfbd83":"#91a5ae",'stroke="#cfdedc"');
  };
  const rod=l(cx,cy,crankX,crankY,"#ced8d4",8)+l(crankX,crankY,cx,wrist,"#a5c0cc",9)+
    e(crankX,crankY,7,7,"url(#silver)",'stroke="#d8e6e2"')+
    e(cx,wrist,6,6,"#8ba8b7");
  const piston=r(209,crown,104,28,"url(#steel)",4,'stroke="#d4e6e7"')+
    l(210,crown+4,312,crown+4,"#2d4659",3)+l(211,crown+10,311,crown+10,"#526a76",2);
  const flow=m.intake?arrow(92,50,183,54,aqua):m.exhaust?arrow(355,54,422,50,warm):"";
  const flash=m.spark?p("M257 89l-15 13h12l-7 14l19-16h-11l10-11Z","#ffe297","#d8a654"):"";
  const status=r(459,64,228,207,"#132e39",13,'stroke="#80acb56f"')+
    label(573,97,m.name,{size:23})+label(573,133,"进气门 "+(m.intake?"开":"关"),{size:17,color:m.intake?aqua:ice})+
    label(573,162,"排气门 "+(m.exhaust?"开":"关"),{size:17,color:m.exhaust?warm:ice})+
    label(573,205,"曲轴本程 "+Math.round(m.strokeRotation)+"°",{size:19,color:aqua})+
    label(573,247,"活塞 "+(m.down?"下行":"上行"),{size:17});
  return svg("汽油机剖面，进排气门、活塞、连杆和曲轴随当前冲程同步运动",
    casing+ports+head+valve(228,m.intake)+valve(292,m.exhaust)+
    l(259,54,259,89,"#dedaaf",8)+flash+flow+
    e(cx,cy,37,37,"url(#shell)",'stroke="#aac1cd" stroke-width="2"')+rod+piston+
    arrow(348,crown+10,348,crown+10+(m.down?30:-30),aqua)+status+
    label(116,26,"进气门",{size:17})+label(396,26,"排气门",{size:17})+
    label(cx,339,"连杆和曲轴",{size:17}));
}
