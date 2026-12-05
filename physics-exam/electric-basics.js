import {node} from "./ui.js";
import {button, control, journal, summary, nav, readout} from "./lab-bench-ui.js?v=1";
import {clamp,reading,signName,heatBalance,rub,chargedBalls,electroscope,circuit}
  from "./electric-basics-models.js?v=1";
import {energyFlow,rubScene,ballsScene,scopeScene} from "./electric-basics-apparatus.js?v=1";

const percent=value=>value.toFixed(1)+"%";
const kj=value=>reading(Math.round(value),"kJ");
const choices=(key,label,options)=>({key,label,options});
const polarity={"1":"正电","-1":"负电"};
const rodTypes={glass:"玻璃棒",rubber:"橡胶棒"};
const showAfter=(phase,value)=>phase==="observed"?value:"—";

const lessons={
  46:{
    title:"比较热机的效率",file:"physics-engine-efficiency.html",
    question:"燃料放热相同，散热等损失增加时，热机的有用功和效率怎样变？",
    steps:"固定燃料放热 100 kJ，先把散热等损失设为 20 kJ，运行并记录。只把这项损失调到 30 kJ，再运行一次。",
    caption:"色带宽度表示各项占输入能量的比例。模型把排气带走的能量设为输入的 40%，剩余部分分为有用功和散热等损失。",
    columns:["燃料放热","排气带走","散热等损失","有用功","热机效率"],
    prompt:"选燃料放热相同的两组，比较散热等损失、有用功和效率。哪两项一增一减？三条色带代表的能量加起来是多少？",
    hint:"有用功 = 燃料放热量 − 排气带走的能量 − 散热等损失。效率 = 有用功 ÷ 燃料放热量 × 100%。输入相同时，损失越大，留给有用功的份额越小。",
    defaults:{input:"100",loss:"20"},
    fields:[choices("input","设定燃料放热",{"100":"100 kJ","200":"200 kJ"}),
      choices("loss","调节散热等损失",{"20":"20 kJ","30":"30 kJ"})],
    action:"让热机运行一次",again:"复位后再运行",
    ready:"先固定燃料放热量，再调整损失做对照。",
    wait:"等三条色带的数值都定格，再记录能量去向。",
    duration:1350,model:(s,t)=>heatBalance({input:Number(s.input),loss:Number(s.loss)},t),
    draw:energyFlow,done:m=>"本次有用功 "+kj(m.useful)+"，占输入的 "+percent(m.efficiency)+"。",
    live:["燃料放热","排气带走","散热等损失","有用功","效率"],
    values:(m,phase)=>[kj(m.input),showAfter(phase,kj(m.exhaust)),showAfter(phase,kj(m.loss)),
      showAfter(phase,kj(m.useful)),showAfter(phase,percent(m.efficiency))],
    row:m=>[kj(m.input),kj(m.exhaust),kj(m.loss),kj(m.useful),percent(m.efficiency)],
  },
  47:{
    title:"摩擦起电与电荷作用",file:"physics-rub-charge.html",
    question:"同样是两根玻璃棒，摩擦前后靠近时，悬棒的表现有什么变化？",
    steps:"先让两根未摩擦的玻璃棒靠近，记录悬棒的表现。分别用丝绸摩擦两根玻璃棒，再靠近并记录。最后可把靠近棒换成橡胶棒，分别摩擦后再试。",
    caption:"玻璃棒配丝绸，橡胶棒配毛皮。e⁻ 箭头表示电子转移方向。靠近时两棒保持绝缘，虚线是悬线原来的位置。",
    columns:["悬棒","靠近棒","处理","悬棒电性","靠近棒电性","观察结果"],
    prompt:"比较材料相同、处理不同的两组。哪次悬棒发生偏转？玻璃棒和橡胶棒分别带什么电？两种材料摩擦时，电子往哪边转移？",
    hint:"玻璃棒失去部分电子后带正电，橡胶棒从毛皮得到部分电子后带负电。摩擦涉及电子转移。两根都未摩擦时本模型无明显偏转，带同种电荷的两根棒互相排斥。",
    setup:setupRubbing,
  },
  48:{
    title:"探究电荷间的相互作用",file:"physics-charge-interaction.html",
    question:"保持悬球电性不变，把靠近球从正电换成负电，悬球会向哪里偏？",
    steps:"把悬球和试探球都设为正电，基准间距选 10 cm。从右侧靠近并记录。保持悬球和间距不变，只把右球换成负电，再靠近观察。",
    caption:"基准间距在悬线竖直时设定。虚线是悬线初始位置。两球用绝缘细线和绝缘柄保持电性，偏转角为模拟读数。",
    columns:["悬球电性","试探球电性","基准间距","悬球偏向","偏转角","相互作用"],
    prompt:"比较间距相同的两组。哪次悬球偏向试探球，哪次远离？用两球的电荷种类解释。",
    hint:"同种电荷互相排斥，异种电荷互相吸引。保持两球电性及带电量不变，间距较小时模拟偏转更明显。",
    defaults:{left:"1",right:"1",distance:"10"},
    fields:[choices("left","悬球电性",polarity),choices("right","试探球电性",polarity),
      choices("distance","设定基准间距",{"10":"10 cm","20":"20 cm"})],
    action:"从右侧移近试探球",again:"让试探球退回，再靠近",
    ready:"先观察悬线虚线，选好两个球的电性。",
    wait:"等试探球到位，再记录悬球的偏转。",
    duration:1090,model:(s,t)=>chargedBalls({left:Number(s.left),right:Number(s.right),distance:Number(s.distance)},t),
    draw:ballsScene,done:m=>"悬球"+(m.direction>0?"偏向":"远离")+"右侧试探球，表现为"+m.outcome+"。",
    live:["悬球电性","试探球电性","悬球偏转"],
    values:(m,phase)=>[signName(m.left),signName(m.right),showAfter(phase,(m.direction>0?"向右 ":"向左 ")+Math.abs(m.tilt)+"°")],
    row:m=>[signName(m.left),signName(m.right),reading(m.distance,"cm"),m.direction>0?"向右":"向左",Math.abs(m.tilt)+"°",m.outcome],
  },
  49:{
    title:"用验电器观察接触带电",file:"physics-electroscope-contact.html",
    question:"带电球移开后，哪一种操作能让两片金属箔继续张开？",
    steps:"先选正电、带电量较小，只让带电球靠近再移开。记录最终夹角。保持球的电性和带电量相同，放电复位后改为接触再移开。",
    caption:"每轮从未带电的验电器开始。两个金属球在接触时可转移电子；靠近时可出现静电感应。夹角为模型读数。",
    columns:["带电球电性","初始带电量","操作","移开后夹角","移开后箔片"],
    prompt:"比较同一带电球的两组。球移开后，哪一次两片箔还能保持张开？再换负电球做接触实验，仅凭张角能区分正负吗？",
    hint:"只靠近时电荷会重新分布，移开后恢复。接触时验电器与带电球发生电子转移，移开后两片箔仍带同种电荷，因排斥而张开。正负电荷都能使箔片张开。",
    defaults:{charge:"1",amount:"1",contact:"near"},
    fields:[choices("charge","带电球电性",polarity),choices("amount","初始带电量",{"1":"较小","2":"较大"}),
      choices("contact","选择操作",{near:"只靠近再移开",touch:"接触后再移开"})],
    action:s=>s.contact==="touch"?"接触验电器后移开":"靠近验电器后移开",
    again:"放电复位，再做一次",ready:"验电器起初不带电。观察带电球靠近、移开两个时刻。",
    wait:"留意金属箔先怎样变，球移开后再记录。",
    duration:1680,model:(s,t)=>electroscope({charge:Number(s.charge),amount:Number(s.amount),contact:s.contact==="touch"},t),
    draw:scopeScene,done:m=>"球移开后，箔片"+(m.angle?"仍张开，夹角 "+m.angle+"°。":"合拢，夹角 0°。"),
    live:["球的电性","箔片夹角","验电器净电荷"],
    values:m=>[signName(m.charge),Math.round(m.angle)+"°",signName(m.netCharge)],
    row:m=>[signName(m.charge),m.amount===1?"较小":"较大",m.contact?"接触再移开":"只靠近再移开",
      Math.round(m.angle)+"°",m.angle?"保持张开":"合拢"],
  },
  50:{
    title:"使小灯泡形成通路",file:"physics-simple-circuit.html",
    question:"开关已经闭合，只拔开电池负极，灯泡还能持续发光吗？",
    steps:"先插好负极接头并闭合刀开关，记一组。保持开关闭合，只拔出负极接头，再记一组。插回接头后，还可以比较只断开开关的结果。",
    caption:"可以直接点实物图上的刀开关和负极接头。蓝色箭头表示外电路的约定电流方向。模型用 3 V 电源和 15 Ω 灯泡。",
    columns:["刀开关","负极接头","断点","灯泡","电流"],
    prompt:"找开关都闭合的两组，指出第二组的断点在哪里，电流和灯丝怎样变？只断开开关时，断点又在哪里？",
    hint:"电源正极、开关、灯丝、电流表和电源负极构成连续的闭合通路时，灯泡才持续发光。任一处断开，电流都为零。",
    setup:setupCircuit,
  },
};

function controlsAt(side){
  const box=node("div","measurement-controls electric-controls");
  side.append(box);
  return box;
}
function statusAt(box){
  const status=node("p","electric-status");
  status.setAttribute("role","status");
  box.append(status);
  return status;
}
function animate(duration,render){
  const start=performance.now();
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)duration=0;
  let last=-Infinity;
  function frame(now){
    const t=duration?clamp((now-start)/duration,0,1):1;
    if(t===1||now-last>=27){render(t);last=now;}
    if(t<1)requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
function setupTrial({scene,side,lab}){
  const state={...lab.defaults},controls=controlsAt(side);
  let phase="ready",progress=0,lastPhase,readingsKey;
  const inputFields=lab.fields.map(field=>control(field,()=>state[field.key],value=>{
    state[field.key]=value;phase="ready";progress=0;draw();
  }));
  inputFields.forEach(input=>controls.append(input.field));
  const verb=()=>typeof lab.action==="function"?lab.action(state):lab.action;
  const action=button(verb(),()=>{
    phase="running";progress=0;draw();
    animate(lab.duration,t=>{
      if(t===1)phase="observed";
      progress=t;draw();
    });
  });
  controls.append(action);
  const status=statusAt(controls),update=readout(side);
  draw();
  function draw(){
    const m=lab.model(state,progress);
    if(phase!==lastPhase||phase==="ready"){
      inputFields.forEach(input=>{
        input.update();
        input.field.querySelector("select").disabled=phase==="running";
      });
      action.disabled=phase==="running";
      action.textContent=phase==="observed"?lab.again:verb();
      status.textContent=phase==="observed"?lab.done(m):phase==="running"?lab.wait:lab.ready;
      lastPhase=phase;
    }
    scene.innerHTML=lab.draw(m,phase);
    const values=lab.values(m,phase),key=values.join("|");
    if(readingsKey!==key){update(lab.live,values);readingsKey=key;}
  }
  return {record(){return phase==="observed"?lab.row(lab.model(state,1)):lab.wait;}};
}

function setupRubbing({scene,side}){
  const state={left:"glass",right:"glass",rubbed:false,stage:"ready",t:0};
  const controls=controlsAt(side),status=statusAt(controls),update=readout(side);
  const material=(key,label)=>control(choices(key,label,rodTypes),()=>state[key],value=>{
    Object.assign(state,{[key]:value,rubbed:false,stage:"ready",t:0});draw();
  });
  const left=material("left","更换悬棒"),right=material("right","更换靠近棒");
  const rubButton=button("分别摩擦两根棒",()=>{
    Object.assign(state,{rubbed:false,stage:"rubbing",t:0});draw();
    animate(1120,t=>{
      state.t=t;
      if(t===1)Object.assign(state,{rubbed:true,stage:"charged",t:0});
      draw();
    });
  });
  const approach=button("把两根棒靠近",()=>{
    Object.assign(state,{stage:"approach",t:0});draw();
    animate(1090,t=>{
      state.t=t;
      if(t===1)state.stage="observed";
      draw();
    });
  });
  const reset=button("让两根棒恢复不带电",()=>{
    Object.assign(state,{rubbed:false,stage:"ready",t:0});draw();
  });
  controls.prepend(left.field,right.field,rubButton,approach,reset);
  let lastRead;
  draw();
  function draw(){
    const m=rub(state),running=state.stage==="rubbing"||state.stage==="approach",done=state.stage==="observed";
    left.update();right.update();
    left.field.querySelector("select").disabled=right.field.querySelector("select").disabled=running;
    rubButton.disabled=approach.disabled=reset.disabled=running;
    rubButton.hidden=state.rubbed;
    reset.hidden=!state.rubbed;
    const text=done?"悬棒"+m.outcome+"。可以记录。":state.stage==="charged"?
      "两棒已带电。再移近两棒，观察悬棒朝哪边偏。":
      state.stage==="rubbing"?"顺着 e⁻ 箭头看电子向哪种材料转移。":
      state.stage==="approach"?"观察悬线与虚线的相对位置。":"先移动未摩擦的两根棒，做一组对照。";
    if(status.textContent!==text)status.textContent=text;
    scene.innerHTML=rubScene(m);
    const values=[signName(m.leftCharge),signName(m.rightCharge),done?m.outcome:"待观察"],key=values.join("|");
    if(lastRead!==key){update(["悬棒电性","靠近棒电性","靠近结果"],values);lastRead=key;}
  }
  return {record(){
    if(state.stage!=="observed")return "先把两根棒靠近，再记录悬棒的结果。";
    const m=rub(state);
    return [m.leftRod.name,m.rightRod.name,state.rubbed?"两棒分别摩擦":"均未摩擦",signName(m.leftCharge),signName(m.rightCharge),m.outcome];
  }};
}

// This path follows the exposed wires in the original four photographs.
const currentPath="M58 225 C47 226 40 202 38 185 S43 138 56 132 Q73 124 94 124 L121 108 L223 110 L256 111 C302 102 332 100 382 124 L432 138 L437 87 L460 87 L455 137 L518 130 C544 144 557 156 561 186 S554 239 514 244 Q434 223 364 241 C338 253 331 283 343 301 Q351 313 378 290 L492 292 C503 317 514 340 487 345 C457 350 413 360 381 353 S333 340 323 323 C308 299 305 282 290 271 L252 269";

function circuitPicture(scene,changeSwitch,changePlug){
  const frame=node("div","circuit-photo");
  frame.innerHTML=`<img width="960" height="624" alt="小灯泡、开关、电池和电流表的实物模型">
    <span class="circuit-glow" aria-hidden="true" hidden></span>
    <svg class="circuit-flow" viewBox="0 0 600 390" aria-hidden="true" hidden>
    <defs><path id="wire-current-path" d="${currentPath}"/></defs>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    ${Array.from({length:18},(_,i)=>`<g><path d="M-5 -4L4.8 0L-5 4" stroke="#003c54" stroke-width="5.6"/><path d="M-5 -4L4.8 0L-5 4" stroke="#80f5ff" stroke-width="2.7"/>
      <animateMotion dur="10s" begin="-${(i*10/18).toFixed(3)}s" repeatCount="indefinite" rotate="auto"><mpath href="#wire-current-path"/></animateMotion></g>`).join("")}</g></svg>
    <svg viewBox="0 0 600 390" aria-hidden="true">
    <g fill="none" stroke-linejoin="round">
    <path d="M95 181 H74 L59 224 M286 228 H271 L250 266" stroke="#fff8e9" stroke-width="4"/>
    <path d="M95 181 H74 L59 224" stroke="#922e1d" stroke-width="2"/>
    <path d="M286 228 H271 L250 266" stroke="#263e4b" stroke-width="2"/></g>
    <circle cx="59" cy="224" r="3.3" fill="#a83320" stroke="white"/>
    <circle cx="250" cy="266" r="3.3" fill="#263e4b" stroke="white"/></svg>`;
  const photo=frame.querySelector("img"),glow=frame.querySelector(".circuit-glow"),flow=frame.querySelector(".circuit-flow");
  for(const [name,x,y,classes] of [
    ["＋ 正极",16.6,46.4,"circuit-positive"],["− 负极",48.4,58.5,"circuit-negative"],
    ["刀开关",27,7,""],["小灯泡",75,7,""],["电池组 · 3 V",24,84,""],["电流表",74,90,""],
  ]){
    const label=node("span","circuit-tag "+classes,name);
    Object.assign(label.style,{left:x+"%",top:y+"%"});
    frame.append(label);
  }
  const toggles=[
    {label:"拨动实验台上的开关",click:changeSwitch,left:12,top:7,width:34,height:30},
    {label:"插拔实验台上的负极接头",click:changePlug,left:34,top:58,width:24,height:24},
  ].map(({label,click,left,top,width,height})=>{
    const hit=button("",click,"circuit-hit");
    hit.setAttribute("aria-label",label);
    Object.assign(hit.style,{left:left+"%",top:top+"%",width:width+"%",height:height+"%"});
    frame.append(hit);
    return hit;
  });
  const urls=Object.fromEntries(["00","01","10","11"].map(key=>[
    key,new URL("./circuit-photos/"+key+".webp",import.meta.url).href]));
  const previews=Object.fromEntries(Object.entries(urls).map(([key,url])=>{
    const image=new Image();image.src=url;
    return [key,image];
  }));
  scene.append(frame);
  let shown;
  return (model,paused)=>{
    const url=previews[model.photoKey].src;
    if(shown!==url){photo.src=url;shown=url;}
    photo.alt="实物模型 · 刀开关"+(model.closed?"闭合":"断开")+" · 负极接头"+(model.joined?"插好":"拔出");
    toggles[0].setAttribute("aria-pressed",String(model.closed));
    toggles[1].setAttribute("aria-pressed",String(model.joined));
    glow.hidden=!model.lit;
    flow.toggleAttribute("hidden",!model.lit);
    if(!model.lit||paused)flow.pauseAnimations?.();
    else flow.unpauseAnimations?.();
  };
}

function setupCircuit({scene,side}){
  const state={closed:false,joined:true,paused:matchMedia("(prefers-reduced-motion: reduce)").matches};
  const controls=controlsAt(side);
  const changeSwitch=()=>{state.closed=!state.closed;draw();};
  const changePlug=()=>{state.joined=!state.joined;draw();};
  const sw=button("闭合刀开关",changeSwitch);
  const plug=button("拔出负极接头",changePlug);
  const pause=button("暂停电流箭头",()=>{state.paused=!state.paused;draw();});
  controls.append(sw,plug,pause);
  const status=statusAt(controls),update=readout(side),picture=circuitPicture(scene,changeSwitch,changePlug);
  draw();
  function draw(){
    const m=circuit(state);
    sw.textContent=m.closed?"断开刀开关":"闭合刀开关";
    plug.textContent=m.joined?"拔出负极接头":"插回负极接头";
    sw.setAttribute("aria-pressed",String(m.closed));
    plug.setAttribute("aria-pressed",String(m.joined));
    pause.disabled=!m.lit;
    pause.textContent=state.paused?"播放电流箭头":"暂停电流箭头";
    picture(m,state.paused);
    update(["刀开关","负极接头","灯丝","电流表示数","断点"],
      [m.closed?"闭合":"断开",m.joined?"插好":"拔出",m.lit?"发光":"熄灭",m.current.toFixed(2)+" A",m.label]);
    status.textContent=m.lit?"蓝色箭头从正极沿外电路出发，经过灯丝和电流表，回到负极。":
      "灯丝熄灭。找一找 "+m.label+" 的断口。";
  }
  return {record(){
    const m=circuit(state);
    return [m.closed?"闭合":"断开",m.joined?"插好":"拔出",m.label,m.lit?"亮":"灭",m.current.toFixed(2)+" A"];
  }};
}

const parent=document.querySelector("#electric-lab");
const id=Number(document.body.dataset.electricBasics),lab=lessons[id];
const bench=node("section","optical-bench measurement-bench electric-bench");
const figure=node("figure","optical-view"),scene=node("div","measurement-scene"),side=node("div","bench-side");
figure.append(scene,node("figcaption","",lab.caption));side.append(node("p","",lab.steps));
bench.append(figure,side);
parent.append(node("small","","实验 "+id+"　·　宏浩的物理实验室"),
  node("h1","",lab.title),node("p","",lab.question),bench);
const experiment=(lab.setup||setupTrial)({scene,side,lab});
journal(parent,id,lab,experiment.record,{namespace:"electric-basics"});
summary(parent,lab);
nav(parent,id,id===50?[["独立练习","physics-exam/?id=50&mode=practice"]]:[]);
