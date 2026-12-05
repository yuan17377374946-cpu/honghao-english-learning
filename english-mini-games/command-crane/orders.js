"use strict";

const signals = {
  open: "闸门打开",
  close: "闸门关闭",
  rise: "桥板抬起",
  lower: "桥板放下",
  light: "信号灯亮起",
  dark: "信号灯熄灭",
  move: "货车出发",
  stop: "货车停下",
  map: "地图送到",
  box: "木箱运到",
  wait: "等候通行信号"
};

const yards = [
  { name: "山口站", art: "ridge", color: "#ad4938", focus: "动作放在句首" },
  { name: "海岸站", art: "coast", color: "#3a6075", focus: "礼貌请求与语序" },
  { name: "调度站", art: "terminal", color: "#514f68", focus: "否定指令与范围" },
  { name: "联运站", art: "terminal", color: "#745841", focus: "两步指令的先后" }
];

function command(group, prompt, words, actions, hint, options = {}) {
  const tokens = words.split("|");
  const primary = tokens.map((_, index) => index);
  return {
    group, prompt, tokens, actions, hint, mark: options.question ? "?" : ".",
    starts: options.starts ?? {},
    answers: [primary, ...(options.alternatives ?? [])],
    note: options.note ?? ""
  };
}

const orders = [
  [
    command(0, "打开红色闸门。", "open|the|red gate", ["open"], "动作词 open 放句首，再说要打开什么。", { starts: { gate: false } }),
    command(0, "把桥板放下来。", "lower|the|bridge deck", ["lower"], "lower 是放低，后面接要放低的东西。", { starts: { bridge: false } }),
    command(0, "点亮信号灯。", "turn|on|the signal light", ["light"], "turn on 是打开电器。名词也可以放在 turn 和 on 中间。", { starts: { light: false }, alternatives: [[0, 2, 1]] }),
    command(0, "让货车停下来。", "stop|the|cargo cart", ["stop"], "stop 放在句首，the cargo cart 告诉对方要停下哪辆车。", { starts: { cart: 76 } }),
    command(0, "把木箱运过来。", "bring|the wooden box|here", ["box"], "bring 后接物品，here 表示运到这里。"),
    command(0, "关掉信号灯。", "turn|off|the signal light", ["dark"], "turn off 是关掉。the signal light 也可以放在 turn 和 off 中间。", { starts: { light: true }, alternatives: [[0, 2, 1]] })
  ],
  [
    command(1, "请给我看地图。用 Can 开头。", "can|you|show|me|the map", ["map"], "Can you 后接动词原形。show me the map 是把地图给我看。", { question: true }),
    command(1, "请关上红色闸门。", "please|close|the red gate", ["close"], "please 可以放在指令开头，也可以放在末尾。", { starts: { gate: true }, alternatives: [[1, 2, 0]] }),
    command(1, "能请你抬起桥板吗？用 Could 开头。", "could|you|raise|the bridge deck", ["rise"], "Could you + 动词原形。raise 指把某个东西抬起来。", { question: true, starts: { bridge: true } }),
    command(1, "请让货车开到另一端。", "please|move|the cart|to the far end", ["move"], "先说动作和货车，再用 to the far end 指明去哪里。末尾也可以加 please。", { alternatives: [[1, 2, 3, 0]] }),
    command(1, "你能把木箱运给我吗？用 Can 开头。", "can|you|bring|me|the wooden box", ["box"], "Can you 后接 bring。bring me the wooden box 是把箱子运给我。", { question: true }),
    command(1, "请点亮信号灯。", "please|turn|on|the signal light", ["light"], "动词短语 turn on 可以拆开，please 也可以放到句末。", { starts: { light: false }, alternatives: [[0, 1, 3, 2], [1, 2, 3, 0], [1, 3, 2, 0]] })
  ],
  [
    command(2, "请不要打开闸门。", "please|don't|open|the gate", ["keep-gate"], "don't 放在动词 open 前。please 也可以放在末尾。", { starts: { gate: false }, alternatives: [[1, 2, 3, 0]], note: "闸门保持关闭" }),
    command(2, "不要关掉信号灯。", "don't|turn|off|the signal light", ["keep-light"], "don't 之后用动词原形。turn off 可以拆开放名词。", { starts: { light: true }, alternatives: [[0, 1, 3, 2]], note: "信号灯保持亮着" }),
    command(2, "让桥板保持放下。", "keep|the bridge deck|down", ["keep-bridge"], "keep + 物品 + 状态。down 是放下的状态。", { starts: { bridge: true }, note: "桥板保持放下" }),
    command(2, "不要移动货车。", "do|not|move|the cargo cart", ["keep-cart"], "do not 放在动词 move 前面。", { note: "货车保持原位" }),
    command(2, "让闸门保持打开。", "keep|the gate|open", ["keep-gate"], "keep the gate open 表示让闸门一直开着。", { starts: { gate: true }, note: "闸门保持打开" }),
    command(2, "请不要把桥板抬起来。", "please|don't|raise|the bridge deck", ["keep-bridge"], "don't raise 是不要抬起。please 可以放句首或句末。", { starts: { bridge: true }, alternatives: [[1, 2, 3, 0]], note: "桥板保持放下" })
  ],
  [
    command(3, "打开闸门，再让货车出发。", "open|the gate|then|move|the cart", ["open", "move"], "then 表示接下来。先排打开闸门，再排移动货车。", { starts: { gate: false } }),
    command(3, "点亮信号灯，再抬起桥板。", "turn|on|the signal light|then|raise|the bridge deck", ["light", "rise"], "then 后面是第二步。turn on 的名词可以放在 turn 和 on 中间。", { starts: { light: false, bridge: true }, alternatives: [[0, 2, 1, 3, 4, 5]] }),
    command(3, "先让货车停下，接下来关闭闸门。", "first|stop|the cart|then|close|the gate", ["stop", "close"], "first 引出第一步，then 引出第二步。", { starts: { cart: 77, gate: true }, alternatives: [[1, 2, 0, 3, 4, 5]] }),
    command(3, "等绿灯亮，再移动货车。", "wait for|the green light|then|move|the cart", ["wait", "light", "move"], "wait for 后面跟等待的对象，then 后面写第二步。", { starts: { light: false } }),
    command(3, "把桥板放下，再把木箱运过来。", "lower|the bridge deck|then|bring|the box|here", ["lower", "box"], "先排 lower the bridge deck。then 后接 bring the box here。", { starts: { bridge: false } }),
    command(3, "先给我看地图，然后关掉信号灯。", "show|me|the map|first|then|turn|off|the signal light", ["map", "dark"], "first 可以放在第一步开头或末尾。turn off 也可以拆开。", { starts: { light: true }, alternatives: [[3,0,1,2,4,5,6,7],[3,0,1,2,4,5,7,6],[0,1,2,3,4,5,7,6]] })
  ]
];

function sentence(entry, row) {
  const parts = row.map(index => entry.tokens[index]);
  const split = parts.indexOf("then");
  if (split >= 0) parts[split - 1] += ",";
  if (parts[0] === "first") parts[0] += ",";
  if (parts.at(-1) === "please" && parts.length > 1) {
    parts[parts.length - 2] += ",";
  }
  const splitAction = parts[0] === "don't" || parts[0] === "please" && parts[1] === "don't"
    ? parts.findIndex((part,index)=>index>1&&["stop","bring"].includes(part))
    : parts.findIndex((part,index)=>index>1&&part==="keep");
  if(entry.group===4&&splitAction>1){
    parts[splitAction-1]+=".";
    parts[splitAction]=parts[splitAction][0].toUpperCase()+parts[splitAction].slice(1);
  }
  const text = parts.join(" ");
  return text ? text[0].toUpperCase() + text.slice(1) + entry.mark : "";
}

yards.push({name:"错令返工站",art:"terminal",color:"#76485e",focus:"弃掉多余词块 · 场景指令"});

function correctedOrder(group,prompt,words,spares,actions,hint,options) {
  const entry=command(group,prompt,words,actions,hint,options);
  entry.tokens.push(...spares.split("|"));
  return entry;
}

const repairOrders = [
  [
    ["把木箱运到这里，别运地图。","bring|the box|here|instead of|the map","at|open",["box"],"instead of 后面接被替换的物品。",{}],
    ["把地图带到这里，别运木箱。","bring|the map|here|instead of|the box","there|close",["map"],"instead of 后面是这次不用送的东西。",{}],
  ],[
    ["不要关掉灯，先让车停下。","don't|turn off|the light|stop|the cart|first","on|move",["stop","keep-light"],"don't 放在 turn off 前。first 放在第二句末尾，指出停下是当前要做的事。",{starts:{light:true,cart:72},note:"保持灯亮"}],
    ["不要打开闸门，先把地图带来。","don't|open|the gate|bring|the map|first","raise|their",["map","keep-gate"],"不要做的动作跟在 don't 后面。",{starts:{gate:false},note:"保持闸门关闭"}],
  ],[
    ["先放下桥板，然后移动货车。","first|lower|the bridge deck|then|move|the cart","raise|under",["lower","move"],"first 引出先做的事，then 引出接下来的动作。",{starts:{bridge:false}}],
    ["先打开闸门，然后运来木箱。","first|open|the gate|then|bring|the box|here","close|under",["open","box"],"先后动作之间用 then 接起来。",{starts:{gate:false}}],
  ],[
    ["请等绿灯，再开动货车。","please|wait for|the green light|then|move|the cart","wait to|stop",["wait","light","move"],"wait for 后接等待的事物，then 后写开动车。",{starts:{light:false}}],
    ["请放下桥板，再等绿灯。","please|lower|the bridge deck|then|wait for|the green light","raise|before",["lower","wait","light"],"lower 是放下，raise 是抬起。",{starts:{bridge:false,light:false}}],
  ],[
    ["你能把地图给我看吗？用 Could 开头。","could|you|show|me|the map","shows|to",["map"],"Could you 后接动词原形。show me the map 可以直接说。",{question:true}],
    ["你能把木箱带给我吗？用 Can 开头。","can|you|bring|me|the box","brings|for",["box"],"Can you 后接 bring 原形。",{question:true}],
  ],[
    ["只运木箱，保持闸门关闭。","bring|only|the box|keep|the gate|closed","open|the map",["box","keep-gate"],"only 放在 the box 前，说明只运这一样。",{starts:{gate:false},note:"保持闸门关闭"}],
    ["只带地图，保持灯亮。","bring|only|the map|keep|the light|on","off|the box",["map","keep-light"],"keep 后面接要保持的对象和状态。",{starts:{light:true},note:"保持灯亮"}],
  ],[
    ["先让车停下，再关掉灯。","first|stop|the cart|then|turn off|the light","turn on|move",["stop","dark"],"first 和 then 标出两个动作的顺序。",{starts:{cart:63,light:true}}],
    ["先将车停下，再抬起桥板。","first|stop|the cart|then|raise|the bridge deck","lower|under",["stop","rise"],"抬起是 raise。停止货车的动作在 first 后面。",{starts:{cart:78,bridge:true}}],
  ],[
    ["把地图送到这里，别送木箱。用 Please 开头。","please|send|the map|here|instead of|the box","there|down",["map"],"here 是送到这里。instead of 后面写被替换的物品。",{}],
    ["把木箱送到这里，别送地图。用 Please 开头。","please|send|the box|here|instead of|the map","out|up",["box"],"这次选木箱。instead of 后面放不送的物品。",{}],
  ],[
    ["打开闸门，保持灯亮。","open|the gate|keep|the light|on","off|close",["open","keep-light"],"keep the light on 表示让灯继续亮着。",{starts:{gate:false,light:true},note:"保持灯亮"}],
    ["关掉灯，保持桥板放下。","turn off|the light|keep|the bridge deck|down","up|turn on",["dark","keep-bridge"],"keep the bridge deck down 表示桥板保持放下。",{starts:{bridge:true,light:true},note:"桥板保持放下"}],
  ],[
    ["请不要移动箱子，拿地图来。","please|don't|move|the box|bring|the map|here","there|moving",["map"],"don't move 是否定指令，后半句才是要做的事。",{}],
    ["请不要移动货车，拿木箱来。","please|don't|move|the cart|bring|the box|here","out|moving",["keep-cart","box"],"don't 后面用原形。拿来用 bring … here。",{note:"货车保持原位"}],
  ],[
    ["能请你把桥板放下吗？用 Could 开头。","could|you|lower|the bridge deck|please","lowers|raising",["lower"],"Could you 后面接 lower 原形。",{starts:{bridge:false},question:true}],
    ["你能把红色闸门关上吗？用 Can 开头。","can|you|close|the red gate|please","closes|opening",["close"],"Can you 后面接 close 原形。",{starts:{gate:true},question:true}],
  ],[
    ["先把闸门关好，然后带木箱来。","first|close|the gate|then|bring|the box|here","open|behind",["close","box"],"然后用 then，重读两个动作是否排在原来的顺序。",{starts:{gate:true}}],
    ["先把桥板放下，然后把地图带来。","first|lower|the bridge deck|then|bring|the map|here","raise|above",["lower","map"],"lower 在第一步，bring 在 then 后面。",{starts:{bridge:false}}],
  ],
];
orders.push(repairOrders.map(pair=>correctedOrder(4,...pair[0])));
