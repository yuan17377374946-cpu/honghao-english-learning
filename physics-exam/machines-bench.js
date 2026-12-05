import {node} from "./ui.js";
import {button, slider, control, journal, summary, nav, readout} from "./lab-bench-ui.js?v=1";
import {reading, cm, force, clamp, pendulum, lever, pulley, scaleModel, scaleSamples, hasScaleMarks, bearingLength}
  from "./machines-models.js?v=1";
import {pendulumScene, leverScene, scaleScene, riderScale, pulleyScene} from "./machines-apparatus.js?v=1";

const labs={
  36:{
    title:"观察摆球的动能和势能转化",file:"physics-pendulum-energy.html",
    question:"同一个摆球，从释放点摆到最低点，动能和重力势能分别变了多少？",
    steps:"固定起摆角 25°，先在释放点定格并记录。再选「最低点」播放并记录。用同样的角度试一次「右侧最高点」。",
    caption:"浅蓝箭头表示摆球运动方向。静止释放，忽略阻力，以最低点为重力势能零点。能量柱以本次总机械能为 100%。",
    columns:["起摆角","定格位置","摆球速度","动能占比","重力势能占比","总机械能"],
    prompt:"挑出起摆角相同的三组。哪一处速度最大？动能和重力势能怎样此消彼长？总机械能有变化吗？",
    hint:"释放点和另一侧最高点速度为零，重力势能最大；摆到最低点时速度最大，重力势能取零。忽略阻力时，动能与重力势能的总和保持不变。",
    defaults:{angle:"25",stop:"left"},
    fields:[
      {key:"angle",label:"调整起摆角",options:{"25":"25°","45":"45°"}},
      {key:"stop",label:"选择定格位置",options:{left:"释放点",low:"最低点",right:"右侧最高点"}},
    ],
    action:"从静止释放并定格", again:"拉回释放点，再观察",
    pending:"选好要定格的位置。先猜一猜那里的速度。",
    wait:"等摆球在选定位置定格后再记录。",
    model:(s,t)=>pendulum({angle:Number(s.angle),stop:s.stop},t),
    duration:m=>m.duration,draw:pendulumScene,
    status:m=>"已在「"+m.stop+"」定格，比较两根能量柱。",
    live:["摆球速度","动能","重力势能","总机械能"],
    values:m=>[reading(m.speed,"m/s"),m.percent+"%",(100-m.percent)+"%",reading(m.energy,"J",3)],
    record:m=>[m.angle+"°",m.stop,reading(m.speed,"m/s"),m.percent+"%",(100-m.percent)+"%",reading(m.energy,"J",3)],
  },
  37:{
    title:"探究杠杆的平衡条件",file:"physics-lever-balance.html",
    question:"杠杆右边只有一个钩码，能把左边两个钩码调到平衡吗？",
    steps:"空载时先转动平衡螺母，让杠杆水平。挂好左边 2 N、4 cm 和右边 1 N、4 cm，松手记录。只把右挂点向外移到 8 cm，再松手比较。",
    caption:"相邻挂孔隔 2 cm，每个钩码重 1 N。钩码竖直拉杆。记录表中的力臂和力矩以放手前横杆水平的位置计算。",
    columns:["左力","左力臂","左力矩","右力","右力臂","右力矩","松手后的结果"],
    prompt:"比较两组，左边的设置有变吗？哪一次右边力 × 力臂等于左边？再找一组钩码数不同、仍能平衡的搭配。",
    hint:"空载先调平，挂上钩码后保持螺母不动。杠杆水平平衡时，两侧力矩相等。小力要配更长的力臂，才可能平衡另一侧的大力。",
    setup:setupLever,
  },
  38:{
    title:"制作与标定简易杆秤",file:"physics-beam-scale.html",
    question:"只有两件标准物，怎样在杆秤上标出质量刻线，再称一个未知物？",
    steps:"依次选空钩、100 g 标准物、200 g 标准物。每次提起杆秤，拖秤砣至秤杆水平，再按「记录当前实验」标线。标好三条线后再称待测物。",
    caption:"提绳处是支点，长度从提绳量起。金色标线是你记录的质量位置。空钩平衡时的位置就是 0 g 刻线。模型取秤钩、秤砣的力臂在水平时的距离。",
    columns:["秤钩状态","秤砣平衡位置","刻线质量","记录结果"],
    prompt:"100 g 和 200 g 时，秤砣分别在哪？每多 100 g，秤砣要移远多少？待测物的平衡位置在两条刻线之间的哪里？",
    hint:"这个杆秤的秤钩离支点固定，配重不变，增加相同质量需要把秤砣向外移相同距离。待测物的位置若在 100 g 和 200 g 的正中间，就读 150 g。",
    setup:setupScale,
  },
  39:{
    title:"比较定滑轮与动滑轮",file:"physics-pulley-comparison.html",
    question:"把同一个重物升到同一高度，定滑轮和动滑轮的拉力、拉绳距离有什么不同？",
    steps:"用 4 N 重物，先通过定滑轮匀速提起 10 cm 并记录。保留重物和高度，只换成动滑轮再做。顺着蓝箭头看拉动方向。",
    caption:"虚线标出自由绳端起点，蓝点是绳端。模型忽略摩擦、绳重与滑轮重，记录提升过程中匀速段的读数。",
    columns:["装置","物重","重物上升","承重绳段","绳端拉力","拉绳方向","绳端距离"],
    prompt:"找同一物重、同一高度的两组。哪种拉力更小？绳端多移动多少？两组拉绳方向相同吗？",
    hint:"理想定滑轮不省力，能改变拉力方向。单个动滑轮有两段绳承重，拉力为物重一半，绳端移动距离为重物上升高度的两倍。",
    defaults:{kind:"fixed",load:"4",height:"10"},
    fields:[{key:"kind",label:"更换滑轮装置",options:{fixed:"定滑轮",moving:"动滑轮"}},
      {key:"load",label:"更换重物",options:{"4":"4 N","8":"8 N"}},liftHeight()],
    action:"从起点匀速提起",again:"放回起点，再提一次",
    pending:"先选装置，留意重物和自由绳端的起点。",
    wait:"等提升完成后记录拉力和距离。",
    model:makePulley,duration:()=>1280,draw:pulleyScene,solid:"pulley",
    status:m=>"重物升高 "+cm(m.raised)+"，自由绳端"+m.directions+"移动 "+cm(m.traveled)+"。",
    live:["承重绳段","绳端拉力","重物上升","绳端距离"],
    values:(m,phase)=>[m.segments+" 段",phase==="ready"?"待提起":force(m.tension),cm(m.raised),cm(m.traveled)],
    record:m=>[m.moving?"动滑轮":"定滑轮",force(m.load),cm(m.raised),m.segments+" 段",
      force(m.tension),m.directions,cm(m.traveled)],
  },
  40:{
    title:"比较滑轮组的绕绳方式",file:"physics-pulley-reeving.html",
    question:"同一个滑轮组，改变固定绳头的位置，为什么拉力和拉绳距离都变了？",
    steps:"先把绳头固定在上方，用 6 N 重物升高 10 cm 并记录。只把绳头改接到动滑轮架，再做一次。数完承重绳后可点「高亮承重绳段」核对。",
    caption:"蓝色圆点标出固定绳头和自由绳端。箭头表示拉动方向。只数对动滑轮和重物整体提供向上拉力的绳段。模型忽略绳重、滑轮重和摩擦。",
    columns:["固定绳头","物重","重物上升","承重绳段","绳端拉力","拉绳方向","绳端距离"],
    prompt:"两次重物和提升高度一样吗？承重段数变了几段？用记录比较拉力与绳端移动距离。",
    hint:"理想滑轮组中，若有 n 段绳向上拉动滑轮架，绳端拉力等于物重除以 n，绳端移动距离等于重物升高的 n 倍。",
    defaults:{kind:"top",load:"6",height:"10"},
    fields:[{key:"kind",label:"改接固定绳头",options:{top:"上方支架",bottom:"下方动滑轮架"}},
      {key:"load",label:"更换重物",options:{"6":"6 N","12":"12 N"}},liftHeight()],
    action:"沿绳端匀速提升",again:"放回起点，再提升",
    pending:"先顺着金色绳路数承重段，确认自由绳端在哪里。",
    wait:"等提升完成后再记。",
    model:makePulley,duration:()=>1380,draw:pulleyScene,highlight:true,
    status:m=>"自由绳端"+m.directions+"移动了 "+cm(m.traveled)+"，可以记录。",
    live:["承重绳段","绳端拉力","重物上升","绳端距离"],
    values:(m,phase,highlight)=>[highlight||phase==="observed"?m.segments+" 段":"先数再核对",
      phase==="ready"?"待提升":force(m.tension),cm(m.raised),cm(m.traveled)],
    record:m=>[m.kind==="top"?"上方支架":"下方动滑轮架",force(m.load),cm(m.raised),m.segments+" 段",
      force(m.tension),m.directions,cm(m.traveled)],
  },
};
function liftHeight(){return {key:"height",label:"设置提升高度",options:{"10":"10 cm","20":"20 cm"}};}
function makePulley(s,t){return pulley({kind:s.kind,load:Number(s.load),height:Number(s.height)},t);}
const moment=value=>reading(value,"N·cm");

function controlsAt(side){
  const box=node("div","measurement-controls machines-controls");
  side.append(box);
  return box;
}
function statusAt(box){
  const message=node("p","machines-status");
  message.setAttribute("role","status");
  box.append(message);
  return message;
}
function timed(duration,callback){
  const start=performance.now();
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)duration=0;
  let last=-Infinity;
  function frame(now){
    const t=duration?clamp((now-start)/duration,0,1):1;
    if(t===1||now-last>=28){callback(t);last=now;}
    if(t<1)requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
function createScene(scene,kind,description){
  const fallback=node("div");
  scene.append(fallback);
  let solid,latest;
  if(kind){
    const stage=document.createElementNS("http://www.w3.org/2000/svg","svg");
    stage.setAttribute("viewBox","0 0 780 306");
    stage.setAttribute("role","img");
    stage.setAttribute("aria-label",description);
    stage.setAttribute("hidden","");
    scene.append(stage);
    import("./solid-lab.js?v=6").then(()=>{
      stage.removeAttribute("hidden");
      solid=window.solidLab.mount(stage,kind,()=>{
        solid=null;
        stage.setAttribute("hidden","");
        latest?.();
      });
      stage.toggleAttribute("hidden",!solid);
      latest?.();
    }).catch(()=>{solid=null;stage.setAttribute("hidden","");latest?.();});
  }
  return (data,picture)=>{
    latest=()=>{
      fallback.hidden=Boolean(solid);
      if(solid)solid(data);
      else fallback.innerHTML=picture();
    };
    latest();
  };
}

function setupTrial({scene,side,lab}){
  const state={...lab.defaults},controls=controlsAt(side);
  let phase="ready",progress=0,highlights=false,lastPhase,lastReadings;
  const inputs=lab.fields.map(spec=>control(spec,()=>state[spec.key],value=>{
    state[spec.key]=value;phase="ready";progress=0;draw();
  }));
  inputs.forEach(input=>controls.append(input.field));
  if(lab.highlight){
    const toggle=button("高亮承重绳段",()=>{
      highlights=!highlights;
      toggle.setAttribute("aria-pressed",String(highlights));
      draw();
    });
    toggle.setAttribute("aria-pressed","false");
    controls.append(toggle);
  }
  const action=button(lab.action,()=>{
    phase="running";progress=0;draw();
    timed(lab.duration(lab.model(state,0)),t=>{
      progress=t;
      if(t===1)phase="observed";
      draw();
    });
  });
  controls.append(action);
  const status=statusAt(controls),update=readout(side);
  const drawScene=createScene(scene,lab.solid,"三维滑轮、重物和自由绳端");
  draw();

  function draw(){
    const m=lab.model(state,progress);
    if(phase!==lastPhase||phase==="ready"){
      inputs.forEach(input=>{
        input.update();
        input.field.querySelector("select").disabled=phase==="running";
      });
      action.disabled=phase==="running";
      action.textContent=phase==="observed"?lab.again:lab.action;
      status.textContent=phase==="observed"?lab.status(m):phase==="running"?lab.wait:lab.pending;
      lastPhase=phase;
    }
    drawScene(lab.solid?{...m,showReading:phase!=="ready"}:m,()=>lab.draw(m,phase,highlights));
    const values=lab.values(m,phase,highlights),key=values.join("|");
    if(key!==lastReadings){update(lab.live,values);lastReadings=key;}
  }
  return {record(){
    if(phase!=="observed")return lab.wait;
    return lab.record(lab.model(state,1));
  }};
}

function setupLever({scene,side}){
  const state={trim:0,zeroed:false,leftArm:4,rightArm:4,leftForce:2,rightForce:1,phase:"ready",progress:0};
  const controls=controlsAt(side);
  const trim=slider("转动调平螺母",{min:-3,max:3,step:1,unit:" 档"},v=>{state.trim=v;draw();});
  const prepare=button("确认空载水平",()=>{
    if(!lever(state,1).balance){status.textContent="杠杆还没水平。继续转动调平螺母。";return;}
    state.zeroed=true;
    draw();
  });
  const armField=(key,label)=>slider(label,{min:2,max:12,step:2,unit:" cm"},v=>change(key,v));
  const forceField=(key,label)=>control({label,options:{"1":"1 N","2":"2 N","3":"3 N"}},()=>state[key],v=>change(key,Number(v)));
  const leftArm=armField("leftArm","移动左挂点"),rightArm=armField("rightArm","移动右挂点");
  const leftForce=forceField("leftForce","更换左侧钩码"),rightForce=forceField("rightForce","更换右侧钩码");
  const release=button("从水平位置松手",()=>{
    state.phase="running";state.progress=0;draw();
    timed(560,t=>{
      state.progress=t;
      if(t===1)state.phase="observed";
      draw();
    });
  });
  const reset=button("取下钩码，重做调平",()=>{
    Object.assign(state,{trim:0,zeroed:false,phase:"ready",progress:0});
    draw();
  });
  controls.append(trim.field,prepare,leftForce.field,leftArm.field,rightForce.field,rightArm.field,release,reset);
  const status=statusAt(controls),update=readout(side),drawScene=createScene(scene,"lever","三维杠杆、调平螺母与两侧挂孔");
  draw();

  function change(key,value){
    Object.assign(state,{[key]:value,phase:"ready",progress:0});draw();
  }
  function draw(){
    const running=state.phase==="running",observed=state.phase==="observed";
    const m=lever(state,state.zeroed?state.progress:1);
    trim.field.hidden=prepare.hidden=state.zeroed;
    trim.update(state.trim,3,state.zeroed);
    leftArm.update(state.leftArm,12,running);rightArm.update(state.rightArm,12,running);
    leftForce.update();rightForce.update();
    for(const field of [leftArm,leftForce,rightArm,rightForce]){
      field.field.hidden=!state.zeroed;
      field.field.querySelector("input,select").disabled=running;
    }
    reset.hidden=release.hidden=!state.zeroed;
    release.disabled=reset.disabled=running;
    release.textContent=observed?"回到水平位置，再松手":"从水平位置松手";
    drawScene(m,()=>leverScene(m));
    const values=state.zeroed
      ?[moment(m.leftTorque),moment(m.rightTorque),observed?m.outcome:running?"正在观察":"待松手"]
      :["—","—",m.outcome];
    update(["左侧力矩","右侧力矩","杠杆状态"],values);
    const message=!state.zeroed?"没有挂钩码时，先看横杆是否水平。":
      observed?m.outcome+"，可以记录。":running?"观察放手后哪一端下沉。":"先看两侧钩码和距离，再松手。";
    if(status.textContent!==message)status.textContent=message;
  }
  return {record(){
    if(!state.zeroed)return "先把空杆调平。";
    if(state.phase!=="observed")return "先松开杠杆，等结果稳定后再记。";
    const m=lever(state,1);
    return [force(m.nl),cm(m.leftArm),moment(m.leftTorque),force(m.nr),cm(m.rightArm),moment(m.rightTorque),m.outcome];
  }};
}

function previousScale(file){
  try{
    const rows=JSON.parse(localStorage.getItem("hh-observations-1-"+file));
    return Array.isArray(rows)?rows.map(row=>row?.values).filter(Array.isArray):[];
  }catch{return [];}
}
function scaleMarks(rows){
  const marks=new Map();
  for(const [name,distance] of rows){
    const key=Object.keys(scaleSamples).find(key=>key!=="unknown"&&scaleSamples[key].name===name);
    if(!key)continue;
    const d=Number.parseFloat(distance);
    if(Math.abs(d-bearingLength(scaleSamples[key].mass))<.01)marks.set(key,d);
  }
  return marks;
}
function setupScale({scene,side,lab}){
  const state={item:"empty",rider:2,lifted:false},controls=controlsAt(side);
  const old=previousScale(lab.file);
  let marks=scaleMarks(old);
  const options={empty:"空钩",a:"100 g 标准物",b:"200 g 标准物",unknown:"待测物"};
  const item=control({label:"更换秤钩上的物体",options},()=>state.item,value=>{
    state.item=value;state.lifted=false;draw();
  });
  const move=value=>{state.rider=value;draw();};
  const rider=slider("移动秤砣",{min:0,max:7,step:.5,unit:" cm"},move);
  const raise=button("提起杆秤",()=>{
    if(state.item==="unknown"&&!hasScaleMarks(marks)){
      status.textContent="先用空钩和两件标准物标出三条刻线。";
      return;
    }
    state.lifted=!state.lifted;
    draw();
  });
  controls.append(item.field,raise,rider.field);
  const status=statusAt(controls),update=readout(side);
  let drag;
  scene.addEventListener("pointerdown",event=>{
    if(!event.isPrimary||(event.pointerType==="mouse"&&event.button!==0)||!event.target.closest(".rider-handle"))return;
    const scale=scene.querySelector("svg").getScreenCTM().a;
    drag={id:event.pointerId,start:event.clientX,rider:state.rider,scale:riderScale*scale};
    scene.setPointerCapture(drag.id);
  });
  scene.addEventListener("pointermove",event=>{
    if(drag?.id!==event.pointerId)return;
    move(clamp(Math.round((drag.rider+(event.clientX-drag.start)/drag.scale)*2)/2,0,7));
  });
  for(const type of ["pointerup","pointercancel","lostpointercapture"]){
    scene.addEventListener(type,event=>{if(drag?.id===event.pointerId)drag=null;});
  }
  draw();

  function draw(){
    const m=scaleModel(state,marks);
    item.update();rider.update(state.rider);
    raise.textContent=state.lifted?"放回支架":"提起杆秤";
    scene.innerHTML=scaleScene(m);
    update(["秤杆状态","秤砣距提绳","已标刻线","待测物读数"],[m.outcome,cm(m.rider),marks.size+" / 3",
      state.item==="unknown"&&m.measured!==null?reading(m.measured,"g"):"—"]);
    status.textContent=!state.lifted?"先提起杆秤，再判断是否水平。":m.balance?
      state.item==="unknown"?"秤杆已水平，按相邻刻线估读质量。":"秤杆已水平，点「记录当前实验」标出这一条线。":
      m.tilt<0?"秤钩端较低，把秤砣往外移。":"秤砣端较低，把秤砣向提绳移。";
  }
  return {
    record(){
      const m=scaleModel(state,marks);
      if(!state.lifted)return "先提起杆秤。";
      if(!m.balance)return "先移动秤砣，让秤杆回到水平。";
      if(m.measured===null)return "先标出三条刻线。";
      return [m.name,cm(m.rider),reading(m.measured,"g"),m.item==="unknown"?"用刻线估读":"在秤杆标线"];
    },
    onChange(rows){marks=scaleMarks([...old,...rows.map(row=>row.values)]);draw();},
  };
}

const parent=document.querySelector("#machines-lab");
const id=Number(document.body.dataset.machinesLab),lab=labs[id];
const bench=node("section","optical-bench measurement-bench machines-bench");
const figure=node("figure","optical-view"), scene=node("div","measurement-scene"),side=node("div","bench-side");
figure.append(scene,node("figcaption","",lab.caption));side.append(node("p","",lab.steps));
bench.append(figure,side);
parent.append(node("small","","实验 "+id+"　·　宏浩的物理实验室"),node("h1","",lab.title),node("p","",lab.question),bench);
const experiment=(lab.setup||setupTrial)({scene,side,lab});
journal(parent,id,lab,experiment.record,{namespace:"machines-bench",onChange:experiment.onChange});
summary(parent,lab);
nav(parent,id,id===37?[["独立练习","physics-exam/?id=37&mode=practice"]]:[]);
