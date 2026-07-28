import { useEffect, useState } from 'react';

const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3600;
const MS_PER_SECOND = 1000;
const TICK_MS = 1000;

const padTwoDigits = (value: number): string => String(value).padStart(2, '0');

const formatElapsed = (totalSeconds: number): string => {
  const hours = Math.floor(totalSeconds / SECONDS_PER_HOUR);
  const minutes = Math.floor(
    (totalSeconds % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE
  );
  const seconds = totalSeconds % SECONDS_PER_MINUTE;
  return hours > 0
    ? `${hours}:${padTwoDigits(minutes)}:${padTwoDigits(seconds)}`
    : `${padTwoDigits(minutes)}:${padTwoDigits(seconds)}`;
};

interface CallTimerState {
  isRunning: boolean;
  elapsedLabel: string;
}

/**
 * Cronómetro derivado del `startedAt` del SERVIDOR: elapsed = now - startedAt,
 * recalculado cada segundo. Sobrevive a recargas de página porque la fuente
 * de tiempo es la llamada persistida, no el reloj del render (principio 5).
 */
export const useCallTimer = (startedAt: string | null): CallTimerState => {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!startedAt) return undefined;
    setNowMs(Date.now());
    const intervalId = window.setInterval(
      () => setNowMs(Date.now()),
      TICK_MS
    );
    return () => window.clearInterval(intervalId);
  }, [startedAt]);

  if (!startedAt) {
    return { isRunning: false, elapsedLabel: '00:00' };
  }

  // Reason: clamp a 0 — un desfase entre el reloj del cliente y el del
  // servidor no debe mostrar un cronómetro negativo.
  const elapsedSeconds = Math.max(
    0,
    Math.floor((nowMs - new Date(startedAt).getTime()) / MS_PER_SECOND)
  );

  return { isRunning: true, elapsedLabel: formatElapsed(elapsedSeconds) };
};
