import { Zap } from '../icons';

export function Lobby({ playerName, onPlayerNameChange, onJoin, onHost }) {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full space-y-8 text-center">
        <Zap size={48} className="text-cyan-400 mx-auto" />
        <h1 className="text-4xl font-black italic tracking-tighter">
          CAZE_QUIZ_2026
        </h1>
        <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 space-y-6">
          <input
            type="text"
            placeholder="Your Name"
            value={playerName}
            onChange={(e) => onPlayerNameChange(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 p-4 rounded-xl outline-none focus:border-cyan-500 transition-all"
          />
          <button
            onClick={onJoin}
            className="w-full bg-cyan-600 py-4 rounded-xl font-bold hover:bg-cyan-500 transition-all"
          >
            JOIN SESSION
          </button>
          <button
            onClick={onHost}
            className="w-full text-slate-500 text-xs font-bold uppercase tracking-widest hover:text-white transition-all"
          >
            Host Private Session
          </button>
        </div>
        <div className="p-4 bg-slate-900/30 rounded-2xl border border-dashed border-slate-800">
          <p className="text-[10px] text-slate-500 font-bold leading-relaxed uppercase">
            Deployment Hint: Paste this code into Vercel for a public internet
            link.
          </p>
        </div>
      </div>
    </div>
  );
}
