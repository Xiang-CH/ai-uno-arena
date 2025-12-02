"use client";

import type { GameState, Player } from "@/lib/uno-types";
import { CardDisplay } from "./card-display";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, Pause, RotateCcw, RotateCw } from "lucide-react";
import {
	Tooltip,
	TooltipTrigger,
	TooltipContent,
} from "@/components/ui/tooltip";
import { Card } from "./ui/card";

interface GameTableProps {
	gameState: GameState;
	currentPlayer: Player;
	topCard: GameState["discardPile"][number] | undefined;
	recentMoves: GameState["gameHistory"];
	isStaticMode: boolean;
	isPlaying: boolean;
	onTogglePlaying: () => void;
	onReset: () => void;
}

export function GameTable({
	gameState,
	currentPlayer,
	topCard,
	recentMoves,
	isStaticMode,
	isPlaying,
	onTogglePlaying,
	onReset,
}: GameTableProps) {
	const historyMoves = gameState.gameHistory.slice().reverse();

	return (
		<div
			className="rounded-2xl p-4 md:p-6 flex flex-col min-h-0 overflow-hidden mx-8"
			style={{
				backgroundColor: "var(--game-table-felt)",
				border: "3px solid var(--game-table-border)",
			}}
		>
			{/* Top section - current player and game status */}
			<div className="flex items-center justify-between mb-4">
				<div className="flex items-center gap-3">
					<div className="w-3 h-3 rounded-full bg-primary animate-pulse" />
					<span className="font-semibold text-sm">
						{currentPlayer.name}
					</span>
					<Badge variant="secondary" className="text-xs">
						{currentPlayer.hand.length} cards
					</Badge>
				</div>
				<div className="flex items-center gap-2 text-xs text-muted-foreground">
					<span className="font-medium">Direction:</span>
					{gameState.direction === "clockwise" ? (
						<RotateCw className="inline-block w-4 h-4" />
					) : (
						<RotateCcw className="inline-block w-4 h-4" />
					)}
					{gameState.drawCount > 0 && (
						<Badge variant="destructive" className="text-xs">
							+{gameState.drawCount}
						</Badge>
					)}
				</div>
			</div>

			{/* Middle section - deck and discard pile */}
			<div className="h-full w-full flex flex-col justify-center items-center gap-4">
				<div>
					<div>{historyMoves[0]?.playerName} played:</div>
					<div>{historyMoves[0]?.reason}</div>
				</div>
				<div className="flex items-start justify-center gap-8 md:gap-12">
					{/* Draw Pile */}
					<div className="text-center">
						<CardDisplay faceDown={true} size="large" />
						<p className="text-[10px] text-muted-foreground mt-1 text-center">
							DECK <span className="text-xl md:text-3xl font-bold text-primary">
								{gameState.deck.length}
							</span>
						</p>
					</div>

					{/* Discard Pile */}
					<div className="text-center">
						{topCard && <CardDisplay card={topCard} size="large" />}
					</div>
				</div>
			</div>

			{/* Bottom section - controls and history side by side */}
			<div className="flex gap-6 pt-4 border-t border-border/30">
				{/* Controls */}
				<div className="space-y-2">
					{!isStaticMode ? (
						<>
							<div className="flex gap-2">
								<Button size="sm" onClick={onTogglePlaying}>
									{isPlaying ? (
										<Pause className="w-4 h-4" />
									) : (
										<Play className="w-4 h-4" />
									)}
								</Button>
								<Button
									size="sm"
									variant="outline"
									onClick={onReset}
								>
									<RotateCcw className="w-4 h-4" />
								</Button>
							</div>
							<div className="text-xs text-muted-foreground">
								<span>Moves: {gameState.gameHistory.length}</span>
							</div>
							{gameState.gameStatus === "finished" && (
								<Badge className="w-full justify-center">
									{gameState.winner?.name} Wins!
								</Badge>
							)}
						</>
					) : (
						<div className="text-xs text-muted-foreground">
							<span>Board Preview</span>
						</div>
					)}
				</div>

				{/* Mini History - Card Row */}
				<div className="flex flex-col gap-1 relative">
					{historyMoves.length === 0 ? (
						<p className="text-xs text-muted-foreground">
							{isStaticMode ? "Static Mode" : "Starting..."}
						</p>
					) : (
						<div className="flex flex-col">
							<div className="flex items-center gap-1 overflow-x-auto w-full">
								{historyMoves
									.filter((move) => move.card)
									.map((move, i) => (
										<Tooltip key={i}>
											<TooltipTrigger asChild>
												<div className="shrink-0 opacity-70 hover:opacity-100 transition-opacity">
													<CardDisplay
														card={move.card!}
														size="small"
													/>
												</div>
											</TooltipTrigger>
											<TooltipContent>
												{move.playerName.split(" ")[0] +
													(move.reason
														? ` - ${move.reason}`
														: "")}
											</TooltipContent>
										</Tooltip>
									))}
							</div>
							<p className="text-[10px] text-muted-foreground mt-1">
								{gameState.discardPile.length} played
							</p>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}

