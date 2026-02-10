import { Users } from '../icons';
import { QUIZ_CONTENT } from '../constants/quiz';
import { updateGameState } from '../services/firestoreService';

export function WaitingLobby({ role, sessionId }) {
  const handleStartMission = async () => {
    await updateGameState(sessionId, { status: 'playing' });
  };

  return (
    <div className="text-center space-y-6">
      <Users size={64} className="text-slate-800 mx-auto" />
      <h2 className="text-2xl font-bold">Waiting in Lobby...</h2>
      {role === 'host' && (
        <button
          onClick={handleStartMission}
          className="bg-cyan-600 px-12 py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-cyan-500 transition-all"
        >
          Start Mission
        </button>
      )}
    </div>
  );
}
