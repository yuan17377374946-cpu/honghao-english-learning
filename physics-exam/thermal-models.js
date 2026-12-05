import {pulley as rig} from "./machines-models.js?v=1";

export const clamp=(value,low,high)=>Math.max(low,Math.min(high,value));
export const reading=(value,unit,digits=2)=>Number(value.toFixed(digits))+" "+unit;
export const percent=value=>value.toFixed(1)+"%";
export const degrees=(value,digits=1)=>value.toFixed(digits)+" °C";

export function efficiency({load,pulleyWeight,height},t){
  const model=rig({kind:"top",load,height},t);
  const tension=(load+pulleyWeight)/model.segments;
  const useful=load*model.raised/100;
  const total=tension*model.traveled/100;
  return {...model,pulleyWeight,tension,useful,total,efficiency:load/(load+pulleyWeight)*100};
}

export const heatPower=42;
export const startTemperature=20;
export function heating({mass,time},t){
  const elapsed=time*t,heat=heatPower*elapsed;
  const waterRise=heat/(mass/1000*4200),oilRise=heat/(mass/1000*2100);
  return {mass,time,elapsed,heat,waterRise,oilRise,water:startTemperature+waterRise,
    oil:startTemperature+oilRise,t};
}

function seed(i){
  const n=Math.sin(i*78.233+37.719)*43758.5453;
  return n-Math.floor(n);
}
// Both tanks use the same starting positions and random directions.
const walks=Array.from({length:160},(_,i)=>{
  const path=[[0,0]];
  for(let step=1;step<=80;step++){
    const angle=2*Math.PI*seed(i*91+step),[x,y]=path.at(-1);
    path.push([x+Math.cos(angle),y+Math.sin(angle)]);
  }
  return {x:72*seed(i+301),y:100*seed(i+897),path};
});
const reflect=(value,max)=>{
  const n=(value%(2*max)+2*max)%(2*max);
  return n>max?2*max-n:n;
};
function tracerDistribution(temperature,elapsed){
  const pos=clamp(elapsed*8,0,80),i=Math.floor(pos),ratio=pos-i;
  const step=temperature===20?2.5:4.7;
  return walks.map(({x,y,path})=>{
    const [ax,ay]=path[i],[bx,by]=path[Math.min(i+1,80)];
    return [reflect(x+step*(ax+(bx-ax)*ratio),150),reflect(y+step*(ay+(by-ay)*ratio),100)];
  });
}
export function diffusion({temperature,time},t){
  const elapsed=time*t;
  const left=tracerDistribution(20,elapsed);
  const right=temperature===20?left:tracerDistribution(temperature,elapsed);
  const count=positions=>positions.filter(([x])=>x>=75).length;
  return {t,temperature,time,elapsed,left,right,leftCount:count(left),rightCount:count(right)};
}

export function gas({initial,target},t){
  const initialVolume=100,volume=initialVolume+(target-initialVolume)*t;
  const kelvin=(initial+273.15)*Math.pow(initialVolume/volume,.4);
  const temperature=kelvin-273.15;
  const compress=target<initialVolume;
  const transfer=compress?"外界对气体做功":"气体对外做功";
  return {initial,target,initialVolume,volume,temperature,transfer,compress,change:temperature-initial,t};
}

export const strokes=[
  {name:"吸气冲程",intake:true,exhaust:false,down:true,role:"吸入空气和汽油的混合物"},
  {name:"压缩冲程",intake:false,exhaust:false,down:false,role:"压缩混合气，内能增加"},
  {name:"做功冲程",intake:false,exhaust:false,down:true,role:"燃气膨胀，推动活塞做功"},
  {name:"排气冲程",intake:false,exhaust:true,down:false,role:"推出燃烧后的废气"},
];
export function engine(stroke,t){
  return {...strokes[stroke],stroke,t,rotation:stroke*180+t*180,strokeRotation:t*180,
    spark:stroke===2&&t<.21};
}
