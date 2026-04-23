export type CardType = {
  id: number;
  value: string;
  isFlipped: boolean;
  isMatched: boolean;
};

export type Category = "fruits" | "animals" | "icons";
export type Mode = "classic" | "time" | "chaos";