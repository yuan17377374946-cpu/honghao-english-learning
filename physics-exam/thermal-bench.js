import {node} from "./ui.js";
import {button, control, journal, summary, nav, readout} from "./lab-bench-ui.js?v=1";
import {clamp, reading, percent, degrees, efficiency, heating, diffusion, gas, engine, strokes,
  startTemperature} from "./thermal-models.js?v=1";
import {heatScene, diffusionScene, gasScene, engineScene} from "./thermal-apparatus.js?v=1";
import {pulleyScene} from "./machines-apparatus.js?v=2";

const cm=value=>reading(value,"cm",1);
const seconds=value=>reading(value,"s",1);
const newtons=value=>reading(value,"N");
const joules=value=>reading(value,"J");
const choices=(key,label,options)=>({key,label,options});
const pending=(phase,value)=>phase==="observed"?value:"—";
const body={
  41:{
    title:"测量滑轮组的机械效率",file:"physics-pulley-efficiency.html",
    question:"用同一个滑轮组提不同的重物，哪一次有用功占总功的比例更大？",
    steps:"先用 2 N 的动滑轮，把 4 N 重物匀速提起 10 cm，记录读数。保持动滑轮和高度相同，只把重物换成 8 N，再做一组。",
    caption:"两段绳托住重物和动滑轮。模型保留动滑轮自重，忽略摩擦与绳重。测力计每小格 1 N，可用模型数值精读。",
    columns:["物重","动滑轮重","重物上升","绳端拉力","绳端距离","有用功","总功","机械效率"],
    prompt:"挑两组动滑轮和提升高度都相同的记录。分别用物重 × 上升高度、拉力 × 绳端距离算两种功，比较有用功占总功的比例。",
    hint:"η = 有用功 ÷ 总功 × 100%。算功时先把厘米换成米。动滑轮随重物一起升高，提起它也需要做功。保持动滑轮相同，重物越重，这次模型中的机械效率越高。",
    defaults:{load:"4",pulleyWeight:"2",height:"10"},
    fields:[choices("load","更换重物",{"4":"4 N","8":"8 N"}),choices("pulleyWeight","更换动滑轮",{"2":"2 N","4":"4 N"}),
      choices("height","调整提升高度",{"10":"10 cm","20":"20 cm"})],
    action:"匀速向下拉绳端",again:"放回起点，再提升",
    ready:"确认物重和提升高度。观察动滑轮和重物会一起升高。",
    wait:"等重物到达选定高度，再记测力计和绳端读数。",
    duration:1450,model:(s,t)=>efficiency({load:Number(s.load),pulleyWeight:Number(s.pulleyWeight),height:Number(s.height)},t),
    draw:(m,phase)=>pulleyScene(m,phase,true),
    done:m=>"提升完成。比较有用功 "+joules(m.useful)+" 和总功 "+joules(m.total)+"。",
    live:["重物上升","绳端距离","绳端拉力","有用功","总功","机械效率"],
    values:(m,phase)=>[cm(m.raised),cm(m.traveled),phase==="ready"?"待提升":newtons(m.tension),
      pending(phase,joules(m.useful)),pending(phase,joules(m.total)),pending(phase,percent(m.efficiency))],
    row:m=>[newtons(m.load),newtons(m.pulleyWeight),cm(m.raised),newtons(m.tension),cm(m.traveled),
      joules(m.useful),joules(m.total),percent(m.efficiency)],
  },
  42:{
    title:"比较水和食用油的吸热能力",file:"physics-specific-heat.html",
    question:"同样重的水和食用油，从同一温度加热相同时间，哪一杯升温更多？",
    steps:"用每杯 100 g、初温 20 °C 的水和油。让相同功率的加热器同时工作 50 s 并记录。保持质量与功率相同，只把加热时间改成 100 s 重做。",
    caption:"按质量取样。两只电热器均为 42 W。动画加速呈现，秒数和温度来自同一模型。每次从 20 °C 开始，忽略散热。",
    columns:["每杯质量","初温","加热时间","每杯吸热","水末温","油末温","水温升","油温升"],
    prompt:"先比较同一行里水和油的温升，再看加热时间变成两倍时，两种液体的温升各怎样变化。两杯吸收的热量是否相同？",
    hint:"等质量的水和油吸收同样多的热量时，水的温升更小。若要升高相同温度，水要吸收更多热量。",
    defaults:{mass:"100",time:"50"},
    fields:[choices("mass","设定每杯质量",{"100":"100 g","200":"200 g"}),
      choices("time","设定加热时间",{"50":"50 s","100":"100 s"})],
    action:"同时开启两只加热器",again:"两杯复位到初温，再加热",
    ready:"两杯初温相同。先猜哪杯的温度计会上升得更快。",
    wait:"等两只加热器同时停下再记录。",
    duration:m=>m.time*35,model:(s,t)=>heating({mass:Number(s.mass),time:Number(s.time)},t),
    draw:heatScene,done:m=>"两杯各吸收 "+joules(m.heat)+"。用各自的末温减去初温，比较温升。",
    live:["已加热时间","每杯吸热","水的温度","油的温度"],
    values:m=>[seconds(m.elapsed),joules(Math.round(m.heat)),degrees(m.water),degrees(m.oil)],
    row:m=>[reading(m.mass,"g"),degrees(startTemperature),seconds(m.elapsed),joules(m.heat),
      degrees(m.water),degrees(m.oil),degrees(m.waterRise),degrees(m.oilRise)],
  },
  43:{
    title:"观察温度对扩散快慢的影响",file:"physics-thermal-diffusion.html",
    question:"经过相同时间，水温更高时，扩散到水槽另一半的示踪粒子会更多吗？",
    steps:"先让甲、乙两池都为 20 °C，抽开隔板，观察 5 s 并记录。保持观察时间不变，只把乙池调到 50 °C，复位后重做。",
    caption:"两池各有 160 个示踪粒子，初始分布相同。抽板后虚线仍标出左右分区。点的运动是放大模拟，忽略液体对流，用同一套随机方向作对照。",
    columns:["甲池温度","乙池温度","观察时间","甲池右半区","乙池右半区"],
    prompt:"找观察时间相同的两组。乙池升温后，越过分界的粒子数怎样变？甲池的粒子数有变化吗？",
    hint:"温度越高，分子的无规则运动通常越剧烈，扩散越快。比较时要控制观察时间和初始分布。计数随模拟时刻波动，注意比较同一时刻的两池。",
    defaults:{temperature:"20",time:"5"},
    fields:[choices("temperature","设定乙池水温",{"20":"20 °C · 同温","50":"50 °C · 热水"}),
      choices("time","设定观察时间",{"5":"5 s","10":"10 s"})],
    action:"同时抽开两块隔板",again:"恢复初始分布，再观察",
    ready:"甲池固定为 20 °C。比较两池左半区的起始分布。",
    wait:"等模拟到达选定时间，再记录右半区粒子数。",
    duration:m=>m.time*320,model:(s,t)=>diffusion({temperature:Number(s.temperature),time:Number(s.time)},t),
    draw:diffusionScene,done:m=>"在同一时刻，甲池右半区 "+m.leftCount+" 个，乙池右半区 "+m.rightCount+" 个。",
    live:["经过时间","甲池右半区","乙池右半区"],
    values:m=>[seconds(m.elapsed),m.leftCount+" 个",m.rightCount+" 个"],
    row:m=>[degrees(20,0),degrees(m.temperature,0),seconds(m.elapsed),m.leftCount+" 个",m.rightCount+" 个"],
  },
  44:{
    title:"观察做功改变气体内能",file:"physics-gas-internal-energy.html",
    question:"从相同的初温和体积出发，压缩与膨胀会让气体温度怎样变？",
    steps:"先从 20 °C、100 mL 开始，将气体压到 80 mL，等温度定格后记录。回到相同初始状态，再让气体推开活塞，膨胀到 120 mL。",
    caption:"气缸密封。模型模拟快速压缩或膨胀，气体来不及与外界显著换热。图中小点用来示意气体分子的运动。",
    columns:["初温","初体积","末体积","做功方向","末温","温度变化"],
    prompt:"比较两行，谁对谁做功？相对于初温，哪次升温、哪次降温？温度变化说明气体的内能怎样变？",
    hint:"压缩时外界对气体做功，在本模型中气体内能增加、温度升高。膨胀时气体对活塞做功，气体内能减小、温度降低。",
    defaults:{initial:"20",target:"80"},
    fields:[choices("initial","调整气体初温",{"20":"20 °C","30":"30 °C"}),
      choices("target","选择活塞终点",{"80":"压缩到 80 mL","120":"膨胀到 120 mL"})],
    action:s=>s.target==="80"?"向内推活塞":"松开，让气体推动活塞",again:"回到 100 mL，再观察",
    ready:"体积从 100 mL 起步，先读气体初温。",
    wait:"等活塞到达终点、温度读数定格后再记。",
    duration:1250,model:(s,t)=>gas({initial:Number(s.initial),target:Number(s.target)},t),
    draw:gasScene,done:m=>m.transfer+"，末温为 "+degrees(m.temperature)+"。",
    live:["气体体积","探头读数","做功方向"],
    values:(m,phase)=>[reading(m.volume,"mL",1),degrees(m.temperature),phase==="ready"?"待观察":m.transfer],
    row:m=>[degrees(m.initial),reading(m.initialVolume,"mL"),reading(m.volume,"mL"),
      m.transfer,degrees(m.temperature), (m.change>=0?"+":"")+degrees(m.change)],
  },
  45:{
    title:"观察四冲程汽油机",file:"physics-engine-strokes.html",
    question:"吸气和做功时活塞都下行，怎样从气门状态判断是哪一个冲程？",
    steps:"先选吸气冲程，让曲轴转半圈，记录两只气门和活塞。再观察做功冲程，找两次下行时气门的区别。接着按顺序看完四个冲程。",
    caption:"蓝色表示新鲜混合气，灰色表示废气，做功开始时火花塞点火。每冲程转 180°，四个冲程共转两圈。动画省略气门提前开启、延迟关闭等真实细节。",
    columns:["冲程","进气门","排气门","活塞方向","本程曲轴转角","气缸发生什么"],
    prompt:"比较吸气与做功两组。活塞方向一样时，哪只气门的状态能帮你区分？哪一个冲程把燃气内能转为机械能？",
    hint:"吸气时进气门开、排气门关，活塞下行。压缩和做功时两气门都关，活塞分别上行、下行。排气时排气门开，活塞上行。做功冲程中，燃气膨胀推动活塞。",
    setup:setupEngine,
  },
};
function toolsAt(side){
  const box=node("div","measurement-controls thermal-controls");
  side.append(box);
  return box;
}
function statusAt(box){
  const status=node("p","thermal-status");
  status.setAttribute("role","status");
  box.append(status);
  return status;
}
function animate(duration,fn){
  const start=performance.now();
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)duration=0;
  let last=-Infinity;
  function frame(now){
    const t=duration?clamp((now-start)/duration,0,1):1;
    if(t===1||now-last>=27){fn(t);last=now;}
    if(t<1)requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function setupTrial({scene,side,lab}){
  const state={...lab.defaults},controls=toolsAt(side);
  let phase="ready",progress=0,lastPhase,readingsKey;
  const inputs=lab.fields.map(field=>control(field,()=>state[field.key],value=>{
    state[field.key]=value;phase="ready";progress=0;draw();
  }));
  inputs.forEach(input=>controls.append(input.field));
  const action=button(typeof lab.action==="function"?lab.action(state):lab.action,()=>{
    phase="running";progress=0;draw();
    const duration=typeof lab.duration==="function"?lab.duration(lab.model(state,0)):lab.duration;
    animate(duration,t=>{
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
      inputs.forEach(input=>{
        input.update();
        input.field.querySelector("select").disabled=phase==="running";
      });
      action.disabled=phase==="running";
      action.textContent=phase==="observed"?lab.again:typeof lab.action==="function"?lab.action(state):lab.action;
      status.textContent=phase==="observed"?lab.done(m):phase==="running"?lab.wait:lab.ready;
      lastPhase=phase;
    }
    scene.innerHTML=lab.draw(m,phase);
    const readings=lab.values(m,phase),key=readings.join("|");
    if(readingsKey!==key){update(lab.live,readings);readingsKey=key;}
  }
  return {record(){return phase==="observed"?lab.row(lab.model(state,1)):lab.wait;}};
}

function setupEngine({scene,side}){
  const state={stroke:0,t:0,phase:"ready",speed:"slow",cycle:false},controls=toolsAt(side);
  const strokeBar=node("div","stroke-keys");
  strokeBar.setAttribute("role","group");
  strokeBar.setAttribute("aria-label","选择冲程");
  const keys=strokes.map(({name},i)=>{
    const key=button(name,()=>{Object.assign(state,{stroke:i,t:0,phase:"ready",cycle:false});draw();});
    strokeBar.append(key);
    return key;
  });
  const speed=control(choices("speed","曲轴播放速度",{slow:"慢速",normal:"常速"}),()=>state.speed,value=>{state.speed=value;draw();});
  const action=button("转过半圈",()=>play(false));
  const full=button("播放完整循环",()=>play(true));
  controls.append(strokeBar,speed.field,action,full);
  const status=statusAt(controls),update=readout(side);
  const fallback=node("div"),stage=document.createElementNS("http://www.w3.org/2000/svg","svg");
  stage.setAttribute("viewBox","0 0 780 306");
  stage.setAttribute("role","img");
  stage.setAttribute("aria-label","三维四冲程汽油机剖面");
  stage.setAttribute("hidden","");
  scene.append(fallback,stage);
  let solidRender=null,readingsKey;
  import("./solid-lab.js?v=6").then(()=>{
    stage.removeAttribute("hidden");
    solidRender=window.solidLab.mount(stage,"engine",()=>{
      solidRender=null;stage.setAttribute("hidden","");draw();
    });
    stage.toggleAttribute("hidden",!solidRender);
    draw();
  }).catch(()=>{solidRender=null;stage.setAttribute("hidden","");draw();});
  draw();

  function play(cycle){
    if(cycle)state.stroke=0;
    Object.assign(state,{t:0,phase:"running",cycle});
    draw();
    const duration=(state.speed==="slow"?2100:1050)*(cycle?4:1);
    animate(duration,t=>{
      if(cycle){
        state.stroke=Math.min(3,Math.floor(t*4));
        state.t=t*4-state.stroke;
      }else state.t=t;
      if(t===1)state.phase="observed";
      draw();
    });
  }
  function draw(){
    const m=engine(state.stroke,state.t),running=state.phase==="running",done=state.phase==="observed";
    keys.forEach((key,i)=>{
      key.disabled=running;
      key.setAttribute("aria-pressed",String(i===state.stroke));
    });
    speed.update();
    speed.field.querySelector("select").disabled=running;
    action.disabled=full.disabled=running;
    action.textContent=done?"重新转半圈":"转过半圈";
    fallback.hidden=Boolean(solidRender);
    if(solidRender)solidRender(m);
    else fallback.innerHTML=engineScene(m);
    const values=[m.intake?"开":"关",m.exhaust?"开":"关",m.down?"下行":"上行",Math.round(m.rotation)+"° / 720°"];
    const key=values.join("|");
    if(readingsKey!==key){
      update(["进气门","排气门","活塞方向","循环内曲轴位置"],values);
      readingsKey=key;
    }
    const message=running?"正在观察"+m.name+"。":
      done?state.cycle?"一整个循环结束，曲轴已转两圈。现在停在排气冲程末端。":"半圈已走完。"+m.role+"，可以记录。":
      "先选一种冲程。转半圈时，把两只气门和活塞放在一起看。";
    if(status.textContent!==message)status.textContent=message;
  }
  return {record(){
    if(state.phase!=="observed")return "先让曲轴走完本冲程的半圈再记录。";
    const m=engine(state.stroke,1);
    return [m.name,m.intake?"开":"关",m.exhaust?"开":"关",m.down?"下行":"上行","180°",m.role];
  }};
}

const parent=document.querySelector("#thermal-lab");
const id=Number(document.body.dataset.thermalLab),lab=body[id];
const bench=node("section","optical-bench measurement-bench thermal-bench");
const figure=node("figure","optical-view"),scene=node("div","measurement-scene"),side=node("div","bench-side");
figure.append(scene,node("figcaption","",lab.caption));side.append(node("p","",lab.steps));
bench.append(figure,side);
parent.append(node("small","","实验 "+id+"　·　宏浩的物理实验室"),
  node("h1","",lab.title),node("p","",lab.question),bench);
const experiment=(lab.setup||setupTrial)({scene,side,lab});
journal(parent,id,lab,experiment.record,{namespace:"thermal-bench"});
summary(parent,lab);
nav(parent,id,id===41?[["斜面效率变式","physics-exam/?id=41&mode=practice"]]:
  id===42?[["独立练习","physics-exam/?id=42&mode=practice"]]:[]);
