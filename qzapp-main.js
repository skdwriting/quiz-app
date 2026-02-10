import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getFirestore, doc, setDoc, getDoc, collection, onSnapshot, updateDoc 
} from 'firebase/firestore';
import { 
  getAuth, signInAnonymously, onAuthStateChanged, signInWithCustomToken 
} from 'firebase/auth';

// --- STABLE INLINE SVG ICONS (Fixes rendering errors) ---
const IconWrapper = ({ children, size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    {children}
  </svg>
);

const Zap = (p) => <IconWrapper {...p}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></IconWrapper>;
const Users = (p) => <IconWrapper {...p}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></IconWrapper>;
const Timer = (p) => <IconWrapper {...p}><line x1="10" y1="2" x2="14" y2="2"/><line x1="12" y1="14" x2="15" y2="11"/><circle cx="12" cy="14" r="8"/></IconWrapper>;
const Trophy = (p) => <IconWrapper {...p}><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></IconWrapper>;
const CheckCircle = (p) => <IconWrapper {...p}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></IconWrapper>;
const XCircle = (p) => <IconWrapper {...p}><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></IconWrapper>;
const Play = (p) => <IconWrapper {...p}><polygon points="5 3 19 12 5 21 5 3"/></IconWrapper>;
const Award = (p) => <IconWrapper {...p}><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></IconWrapper>;
const Sparkles = (p) => <IconWrapper {...p}><path d="m12 3 1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3Z"/></IconWrapper>;
const Share2 = (p) => <IconWrapper {...p}><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></IconWrapper>;
const Brain = (p) => <IconWrapper {...p}><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-2.54Z"/><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-2.54Z"/></IconWrapper>;

// --- CONFIGURATION ---
const firebaseConfig = JSON.parse(__firebase_config);
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'genai-training-final';
const apiKey = ""; // API Key provided by environment

const QUIZ_CONTENT = {
  id: 'SESSION_2026',
  questions: [
    {
      q: "What is the primary shift in 'Agentic AI' for 2026?",
      o: ["Better text writing", "Autonomous task execution", "Static datasets", "Basic chatbots"],
      c: 1
    },
    {
      q: "What does RAG allow a business to do?",
      o: ["Replace staff", "Generate random art", "Connect AI to private data", "Faster internet"],
      c: 2
    },
    {
      q: "In the 'New Skill Stack', what is most valuable?",
      o: ["Typing speed", "Problem framing & orchestration", "Data entry", "Memorizing docs"],
      c: 1
    }
  ]
};

// --- GEMINI API ---
async function fetchAiInsight(question, answer) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
  const prompt = `Briefly explain why '${answer}' is the correct answer to: '${question}' in a professional GenAI training context. 2 sentences max.`;
  
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    const data = await res.json();
    return data.candidates[0].content.parts[0].text;
  } catch (e) { return "AI insight unavailable."; }
}

export default function App() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null); // 'host' or 'player'
  const [playerName, setPlayerName] = useState('');
  const [gameState, setGameState] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [aiInsight, setAiInsight] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Auth
  useEffect(() => {
    const init = async () => {
      if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
        await signInWithCustomToken(auth, __initial_auth_token);
      } else {
        await signInAnonymously(auth);
      }
    };
    init();
    return onAuthStateChanged(auth, setUser);
  }, []);

  // Sync
  useEffect(() => {
    if (!user) return;
    const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'sessions', QUIZ_CONTENT.id);
    return onSnapshot(docRef, (snap) => {
      if (snap.exists()) setGameState(snap.data());
      else if (role === 'host') setDoc(docRef, { status: 'lobby', activeQ: 0, players: {}, hostId: user.uid });
    });
  }, [user, role]);

  // Player Sync
  useEffect(() => {
    if (!user || !playerName || role !== 'player') return;
    const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'sessions', QUIZ_CONTENT.id);
    updateDoc(docRef, { [`players.${user.uid}`]: { name: playerName, score: score } });
  }, [user, playerName, score, role]);

  // Timer
  useEffect(() => {
    let t;
    if (gameState?.status === 'playing' && timeLeft > 0 && selectedAnswer === null) {
      t = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    }
    return () => clearInterval(t);
  }, [gameState, timeLeft, selectedAnswer]);

  const handleJoin = () => { if(playerName) setRole('player'); };
  const handleHost = () => setRole('host');

  const handleAnswer = async (idx) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(idx);
    const correct = idx === QUIZ_CONTENT.questions[gameState.activeQ].c;
    if (correct) setScore(s => s + 100 + (timeLeft * 10));
  };

  const nextQ = async () => {
    const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'sessions', QUIZ_CONTENT.id);
    if (gameState.activeQ < QUIZ_CONTENT.questions.length - 1) {
      await updateDoc(docRef, { activeQ: gameState.activeQ + 1, aiInsight: '' });
      setSelectedAnswer(null); setTimeLeft(15); setAiInsight('');
    } else {
      await updateDoc(docRef, { status: 'finished' });
    }
  };

  const getAiInsight = async () => {
    setIsGenerating(true);
    const q = QUIZ_CONTENT.questions[gameState.activeQ];
    const insight = await fetchAiInsight(q.q, q.o[q.c]);
    const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'sessions', QUIZ_CONTENT.id);
    await updateDoc(docRef, { aiInsight: insight });
    setIsGenerating(false);
  };

  if (!user) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-cyan-500 font-mono">INIT...</div>;

  // LOBBY
  if (!role) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6">
        <div className="max-w-md w-full space-y-8 text-center">
          <Zap size={48} className="text-cyan-400 mx-auto" />
          <h1 className="text-4xl font-black italic tracking-tighter">CAZE_QUIZ_2026</h1>
          <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 space-y-6">
            <input 
              type="text" placeholder="Your Name" value={playerName} onChange={e => setPlayerName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 p-4 rounded-xl outline-none focus:border-cyan-500 transition-all"
            />
            <button onClick={handleJoin} className="w-full bg-cyan-600 py-4 rounded-xl font-bold hover:bg-cyan-500 transition-all">JOIN SESSION</button>
            <button onClick={handleHost} className="w-full text-slate-500 text-xs font-bold uppercase tracking-widest hover:text-white transition-all">Host Private Session</button>
          </div>
          <div className="p-4 bg-slate-900/30 rounded-2xl border border-dashed border-slate-800">
            <p className="text-[10px] text-slate-500 font-bold leading-relaxed uppercase">
              Deployment Hint: Paste this code into Vercel for a public internet link.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // PLAYING
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 flex flex-col items-center">
      <header className="w-full max-w-4xl flex justify-between items-center mb-8 bg-slate-900 p-4 rounded-2xl border border-slate-800">
        <div className="flex items-center gap-2">
          <Zap size={20} className="text-cyan-400" />
          <span className="font-black italic text-sm tracking-tight">CAZE_QUIZ</span>
        </div>
        <div className="text-right flex items-center gap-4">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            {role === 'host' ? 'Admin Mode' : `${playerName}: ${score} pts`}
          </div>
          {role === 'host' && (
             <div className="bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20 flex items-center gap-2">
               <Users size={12} className="text-cyan-400" />
               <span className="text-[10px] font-black text-cyan-400">{Object.keys(gameState?.players || {}).length} NODES</span>
             </div>
          )}
        </div>
      </header>

      <main className="w-full max-w-2xl flex-1 flex flex-col justify-center">
        {!gameState || gameState.status === 'lobby' ? (
          <div className="text-center space-y-6">
            <Users size={64} className="text-slate-800 mx-auto" />
            <h2 className="text-2xl font-bold">Waiting in Lobby...</h2>
            {role === 'host' && (
              <button onClick={() => updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'sessions', QUIZ_CONTENT.id), { status: 'playing' })}
                className="bg-cyan-600 px-12 py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-cyan-500 transition-all">
                Start Mission
              </button>
            )}
          </div>
        ) : gameState.status === 'playing' ? (
          <div className="space-y-6">
            <div className="flex justify-between items-center text-[10px] font-black uppercase text-cyan-500 tracking-widest">
              <span>Block {gameState.activeQ + 1} / {QUIZ_CONTENT.questions.length}</span>
              <span className="flex items-center gap-2"><Timer size={14} /> 00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}</span>
            </div>
            <h2 className="text-3xl font-bold text-white leading-tight">{QUIZ_CONTENT.questions[gameState.activeQ].q}</h2>
            <div className="grid gap-3">
              {QUIZ_CONTENT.questions[gameState.activeQ].o.map((opt, i) => {
                const isSelected = selectedAnswer === i;
                const isCorrect = i === QUIZ_CONTENT.questions[gameState.activeQ].c;
                let s = "w-full p-6 rounded-2xl text-left font-bold border-2 transition-all flex justify-between items-center ";
                if (selectedAnswer === null) s += "bg-slate-900 border-slate-900 hover:border-cyan-500/50";
                else if (isSelected) s += isCorrect ? "bg-emerald-500/10 border-emerald-500 text-emerald-400" : "bg-rose-500/10 border-rose-500 text-rose-400";
                else if (isCorrect) s += "border-emerald-500/30 text-emerald-500/50";
                else s += "opacity-20 border-slate-900";

                return (
                  <button key={i} disabled={selectedAnswer !== null} onClick={() => handleAnswer(i)} className={st}>
                    {opt}
                    {selectedAnswer !== null && isCorrect && <CheckCircle size={20} className="text-emerald-500" />}
                  </button>
                );
              })}
            </div>

            {gameState.aiInsight && (
              <div className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800 border-l-cyan-500 border-l-4">
                <div className="flex items-center gap-2 text-[10px] font-black text-cyan-500 uppercase tracking-widest mb-2"><Brain size={14}/> AI Insight</div>
                <p className="text-sm italic text-slate-300">"{gameState.aiInsight}"</p>
              </div>
            )}

            {role === 'host' && (
              <div className="flex gap-4 pt-4">
                <button onClick={getAiInsight} disabled={isGenerating} className="flex-1 bg-slate-800 py-4 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2">
                  <Sparkles size={16} className={isGenerating ? 'animate-spin' : ''} /> AI Insight
                </button>
                <button onClick={nextQ} className="flex-1 bg-white text-black py-4 rounded-xl font-bold text-xs uppercase tracking-widest">Next Data Block</button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center space-y-8">
            <Award size={64} className="text-yellow-500 mx-auto" />
            <h2 className="text-4xl font-black italic">MISSION_SUCCESS</h2>
            <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 inline-block px-12">
              <p className="text-[10px] text-slate-500 font-bold uppercase mb-2">Total Units Earned</p>
              <div className="text-6xl font-black text-cyan-400">{score}</div>
            </div>
          </div>
        )}
      </main>
      <footer className="w-full text-center py-8 text-[8px] font-black text-slate-800 uppercase tracking-[0.5em]">CAZE_LABS_2026</footer>
    </div>
  );
}