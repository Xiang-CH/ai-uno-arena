"use client";

import { useState, useEffect } from "react";
import type { GameState, Player } from "@/lib/uno-types";
import type { AIModel } from "@/lib/ai-models";
import { UnoGame } from "@/lib/uno-game";
import { getMove, type AIPlayerConfig } from "@/lib/ai-player";
import { getRandomModels } from "@/lib/ai-models";
import { ModelSelector } from "./model-selector";
import { PlayerEdge } from "./player-edge";
import { GameTable } from "./game-table";

interface GameBoardProps {
    /** Optional static game state for preview mode (no game logic) */
    initialGameState?: GameState;
}

export function GameBoard({ initialGameState }: GameBoardProps = {}) {
    const [gameState, setGameState] = useState<GameState | null>(
        initialGameState ?? null
    );
    const [isPlaying, setIsPlaying] = useState(false);
    const [gameInstance, setGameInstance] = useState<UnoGame | null>(null);

    // Static preview mode - no game logic
    const isStaticMode = !!initialGameState;

    const initializeGame = (models?: AIModel[]) => {
        if (isStaticMode) return;

        const modelsToUse = models || getRandomModels(4);

        const players: Player[] = modelsToUse.map((model, index) => ({
            id: String(index + 1),
            name: model.name,
            hand: [],
            isAI: true,
            model: model.id,
        }));

        const game = new UnoGame(players);
        setGameInstance(game);
        setGameState(game.getGameState());
        setIsPlaying(true);
    };

    useEffect(() => {
        if (isStaticMode || !isPlaying || !gameInstance) return;

        const playTurn = async () => {
            const currentState = gameInstance.getGameState();
            if (currentState.gameStatus !== "playing") {
                setIsPlaying(false);
                return;
            }

            const player =
                currentState.players[currentState.currentPlayerIndex];
            const validMoves = gameInstance.getValidMoves();

            if (validMoves.length === 0) {
                gameInstance.drawCards(1);
                setGameState(gameInstance.getGameState());
            } else {
                if (player.isAI) {
                    const aiPlayer = {
                        model: player.model,
                        name: player.name,
                    } as AIPlayerConfig;

                    try {
                        const move = await getMove(
                            aiPlayer,
                            currentState,
                            validMoves
                        );
                        if (move.action === "draw") {
                            gameInstance.drawCards(1);
                        } else {
                            gameInstance.playCard(move.card.id, move.color, move.reason);
                        }
                        console.log(player.model, "'s move:", move);
                        setGameState(gameInstance.getGameState());
                    } catch (error) {
                        console.error("Error making AI move:", error);
                        gameInstance.drawCards(1);
                        setGameState(gameInstance.getGameState());
                    }
                }
            }
        };

        playTurn();
    }, [isStaticMode, isPlaying, gameInstance, gameState]);

    if (!gameState) {
        return <ModelSelector onConfirm={initializeGame} />;
    }

    const topCard = gameState.discardPile[gameState.discardPile.length - 1];
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    const recentMoves = gameState.gameHistory.slice(-5).reverse();
	  	const getPlacementForPlayer = (playerId: string): number | undefined => {
	  	    const index = gameState.finishedPlayerIds.indexOf(playerId);
	  	    return index === -1 ? undefined : index + 1;
	  	};

    return (
        <div className="h-screen flex flex-col p-3 md:p-4 overflow-auto">
            {/* Main game grid - players on 4 edges with board in center */}
            <div className="flex-1 grid grid-cols-[minmax(100px,140px)_1fr_minmax(100px,140px)] grid-rows-[auto_1fr_auto] gap-2 md:gap-3 min-h-0">
                {/* Empty corner */}
                <div />

                {/* Top Player */}
                <div className="flex justify-center">
                    <PlayerEdge
                        player={gameState.players[0]}
	  	                    isActive={gameState.gameStatus === "playing" && gameState.currentPlayerIndex === 0}
	  	                    position="top"
	  	                    placement={getPlacementForPlayer(gameState.players[0].id)}
                    />
                </div>

                {/* Empty corner */}
                <div />

                {/* Left Player */}
                <div className="flex items-center">
                    <PlayerEdge
                        player={gameState.players[3]}
	  	                    isActive={gameState.gameStatus === "playing" && gameState.currentPlayerIndex === 3}
	  	                    position="left"
	  	                    placement={getPlacementForPlayer(gameState.players[3].id)}
                    />
                </div>

	                {/* Center Game Board - contains table, controls, and history */}
	                <GameTable
	                    gameState={gameState}
	                    currentPlayer={currentPlayer}
	                    topCard={topCard}
	                    recentMoves={gameState.gameHistory}
	                    isStaticMode={isStaticMode}
	                    isPlaying={isPlaying}
	                    onTogglePlaying={() => setIsPlaying((prev) => !prev)}
	                    onReset={() => {
	                        setGameState(null);
	                        setIsPlaying(false);
	                        setGameInstance(null);
	                    }}
	                />

                {/* Right Player */}
                <div className="flex items-center justify-end">
                    <PlayerEdge
                        player={gameState.players[1]}
	  	                    isActive={gameState.gameStatus === "playing" && gameState.currentPlayerIndex === 1}
	  	                    position="right"
	  	                    placement={getPlacementForPlayer(gameState.players[1].id)}
                    />
                </div>

                {/* Empty corner */}
                <div />

                {/* Bottom Player */}
                <div className="flex justify-center">
                    <PlayerEdge
                        player={gameState.players[2]}
	  	                    isActive={gameState.gameStatus === "playing" && gameState.currentPlayerIndex === 2}
	  	                    position="bottom"
	  	                    placement={getPlacementForPlayer(gameState.players[2].id)}
                    />
                </div>

                {/* Empty corner */}
                <div />
            </div>
        </div>
    );
}
