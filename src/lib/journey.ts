const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export function journeyProgress(chapters: HTMLElement[]): number {
  return chapters.reduce((sum, chapter) => {
    const { top, height } = chapter.getBoundingClientRect();
    return sum + clamp01(-top / Math.max(1, height));
  }, 0);
}

export function captionOpacity(journey: number, at: number): number {
  const fadeIn = clamp01((journey - (at - 0.12)) / 0.06);
  const fadeOut = clamp01((at + 0.1 - journey) / 0.05);
  return Math.min(fadeIn, fadeOut);
}
