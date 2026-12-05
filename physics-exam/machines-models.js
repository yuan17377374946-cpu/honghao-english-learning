export const clamp=(value,low,high)=>Math.max(low,Math.min(high,value));
export const reading=(value,unit,digits=2)=>Number(value.toFixed(digits))+" "+unit;
export const cm=value=>reading(value,"cm");
export const force=value=>reading(value,"N");
const g=10, length=1, bobMass=.1;
const stops={left:["释放点",0],low:["最低点",1],right:["右侧最高点",2]};
const tracks=new Map();

function quarterSwing(angle){
  if(tracks.has(angle))return tracks.get(angle);
  const dt=.004;
  const gravity=theta=>-g/length*Math.sin(theta);
  let theta=-angle,omega=0;
  const samples=[theta];
  while(theta<0){
    const v1=omega,a1=gravity(theta);
    const v2=omega+dt*a1/2,a2=gravity(theta+dt*v1/2);
    const v3=omega+dt*a2/2,a3=gravity(theta+dt*v2/2);
    const v4=omega+dt*a3,a4=gravity(theta+dt*v3);
    theta+=dt*(v1+2*v2+2*v3+v4)/6;
    omega+=dt*(a1+2*a2+2*a3+a4)/6;
    samples.push(theta);
  }
  const last=samples.length-1;
  const steps=last-1-samples[last-1]/(samples[last]-samples[last-1]);
  const track={steps,dt,samples};
  tracks.set(angle,track);
  return track;
}

export function pendulum({angle,stop},t){
  const amplitude=angle*Math.PI/180;
  const target=stops[stop], u=t*target[1];
  const {steps,dt,samples}=quarterSwing(amplitude);
  const sampleAt=(u>1?2-u:u)*steps;
  const i=Math.floor(sampleAt);
  const theta=(u>1?-1:1)*(samples[i]+(samples[i+1]-samples[i])*(sampleAt-i));
  const energy=bobMass*g*length*(1-Math.cos(amplitude));
  const potential=bobMass*g*length*(1-Math.cos(theta));
  const kinetic=Math.max(0,energy-potential);
  const percent=Math.round(kinetic/energy*100);
  const speed=Math.sqrt(2*kinetic/bobMass);
  return {angle,amplitude,stop:target[0],theta,energy,potential,kinetic,percent,speed,
    duration:target[1]*steps*dt*1650};
}

export function lever({trim,zeroed,leftArm,rightArm,leftForce,rightForce},t){
  const nl=zeroed?leftForce:0,nr=zeroed?rightForce:0;
  const leftTorque=nl*leftArm,rightTorque=nr*rightArm;
  const net=zeroed?rightTorque-leftTorque:trim-2;
  const balance=net===0;
  const outcome=balance?"水平平衡":net>0?"右端下沉":"左端下沉";
  const position=t?Math.sign(net)*14*t:0;
  return {trim,t,nl,nr,left:leftArm/2,right:rightArm/2,leftArm,rightArm,leftTorque,rightTorque,net,balance,outcome,position};
}
export const scaleSamples={
  empty:{name:"空钩",mass:0},
  a:{name:"标准物 A",mass:100},
  b:{name:"标准物 B",mass:200},
  unknown:{name:"待测物",mass:150},
};
export const hasScaleMarks=marks=>["empty","a","b"].every(key=>marks.has(key));
export const bearingLength=mass=>2+mass/50;

export function scaleModel({item,rider,lifted},marks){
  const specimen=scaleSamples[item];
  const difference=rider-bearingLength(specimen.mass);
  const balance=Math.abs(difference)<.01;
  let measured=null;
  if(lifted&&balance){
    if(item!=="unknown")measured=specimen.mass;
    else if(hasScaleMarks(marks))measured=(rider-marks.get("empty"))*200/(marks.get("b")-marks.get("empty"));
  }
  const outcome=!lifted?"待提起":balance?"秤杆水平":difference<0?"秤钩一端下沉":"秤砣一端下沉";
  const tilt=lifted?clamp(difference*5,-13,13):0;
  return {item,marks,name:specimen.name,rider,balance,lifted,outcome,tilt,measured};
}

export function pulley({kind,load,height},t){
  const segments={fixed:1,moving:2,top:2,bottom:3}[kind];
  const downward=kind==="fixed"||kind==="top";
  const directions=downward?"向下":"向上";
  return {kind,segments,downward,directions,load,height,t,moving:kind==="moving",
    tension:load/segments,raised:height*t,traveled:segments*height*t};
}
