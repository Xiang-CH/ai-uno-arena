import { CardDisplay } from "@/components/card-display";
import type { Card } from "@/lib/uno-types";
import { Metadata } from "next";

const COLORS = ["red", "yellow", "blue", "green"] as const;
const VALUES = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
const ACTIONS = ["skip", "reverse", "draw2"] as const;
const WILD = ["wild", "draw4"] as const;

export const metadata: Metadata = {
  title: "Uno Cards | AI Uno Arena",
  description: "A list of all possible Uno card types rendered below.",
};

function makeCard(
  id: string,
  color: Card["color"],
  value: Card["value"],
): Card {
  return { id, color, value };
}

export default function CardsPage() {
  const cards: Card[] = [];

  COLORS.forEach((color) => {
    // numeric cards
    VALUES.forEach((value) =>
      cards.push(makeCard(`${color}-${value}`, color, value)),
    );
    // action cards
    ACTIONS.forEach((value) =>
      cards.push(makeCard(`${color}-${value}`, color, value)),
    );
  });

  // wilds
  WILD.forEach((value) => cards.push(makeCard(`wild-${value}`, "wild", value)));

  return (
    <main className="min-h-screen p-6 md:p-12 bg-card">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-semibold mb-6">All Uno Cards</h1>
        <p className="text-sm text-muted-foreground mb-6">
          A list of all possible Uno card types rendered below.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-4">
          {cards.map((card) => (
            <div key={card.id} className="flex flex-col items-center gap-2">
              <CardDisplay card={card} size="medium" />
              <div className="text-xs text-muted-foreground truncate w-20 text-center">
                {card.color !== "wild"
                  ? `${card.color} ${card.value}`
                  : `${card.value.toUpperCase()}`}
              </div>
            </div>
          ))}
          <div className="flex flex-col items-center gap-2">
            <CardDisplay faceDown={true} size="medium" />
            <div className="text-xs text-muted-foreground truncate w-20 text-center">
              Back
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
