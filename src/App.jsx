import { useState, useEffect } from 'react';
import {
  Lobby,
  Header,
  GameBoard,
  WaitingLobby,
  ResultsScreen,
} from './components';
import { useAuth, useGameState, useQuizTimer } from './hooks';
import { QUIZ_CONTENT } from './constants/quiz';
import { fetchAiInsight } from './services/aiService';
import {
  initializeGameState,
  updateGameState,
  updatePlayerScore,
} from './services/firestoreService';

export default function App() {
  const user = useAuth();
  const [role, setRole] = useState(null);
  const [playerName, setPlayerName] = useState('');
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [aiInsight, setAiInsight] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const gameState = useGameState(QUIZ_CONTENT.id, user, playerName, role);
  const timeLeft = useQuizTimer(gameState, selectedAnswer);

  // Initialize game state when host joins
  useEffect(() => {
    if (!user || role !== 'host') return;
    initializeGameState(QUIZ_CONTENT.id, user.uid);
  }, [user, role]);

  // Update player score in Firestore
  useEffect(() => {
    if (!user || !playerName || role !== 'player') return;
    updatePlayerScore(QUIZ_CONTENT.id, user.uid, playerName, score);
  }, [user, playerName, score, role]);

  // Reset state when question changes
  useEffect(() => {
    setSelectedAnswer(null);
    setAiInsight(
      gameState?.aiInsight || ''
    );
  }, [gameState?.activeQ, gameState?.aiInsight]);

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-cyan-500 font-mono">
        INIT...
      </div>
    );
  }

  if (!role) {
    return (
      <Lobby
        playerName={playerName}
        onPlayerNameChange={setPlayerName}
        onJoin={() => playerName && setRole('player')}
        onHost={() => setRole('host')}
      />
    );
  }

  const handleAnswer = (idx) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(idx);

    const correct = idx === QUIZ_CONTENT.questions[gameState.activeQ].c;
    if (correct) {
      setScore((s) => s + 100 + timeLeft * 10);
    }
  };

  const handleNextQuestion = async () => {
    if (gameState.activeQ < QUIZ_CONTENT.questions.length - 1) {
      await updateGameState(QUIZ_CONTENT.id, {
        activeQ: gameState.activeQ + 1,
        aiInsight: '',
      });
    } else {
      await updateGameState(QUIZ_CONTENT.id, { status: 'finished' });
    }
  };

  const handleGetAiInsight = async () => {
    setIsGenerating(true);
    const q = QUIZ_CONTENT.questions[gameState.activeQ];
    const insight = await fetchAiInsight(q.q, q.o[q.c]);
    await updateGameState(QUIZ_CONTENT.id, { aiInsight: insight });
    setIsGenerating(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 flex flex-col items-center">
      <Header
        role={role}
        playerName={playerName}
        score={score}
        gameState={gameState}
      />

      <main className="w-full max-w-2xl flex-1 flex flex-col justify-center">
        {!gameState || gameState.status === 'lobby' ? (
          <WaitingLobby role={role} sessionId={QUIZ_CONTENT.id} />
        ) : gameState.status === 'playing' ? (
          <GameBoard
            gameState={gameState}
            selectedAnswer={selectedAnswer}
            timeLeft={timeLeft}
            aiInsight={aiInsight}
            role={role}
            isGenerating={isGenerating}
            onAnswer={handleAnswer}
            onNextQuestion={handleNextQuestion}
            onGetAiInsight={handleGetAiInsight}
          />
        ) : (
          <ResultsScreen score={score} />
        )}
      </main>
      <footer className="w-full text-center py-8 text-[8px] font-black text-slate-800 uppercase tracking-[0.5em]">
        CAZE_LABS_2026
      </footer>
    </div>
  );
}
