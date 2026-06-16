const app = document.getElementById('app')

const state = {
  screen: 'welcome',
  step: 0,
  selectedPart: null,
  sheetPart: null,
  help: false,
  mistakes: false,
  focusKey: 0,
}

const parts = {
  verticalA: { name: 'Vertical Bar A', short: 'Vertical Bar A ×2', qty: '×2', type: 'verticalA', color: '#20b457', role: 'Vertical structural tube. Align with the matching green position in the node.', rule: 'Green bars align with green bars.' },
  verticalB: { name: 'Vertical Bar B', short: 'Vertical Bar B ×2', qty: '×2', type: 'verticalB', color: '#a7d129', role: 'Offset vertical tube. It keeps front and rear spacing consistent.', rule: 'Green bars align with green bars.' },
  horizontalA: { name: 'Horizontal Bar A', short: 'Horizontal Bar A ×4', qty: '×4', type: 'horizontalA', color: '#8fd4ff', role: 'Light blue horizontal tube used in the offset node sequence.', rule: 'Blue bars align with blue bars.' },
  horizontalB: { name: 'Horizontal Bar B', short: 'Horizontal Bar B ×4', qty: '×4', type: 'horizontalB', color: '#0a84ff', role: 'Dark blue horizontal tube used in the offset node sequence.', rule: 'Blue bars align with blue bars.' },
  diagonal: { name: 'Diagonal Bar', short: 'Diagonal Bar ×2', qty: '×2', type: 'diagonal', color: '#ff3b30', role: 'Stiffening diagonal. It must slope correctly from front to rear.', rule: 'Red diagonals slope front to rear.' },
  washer: { name: 'System Washer', short: 'System Washer ×8', qty: '×8', type: 'washer', color: '#777b84', role: 'Spacer and termination element for unused node positions.', rule: 'Fill unused node gaps with washers.' },
  bolt: { name: 'System Bolt M8×50', short: 'System Bolt M8×50 ×8', qty: '×8', type: 'bolt', color: '#555b64', role: 'Locks the node by tightening into the connecting bar.', rule: 'Tighten only after alignment is verified.' },
  connector: { name: 'Connecting Bar', short: 'Connecting Bar ×4', qty: '×4', type: 'connector', color: '#727783', role: 'Runs front-to-back and receives the system bolt.', rule: 'Keep equal distance between front and rear bars.' },
  foot: { name: 'Foot Base', short: 'Foot Base ×4', qty: '×4', type: 'foot', color: '#111318', role: 'Base support with height adjustment for final alignment.', rule: 'Level the structure before adding accessories.' },
}

const inventoryOrder = ['verticalA','verticalB','horizontalA','horizontalB','diagonal','washer','bolt','connector','foot']
const checked = new Set()

const rules = [
  ['Blue bars align with blue bars', 'Horizontal bars must follow the same color sequence at front and rear.', 'blue'],
  ['Green bars align with green bars', 'Vertical bars use the same offset logic so the node stays square.', 'green'],
  ['Red diagonals slope front to rear', 'Diagonal bars always follow the manufacturer orientation rule.', 'red'],
  ['Grey bars are connecting bars', 'Connecting bars run front-to-back and receive the M8 bolts.', 'grey'],
  ['Keep equal distance', 'Front and rear bars must remain equally spaced before tightening.', 'spacing'],
]

const steps = [
  {
    title: 'Check the node sequence', phase: 'Assembly rule', image: 'assembly_method.png',
    text: 'Before assembling, understand the offset sequence. Matching colors must stay aligned between front and rear.',
    parts: ['verticalA','verticalB','horizontalA','horizontalB','diagonal'], active: 'horizontalB', rule: 'Blue with blue. Green with green. Keep equal distance between front and rear bars.',
    move: { type:'horizontal', x:'24%', y:'38%', w:'42%', h:'10px', c:'#0a84ff', sx:'-42%', sy:'0%', r:'0deg' },
    target: { x:'23%', y:'33%', w:'54%', h:'18%', c:'#0a84ff' },
    selected: { horizontalB:{x:'23%',y:'33%',w:'54%',h:'18%',c:'#0a84ff'}, horizontalA:{x:'23%',y:'52%',w:'54%',h:'18%',c:'#8fd4ff'}, verticalA:{x:'28%',y:'24%',w:'10%',h:'50%',c:'#20b457'}, verticalB:{x:'63%',y:'24%',w:'10%',h:'50%',c:'#a7d129'}, diagonal:{x:'33%',y:'30%',w:'44%',h:'44%',c:'#ff3b30'} },
    mistake: 'Colors are not aligned between front and rear. Re-check the blue and green positions before tightening.'
  },
  {
    title: 'Start the bottom corner node', phase: 'Bottom corner node', image: 'corner_bottom.png',
    text: 'Build the bottom corner from the outside inward. Keep parts loose until the full node stack is verified.',
    parts: ['foot','washer','verticalA','horizontalA','horizontalB','diagonal','bolt','connector'], active: 'foot', rule: 'Begin at the lower left corner. Errors here propagate through the whole structure.',
    move: { type:'foot', x:'30%', y:'72%', w:'72px', h:'36px', c:'#111318', sx:'0%', sy:'65%', r:'0deg' },
    target: { x:'24%', y:'68%', w:'28%', h:'21%', c:'#111318' },
    selected: { foot:{x:'24%',y:'68%',w:'28%',h:'21%',c:'#111318'}, washer:{x:'36%',y:'55%',w:'20%',h:'18%',c:'#777b84'}, verticalA:{x:'33%',y:'28%',w:'14%',h:'47%',c:'#20b457'}, horizontalA:{x:'45%',y:'55%',w:'38%',h:'15%',c:'#8fd4ff'}, horizontalB:{x:'45%',y:'42%',w:'38%',h:'15%',c:'#0a84ff'}, diagonal:{x:'45%',y:'28%',w:'35%',h:'36%',c:'#ff3b30'}, bolt:{x:'20%',y:'58%',w:'55%',h:'12%',c:'#555b64'}, connector:{x:'58%',y:'58%',w:'30%',h:'16%',c:'#727783'} },
    mistake: 'The first node was tightened too early. Leave slight play until the bars and washer positions are correct.'
  },
  {
    title: 'Place the vertical bars', phase: 'Bottom corner node', image: 'corner_bottom.png',
    text: 'Add the vertical bars in their offset positions. The green elements must match the front/rear sequence.',
    parts: ['verticalA','verticalB','washer','bolt'], active: 'verticalA', rule: 'Green bars align with green bars.',
    move: { type:'vertical', x:'34%', y:'30%', w:'14px', h:'155px', c:'#20b457', sx:'0%', sy:'-45%', r:'0deg' },
    target: { x:'29%', y:'27%', w:'26%', h:'48%', c:'#20b457' },
    selected: { verticalA:{x:'29%',y:'27%',w:'26%',h:'48%',c:'#20b457'}, verticalB:{x:'42%',y:'23%',w:'24%',h:'50%',c:'#a7d129'}, washer:{x:'36%',y:'56%',w:'20%',h:'18%',c:'#777b84'}, bolt:{x:'20%',y:'58%',w:'55%',h:'12%',c:'#555b64'} },
    mistake: 'Vertical A and B are swapped. Check the green color sequence before adding horizontals.'
  },
  {
    title: 'Add horizontal bars', phase: 'Bottom corner node', image: 'corner_bottom.png',
    text: 'Slide the horizontal bars into the node sequence. Match blue with blue and keep the front/rear distance even.',
    parts: ['horizontalA','horizontalB','washer','bolt'], active: 'horizontalB', rule: 'Blue bars align with blue bars. Keep equal distance between front and rear bars.',
    move: { type:'horizontal', x:'46%', y:'44%', w:'138px', h:'12px', c:'#0a84ff', sx:'52%', sy:'0%', r:'0deg' },
    target: { x:'43%', y:'39%', w:'42%', h:'28%', c:'#0a84ff' },
    selected: { horizontalB:{x:'43%',y:'39%',w:'42%',h:'18%',c:'#0a84ff'}, horizontalA:{x:'43%',y:'54%',w:'42%',h:'18%',c:'#8fd4ff'}, washer:{x:'36%',y:'56%',w:'20%',h:'18%',c:'#777b84'}, bolt:{x:'20%',y:'58%',w:'55%',h:'12%',c:'#555b64'} },
    mistake: 'The horizontal bars are reversed. The light and dark blue elements must match the diagram.'
  },
  {
    title: 'Install the diagonal bar', phase: 'Bottom corner node', image: 'corner_bottom.png',
    text: 'Place the diagonal bar so it slopes according to the manufacturer rule. This prevents twisting in the frame.',
    parts: ['diagonal','horizontalA','horizontalB','verticalA'], active: 'diagonal', rule: 'Red diagonals slope front to rear.',
    move: { type:'diagonal', x:'50%', y:'35%', w:'132px', h:'12px', c:'#ff3b30', sx:'34%', sy:'-28%', r:'42deg' },
    target: { x:'47%', y:'30%', w:'38%', h:'42%', c:'#ff3b30' },
    selected: { diagonal:{x:'47%',y:'30%',w:'38%',h:'42%',c:'#ff3b30'}, horizontalA:{x:'43%',y:'54%',w:'42%',h:'18%',c:'#8fd4ff'}, horizontalB:{x:'43%',y:'39%',w:'42%',h:'18%',c:'#0a84ff'}, verticalA:{x:'29%',y:'27%',w:'26%',h:'48%',c:'#20b457'} },
    mistake: 'The diagonal is flipped. It should slope in the same direction as the reference diagram.'
  },
  {
    title: 'Insert bolt and connecting bar', phase: 'Bottom corner node', image: 'corner_bottom.png',
    text: 'Push the bolt through the node into the connecting bar. Tighten only enough for the nodules to grip.',
    parts: ['bolt','connector','washer'], active: 'bolt', rule: 'Tighten lightly first. Final tightening comes after alignment.',
    move: { type:'bolt', x:'26%', y:'58%', w:'170px', h:'10px', c:'#555b64', sx:'-65%', sy:'0%', r:'0deg' },
    target: { x:'20%', y:'54%', w:'63%', h:'18%', c:'#555b64' },
    selected: { bolt:{x:'20%',y:'54%',w:'63%',h:'18%',c:'#555b64'}, connector:{x:'58%',y:'55%',w:'30%',h:'16%',c:'#727783'}, washer:{x:'36%',y:'56%',w:'20%',h:'18%',c:'#777b84'} },
    mistake: 'The bolt was fully tightened before alignment. Keep the node slightly adjustable.'
  },
  {
    title: 'Build the central node', phase: 'Central node', image: 'central_node.png',
    text: 'The central node repeats the same logic but contains more intersecting bars. Build by color sequence.',
    parts: ['verticalA','verticalB','horizontalA','horizontalB','diagonal','washer','bolt','connector'], active: 'diagonal', rule: 'Follow the same color alignment rule through the central node.',
    move: { type:'diagonal', x:'48%', y:'36%', w:'138px', h:'12px', c:'#ff3b30', sx:'-38%', sy:'-38%', r:'42deg' },
    target: { x:'35%', y:'25%', w:'48%', h:'50%', c:'#ff3b30' },
    selected: { diagonal:{x:'35%',y:'25%',w:'48%',h:'50%',c:'#ff3b30'}, verticalA:{x:'28%',y:'22%',w:'18%',h:'54%',c:'#20b457'}, verticalB:{x:'48%',y:'20%',w:'18%',h:'56%',c:'#a7d129'}, horizontalA:{x:'42%',y:'55%',w:'44%',h:'16%',c:'#8fd4ff'}, horizontalB:{x:'42%',y:'40%',w:'44%',h:'16%',c:'#0a84ff'}, bolt:{x:'22%',y:'56%',w:'58%',h:'12%',c:'#555b64'}, connector:{x:'58%',y:'55%',w:'30%',h:'16%',c:'#727783'}, washer:{x:'32%',y:'56%',w:'18%',h:'16%',c:'#777b84'} },
    mistake: 'The central node looks symmetrical but the offset sequence is wrong. Match colors before tightening.'
  },
  {
    title: 'Build the top corner node', phase: 'Top corner node', image: 'corner_top.png',
    text: 'Complete the top corner node. Use washers where a bar position is not required.',
    parts: ['washer','verticalB','horizontalB','connector','bolt'], active: 'washer', rule: 'Fill unused positions with system washers unless the manual exception applies.',
    move: { type:'washer', x:'38%', y:'28%', w:'42px', h:'42px', c:'#777b84', sx:'0%', sy:'-70%', r:'0deg' },
    target: { x:'29%', y:'20%', w:'37%', h:'35%', c:'#777b84' },
    selected: { washer:{x:'29%',y:'20%',w:'37%',h:'35%',c:'#777b84'}, verticalB:{x:'38%',y:'28%',w:'22%',h:'50%',c:'#a7d129'}, horizontalB:{x:'48%',y:'42%',w:'38%',h:'16%',c:'#0a84ff'}, connector:{x:'58%',y:'55%',w:'30%',h:'16%',c:'#727783'}, bolt:{x:'20%',y:'56%',w:'60%',h:'12%',c:'#555b64'} },
    mistake: 'A washer is missing in an unused position. The node spacing will be wrong if the gap is left empty.'
  },
  {
    title: 'Check equal spacing', phase: 'Alignment', image: 'offset_method.png',
    text: 'Before tightening, verify that front and rear bars keep equal distance and the offset sequence is consistent.',
    parts: ['horizontalA','horizontalB','verticalA','verticalB'], active: 'horizontalA', rule: 'Keep equal distance between front and rear bars.',
    move: { type:'horizontal', x:'24%', y:'48%', w:'210px', h:'9px', c:'#8fd4ff', sx:'0%', sy:'-35%', r:'0deg' },
    target: { x:'20%', y:'34%', w:'66%', h:'42%', c:'#8fd4ff' },
    selected: { horizontalA:{x:'20%',y:'50%',w:'66%',h:'18%',c:'#8fd4ff'}, horizontalB:{x:'20%',y:'35%',w:'66%',h:'18%',c:'#0a84ff'}, verticalA:{x:'30%',y:'23%',w:'13%',h:'58%',c:'#20b457'}, verticalB:{x:'62%',y:'23%',w:'13%',h:'58%',c:'#a7d129'} },
    mistake: 'Front and rear distances are not equal. Loosen the node slightly and re-align before final tightening.'
  },
  {
    title: 'Final alignment', phase: 'Structure check', image: 'system_measurements.png',
    text: 'Use a spirit level and check the completed structure before adding panels, doors, drawers or accessories.',
    parts: ['foot','bolt','connector'], active: 'foot', rule: 'Align the structure before equipping it with accessories.',
    move: { type:'foot', x:'45%', y:'74%', w:'80px', h:'36px', c:'#111318', sx:'0%', sy:'55%', r:'0deg' },
    target: { x:'30%', y:'62%', w:'50%', h:'25%', c:'#111318' },
    warning: { x:'49%', y:'30%', w:'14%', h:'14%' },
    selected: { foot:{x:'30%',y:'62%',w:'50%',h:'25%',c:'#111318'}, bolt:{x:'28%',y:'45%',w:'46%',h:'12%',c:'#555b64'}, connector:{x:'55%',y:'43%',w:'30%',h:'16%',c:'#727783'} },
    mistake: 'The structure was equipped before alignment. Door and drawer adjustments become limited if the frame is not level.'
  }
]

function svgFor(type){
  if(type==='verticalA') return `<svg class="svgIcon" viewBox="0 0 120 80"><path d="M60 10v60" stroke="#20b457" stroke-width="14" stroke-linecap="round"/><circle cx="60" cy="22" r="4" fill="#fff"/><circle cx="60" cy="58" r="4" fill="#fff"/></svg>`
  if(type==='verticalB') return `<svg class="svgIcon" viewBox="0 0 120 80"><path d="M60 10v60" stroke="#a7d129" stroke-width="14" stroke-linecap="round"/><circle cx="60" cy="22" r="4" fill="#fff"/><circle cx="60" cy="58" r="4" fill="#fff"/></svg>`
  if(type==='horizontalA') return `<svg class="svgIcon" viewBox="0 0 120 80"><path d="M18 40h84" stroke="#8fd4ff" stroke-width="14" stroke-linecap="round"/><circle cx="38" cy="40" r="4" fill="#fff"/><circle cx="82" cy="40" r="4" fill="#fff"/></svg>`
  if(type==='horizontalB') return `<svg class="svgIcon" viewBox="0 0 120 80"><path d="M18 40h84" stroke="#0a84ff" stroke-width="14" stroke-linecap="round"/><circle cx="38" cy="40" r="4" fill="#fff"/><circle cx="82" cy="40" r="4" fill="#fff"/></svg>`
  if(type==='diagonal') return `<svg class="svgIcon" viewBox="0 0 120 80"><path d="M32 62L88 18" stroke="#ff3b30" stroke-width="14" stroke-linecap="round"/><circle cx="44" cy="53" r="4" fill="#fff"/><circle cx="76" cy="28" r="4" fill="#fff"/></svg>`
  if(type==='washer') return `<svg class="svgIcon" viewBox="0 0 120 80"><rect x="36" y="16" width="48" height="48" rx="10" fill="none" stroke="#777b84" stroke-width="7"/><circle cx="60" cy="40" r="9" fill="none" stroke="#777b84" stroke-width="6"/><circle cx="47" cy="27" r="3" fill="#777b84"/><circle cx="73" cy="27" r="3" fill="#777b84"/><circle cx="47" cy="53" r="3" fill="#777b84"/><circle cx="73" cy="53" r="3" fill="#777b84"/></svg>`
  if(type==='bolt') return `<svg class="svgIcon" viewBox="0 0 120 80"><path d="M24 40h68" stroke="#555b64" stroke-width="10" stroke-linecap="round"/><circle cx="24" cy="40" r="13" fill="none" stroke="#555b64" stroke-width="6"/><path d="M86 32l14 8-14 8" fill="none" stroke="#555b64" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  if(type==='connector') return `<svg class="svgIcon" viewBox="0 0 120 80"><path d="M22 40h76" stroke="#727783" stroke-width="16" stroke-linecap="round"/><path d="M38 27v26M82 27v26" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`
  return `<svg class="svgIcon" viewBox="0 0 120 80"><path d="M47 19h26v36H47z" fill="none" stroke="#111318" stroke-width="6"/><path d="M35 59h50" stroke="#111318" stroke-width="8" stroke-linecap="round"/><path d="M60 55v16" stroke="#111318" stroke-width="5"/></svg>`
}

function header(title, subtitle='', opts={}){
  const inv = opts.inventory ? `<button class="ghostBtn" data-action="inventory">Inventory</button>` : ''
  const help = opts.help ? `<button class="helpBtn" data-action="help">Help</button>` : ''
  return `<div class="header"><div class="headerTitle"><strong>${title}</strong>${subtitle ? `<span>${subtitle}</span>` : ''}</div><div class="headerActions">${inv}${help}</div></div>`
}
function progress(percent){return `<div class="progress"><i style="width:${percent}%"></i></div>`}

function renderWelcome(){
  return `<section class="phone"><div class="welcome"><div class="brandMark">IQ</div><h1>AssembleIQ</h1><div class="tag">Interactive Assembly Guide</div><div class="product"><div class="productName">System180</div><div class="productMeta"><div class="metaBox"><strong>12 min</strong><span>estimated time</span></div><div class="metaBox"><strong>10</strong><span>assembly steps</span></div></div></div><button class="startBtn" data-action="inventory">Start Building</button></div></section>`
}

function renderInventory(){
  return `<section class="phone screen">${header('Inventory','Check parts before assembly',{help:true})}<div class="content">${progress(18)}<h1 class="h1">Inventory overview</h1><p class="lead">Tap a part to confirm it. Use the plus button for details.</p><div class="inventoryList">${inventoryOrder.map(id=>inventoryCard(id)).join('')}</div></div><nav class="bottomNav"><button class="navBtn" data-action="welcome">Back</button><button class="navBtn next" data-action="rules">Continue</button></nav></section>`
}
function inventoryCard(id){
  const p=parts[id]; const is=checked.has(id)
  return `<button class="invItem ${is?'checked':''}" data-part-tap="${id}"><span class="invIcon">${svgFor(p.type)}</span><span class="invText"><strong>${p.short}</strong><span>${p.rule}</span></span><span class="check">✓</span><span class="plus" data-plus="${id}">+</span></button>`
}

function renderRules(){
  return `<section class="phone screen">${header('Assembly rules','Manufacturer rules',{help:true})}<div class="content">${progress(34)}<h1 class="h1">Read these once before building.</h1><p class="lead">The same rules will also appear contextually during assembly.</p><div class="rulesList">${rules.map(ruleRow).join('')}</div></div><nav class="bottomNav"><button class="navBtn" data-action="inventory">Back</button><button class="navBtn next" data-action="ready">Continue</button></nav></section>`
}
function ruleRow([title,text,type]){
  return `<article class="ruleRow"><div class="ruleViz">${ruleVisual(type)}</div><div><strong>${title}</strong><span>${text}</span></div></article>`
}
function ruleVisual(type){
  if(type==='blue') return `<span class="bar bBlue1"></span><span class="bar bBlue2"></span>`
  if(type==='green') return `<span class="bar bGreen1"></span><span class="bar bGreen2"></span>`
  if(type==='red') return `<span class="bar bRed"></span>`
  if(type==='grey') return `<span class="bar bGrey"></span>`
  return `<span class="bar bBlue1"></span><span class="bar bBlue2"></span><span class="bar bGreen1"></span><span class="bar bGreen2"></span>`
}

function renderReady(){
  return `<section class="phone screen">${header('Ready to build','System180',{help:true})}<div class="content">${progress(48)}<div class="readyCard card"><div class="readyIcon">✓</div><h2>Inventory verified.<br/>Rules reviewed.</h2><p>Start with the lower left corner. Keep the first nodes slightly loose until alignment is checked.</p><button class="primaryLike startBtn" data-action="build">Begin Assembly</button></div></div><nav class="bottomNav"><button class="navBtn" data-action="rules">Back</button><button class="navBtn next" data-action="build">Begin</button></nav></section>`
}

function renderBuild(){
  const s=steps[state.step]
  const selected = state.selectedPart && s.selected[state.selectedPart] ? s.selected[state.selectedPart] : null
  const pct = 50 + ((state.step+1)/steps.length)*50
  return `<section class="phone screen">${header('AssembleIQ','System180',{inventory:true,help:true})}<div class="content">${progress(pct)}<div class="stepHeader"><span class="stepNo">Step ${state.step+1} of ${steps.length}</span></div><h1 class="stepTitle">${s.title}</h1><div class="diagramCard"><div class="stage" data-stage-key="${state.focusKey}"><img src="assets/diagrams/${s.image}" alt="${s.title}"/>${moveOverlay(s.move)}${targetOverlay(s.target)}${s.warning?warnOverlay(s.warning):''}${selected?selectedOverlay(selected):''}</div></div><p class="instruction">${s.text}</p><div class="contextRule">Rule: ${s.rule}</div><section class="needWrap"><div class="needHeader"><strong>What you need</strong><span>${s.parts.length} parts</span></div><div class="needScroller">${s.parts.map(id=>needCard(id)).join('')}</div></section><section class="verify"><button class="correct" data-action="next">Looks Correct</button><button class="mistake" data-action="mistakes">Show common mistakes</button></section></div><nav class="bottomNav"><button class="navBtn" data-action="prev" ${state.step===0?'disabled':''}>Back</button><button class="navBtn next" data-action="next">Next</button></nav></section>`
}
function moveOverlay(m){ return `<div class="partMover ${m.type}" style="--x:${m.x};--y:${m.y};--w:${m.w};--h:${m.h};--c:${m.c};--sx:${m.sx};--sy:${m.sy};--r:${m.r}"></div>` }
function targetOverlay(t){ return `<div class="targetPulse" style="--px:${t.x};--py:${t.y};--pw:${t.w};--ph:${t.h};--pc:${t.c}"></div>` }
function selectedOverlay(t){ return `<div class="selectedPulse" style="--px:${t.x};--py:${t.y};--pw:${t.w};--ph:${t.h};--pc:${t.c}"></div>` }
function warnOverlay(t){ return `<div class="warnPulse" style="--px:${t.x};--py:${t.y};--pw:${t.w};--ph:${t.h}"></div>` }
function needCard(id){
  const p=parts[id]; const active = state.selectedPart===id ? 'active' : ''
  return `<button class="needItem ${active}" data-select="${id}"><span class="invIcon">${svgFor(p.type)}</span><span><span class="needName">${p.name}</span><span class="needSub">${p.qty}</span></span><span class="smallPlus" data-plus="${id}">+</span></button>`
}

function renderFinish(){
  return `<section class="phone screen">${header('Complete','System180',{inventory:true,help:true})}<div class="content">${progress(100)}<div class="readyCard card"><div class="readyIcon">✓</div><h2>Structure checked.</h2><p>The basic structure is assembled and aligned. It is ready for surfaces, accessories or wall mounting checks.</p><button class="startBtn" data-action="build">Review steps</button></div></div><nav class="bottomNav"><button class="navBtn" data-action="prev">Back</button><button class="navBtn next" data-action="welcome">Home</button></nav></section>`
}

function overlays(){
  let html = ''
  if(state.sheetPart){
    const p=parts[state.sheetPart]
    html += `<div class="dim" data-action="close"></div><div class="sheet"><div class="grab"></div><div class="sheetHero"><div class="sheetIcon">${svgFor(p.type)}</div><div><h3>${p.name}</h3><p>${p.role}</p></div></div><div class="sheetInfo"><div class="infoBox"><strong>${p.qty}</strong><span>needed in demo</span></div><div class="infoBox"><strong>${p.rule.split('.')[0]}</strong><span>assembly rule</span></div></div></div>`
  }
  if(state.help){
    html += `<div class="dim" data-action="close"></div><div class="sheet"><div class="grab"></div><h3>Help</h3><p>Choose the issue. In a production pilot this would create a support event with the exact step and part attached.</p><div class="helpList"><button class="helpOpt">Missing part</button><button class="helpOpt">Damaged part</button><button class="helpOpt">I do not understand this step</button><button class="helpOpt">Something does not fit</button></div></div>`
  }
  if(state.mistakes){
    const s=steps[state.step]
    html += `<div class="dim" data-action="close"></div><div class="sheet"><div class="grab"></div><h3>Common mistake</h3><p>${s.mistake}</p><div class="mistakeGrid"><div class="mistakeBox"><strong class="wrong">Wrong</strong><span>Part orientation or spacing does not match the rule.</span></div><div class="mistakeBox"><strong class="right">Correct</strong><span>Colors align and the node remains loose until verification.</span></div></div></div>`
  }
  return html
}

function render(){
  let html=''
  if(state.screen==='welcome') html=renderWelcome()
  if(state.screen==='inventory') html=renderInventory()
  if(state.screen==='rules') html=renderRules()
  if(state.screen==='ready') html=renderReady()
  if(state.screen==='build') html=renderBuild()
  if(state.screen==='finish') html=renderFinish()
  app.innerHTML = html + overlays()
  bind()
}
function goto(screen){ state.screen=screen; state.help=false; state.mistakes=false; state.sheetPart=null; render() }
function next(){ if(state.screen!=='build'){goto('build');return} if(state.step<steps.length-1){state.step++;state.focusKey++;state.selectedPart=steps[state.step].active;render()} else goto('finish') }
function prev(){ if(state.screen==='finish'){state.screen='build';state.step=steps.length-1;render();return} if(state.step>0){state.step--;state.focusKey++;state.selectedPart=steps[state.step].active;render()} else goto('ready') }
function bind(){
  document.querySelectorAll('[data-action]').forEach(el=>el.addEventListener('click',e=>{
    e.stopPropagation(); const a=el.dataset.action
    if(a==='welcome') goto('welcome'); if(a==='inventory') goto('inventory'); if(a==='rules') goto('rules'); if(a==='ready') goto('ready'); if(a==='build'){state.screen='build';state.step=0;state.selectedPart=steps[0].active;state.focusKey++;render()}
    if(a==='next') next(); if(a==='prev') prev(); if(a==='help'){state.help=true;render()} if(a==='mistakes'){state.mistakes=true;render()} if(a==='close'){state.help=false;state.mistakes=false;state.sheetPart=null;render()}
  }))
  document.querySelectorAll('[data-part-tap]').forEach(el=>el.addEventListener('click',e=>{ if(e.target.closest('[data-plus]')) return; const id=el.dataset.partTap; checked.has(id)?checked.delete(id):checked.add(id); render() }))
  document.querySelectorAll('[data-select]').forEach(el=>el.addEventListener('click',e=>{ if(e.target.closest('[data-plus]')) return; state.selectedPart=el.dataset.select; render() }))
  document.querySelectorAll('[data-plus]').forEach(el=>el.addEventListener('click',e=>{ e.stopPropagation(); state.sheetPart=el.dataset.plus; render() }))
}
render()
