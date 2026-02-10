import { Zap, Users } from '../icons';

export function Header({ role, playerName, score, gameState }) {
  return (
    <header className="w-full max-w-4xl flex justify-between items-center mb-8 bg-slate-900 p-4 rounded-2xl border border-slate-800">
      <div className="flex items-center gap-2">
        <Zap size={20} className="text-cyan-400" />
        <span className="font-black italic text-sm tracking-tight">
          CAZE_QUIZ
        </span>
      </div>
      <div className="text-right flex items-center gap-4">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          {role === 'host' ? 'Admin Mode' : `${playerName}: ${score} pts`}
        </div>
        {role === 'host' && (
          <div className="bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20 flex items-center gap-2">
            <Users size={12} className="text-cyan-400" />
            <span className="text-[10px] font-black text-cyan-400">
              {Object.keys(gameState?.players || {}).length} NODES
            </span>
          </div>
        )}
      </div>
    </header>
  );
}
