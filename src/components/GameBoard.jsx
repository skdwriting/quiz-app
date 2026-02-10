import { Timer, CheckCircle, Brain, Sparkles } from '../icons';
import { QUIZ_CONTENT } from '../constants/quiz';

export function GameBoard({
  gameState,
  selectedAnswer,
  timeLeft,
  aiInsight: aiInsightText,
  role,
  isGenerating,
  onAnswer,
  onNextQuestion,
  onGetAiInsight,
}) {
  const currentQuestion = QUIZ_CONTENT.questions[gameState.activeQ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center text-[10px] font-black uppercase text-cyan-500 tracking-widest">
        <span>
          Block {gameState.activeQ + 1} / {QUIZ_CONTENT.questions.length}
        </span>
        <span className="flex items-center gap-2">
          <Timer size={14} /> 00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}
        </span>
      </div>
      <h2 className="text-3xl font-bold text-white leading-tight">
        {currentQuestion.q}
      </h2>
      <div className="grid gap-3">
        {currentQuestion.o.map((opt, i) => {
          const isSelected = selectedAnswer === i;
          const isCorrect = i === currentQuestion.c;
          let s =
            'w-full p-6 rounded-2xl text-left font-bold border-2 transition-all flex justify-between items-center ';

          if (selectedAnswer === null)
            s += 'bg-slate-900 border-slate-900 hover:border-cyan-500/50';
          else if (isSelected)
            s += isCorrect
              ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400'
              : 'bg-rose-500/10 border-rose-500 text-rose-400';
          else if (isCorrect) s += 'border-emerald-500/30 text-emerald-500/50';
          else s += 'opacity-20 border-slate-900';

          return (
            <button
              key={i}
              disabled={selectedAnswer !== null}
              onClick={() => onAnswer(i)}
              className={s}
            >
              {opt}
              {selectedAnswer !== null && isCorrect && (
                <CheckCircle size={20} className="text-emerald-500" />
              )}
            </button>
          );
        })}
      </div>

      {aiInsightText && (
        <div className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800 border-l-cyan-500 border-l-4">
          <div className="flex items-center gap-2 text-[10px] font-black text-cyan-500 uppercase tracking-widest mb-2">
            <Brain size={14} /> AI Insight
          </div>
          <p className="text-sm italic text-slate-300">"{aiInsightText}"</p>
        </div>
      )}

      {role === 'host' && (
        <div className="flex gap-4 pt-4">
          <button
            onClick={onGetAiInsight}
            disabled={isGenerating}
            className="flex-1 bg-slate-800 py-4 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2"
          >
            <Sparkles
              size={16}
              className={isGenerating ? 'animate-spin' : ''}
            />{' '}
            AI Insight
          </button>
          <button
            onClick={onNextQuestion}
            className="flex-1 bg-white text-black py-4 rounded-xl font-bold text-xs uppercase tracking-widest"
          >
            Next Data Block
          </button>
        </div>
      )}
    </div>
  );
}
