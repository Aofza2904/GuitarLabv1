import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Guitar, AudioLines, SlidersHorizontal, BookOpen, Play, Pause, RotateCcw, Mail, Volume2, Music2, ChevronDown } from 'lucide-react';

const NOTES = ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const KEYS = NOTES;
const SCALES = {
 'Major (Ionian)': [0,2,4,5,7,9,11],
 'Natural Minor (Aeolian)': [0,2,3,5,7,8,10],
 'Major Pentatonic': [0,2,4,7,9],
 'Minor Pentatonic': [0,3,5,7,10],
 'Blues': [0,3,5,6,7,10],
 'Dorian': [0,2,3,5,7,9,10],
 'Phrygian': [0,1,3,5,7,8,10],
 'Lydian': [0,2,4,6,7,9,11],
 'Mixolydian': [0,2,4,5,7,9,10],
 'Locrian': [0,1,3,5,6,8,10],
 'Harmonic Minor': [0,2,3,5,7,8,11],
 'Melodic Minor': [0,2,3,5,7,9,11],
 'Whole Tone': [0,2,4,6,8,10],
 'Chromatic': [0,1,2,3,4,5,6,7,8,9,10,11]
};
const STRINGS = [{name:'e',midi:64},{name:'B',midi:59},{name:'G',midi:55},{name:'D',midi:50},{name:'A',midi:45},{name:'E',midi:40}];
const CHORDS = [
 {name:'Major',formula:'1 – 3 – 5',steps:[0,4,7],desc:'เสียงสว่าง มั่นคง'},
 {name:'Minor',formula:'1 – ♭3 – 5',steps:[0,3,7],desc:'เสียงเศร้า นุ่มลึก'},
 {name:'7 (Dominant)',formula:'1 – 3 – 5 – ♭7',steps:[0,4,7,10],desc:'เสียงบลูส์ มีแรงดึง'},
 {name:'Maj7',formula:'1 – 3 – 5 – 7',steps:[0,4,7,11],desc:'เสียงอบอุ่น ละมุน'},
 {name:'m7',formula:'1 – ♭3 – 5 – ♭7',steps:[0,3,7,10],desc:'เสียงนุ่ม ละมุน'},
 {name:'sus4',formula:'1 – 4 – 5',steps:[0,5,7],desc:'เสียงเปิด ค้างรอการคลี่คลาย'},
 {name:'dim',formula:'1 – ♭3 – ♭5',steps:[0,3,6],desc:'เสียงตึงเครียด'}
];
function midiName(m){return NOTES[((m%12)+12)%12]}
function playMidi(midi, duration=.55){
 const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;
 const ctx=new Ctx(); const osc=ctx.createOscillator(); const gain=ctx.createGain();
 osc.type='triangle'; osc.frequency.value=440*Math.pow(2,(midi-69)/12);
 gain.gain.setValueAtTime(.0001,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.18,ctx.currentTime+.015);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+duration);
 osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+duration+.03);osc.onended=()=>ctx.close();
}
export default function App(){
 const [key,setKey]=useState('C'); const [scale,setScale]=useState('Major (Ionian)'); const [frets,setFrets]=useState(24);
 const [tab,setTab]=useState('scale'); const [bpm,setBpm]=useState(90); const [running,setRunning]=useState(false);
 const [chordRoot,setChordRoot]=useState('C'); const [selectedChord,setSelectedChord]=useState('Major');
 const [feedback,setFeedback]=useState(''); const [email,setEmail]=useState(''); const [sent,setSent]=useState(false);
 const timer=useRef(null);
 const root=NOTES.indexOf(key); const intervals=SCALES[scale];
 const scaleNotes=useMemo(()=>new Set(intervals.map(n=>(root+n)%12)),[root,intervals]);
 useEffect(()=>{if(running){timer.current=setInterval(()=>playMidi(69,0.12),60000/bpm)}else clearInterval(timer.current);return()=>clearInterval(timer.current)},[running,bpm]);
 const chord=CHORDS.find(c=>c.name===selectedChord)||CHORDS[0];
 const chordNotes=chord.steps.map(n=>NOTES[(NOTES.indexOf(chordRoot)+n)%12]);
 const nav=[['scale','สเกลกีตาร์',Guitar],['practice','ห้องฝึกซ้อม',AudioLines],['chords','คลังคอร์ด',BookOpen]];
 return <div className="app-shell">
  <header className="topbar"><a className="brand" href="#"><span className="brand-icon"><Guitar size={22}/></span><span>GUITAR<span className="orange">LAB</span><small>LEARN • PLAY • CREATE</small></span></a><div className="top-tag">INTERACTIVE GUITAR STUDIO</div></header>
  <main>
   <section className="hero"><div className="eyebrow"><span className="pulse"/> YOUR GUITAR LEARNING SPACE</div><h1>ปลดล็อกทุก<span className="orange">เสียง</span><br/>บนคอกีตาร์</h1><p>เรียนรู้สเกล คอร์ด และฝึกซ้อมด้วยเครื่องมือแบบอินเทอร์แอ็กทีฟ</p><div className="hero-stats"><span><b>06</b> STRINGS</span><i/><span><b>24</b> FRETS</span><i/><span><b>12</b> KEYS</span></div></section>
   <nav className="tabs">{nav.map(([id,label,Icon])=><button key={id} className={tab===id?'tab active':'tab'} onClick={()=>setTab(id)}><Icon size={17}/>{label}</button>)}</nav>
   {tab==='scale'&&<section className="panel"><div className="section-heading"><div><div className="eyebrow">SCALE EXPLORER</div><h2>สำรวจสเกลกีตาร์</h2><p>เลือกคีย์และสเกลเพื่อดูตำแหน่งโน้ตบนคอกีตาร์</p></div><span className="live-chip">● LIVE VIEW</span></div>
    <div className="controls"><label>KEY / คีย์<select value={key} onChange={e=>setKey(e.target.value)}>{KEYS.map(n=><option key={n}>{n}</option>)}</select></label><label>SCALE / สเกล<select value={scale} onChange={e=>setScale(e.target.value)}>{Object.keys(SCALES).map(n=><option key={n}>{n}</option>)}</select></label><label>FRETS / จำนวนเฟรต<select value={frets} onChange={e=>setFrets(+e.target.value)}>{[12,15,18,21,24].map(n=><option key={n} value={n}>{n} Frets</option>)}</select></label></div>
    <div className="scale-summary"><div><span className="dot root-dot"/> ROOT NOTE <b>{key}</b></div><div><span className="dot scale-dot"/> SCALE NOTES <b>{intervals.map(n=>NOTES[(root+n)%12]).join(' · ')}</b></div></div>
    <div className="fret-wrap"><div className="fret-labels"><div className="string-label">สาย</div>{Array.from({length:frets+1},(_,i)=><span key={i}>{i===0?'OPEN':i}</span>)}</div>
     <div className="fretboard">{STRINGS.map((s,si)=><div className="string-row" key={s.name}><div className="string-name"><span className="string-number">{6-si}</span><span className="string-note">{s.name.toUpperCase()}</span></div>{Array.from({length:frets+1},(_,f)=>{const note=midiName(s.midi+f),isRoot=note===key,isIn=scaleNotes.has(NOTES.indexOf(note));return <button key={f} title={note+' • สาย '+(6-si)+' • เฟรต '+f} className={'fret-cell '+(isRoot?'root-cell':isIn?'note-cell':'')} onClick={()=>playMidi(s.midi+f)}>{isIn?<span className="note-dot">{note}</span>:null}</button>})}</div>)}</div>
    </div><div className="fret-legend"><span><i className="legend-root"/> Root note / โน้ตหลัก</span><span><i className="legend-scale"/> Scale note / โน้ตในสเกล</span><span><Volume2 size={14}/> แตะตำแหน่งเพื่อฟังเสียง</span></div>
    <div className="tip"><Music2 size={18}/><span><b>TIP:</b> ลองเล่นโน้ตตามจุดสีบนคอกีตาร์ เพื่อจดจำตำแหน่งของสเกล {key} {scale}</span></div>
   </section>}
   {tab==='practice'&&<section className="panel practice-panel"><div className="eyebrow">PRACTICE ROOM</div><h2>ห้องฝึกซ้อม</h2><p>ตั้งค่าความเร็วและฝึกเล่นให้ตรงจังหวะ</p><div className="metronome"><div className="beat-ring"><AudioLines size={36}/><strong>{bpm}</strong><small>BPM</small></div><div className="bpm-control"><label>ความเร็วในการฝึก <b>{bpm} BPM</b></label><input type="range" min="40" max="220" value={bpm} onChange={e=>setBpm(+e.target.value)}/><div className="range-labels"><span>40 SLOW</span><span>220 FAST</span></div><div className="practice-actions"><button className="primary-btn" onClick={()=>setRunning(!running)}>{running?<Pause size={17}/>:<Play size={17}/>} {running?'หยุด':'เริ่มฝึก'}</button><button className="ghost-btn" onClick={()=>{setBpm(90);setRunning(false)}}><RotateCcw size={16}/> รีเซ็ต</button></div></div></div><div className="tip"><Volume2 size={18}/> เปิดเสียงอุปกรณ์เพื่อฟังจังหวะเมโทรนอม</div></section>}
   {tab==='chords'&&<section className="panel"><div className="eyebrow">CHORD LIBRARY</div><h2>คลังคอร์ดกีตาร์</h2><p>เรียนรู้สูตรโน้ตและโครงสร้างของคอร์ด</p><div className="controls chord-controls"><label>ROOT / โน้ตหลัก<select value={chordRoot} onChange={e=>setChordRoot(e.target.value)}>{KEYS.map(n=><option key={n}>{n}</option>)}</select></label><label>CHORD TYPE / ประเภท<select value={selectedChord} onChange={e=>setSelectedChord(e.target.value)}>{CHORDS.map(c=><option key={c.name}>{c.name}</option>)}</select></label></div><div className="chord-feature"><div className="chord-symbol">{chordRoot}<span>{selectedChord==='Major'?'':selectedChord==='Minor'?'m':selectedChord==='Maj7'?'maj7':selectedChord==='m7'?'m7':selectedChord==='7'?'7':selectedChord}</span></div><div><div className="eyebrow">CHORD FORMULA</div><h3>{chord.formula}</h3><p>{chord.desc}</p></div></div><h3 className="subheading">โน้ตในคอร์ด {chordRoot} {selectedChord}</h3><div className="chord-notes">{chordNotes.map((n,i)=><button key={i} onClick={()=>playMidi(60+NOTES.indexOf(n))}><b>{n}</b><small>{['ROOT','3RD','5TH','7TH'][i]||'NOTE'}</small></button>)}</div><div className="chord-grid">{CHORDS.map(c=><button key={c.name} className={selectedChord===c.name?'chord-card chosen':'chord-card'} onClick={()=>setSelectedChord(c.name)}><b>{c.name}</b><span>{c.formula}</span></button>)}</div></section>}
   <section className="feedback panel"><div><div className="eyebrow">WE VALUE YOUR VOICE</div><h2>แนะนำ / ติชม</h2><p>ส่งความคิดเห็นเพื่อช่วยพัฒนา Guitar Lab</p></div>{sent?<div className="success">ขอบคุณสำหรับความคิดเห็นครับ ❤️</div>:<form action="https://formsubmit.co/aofzamafia2904@gmail.com" method="POST" onSubmit={()=>setSent(true)}><input type="hidden" name="_subject" value="Guitar Lab - ข้อเสนอแนะ"/><input type="hidden" name="_captcha" value="false"/><textarea required name="message" placeholder="เขียนคำแนะนำหรือแจ้งปัญหาที่นี่..." value={feedback} onChange={e=>setFeedback(e.target.value)}/><div className="feedback-bottom"><input type="email" name="email" placeholder="อีเมลของคุณ (ไม่บังคับ)" value={email} onChange={e=>setEmail(e.target.value)}/><button className="primary-btn" type="submit"><Mail size={16}/> ส่งความคิดเห็น</button></div></form>}</section>
  </main><footer><div className="footer-brand">GUITAR<span className="orange">LAB</span></div><p>ฝึกฝนทุกวัน แล้วเสียงดนตรีจะพาคุณไปไกลกว่าเดิม</p><strong>By. อ๊อฟซ่า</strong><small>© {new Date().getFullYear()} GUITAR LAB. MADE FOR GUITAR LOVERS.</small></footer>
 </div>
}