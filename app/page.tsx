import { GameBoard } from "@/components/game-board";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-card">
      <GameBoard />
    </main>
  );
}
