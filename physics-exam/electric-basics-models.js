export const clamp=(value,low,high)=>Math.max(low,Math.min(high,value));
export const reading=(value,unit,digits=2)=>Number(value.toFixed(digits))+" "+unit;
export const signName=charge=>charge>0?"正电":charge<0?"负电":"不带电";
export const signMark=charge=>charge>0?"＋":charge<0?"−":"0";

export function heatBalance({input,loss},t){
  const exhaust=input*.4;
  const useful=input-exhaust-loss;
  return {input,loss,exhaust,useful,t,efficiency:100*useful/input};
}

export const rods={
  glass:{name:"玻璃棒",cloth:"丝绸",charge:1},
  rubber:{name:"橡胶棒",cloth:"毛皮",charge:-1},
};
function interaction(q1,q2){
  if(!q1&&!q2)return {outcome:"无明显偏转",direction:0};
  if(q1*q2>0)return {outcome:"排斥",direction:-1};
  return {outcome:"吸引",direction:1};
}
export function rub({left,right,rubbed,stage,t}){
  const leftRod=rods[left],rightRod=rods[right];
  const hasCharge=rubbed||(stage==="rubbing"&&t>.56);
  const leftCharge=hasCharge?leftRod.charge:0,rightCharge=hasCharge?rightRod.charge:0;
  const motion=interaction(leftCharge,rightCharge);
  const near=stage==="approach"||stage==="observed"?t:0;
  return {left,right,leftRod,rightRod,leftCharge,rightCharge,hasCharge,stage,t,near,...motion,
    tilt:motion.direction*near**2*13};
}
export function chargedBalls({left,right,distance},t){
  const motion=interaction(left,right);
  const tilt=motion.direction*(10/distance)**2*16*t*t;
  return {left,right,distance,t,...motion,tilt};
}

export function electroscope({charge,amount,contact},t){
  const approach=t<.4?t/.4:t>.62?(1-t)/.38:1;
  const touching=contact&&t>=.4&&t<=.62;
  const transferred=contact&&t>=.47;
  const flare=(contact?amount*20:amount*12);
  const induced=approach*amount*12;
  const angle=contact&&t>=.4?induced+(flare-induced)*clamp((t-.4)/.14,0,1):induced;
  return {t,charge,amount,contact,approach,touching,transferred,angle,
    leafCharge:angle>.5?charge:0,netCharge:transferred?charge:0,
    stage:t===1?"已移开":touching?"正在接触":t>.62?"正在移开":"正在靠近"};
}

export function circuit({closed,joined}){
  const lit=closed&&joined,current=lit?3/15:0;
  const breaks=[!closed?"刀开关":null,!joined?"负极接头":null].filter(Boolean);
  return {closed,joined,lit,current,breaks,label:breaks.length?breaks.join("、"):"无",photoKey:Number(closed)+""+Number(joined)};
}
