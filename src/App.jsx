import React, { useMemo, useRef, useState } from 'react'

const presets = {
  triangle: { label: 'Equilateral triangle', sides: 3, regular: true },
  square: { label: 'Square', sides: 4, regular: true },
  rectangle: { label: 'Rectangle', sides: 4, regular: false },
  pentagon: { label: 'Regular pentagon', sides: 5, regular: true },
  hexagon: { label: 'Regular hexagon', sides: 6, regular: true },
  octagon: { label: 'Regular octagon', sides: 8, regular: true },
}
const TAU = Math.PI * 2
const close = (a, b, eps = 1e-3) => Math.abs(a - b) < eps
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
function regularPoints(n, rotation = 0, rectangle = false) {
  return Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + rotation * Math.PI / 180 + i * TAU / n
    return { x: Math.cos(a) * (rectangle ? 1 : 1), y: Math.sin(a) * (rectangle ? .68 : 1) }
  })
}
function polygonCentroid(points) {
  let area = 0, x = 0, y = 0
  for (let i = 0; i < points.length; i++) {
    const a = points[i], b = points[(i + 1) % points.length]
    const cross = a.x * b.y - b.x * a.y
    area += cross; x += (a.x + b.x) * cross; y += (a.y + b.y) * cross
  }
  if (Math.abs(area) < 1e-8) return points.reduce((s,p)=>({x:s.x+p.x/points.length,y:s.y+p.y/points.length}),{x:0,y:0})
  return { x: x / (3 * area), y: y / (3 * area) }
}
function reflectPoint(p, center, angle, offset = 0) {
  const nx = Math.cos(angle), ny = Math.sin(angle)
  const signed = (p.x-center.x)*nx + (p.y-center.y)*ny - offset
  return { x: p.x - 2*signed*nx, y: p.y - 2*signed*ny }
}
function matchesReflection(points, center, angle, offset = 0) {
  const reflected = points.map(p => reflectPoint(p, center, angle, offset))
  const used = new Set()
  for (const p of reflected) {
    let best = -1, min = Infinity
    points.forEach((q,i) => { if (!used.has(i)) { const d = distance(p,q); if(d<min){min=d;best=i} } })
    if (min > 0.025) return false
    used.add(best)
  }
  return true
}
function findAxes(points) {
  if (points.length < 3) return []
  const center = polygonCentroid(points), candidates = []
  const add = a => {
    const normalized = ((a % Math.PI) + Math.PI) % Math.PI
    if (!candidates.some(v => Math.min(Math.abs(v-normalized), Math.PI-Math.abs(v-normalized)) < .012)) candidates.push(normalized)
  }
  points.forEach(p => add(Math.atan2(p.y-center.y,p.x-center.x)))
  points.forEach((p,i) => {
    const q = points[(i+1)%points.length]
    add(Math.atan2((p.y+q.y)/2-center.y,(p.x+q.x)/2-center.x))
  })
  return candidates.filter(a => matchesReflection(points,center,a)).sort((a,b)=>a-b)
}
const quiz = [
  { q: 'How many reflection axes does a square have?', a: ['2','3','4','8'], correct: 2, why: 'A square has 4 lines that fold it onto itself: 2 diagonals and 2 lines through opposite side midpoints.' },
  { q: 'Which shape has exactly 2 reflection axes?', a: ['A non-square rectangle','A regular pentagon','A circle','A scalene triangle'], correct: 0, why: 'A non-square rectangle reflects across its horizontal and vertical center lines.' },
  { q: 'How many reflection axes does a regular hexagon have?', a: ['3','4','6','8'], correct: 2, why: 'A regular hexagon has 6 axes: 3 through opposite vertices and 3 through opposite side midpoints.' },
  { q: 'What does a reflection axis do?', a: ['Makes a shape bigger','Splits a shape into matching mirror halves','Adds a side','Rotates it 90°'], correct: 1, why: 'Both sides are mirror images. Folding along the axis makes the halves line up.' },
  { q: 'Does every triangle have 3 reflection axes?', a: ['Yes','No, only an equilateral triangle does'], correct: 1, why: 'An equilateral triangle has 3, an isosceles triangle has 1, and a scalene triangle has 0.' },
]
const copy = {
  en: { kicker:'INTERACTIVE GEOMETRY STUDIO', title:'Polygon Symmetry Lab', subtitle:'Build shapes. Find mirror lines. Test your intuition.', playground:'Shape playground', shape:'Shape', rotate:'Rotate', sides:'Number of sides', axes:'Reflection axes', none:'No reflection axes found', test:'Test a line', lineAngle:'Line angle', lineOffset:'Line offset', check:'Check this line', yes:'Yes — this line is an axis of symmetry!', no:'Not quite — reflecting the shape does not match.', fold:'Fold & reflect', stop:'Reset fold', quiz:'Quick challenge', score:'Score', reset:'Reset quiz', custom:'Custom polygon', add:'Add a vertex', undo:'Undo last vertex', instructions:'Choose a shape, rotate it, or drag the custom vertices. The highlighted lines are its reflection axes.', drag:'Drag the points to reshape your polygon.', language:'العربية', sidesInfo:'For a regular polygon, the number of axes equals the number of sides.', axesFound:'axis/axes found', customTip:'Tap Add vertex, then tap inside the canvas to place it. Drag any point to move it.', selectLine:'Choose an angle and offset, then test your line.' },
  ar: { kicker:'استوديو الهندسة التفاعلي', title:'مختبر تماثل المضلعات', subtitle:'كوّن الأشكال، واكتشف محاور التماثل، واختبر فهمك.', playground:'ساحة الأشكال', shape:'الشكل', rotate:'التدوير', sides:'عدد الأضلاع', axes:'محاور التماثل', none:'لم يتم العثور على محاور تماثل', test:'اختبر خطًا', lineAngle:'زاوية الخط', lineOffset:'إزاحة الخط', check:'اختبر هذا الخط', yes:'نعم — هذا الخط محور تماثل!', no:'ليس تمامًا — الانعكاس لا يطابق الشكل.', fold:'اطوِ واعكس', stop:'إيقاف الطي', quiz:'تحدي سريع', score:'النتيجة', reset:'إعادة الاختبار', custom:'مضلع مخصص', add:'أضف رأسًا', undo:'احذف آخر رأس', instructions:'اختر شكلًا ودوّره، أو اسحب رؤوس المضلع المخصص. الخطوط المضيئة هي محاور التماثل.', drag:'اسحب النقاط لتغيير شكل المضلع.', language:'English', sidesInfo:'في المضلع المنتظم، عدد محاور التماثل يساوي عدد الأضلاع.', axesFound:'محور/محاور تماثل', customTip:'اضغط أضف رأسًا ثم اضغط داخل اللوحة لوضعه. اسحب أي نقطة لتحريكها.', selectLine:'اختر زاوية وإزاحة، ثم اختبر الخط.' }
}
export default function App() {
  const [lang,setLang] = useState('en'), [shape,setShape] = useState('square'), [rotation,setRotation] = useState(0), [custom,setCustom] = useState([{x:-.7,y:-.55},{x:.7,y:-.55},{x:.55,y:.55},{x:-.55,y:.55}])
  const [adding,setAdding] = useState(false), [dragging,setDragging] = useState(null), [lineAngle,setLineAngle] = useState(0), [lineOffset,setLineOffset] = useState(0), [tested,setTested] = useState(null), [folding,setFolding] = useState(false)
  const [qIndex,setQIndex] = useState(0), [selected,setSelected] = useState(null), [score,setScore] = useState(0), [answered,setAnswered] = useState(false)
  const svgRef = useRef(null)
  const t = copy[lang], rtl = lang === 'ar'
  const points = useMemo(() => shape === 'custom' ? custom : shape === 'rectangle' ? regularPoints(4,rotation,true) : regularPoints(presets[shape].sides,rotation), [shape,custom,rotation])
  const axes = useMemo(() => findAxes(points), [points])
  const center = useMemo(() => polygonCentroid(points), [points])
  const lineIsAxis = matchesReflection(points,center,lineAngle*Math.PI/180,lineOffset)
  const toSvg = p => ({x:250+p.x*175,y:190+p.y*145})
  const path = points.map((p,i)=>{const v=toSvg(p);return (i?'L':'M')+v.x+','+v.y}).join(' ')+' Z'
  const lineCoords = (angle,offset=0) => {
    const nx=Math.cos(angle),ny=Math.sin(angle), c={x:center.x+nx*offset,y:center.y+ny*offset}, dx=-ny,dy=nx
    return [toSvg({x:c.x-dx*3,y:c.y-dy*3}),toSvg({x:c.x+dx*3,y:c.y+dy*3})]
  }
  const axesLines = axes.map(a=>lineCoords(a))
  function svgPoint(e) {
    const rect=svgRef.current.getBoundingClientRect(), sx=(e.clientX-rect.left)*500/rect.width, sy=(e.clientY-rect.top)*380/rect.height
    return {x:(sx-250)/175,y:(sy-190)/145}
  }
  function onPointerDown(e,i) { e.currentTarget.setPointerCapture(e.pointerId); setDragging(i) }
  function onPointerMove(e) { if(dragging!==null && shape==='custom') {const p=svgPoint(e);setCustom(old=>old.map((v,i)=>i===dragging?{x:Math.max(-1.2,Math.min(1.2,p.x)),y:Math.max(-1.2,Math.min(1.2,p.y))}:v))} }
  function onCanvasClick(e) { if(adding && shape==='custom' && ['svg','rect'].includes(e.target.tagName)) {setCustom(old=>[...old,svgPoint(e)]);setAdding(false)} }
  function chooseShape(k) {setShape(k);setRotation(0);setTested(null);setFolding(false)}
  function nextQuestion() {if(qIndex<quiz.length-1){setQIndex(qIndex+1);setSelected(null);setAnswered(false)}}
  function answer(i) {if(answered)return;setSelected(i);setAnswered(true);if(i===quiz[qIndex].correct)setScore(s=>s+1)}
  const q=quiz[qIndex]
  const line = lineCoords(lineAngle*Math.PI/180,lineOffset)
  return <main className={rtl?'app rtl':'app'} dir={rtl?'rtl':'ltr'}>
    <header className="topbar"><a className="brand" href="#"><span className="brand-mark">⌁</span><span>POLYGON<span className="brand-light"> LAB</span></span></a><div className="top-actions"><span className="status"><i/> GEOMETRY MODE</span><button className="lang-btn" onClick={()=>setLang(rtl?'en':'ar')}>{t.language}</button></div></header>
    <section className="hero"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"/>{t.kicker}</div><h1>{t.title}<span>.</span></h1><p>{t.subtitle}</p></div><div className="hero-art" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-poly">⬡</div><div className="hero-cross">＋</div></div></section>
    <div className="workspace">
      <section className="panel playground">
        <div className="panel-heading"><div><div className="section-tag">01 / EXPLORE</div><h2>{t.playground}</h2></div><span className="live-pill"><i/> LIVE</span></div>
        <p className="helper">{t.instructions}</p>
        <div className="canvas-wrap">
          <div className="canvas-label">XY / REFLECTION PLANE</div>
          <svg ref={svgRef} viewBox="0 0 500 380" className="geometry" onPointerMove={onPointerMove} onPointerUp={()=>setDragging(null)} onClick={onCanvasClick}>
            <defs><pattern id="grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M 25 0 L 0 0 0 25" fill="none" stroke="#273149" strokeWidth=".7"/></pattern><filter id="glow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
            <rect width="500" height="380" fill="url(#grid)"/><path d="M250 15V365 M20 190H480" stroke="#52617b" strokeWidth="1" strokeDasharray="4 6" opacity=".6"/>
            {axesLines.map((l,i)=><line key={i} x1={l[0].x} y1={l[0].y} x2={l[1].x} y2={l[1].y} stroke="#59e0c0" strokeWidth="2" strokeDasharray="7 5" opacity=".9" filter="url(#glow)"/>)}
            {folding && <path d={path} transform={`translate(${toSvg(center).x*2} 0) scale(-1 1)`} fill="#f2b96b" opacity=".18" stroke="#f2b96b" strokeWidth="2" strokeDasharray="5 5" className="mirror-shape"/>}
            <path d={path} fill="rgba(115,126,255,.17)" stroke="#a5aaff" strokeWidth="3" strokeLinejoin="round" className={folding?'shape-fold':''}/>
            {points.map((p,i)=>{const v=toSvg(p);return <circle key={i} cx={v.x} cy={v.y} r={shape==='custom'?7:4} fill={shape==='custom'?'#f2b96b':'#a5aaff'} stroke="#0c1222" strokeWidth="2" className={shape==='custom'?'vertex draggable':''} onPointerDown={shape==='custom'?(e)=>onPointerDown(e,i):undefined}/>})}
            {lineAngle!==null && <line x1={line[0].x} y1={line[0].y} x2={line[1].x} y2={line[1].y} stroke="#f2b96b" strokeWidth="1.5" strokeDasharray="3 6" opacity=".8"/>}
            <circle cx={toSvg(center).x} cy={toSvg(center).y} r="3" fill="#f2b96b"/>
          </svg>
          <div className="canvas-legend"><span><i className="legend-axis"/> {t.axes}</span><span><i className="legend-line"/> TEST LINE</span></div>
        </div>
        <div className="shape-picker"><div className="control-label">{t.shape}</div><div className="shape-options">{Object.entries(presets).map(([k,v])=><button key={k} onClick={()=>chooseShape(k)} className={shape===k?'shape-choice active':'shape-choice'}><span className="shape-icon">{k==='triangle'?'△':k==='square'?'□':k==='rectangle'?'▭':k==='pentagon'?'⬠':k==='hexagon'?'⬡':'⯃'}</span><span>{v.label}</span></button>)}<button onClick={()=>chooseShape('custom')} className={shape==='custom'?'shape-choice active':'shape-choice'}><span className="shape-icon">✳</span><span>{t.custom}</span></button></div></div>
        {shape==='custom' ? <div className="custom-tools"><span>{t.drag}</span><button className="small-btn" onClick={()=>setAdding(true)}>{t.add}</button><button className="small-btn muted" onClick={()=>setCustom(p=>p.length>3?p.slice(0,-1):p)}>{t.undo}</button>{adding&&<span className="add-hint">{t.customTip}</span>}</div> : <div className="slider-row"><label>{t.rotate} <b>{rotation}°</b></label><input type="range" min="-180" max="180" value={rotation} onChange={e=>setRotation(+e.target.value)}/></div>}
        <div className="axis-result"><div><div className="control-label">{t.axes}</div><div className="axis-count">{axes.length}<small>{t.axesFound}</small></div></div><div className="axis-chips">{axes.length?axes.map((a,i)=><span key={i}>A{i+1} · {Math.round(a*180/Math.PI)}°</span>):<span className="no-axis">{t.none}</span>}</div></div>
        <div className="note">{t.sidesInfo}</div>
      </section>
      <aside className="side-column">
        <section className="panel controls-panel"><div className="section-tag">02 / EXPERIMENT</div><h2>{t.test}</h2><p className="helper">{t.selectLine}</p>
          <div className="slider-row"><label>{t.lineAngle} <b>{lineAngle}°</b></label><input type="range" min="0" max="179" value={lineAngle} onChange={e=>{setLineAngle(+e.target.value);setTested(null)}}/></div>
          <div className="slider-row"><label>{t.lineOffset} <b>{lineOffset.toFixed(2)}</b></label><input type="range" min="-0.8" max="0.8" step=".01" value={lineOffset} onChange={e=>{setLineOffset(+e.target.value);setTested(null)}}/></div>
          <button className="primary-btn full" onClick={()=>setTested(lineIsAxis)}>{t.check} <span>↗</span></button>
          {tested!==null&&<div className={tested?'feedback good':'feedback bad'}>{tested?'✓ '+t.yes:'× '+t.no}</div>}
          <div className="divider"/>
          <div className="fold-row"><div><div className="control-label">VISUAL PROOF</div><strong>{folding?'Reflection preview':'See the fold'}</strong></div><button className="fold-btn" onClick={()=>setFolding(v=>!v)}>{folding?t.stop:t.fold} <span>⤢</span></button></div>
        </section>
        <section className="panel quiz-panel"><div className="quiz-top"><div><div className="section-tag">03 / CHECK YOURSELF</div><h2>{t.quiz}</h2></div><div className="score"><span>{t.score}</span><b>{score}<small>/{quiz.length}</small></b></div></div>
          <div className="progress"><span style={{width:`${((qIndex+(answered?1:0))/quiz.length)*100}%`}}/></div>
          <div className="question-number">QUESTION {String(qIndex+1).padStart(2,'0')} / {quiz.length}</div><h3>{q.q}</h3>
          <div className="answers">{q.a.map((a,i)=><button key={i} disabled={answered} onClick={()=>answer(i)} className={'answer '+(answered&&i===q.correct?'correct':answered&&i===selected?'incorrect':'')}><span>{String.fromCharCode(65+i)}</span>{a}{answered&&i===q.correct&&<b>✓</b>}</button>)}</div>
          {answered&&<div className="quiz-feedback"><strong>{selected===q.correct?'Correct!':'Not quite.'}</strong> {q.why}</div>}
          {answered&&<button className="primary-btn full next-btn" onClick={()=>{if(qIndex===quiz.length-1){setQIndex(0);setScore(0);setSelected(null);setAnswered(false)}else nextQuestion()}}>{qIndex===quiz.length-1?t.reset:'Next question'} <span>→</span></button>}
        </section>
      </aside>
    </div>
    <footer><span>POLYGON SYMMETRY LAB <b>·</b> LEARN BY EXPERIMENTING</span><span>BUILT FOR CURIOUS MINDS <b>✳</b></span></footer>
  </main>
}