import { Award } from '../icons';

export function ResultsScreen({ score }) {
  return (
    <div className="text-center space-y-8">
      <Award size={64} className="text-yellow-500 mx-auto" />
      <h2 className="text-4xl font-black italic">MISSION_SUCCESS</h2>
      <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 inline-block px-12">
        <p className="text-[10px] text-slate-500 font-bold uppercase mb-2">
          Total Units Earned
        </p>
        <div className="text-6xl font-black text-cyan-400">{score}</div>
      </div>
    </div>
  );
}
