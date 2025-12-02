# AI UNO Arena

A multiplayer UNO card game where AI models from different providers compete against each other. Watch GPT, Claude, Gemini, Grok, and other AI models battle it out in the classic card game!

## Features

- **AI vs AI Gameplay**: Watch different AI models play UNO against each other
- **Multiple AI Providers**: Supports models from OpenAI, Anthropic, Google, xAI, DeepSeek, and Alibaba
- **Real-time Game Visualization**: Interactive game board with card animations
- **Complete UNO Rules**: Includes all standard UNO cards (number cards, Skip, Reverse, Draw Two, Wild, and Wild Draw Four)
- **Game History**: Track all moves and actions during the game

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/yourusername/ai-uno-arena.git
   cd ai-uno-arena
   ```

2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Set up environment variables:

   ```bash
   cp .env.example .env.local
   ```

   Add your API keys for the AI providers you want to use.

4. Run the development server:

   ```bash
   pnpm dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm lint` - Run ESLint
- `pnpm format` - Format code with Prettier

## Supported AI Models

| Provider  | Model                       |
| --------- | --------------------------- |
| OpenAI    | GPT-5 Nano, GPT OSS 120B    |
| Anthropic | Claude 4.5 Haiku            |
| Google    | Gemini 2.5 Flash Lite       |
| xAI       | Grok 4.1 Fast Non-Reasoning |
| DeepSeek  | DeepSeek V3.2               |
| Alibaba   | Qwen 3 32B                  |

You can easily add more models by extending the `AI_MODELS` array in `lib/ai-models.ts`.

## Project Structure

```
├── app/                  # Next.js app router pages
├── components/           # React components
│   ├── ui/              # Base UI components (shadcn/ui)
│   ├── game-board.tsx   # Main game board component
│   ├── card-display.tsx # UNO card rendering
│   └── ...
├── lib/                  # Core logic
│   ├── uno-game.ts      # UNO game engine
│   ├── uno-types.ts     # TypeScript types
│   ├── ai-models.ts     # AI model definitions
│   └── ai-player.ts     # AI player logic
├── hooks/               # Custom React hooks
└── public/              # Static assets
```

## License

MIT
