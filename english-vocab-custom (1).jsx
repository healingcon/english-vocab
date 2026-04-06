import { useState, useEffect, useRef, useCallback } from "react";

// ── 단어 세트 데이터 ──────────────────────────────────────────────────────────
const WORD_SETS = [
  {
    id: "pqr",
    label: "P·Q·R",
    color: "#667eea",
    words: [
      { word:"pen",      korean:"펜",      emoji:"🖊️" },
      { word:"pig",      korean:"돼지",    emoji:"🐷" },
      { word:"pizza",    korean:"피자",    emoji:"🍕" },
      { word:"question", korean:"질문",    emoji:"❓" },
      { word:"queen",    korean:"여왕",    emoji:"👑" },
      { word:"quiet",    korean:"조용한",  emoji:"🤫" },
      { word:"robot",    korean:"로봇",    emoji:"🤖" },
      { word:"ring",     korean:"반지",    emoji:"💍" },
      { word:"rabbit",   korean:"토끼",    emoji:"🐰" },
    ],
  },
  {
    id: "stuv",
    label: "S·T·U·V",
    color: "#e17055",
    words: [
      { word:"sun",      korean:"태양",    emoji:"☀️" },
      { word:"sock",     korean:"양말",    emoji:"🧦" },
      { word:"six",      korean:"여섯",    emoji:"6️⃣" },
      { word:"tiger",    korean:"호랑이",  emoji:"🐯" },
      { word:"tape",     korean:"테이프",  emoji:"🎞️" },
      { word:"tent",     korean:"텐트",    emoji:"⛺" },
      { word:"up",       korean:"위",      emoji:"⬆️" },
      { word:"under",    korean:"아래",    emoji:"⬇️" },
      { word:"umbrella", korean:"우산",    emoji:"☂️" },
      { word:"van",      korean:"밴",      emoji:"🚐" },
      { word:"vase",     korean:"꽃병",    emoji:"🏺" },
      { word:"violin",   korean:"바이올린",emoji:"🎻" },
    ],
  },
];

const palette = [
  { bg:"#FF6B6B", shadow:"#c0392b" }, { bg:"#4ECDC4", shadow:"#16a085" },
  { bg:"#45B7D1", shadow:"#2980b9" }, { bg:"#96CEB4", shadow:"#27ae60" },
  { bg:"#FFEAA7", shadow:"#f39c12" }, { bg:"#DDA0DD", shadow:"#8e44ad" },
  { bg:"#F0A500", shadow:"#d35400" }, { bg:"#A8E6CF", shadow:"#1abc9c" },
  { bg:"#FF8C94", shadow:"#c0392b" },
];

function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5); }

function speak(text) {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US"; u.rate = 0.8; u.pitch = 1.1;
    window.speechSynthesis.speak(u);
  }
}

const btn = (color, extra = {}) => ({
  background: color, border: "none", borderRadius: 16,
  padding: "12px 22px", color: "#fff", fontSize: 16, fontWeight: 800,
  cursor: "pointer", boxShadow: "0 4px 0 rgba(0,0,0,0.22)",
  fontFamily: "'Nunito', Arial, sans-serif", transition: "transform 0.1s", ...extra,
});

// ── 공통 사운드 ───────────────────────────────────────────────────────────────
function playCheerSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [523,659,784,1047].forEach((freq, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.type = "sine"; o.frequency.value = freq;
      const t = ctx.currentTime + i * 0.12;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.35, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      o.start(t); o.stop(t + 0.25);
    });
    [0.55,0.65,0.72,0.80,0.86].forEach(offset => {
      const bufSize = ctx.sampleRate * 0.06;
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let j = 0; j < bufSize; j++) data[j] = (Math.random()*2-1)*0.4;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const g = ctx.createGain();
      src.connect(g); g.connect(ctx.destination);
      const t = ctx.currentTime + offset;
      g.gain.setValueAtTime(0.5, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
      src.start(t); src.stop(t + 0.07);
    });
  } catch(e) {}
}

// ── FLASHCARD ────────────────────────────────────────────────────────────────
function FlashcardMode({ onBack, words }) {
  const [deck] = useState(() => shuffle(words));
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [stars, setStars] = useState(0);
  const cur = deck[idx];
  const col = palette[idx % palette.length];
  const next = () => { setFlipped(false); setTimeout(() => setIdx(i => (i+1) % deck.length), 200); };
  const prev = () => { setFlipped(false); setTimeout(() => setIdx(i => (i-1+deck.length) % deck.length), 200); };
  useEffect(() => { speak(cur.word); }, [idx]);
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:22, padding:24 }}>
      <div style={{ display:"flex", justifyContent:"space-between", width:"100%", maxWidth:400 }}>
        <button onClick={onBack} style={btn("#7f8c8d")}>← 뒤로</button>
        <span style={{ fontSize:18, fontWeight:700, color:"#2c3e50" }}>⭐ {stars}점</span>
      </div>
      <div style={{ fontSize:14, color:"#888", fontWeight:600 }}>{idx+1} / {deck.length}</div>
      <div onClick={() => { setFlipped(f=>!f); speak(cur.word); }} style={{
        width:320, height:260, background: flipped ? "#fff" : col.bg,
        borderRadius:28, boxShadow:`0 8px 0 ${col.shadow}, 0 12px 24px rgba(0,0,0,0.15)`,
        display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
        cursor:"pointer", transition:"all 0.3s",
        border:`4px solid ${flipped ? col.bg : "transparent"}`, userSelect:"none",
      }}>
        <div style={{ fontSize:86 }}>{cur.emoji}</div>
        {flipped ? (
          <div style={{ textAlign:"center" }}>
            <div style={{ fontSize:34, fontWeight:900, color:col.bg, fontFamily:"'Nunito',Arial,sans-serif" }}>{cur.word}</div>
            <div style={{ fontSize:22, color:"#555", marginTop:6 }}>{cur.korean}</div>
          </div>
        ) : (
          <div style={{ fontSize:17, color:"#fff", fontWeight:700, marginTop:8, opacity:0.9 }}>눌러서 확인! 👆</div>
        )}
      </div>
      <div style={{ display:"flex", gap:12 }}>
        <button onClick={prev} style={btn("#95a5a6")}>◀ 이전</button>
        <button onClick={() => { setStars(s=>s+1); next(); }} style={btn("#27ae60")}>⭐ 알아요!</button>
        <button onClick={next} style={btn("#e74c3c")}>다음 ▶</button>
      </div>
      <button onClick={() => speak(cur.word)} style={{ ...btn("#3498db"), fontSize:18 }}>🔊 듣기</button>
    </div>
  );
}

// ── QUIZ ──────────────────────────────────────────────────────────────────────
function QuizMode({ onBack, words }) {
  const [score, setScore] = useState(0);
  const [qNum, setQNum] = useState(0);
  const [answered, setAnswered] = useState(null);
  const [question, setQuestion] = useState(null);
  const [done, setDone] = useState(false);
  const total = words.length;
  const makeQ = useCallback(() => {
    const correct = words[Math.floor(Math.random() * words.length)];
    const others = shuffle(words.filter(w => w.word !== correct.word)).slice(0,3);
    setQuestion({ correct, choices: shuffle([correct, ...others]) });
    setAnswered(null);
    speak(correct.word);
  }, []);
  useEffect(() => { makeQ(); }, []);
  const pick = (w) => {
    if (answered) return;
    const ok = w.word === question.correct.word;
    setAnswered(ok ? "correct" : "wrong");
    if (ok) setScore(s => s+1);
    setTimeout(() => { if (qNum+1 >= total) setDone(true); else { setQNum(q=>q+1); makeQ(); } }, 1300);
  };
  if (done) return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:20, padding:40 }}>
      <div style={{ fontSize:80 }}>{score>=8?"🏆":score>=5?"🎉":"💪"}</div>
      <div style={{ fontSize:30, fontWeight:900, color:"#2c3e50", fontFamily:"'Nunito',Arial,sans-serif" }}>
        {score>=8?"완벽해요!":score>=5?"잘했어요!":"다시 해봐요!"}
      </div>
      <div style={{ fontSize:24, color:"#555" }}>점수: {score} / {total}</div>
      <div style={{ display:"flex", gap:12 }}>
        <button onClick={() => { setScore(0); setQNum(0); setDone(false); makeQ(); }} style={btn("#27ae60")}>🔄 다시하기</button>
        <button onClick={onBack} style={btn("#7f8c8d")}>← 메뉴</button>
      </div>
    </div>
  );
  if (!question) return null;
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:20, padding:24 }}>
      <div style={{ display:"flex", justifyContent:"space-between", width:"100%", maxWidth:400 }}>
        <button onClick={onBack} style={btn("#7f8c8d")}>← 뒤로</button>
        <span style={{ fontSize:16, fontWeight:700, color:"#2c3e50" }}>{qNum+1}/{total} ⭐{score}</span>
      </div>
      <div style={{ background:"linear-gradient(135deg,#667eea,#764ba2)", borderRadius:24, padding:"28px 40px", textAlign:"center", boxShadow:"0 6px 0 #4a0080,0 10px 20px rgba(0,0,0,0.2)", width:"100%", maxWidth:360 }}>
        <div style={{ fontSize:80 }}>{question.correct.emoji}</div>
        <div style={{ fontSize:17, color:"#fff", fontWeight:700, marginTop:8 }}>이 단어는 무엇일까요?</div>
        <button onClick={() => speak(question.correct.word)} style={{ marginTop:10, background:"rgba(255,255,255,0.25)", border:"none", borderRadius:12, padding:"6px 16px", color:"#fff", fontSize:16, cursor:"pointer" }}>🔊 듣기</button>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, width:"100%", maxWidth:360 }}>
        {question.choices.map((c, i) => {
          const isCorrect = c.word === question.correct.word;
          return (
            <button key={c.word} onClick={() => pick(c)} style={{
              background: answered ? (isCorrect?"#27ae60":"#bdc3c7") : palette[i].bg,
              border:"none", borderRadius:18, padding:"18px 10px", fontSize:18, fontWeight:800, color:"#fff",
              cursor: answered?"default":"pointer", boxShadow:`0 5px 0 ${answered?"#777":palette[i].shadow}`,
              transition:"all 0.2s", fontFamily:"'Nunito',Arial,sans-serif",
            }}>{c.word}</button>
          );
        })}
      </div>
      {answered && <div style={{ fontSize:26 }}>{answered==="correct"?"⭐ 정답이에요!":`❌ 정답은 ${question.correct.word}!`}</div>}
    </div>
  );
}

// ── TOUCH KEYBOARD ────────────────────────────────────────────────────────────
const KB_ROWS = [
  ["q","w","e","r","t","y","u","i","o","p"],
  ["a","s","d","f","g","h","j","k","l"],
  ["z","x","c","v","b","n","m","⌫"],
];
function TouchKeyboard({ onKey, disabled }) {
  return (
    <div style={{ width:"100%", maxWidth:400, padding:"0 4px" }}>
      {KB_ROWS.map((row, ri) => (
        <div key={ri} style={{ display:"flex", justifyContent:"center", gap:5, marginBottom:6 }}>
          {row.map(k => {
            const isDel = k === "⌫";
            return (
              <button key={k} onPointerDown={e => { e.preventDefault(); if (!disabled) onKey(k); }} style={{
                width: isDel?52:34, height:44, borderRadius:10, border:"none",
                background: isDel?"#e74c3c":"#fff", color: isDel?"#fff":"#2c3e50",
                fontSize: isDel?18:17, fontWeight:800, cursor: disabled?"default":"pointer",
                boxShadow:"0 4px 0 rgba(0,0,0,0.18)", fontFamily:"'Nunito',Arial,sans-serif",
                userSelect:"none", WebkitUserSelect:"none", touchAction:"manipulation",
                opacity: disabled?0.5:1, flexShrink:0,
              }}>{k}</button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

// ── SPELLING ─────────────────────────────────────────────────────────────────
function SpellingMode({ onBack, words }) {
  const [current, setCurrent] = useState(() => words[Math.floor(Math.random()*words.length)]);
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  const [score, setScore] = useState(0);
  const [shake, setShake] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const next = () => { setCurrent(words[Math.floor(Math.random()*words.length)]); setInput(""); setResult(null); setShowConfetti(false); };
  const check = () => {
    if (!input) return;
    const ok = input === current.word;
    setResult(ok?"correct":"wrong");
    if (ok) { setScore(s=>s+1); playCheerSound(); setShowConfetti(true); }
    else { setShake(true); setTimeout(() => setShake(false), 500); }
  };
  const handleKey = (k) => {
    if (result) return;
    if (k === "⌫") setInput(i => i.slice(0,-1));
    else if (input.length < 12) setInput(i => i+k);
  };
  useEffect(() => { speak(current.word); }, [current]);
  const blanks = current.word.split("").map((ch,i) => ({ ch, typed: input[i] }));
  const confettiItems = showConfetti ? Array.from({length:18},(_,i) => ({
    id:i, left:Math.random()*100, delay:Math.random()*0.4,
    color:["#FF6B6B","#4ECDC4","#FFEAA7","#DDA0DD","#45B7D1","#F0A500"][i%6], size:8+Math.random()*8,
  })) : [];
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:14, padding:"20px 16px", position:"relative", overflow:"hidden" }}>
      <style>{`
        @keyframes shake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-8px)} 40%{transform:translateX(8px)} 60%{transform:translateX(-6px)} 80%{transform:translateX(6px)} }
        @keyframes confettiFall { 0%{transform:translateY(-20px) rotate(0deg);opacity:1} 100%{transform:translateY(400px) rotate(720deg);opacity:0} }
      `}</style>
      {confettiItems.map(c => (
        <div key={c.id} style={{ position:"fixed", top:0, left:`${c.left}%`, width:c.size, height:c.size, background:c.color, borderRadius:2, animation:`confettiFall 1.2s ease-in ${c.delay}s forwards`, pointerEvents:"none", zIndex:999 }}/>
      ))}
      <div style={{ display:"flex", justifyContent:"space-between", width:"100%", maxWidth:400 }}>
        <button onClick={onBack} style={btn("#7f8c8d")}>← 뒤로</button>
        <span style={{ fontSize:16, fontWeight:700, color:"#2c3e50" }}>⭐ {score}점</span>
      </div>
      <div style={{ background:"linear-gradient(135deg,#f093fb,#f5576c)", borderRadius:22, padding:"18px 30px", textAlign:"center", boxShadow:"0 6px 0 #c0392b,0 8px 16px rgba(0,0,0,0.15)", width:"100%", maxWidth:360 }}>
        <div style={{ fontSize:70 }}>{current.emoji}</div>
        <div style={{ fontSize:20, color:"#fff", fontWeight:700 }}>{current.korean}</div>
        <button onClick={() => speak(current.word)} style={{ marginTop:10, background:"rgba(255,255,255,0.3)", border:"none", borderRadius:12, padding:"6px 18px", color:"#fff", fontSize:16, cursor:"pointer", fontWeight:700 }}>🔊 듣기</button>
      </div>
      <div style={{ display:"flex", gap:8, justifyContent:"center", flexWrap:"wrap", animation: shake?"shake 0.5s ease":"none" }}>
        {blanks.map((b,i) => (
          <div key={i} style={{
            width:42, height:50, borderRadius:10,
            border:`3px solid ${result==="correct"?"#27ae60":result==="wrong"&&b.typed&&b.typed!==b.ch?"#e74c3c":b.typed?"#667eea":"#ddd"}`,
            background: result==="correct"?"#eafaf1":result==="wrong"&&b.typed&&b.typed!==b.ch?"#fdedec":"#fff",
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:24, fontWeight:900, fontFamily:"Arial,'Helvetica Neue',sans-serif",
            color: result==="correct"?"#27ae60":"#2c3e50", transition:"all 0.2s",
          }}>{b.typed||""}</div>
        ))}
      </div>
      {result==="wrong" && <div style={{ fontSize:16, color:"#e74c3c", fontWeight:700, textAlign:"center" }}>정답은 <span style={{ fontSize:22, fontFamily:"'Nunito',Arial,sans-serif" }}>{current.word}</span> 이에요!</div>}
      {!result ? (
        <button onClick={check} style={{ ...btn("#e74c3c"), fontSize:18, padding:"12px 36px" }}>확인하기 ✏️</button>
      ) : (
        <div style={{ display:"flex", gap:12, alignItems:"center" }}>
          <div style={{ fontSize:22 }}>{result==="correct"?"🎉 정답!":"💪 화이팅!"}</div>
          <button onClick={next} style={{ ...btn("#3498db"), fontSize:17 }}>다음 →</button>
        </div>
      )}
      <TouchKeyboard onKey={handleKey} disabled={!!result} />
    </div>
  );
}

// ── BROWSE ────────────────────────────────────────────────────────────────────
function BrowseMode({ onBack, words }) {
  return (
    <div style={{ padding:20 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <button onClick={onBack} style={btn("#7f8c8d")}>← 뒤로</button>
        <span style={{ fontSize:18, fontWeight:700 }}>📚 단어장 ({words.length}개)</span>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
        {words.map((w,i) => (
          <div key={w.word} onClick={() => speak(w.word)} style={{
            background: palette[i%palette.length].bg, borderRadius:22, padding:"20px 12px", textAlign:"center",
            boxShadow:`0 5px 0 ${palette[i%palette.length].shadow}`, cursor:"pointer",
          }}>
            <div style={{ fontSize:46 }}>{w.emoji}</div>
            <div style={{ fontSize:20, fontWeight:900, color:"#fff", fontFamily:"'Nunito',Arial,sans-serif" }}>{w.word}</div>
            <div style={{ fontSize:14, color:"rgba(255,255,255,0.9)", fontWeight:700, marginTop:4 }}>{w.korean}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// ── 🐛 뱀 게임 ──────────────────────────────────────────────────────────────
// ══════════════════════════════════════════════════════════════════════════════
const COLS = 14, ROWS = 16, CELL = 26;
const ALL_LETTERS = "abcdefghijklmnopqrstuvwxyz";
const HINT_COST = 20;

function randomCell(exclude=[]) {
  const ex = new Set(exclude.map(e=>`${e.x},${e.y}`));
  const free=[];
  for(let y=0;y<ROWS;y++) for(let x=0;x<COLS;x++) if(!ex.has(`${x},${y}`)) free.push({x,y});
  if(!free.length) return {x:0,y:0};
  return free[Math.floor(Math.random()*free.length)];
}
function pickSnakeWord() { return SNAKE_WORDS[Math.floor(Math.random()*SNAKE_WORDS.length)]; }
function buildBoard(english, snake) {
  const occupied=[...snake], letters=[];
  english.split("").forEach((ch,i) => {
    const pos=randomCell([...occupied,...letters]);
    letters.push({x:pos.x,y:pos.y,ch,idx:i,isTarget:true});
    occupied.push(pos);
  });
  const decoyCount=Math.min(10,COLS*ROWS-occupied.length-2);
  for(let i=0;i<decoyCount;i++){
    const wrong=ALL_LETTERS.split("").filter(l=>!english.includes(l));
    const ch=wrong[Math.floor(Math.random()*wrong.length)];
    const pos=randomCell([...occupied,...letters]);
    letters.push({x:pos.x,y:pos.y,ch,isTarget:false});
    occupied.push(pos);
  }
  return letters;
}
const SDIR={UP:{x:0,y:-1},DOWN:{x:0,y:1},LEFT:{x:-1,y:0},RIGHT:{x:1,y:0}};
const OPP={UP:"DOWN",DOWN:"UP",LEFT:"RIGHT",RIGHT:"LEFT"};
function sTone(freq,dur=0.1,type="sine"){try{const ctx=new(window.AudioContext||window.webkitAudioContext)();const o=ctx.createOscillator(),g=ctx.createGain();o.connect(g);g.connect(ctx.destination);o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(0.3,ctx.currentTime);g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+dur);o.start(ctx.currentTime);o.stop(ctx.currentTime+dur);}catch(e){}}
function sCheer(){try{const ctx=new(window.AudioContext||window.webkitAudioContext)();[523,659,784,1047].forEach((freq,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.connect(g);g.connect(ctx.destination);o.type="sine";o.frequency.value=freq;const t=ctx.currentTime+i*0.1;g.gain.setValueAtTime(0.3,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.2);o.start(t);o.stop(t+0.2);});}catch(e){}}
function sFail(){try{const ctx=new(window.AudioContext||window.webkitAudioContext)();[300,200,150].forEach((freq,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.connect(g);g.connect(ctx.destination);o.type="sawtooth";o.frequency.value=freq;const t=ctx.currentTime+i*0.15;g.gain.setValueAtTime(0.3,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.15);o.start(t);o.stop(t+0.15);});}catch(e){}}
function sHint(){try{const ctx=new(window.AudioContext||window.webkitAudioContext)();[400,300].forEach((freq,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.connect(g);g.connect(ctx.destination);o.type="sine";o.frequency.value=freq;const t=ctx.currentTime+i*0.12;g.gain.setValueAtTime(0.2,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.15);o.start(t);o.stop(t+0.15);});}catch(e){}}

function DPadBtn({ onClick, children }) {
  return (
    <button onPointerDown={e=>{e.preventDefault();onClick();}} style={{
      width:54,height:54,borderRadius:12,background:"#1a2634",border:"2px solid #2c3e50",
      color:"#4ECDC4",fontSize:22,fontWeight:900,cursor:"pointer",boxShadow:"0 4px 0 #0a1520",
      display:"flex",alignItems:"center",justifyContent:"center",
      WebkitUserSelect:"none",touchAction:"manipulation",
    }}>{children}</button>
  );
}

function SnakeGame({ onBack, words }) {
  const SNAKE_WORDS = words.map(w => ({ korean: w.korean, english: w.word }));
  function pickSnakeWord() { return SNAKE_WORDS[Math.floor(Math.random()*SNAKE_WORDS.length)]; }
  const [phase, setPhase] = useState("start");
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [wordObj, setWordObj] = useState(() => pickSnakeWord());
  const [showHint, setShowHint] = useState(false);
  const [nextIdx, setNextIdx] = useState(0);
  const [snake, setSnake] = useState([{x:7,y:8},{x:6,y:8},{x:5,y:8}]);
  const [dir, setDir] = useState("RIGHT");
  const [letters, setLetters] = useState([]);
  const [energy, setEnergy] = useState(100);
  const [flashCell, setFlashCell] = useState(null);
  const [shakeHead, setShakeHead] = useState(false);
  const [confetti, setConfetti] = useState([]);

  const dirRef=useRef("RIGHT"), snakeRef=useRef(snake), lettersRef=useRef(letters);
  const nextIdxRef=useRef(0), wordObjRef=useRef(wordObj), energyRef=useRef(100);
  const phaseRef=useRef("start"), showHintRef=useRef(false);

  useEffect(()=>{snakeRef.current=snake;},[snake]);
  useEffect(()=>{lettersRef.current=letters;},[letters]);
  useEffect(()=>{nextIdxRef.current=nextIdx;},[nextIdx]);
  useEffect(()=>{wordObjRef.current=wordObj;},[wordObj]);
  useEffect(()=>{energyRef.current=energy;},[energy]);
  useEffect(()=>{phaseRef.current=phase;},[phase]);
  useEffect(()=>{showHintRef.current=showHint;},[showHint]);

  const initGame = useCallback((nw) => {
    const w=nw||pickSnakeWord();
    const s=[{x:7,y:8},{x:6,y:8},{x:5,y:8}];
    setSnake(s);snakeRef.current=s;
    setDir("RIGHT");dirRef.current="RIGHT";
    setWordObj(w);wordObjRef.current=w;
    setShowHint(false);showHintRef.current=false;
    setNextIdx(0);nextIdxRef.current=0;
    setEnergy(100);energyRef.current=100;
    const nl=buildBoard(w.english,s);
    setLetters(nl);lettersRef.current=nl;
    setFlashCell(null);
  },[]);

  const startGame=()=>{setScore(0);initGame();setPhase("playing");phaseRef.current="playing";};

  const useHint=useCallback(()=>{
    if(phaseRef.current!=="playing"||showHintRef.current) return;
    const ne=Math.max(0,energyRef.current-HINT_COST);
    setEnergy(ne);energyRef.current=ne;
    setShowHint(true);showHintRef.current=true;
    sHint();
    if(ne<=0){sFail();setPhase("gameover");phaseRef.current="gameover";}
  },[]);

  const step=useCallback((nd)=>{
    if(phaseRef.current!=="playing") return;
    if(OPP[nd]===dirRef.current) return;
    dirRef.current=nd; setDir(nd);
    const head=snakeRef.current[0], d=SDIR[nd];
    const nh={x:head.x+d.x,y:head.y+d.y};
    if(nh.x<0||nh.x>=COLS||nh.y<0||nh.y>=ROWS){sFail();setHighScore(h=>Math.max(h,score));setPhase("gameover");phaseRef.current="gameover";return;}
    if(snakeRef.current.some(s=>s.x===nh.x&&s.y===nh.y)){sFail();setPhase("gameover");phaseRef.current="gameover";return;}
    const hit=lettersRef.current.find(l=>l.x===nh.x&&l.y===nh.y);
    let ns, nl=lettersRef.current, ate=false;
    if(hit){
      const ei=nextIdxRef.current, ec=wordObjRef.current.english[ei];
      if(hit.isTarget&&hit.ch===ec){
        ate=true; sTone(500+ei*80);
        ns=[nh,...snakeRef.current];
        nl=lettersRef.current.filter(l=>!(l.x===nh.x&&l.y===nh.y));
        setFlashCell({x:nh.x,y:nh.y,color:"#27ae60"}); setTimeout(()=>setFlashCell(null),300);
        const ni=ei+1;
        if(ni>=wordObjRef.current.english.length){
          sCheer();
          setScore(s=>{const ns2=s+wordObjRef.current.english.length*10;setHighScore(h=>Math.max(h,ns2));return ns2;});
          setEnergy(e=>Math.min(100,e+30));energyRef.current=Math.min(100,energyRef.current+30);
          setConfetti(Array.from({length:16},(_,i)=>({id:Date.now()+i,left:Math.random()*100,delay:Math.random()*0.3,color:["#FF6B6B","#4ECDC4","#FFEAA7","#DDA0DD","#45B7D1"][i%5],size:8+Math.random()*8})));
          setTimeout(()=>setConfetti([]),1500);
          const nw=pickSnakeWord();setWordObj(nw);wordObjRef.current=nw;
          setShowHint(false);showHintRef.current=false;
          setNextIdx(0);nextIdxRef.current=0;
          nl=buildBoard(nw.english,ns);setLetters(nl);lettersRef.current=nl;
        } else { setNextIdx(ni);nextIdxRef.current=ni; }
      } else {
        sTone(150,0.3,"sawtooth");
        setFlashCell({x:nh.x,y:nh.y,color:"#e74c3c"});setShakeHead(true);
        setTimeout(()=>{setFlashCell(null);setShakeHead(false);},400);
        ns=[nh,...snakeRef.current.slice(0,-1)];
        const ne=Math.max(0,energyRef.current-25);setEnergy(ne);energyRef.current=ne;
        if(ne<=0){sFail();setTimeout(()=>{setPhase("gameover");phaseRef.current="gameover";},400);}
      }
    } else { ns=[nh,...snakeRef.current.slice(0,-1)]; }
    setSnake(ns);snakeRef.current=ns;
    if(!ate) setLetters(nl);
  },[]);

  useEffect(()=>{
    const h=e=>{const m={ArrowUp:"UP",ArrowDown:"DOWN",ArrowLeft:"LEFT",ArrowRight:"RIGHT"};if(m[e.key]){e.preventDefault();step(m[e.key]);}};
    window.addEventListener("keydown",h);return()=>window.removeEventListener("keydown",h);
  },[step]);

  const ec=energy>60?"#27ae60":energy>30?"#f39c12":"#e74c3c";

  return (
    <div style={{ minHeight:"100vh", background:"#0f1923", display:"flex", flexDirection:"column", alignItems:"center", fontFamily:"'Nunito',Arial,sans-serif", userSelect:"none", WebkitUserSelect:"none", padding:"12px 8px 20px" }}>
      <style>{`@keyframes confettiFall{0%{transform:translateY(-10px) rotate(0deg);opacity:1}100%{transform:translateY(500px) rotate(720deg);opacity:0}}@keyframes snakeShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}`}</style>

      {confetti.map(c=>(
        <div key={c.id} style={{position:"fixed",top:0,left:`${c.left}%`,width:c.size,height:c.size,background:c.color,borderRadius:2,animation:`confettiFall 1.4s ease-in ${c.delay}s forwards`,pointerEvents:"none",zIndex:999}}/>
      ))}

      {/* 뒤로 + 점수 */}
      <div style={{width:"100%",maxWidth:COLS*CELL+8,marginBottom:8}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
          <button onClick={onBack} style={{background:"#2c3e50",border:"none",borderRadius:12,padding:"8px 16px",color:"#aaa",fontSize:14,fontWeight:800,cursor:"pointer"}}>← 뒤로</button>
          <span style={{color:"#FFD700",fontWeight:900,fontSize:15}}>⭐ {score}</span>
          <span style={{color:"#888",fontSize:13,fontWeight:700}}>최고 {highScore}</span>
        </div>

        {phase==="playing" && (
          <div style={{background:"#1a2634",borderRadius:14,padding:"10px 12px",marginBottom:8}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <span style={{color:"#aaa",fontSize:11,fontWeight:700}}>단어</span>
                <span style={{fontSize:22,fontWeight:900,color:"#fff",background:"#2c3e50",borderRadius:8,padding:"3px 14px"}}>{wordObj.korean}</span>
              </div>
              <button onPointerDown={e=>{e.preventDefault();useHint();}} style={{background:showHint?"#3a3a3a":"#e67e22",border:"none",borderRadius:10,padding:"6px 12px",fontSize:12,fontWeight:900,color:showHint?"#888":"#fff",cursor:showHint?"default":"pointer",boxShadow:showHint?"none":"0 3px 0 #d35400",touchAction:"manipulation",whiteSpace:"nowrap",transition:"all 0.2s"}}>
                {showHint?"✅ 힌트 사용됨":`💡 힌트 (-${HINT_COST}%)`}
              </button>
            </div>
            <div style={{display:"flex",justifyContent:"center",gap:5,flexWrap:"wrap"}}>
              {wordObj.english.split("").map((ch,i)=>{
                const done=i<nextIdx, cur=i===nextIdx;
                return <div key={i} style={{width:32,height:36,borderRadius:7,background:done?"#27ae60":cur?"#FFD700":"#2c3e50",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,fontWeight:900,color:done?"#fff":cur?"#1a1a1a":"#4a5568",boxShadow:cur?"0 0 10px rgba(255,215,0,0.6)":"none",border:cur?"2px solid #FFD700":"2px solid transparent",transition:"all 0.25s"}}>{(showHint||done)?ch:"?"}</div>;
              })}
            </div>
          </div>
        )}

        {phase==="playing" && (
          <div style={{marginBottom:4}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
              <span style={{color:"#aaa",fontSize:11,fontWeight:700}}>⚡ 에너지</span>
              <span style={{color:ec,fontSize:11,fontWeight:900}}>{Math.round(energy)}%</span>
            </div>
            <div style={{background:"#0f1923",borderRadius:8,height:10,overflow:"hidden"}}>
              <div style={{height:"100%",borderRadius:8,width:`${energy}%`,background:ec,transition:"width 0.3s,background 0.3s"}}/>
            </div>
          </div>
        )}
      </div>

      {/* 보드 */}
      <div style={{position:"relative",width:COLS*CELL,height:ROWS*CELL,background:"#1a2634",borderRadius:12,border:"2px solid #2c3e50",overflow:"hidden",boxShadow:"0 0 30px rgba(0,0,0,0.6)"}}>
        {Array.from({length:ROWS}).map((_,r)=>Array.from({length:COLS}).map((_,c)=>(
          <div key={`${c},${r}`} style={{position:"absolute",left:c*CELL,top:r*CELL,width:CELL,height:CELL,borderRight:"1px solid #1e2d3d",borderBottom:"1px solid #1e2d3d"}}/>
        )))}

        {letters.map((l,i)=>(
          <div key={i} style={{position:"absolute",left:l.x*CELL+1,top:l.y*CELL+1,width:CELL-2,height:CELL-2,borderRadius:6,background:"rgba(255,255,255,0.07)",border:"1.5px solid rgba(255,255,255,0.15)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,fontWeight:900,color:"#c8d6e5",fontFamily:"'Nunito',Arial,sans-serif"}}>{l.ch}</div>
        ))}

        {flashCell&&<div style={{position:"absolute",left:flashCell.x*CELL,top:flashCell.y*CELL,width:CELL,height:CELL,background:flashCell.color,opacity:0.7,borderRadius:4,pointerEvents:"none"}}/>}

        {snake.map((s,i)=>{
          const ih=i===0;
          return <div key={i} style={{position:"absolute",left:s.x*CELL+2,top:s.y*CELL+2,width:CELL-4,height:CELL-4,borderRadius:ih?8:5,background:ih?"#4ECDC4":`hsl(${160+i*3},70%,${55-i*1.5}%)`,boxShadow:ih?"0 0 8px rgba(78,205,196,0.8)":"none",display:ih?"flex":"block",alignItems:"center",justifyContent:"center",animation:ih&&shakeHead?"snakeShake 0.3s ease":"none",zIndex:10-i}}>
            {ih&&<div style={{fontSize:10,display:"flex",gap:3,transform:dir==="UP"?"rotate(-90deg)":dir==="DOWN"?"rotate(90deg)":dir==="LEFT"?"rotate(180deg)":"none"}}>
              <span style={{width:4,height:4,borderRadius:"50%",background:"#0f1923"}}/><span style={{width:4,height:4,borderRadius:"50%",background:"#0f1923"}}/>
            </div>}
          </div>;
        })}

        {phase==="start"&&<div style={{position:"absolute",inset:0,background:"rgba(15,25,35,0.93)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:14,borderRadius:12}}>
          <div style={{fontSize:46}}>🐛</div>
          <div style={{fontSize:22,fontWeight:900,color:"#4ECDC4"}}>단어 뱀 게임</div>
          <div style={{fontSize:13,color:"#aaa",textAlign:"center",maxWidth:220,lineHeight:1.9}}>한글 단어를 보고 영어 철자를<br/><span style={{color:"#FFD700"}}>순서대로</span> 먹어요!<br/>모르면 <span style={{color:"#e67e22"}}>💡 힌트</span>를 눌러서<br/>영어를 확인하세요<br/><span style={{fontSize:11,color:"#555"}}>(에너지 -{HINT_COST}% 소모)</span></div>
          <button onClick={startGame} style={{background:"#4ECDC4",border:"none",borderRadius:16,padding:"14px 36px",fontSize:18,fontWeight:900,color:"#0f1923",cursor:"pointer",boxShadow:"0 4px 0 #16a085"}}>게임 시작!</button>
        </div>}

        {phase==="gameover"&&<div style={{position:"absolute",inset:0,background:"rgba(15,25,35,0.94)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:12,borderRadius:12}}>
          <div style={{fontSize:44}}>💀</div>
          <div style={{fontSize:22,fontWeight:900,color:"#e74c3c"}}>게임 오버!</div>
          <div style={{fontSize:28,fontWeight:900,color:"#FFD700"}}>⭐ {score}점</div>
          {score>0&&score>=highScore&&<div style={{fontSize:14,color:"#4ECDC4",fontWeight:700}}>🏆 최고 기록!</div>}
          <button onClick={startGame} style={{background:"#e74c3c",border:"none",borderRadius:16,padding:"12px 32px",fontSize:17,fontWeight:900,color:"#fff",cursor:"pointer",boxShadow:"0 4px 0 #c0392b",marginTop:4}}>다시하기 🔄</button>
        </div>}
      </div>

      {phase==="playing"&&<div style={{marginTop:18,display:"flex",flexDirection:"column",alignItems:"center",gap:6}}>
        <DPadBtn onClick={()=>step("UP")}>▲</DPadBtn>
        <div style={{display:"flex",gap:6}}>
          <DPadBtn onClick={()=>step("LEFT")}>◀</DPadBtn>
          <div style={{width:54,height:54}}/>
          <DPadBtn onClick={()=>step("RIGHT")}>▶</DPadBtn>
        </div>
        <DPadBtn onClick={()=>step("DOWN")}>▼</DPadBtn>
      </div>}
    </div>
  );
}

// ── HOME & APP ────────────────────────────────────────────────────────────────
const menu = [
  { id:"flashcard", emoji:"🃏", label:"플래시카드", desc:"카드 뒤집어 외우기", bg:"#FF6B6B", sh:"#c0392b" },
  { id:"quiz",      emoji:"🎯", label:"퀴즈 게임",  desc:"맞는 단어 고르기",  bg:"#4ECDC4", sh:"#16a085" },
  { id:"spelling",  emoji:"✏️", label:"철자 쓰기",  desc:"듣고 직접 써보기",  bg:"#F0A500", sh:"#d35400" },
  { id:"browse",    emoji:"📚", label:"단어장",     desc:"모든 단어 한눈에",   bg:"#DDA0DD", sh:"#8e44ad" },
  { id:"snake",     emoji:"🐛", label:"뱀 게임",    desc:"글자 먹으며 단어 완성!", bg:"#2ecc71", sh:"#1a8a4a" },
];

export default function App() {
  const [mode, setMode] = useState("home");
  const [setIdx, setSetIdx] = useState(0);          // 0 = PQR, 1 = STUV
  const activeSet = WORD_SETS[setIdx];
  const words = activeSet.words;

  if (mode==="flashcard") return <Shell><FlashcardMode onBack={()=>setMode("home")} words={words} /></Shell>;
  if (mode==="quiz")      return <Shell><QuizMode      onBack={()=>setMode("home")} words={words} /></Shell>;
  if (mode==="spelling")  return <Shell><SpellingMode  onBack={()=>setMode("home")} words={words} /></Shell>;
  if (mode==="browse")    return <Shell><BrowseMode    onBack={()=>setMode("home")} words={words} /></Shell>;
  if (mode==="snake")     return <SnakeGame             onBack={()=>setMode("home")} words={words} />;

  return (
    <Shell>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@700;800;900&display=swap');*{box-sizing:border-box;}@keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}`}</style>

      {/* 헤더 */}
      <div style={{background:`linear-gradient(135deg, ${activeSet.color} 0%, ${activeSet.color}cc 100%)`,padding:"24px 20px 0",textAlign:"center",borderRadius:"0 0 32px 32px",boxShadow:`0 8px 20px ${activeSet.color}66`,marginBottom:20}}>
        <div style={{fontSize:48,animation:"bounce 2s infinite"}}>🌟</div>
        <div style={{fontFamily:"'Nunito',Arial,sans-serif",fontSize:26,color:"#fff",marginTop:6,fontWeight:900}}>영어 단어 배우기</div>

        {/* 탭 */}
        <div style={{display:"flex",gap:0,marginTop:16,borderRadius:"16px 16px 0 0",overflow:"hidden"}}>
          {WORD_SETS.map((s, i) => (
            <button key={s.id} onClick={()=>setSetIdx(i)} style={{
              flex:1, padding:"10px 0", border:"none", cursor:"pointer",
              background: i===setIdx ? "#fff" : "rgba(0,0,0,0.2)",
              color: i===setIdx ? activeSet.color : "rgba(255,255,255,0.75)",
              fontWeight:900, fontSize:15,
              fontFamily:"'Nunito',Arial,sans-serif",
              borderBottom: i===setIdx ? "none" : "none",
              transition:"all 0.2s",
            }}>
              {s.label}
              <div style={{fontSize:11,fontWeight:700,opacity:0.8,marginTop:1}}>{s.words.length}개 단어</div>
            </button>
          ))}
        </div>
      </div>

      {/* 단어 칩 */}
      <div style={{display:"flex",flexWrap:"wrap",justifyContent:"center",gap:8,padding:"0 16px",marginBottom:20}}>
        {words.map(w=>(
          <span key={w.word} onClick={()=>speak(w.word)} style={{
            background: activeSet.color + "22",
            border: `1.5px solid ${activeSet.color}55`,
            borderRadius:20, padding:"4px 12px",
            color: activeSet.color, fontSize:13, fontWeight:700, cursor:"pointer",
          }}>{w.emoji} {w.word}</span>
        ))}
      </div>

      {/* 메뉴 버튼들 */}
      <div style={{padding:"0 20px 30px",display:"flex",flexDirection:"column",gap:14}}>
        {menu.map(m=>(
          <button key={m.id} onClick={()=>setMode(m.id)} style={{
            background:m.bg, border:"none", borderRadius:22, padding:"20px 24px",
            display:"flex", alignItems:"center", gap:18,
            cursor:"pointer", textAlign:"left",
            boxShadow:`0 6px 0 ${m.sh},0 10px 20px rgba(0,0,0,0.1)`,
            width:"100%",
          }}>
            <span style={{fontSize:42}}>{m.emoji}</span>
            <div>
              <div style={{fontFamily:"'Nunito',Arial,sans-serif",fontSize:22,color:"#fff"}}>{m.label}</div>
              <div style={{color:"rgba(255,255,255,0.85)",fontSize:13,fontWeight:700,marginTop:2}}>{m.desc}</div>
            </div>
          </button>
        ))}
      </div>
    </Shell>
  );
}

function Shell({ children }) {
  return <div style={{minHeight:"100vh",background:"#fafbff",fontFamily:"'Nunito',sans-serif",maxWidth:440,margin:"0 auto"}}>{children}</div>;
}
