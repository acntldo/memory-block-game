import { CardType } from "./types";

export function generateCards(size: number, category: string): CardType[] {
  const totalPairs = (size * size) / 2;

  const pool = getValues(category);

  // Cycle through pool repeatedly until we have enough pairs
  const baseValues: string[] = [];
  for (let i = 0; i < totalPairs; i++) {
    baseValues.push(pool[i % pool.length]);
  }

  const cards: CardType[] = [];

  baseValues.forEach((value, index) => {
    cards.push({
      id: index * 2,
      value,
      isFlipped: false,
      isMatched: false,
    });

    cards.push({
      id: index * 2 + 1,
      value,
      isFlipped: false,
      isMatched: false,
    });
  });

  return shuffle(cards);
}

function getValues(category: string): string[] {
  switch (category) {
    case "animals":
      return ["🐶", "🐱", "🦊", "🐻", "🐼", "🐸", "🐵", "🐷", "🐰", "🦁"];
    case "icons":
      return ["⭐", "🔥", "⚡", "💎", "🎯", "🎮", "🎵", "❤️", "🚀", "🌈"];
    case "fruits":
    default:
      return ["🍎", "🍌", "🍇", "🍉", "🍒", "🍓", "🍍", "🥝", "🍑", "🍊"];
  }
}

function shuffle<T>(array: T[]): T[] {
  return [...array].sort(() => Math.random() - 0.5);
}