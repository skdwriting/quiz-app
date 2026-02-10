import { useEffect, useState } from 'react';

export function useQuizTimer(gameState, selectedAnswer, initialTime = 15) {
  const [timeLeft, setTimeLeft] = useState(initialTime);

  useEffect(() => {
    setTimeLeft(initialTime);
  }, [gameState?.activeQ, initialTime]);

  useEffect(() => {
    let t;
    if (
      gameState?.status === 'playing' &&
      timeLeft > 0 &&
      selectedAnswer === null
    ) {
      t = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    }
    return () => clearInterval(t);
  }, [gameState, timeLeft, selectedAnswer]);

  return timeLeft;
}
