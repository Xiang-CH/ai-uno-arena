"use server";
import { generateText, tool } from "ai";
import type { Card, CardColor, GameState } from "./uno-types";
import { z } from "zod";
import "dotenv/config";

export interface AIPlayerConfig {
    model: string;
    name: string;
}

export async function getMove(
    player: AIPlayerConfig,
    gameState: GameState,
    validMoves: Card[]
): Promise<
    | { action: "play"; card: Card; color?: CardColor; reason?: string }
    | { action: "draw"; reason?: string }
> {
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    const topCard = gameState.discardPile[gameState.discardPile.length - 1];
    const tools = {
        playCard: tool({
            description: "Play a card from your hand",
            inputSchema: z.object({
                cardId: z.string().describe("The ID of the card to play"),
                newColor: z
                    .enum(["red", "yellow", "blue", "green"] as const)
                    .optional()
                    .describe(
                        "The new color if playing a wild card (optional)"
                    ),
                reason: z
                    .string()
                    .optional()
                    .describe("Why you are playing this card, in one short sentence"),
            }),
            execute: async ({ cardId, newColor }) => {
                return { cardId, newColor };
            },
        }),
        drawCard: tool({
            description: "Draw a card instead of playing",
            inputSchema: z.object({
                reason: z
                    .string()
                    .optional()
                    .describe("Why you are drawing a card, in one short sentence"),
            }),
            execute: async ({ reason }) => {
                return { action: "draw", reason };
            },
        }),
    };

    const prompt = `You are ${
        player.name
    }, an expert Uno player. Analyze the current game and make the best move.

Current Game State:
- Your hand: ${JSON.stringify(currentPlayer.hand)}
- Top card on discard pile: ${JSON.stringify(topCard)}
- Valid moves available: ${JSON.stringify(validMoves)}
- Game history (last 5 moves): ${JSON.stringify(
        gameState.gameHistory.slice(-5)
    )}
- Players: ${gameState.players
        .map((p) => `${p.name} (${p.hand.length} cards)`)
        .join(", ")}
- Current player: ${currentPlayer.name}

Strategy tips:
- Play strategically to block opponents
- Consider the colors and numbers other players might have

You can either:
1. Play a card from your hand using the playCard tool, or
2. Draw a card using the drawCard tool.
Make your best move now. /nothinking`;

    try {
        console.info(`[Requesting ${player.name}]`);

        // Add timeout to prevent hanging
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

        const { text, toolCalls } = await generateText({
            model: player.model,
            prompt,
            tools,
            abortSignal: controller.signal,
            providerOptions: {
              openai: {
                reasoningEffort: 'minimal', // Increases autonomous exploration
              },
            },
        });

        clearTimeout(timeoutId);
        console.info(`[${player.name} Response] ${text}`);
        if (toolCalls.length > 0) {
            // Handle tool calls
            const toolCall = toolCalls[0];
            console.info(
                `[${player.name} Tool Call] <${
                    toolCall.toolName
                }> with input: ${JSON.stringify(toolCall.input)}`
            );

            if (toolCall.toolName === "playCard") {
                const { cardId, newColor, reason } = toolCall.input as {
                    cardId: string;
                    newColor?: CardColor;
                    reason?: string;
                };
                const playedCard = currentPlayer.hand.find(
                    (c) => c.id === cardId
                );
                if (!playedCard) {
                    throw new Error(
                        `AI attempted to play a card not in hand: ${cardId}`
                    );
                }
                return { 
                    action: "play",
                    card: playedCard,
                    color: newColor,
                    reason: reason || text,
                };
            } else if (toolCall.toolName === "drawCard") {
                const { reason } = toolCall.input as { reason?: string };
                return { action: "draw", reason: reason || text };
            } else {
                throw new Error(
                    `Unknown tool called by AI: ${toolCall.toolName}`
                );
            }
        } else {
            throw new Error("No tool calls made by the AI");
        }
    } catch (error) {
        console.error("Error generating AI move:", error);
        throw error;
    }
}
