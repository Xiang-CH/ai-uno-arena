"use client";

import type { Card } from "@/lib/uno-types";

interface CardDisplayProps {
  card?: Card;
  size?: "tiny" | "small" | "medium" | "large";
  faceDown?: boolean;
}

const colorMap: Record<string, { bg: string; dark: string }> = {
  red: { bg: "#E53935", dark: "#B71C1C" },
  yellow: { bg: "#eac313ff", dark: "#d59022" },
  blue: { bg: "#1E88E5", dark: "#0D47A1" },
  green: { bg: "#43A047", dark: "#1B5E20" },
  wild: { bg: "#1A1A1A", dark: "#000000" },
};

const sizeConfig: Record<
  string,
  { width: number; height: number; fontSize: number; ovalScale: number }
> = {
  tiny: { width: 32, height: 48, fontSize: 12, ovalScale: 0.5 },
  small: { width: 48, height: 72, fontSize: 16, ovalScale: 0.65 },
  medium: { width: 72, height: 108, fontSize: 24, ovalScale: 0.8 },
  large: { width: 96, height: 144, fontSize: 32, ovalScale: 1 },
};

function SkipIcon({ size, color }: { size: number; color: string }) {
  return (
    <svg
      className="ml-1.5"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke={color}
        strokeWidth="4"
        fill="none"
      />
      <line
        x1="5"
        y1="19"
        x2="19"
        y2="5"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ReverseIcon({ size, color }: { size: number; color: string }) {
  return (
    <svg
      className="ml-1"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
    >
      <path
        d="M7 2L3 6L7 10"
        stroke={color}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17 14L21 18L17 22"
        stroke={color}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3 6H14C18 6 21 9 21 13V11"
        stroke={color}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M21 18H10C6 18 3 15 3 11V12"
        stroke={color}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Draw2Icon({ size, color }: { size: number; color: string }) {
  return (
    <svg
      className="ml-1"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
    >
      <rect
        x="3"
        y="6"
        width="12"
        height="16"
        rx="2"
        stroke="#fff"
        strokeWidth="1"
        fill={color}
      />
      <rect
        x="9"
        y="2"
        width="12"
        height="16"
        rx="2"
        stroke="#fff"
        strokeWidth="1"
        fill={color}
      />
    </svg>
  );
}

function WildIcon({ size }: { size: number }) {
  const quadrantSize = size / 2;
  return (
    <svg className="ml-1.5" width={size} height={size} viewBox="0 0 24 24">
      <ellipse
        cx="12"
        cy="12"
        rx="11"
        ry="11"
        fill="none"
        stroke="white"
        strokeWidth="1"
      />
      <path d="M12 1 A11 11 0 0 1 23 12 L12 12 Z" fill="#E53935" />
      <path d="M23 12 A11 11 0 0 1 12 23 L12 12 Z" fill="#1E88E5" />
      <path d="M12 23 A11 11 0 0 1 1 12 L12 12 Z" fill="#eac313ff" />
      <path d="M1 12 A11 11 0 0 1 12 1 L12 12 Z" fill="#43A047" />
    </svg>
  );
}

function Draw4Icon({ size }: { size: number }) {
  return (
    <svg className="ml-2.5" width={size} height={size} viewBox="0 0 32 32">
      <rect
        x="2"
        y="8"
        width="10"
        height="14"
        rx="1.5"
        fill="#E53935"
        stroke="white"
        strokeWidth="0.5"
      />
      <rect
        x="6"
        y="4"
        width="10"
        height="14"
        rx="1.5"
        fill="#1E88E5"
        stroke="white"
        strokeWidth="0.5"
      />
      <rect
        x="12"
        y="10"
        width="10"
        height="14"
        rx="1.5"
        fill="#eac313ff"
        stroke="white"
        strokeWidth="0.5"
      />
      <rect
        x="16"
        y="6"
        width="10"
        height="14"
        rx="1.5"
        fill="#43A047"
        stroke="white"
        strokeWidth="0.5"
      />
      <text
        x="14"
        y="32"
        fontSize="7"
        fontWeight="bold"
        fill="white"
        textAnchor="middle"
      >
        +4
      </text>
    </svg>
  );
}

function CardBack({ width, height }: { width: number; height: number }) {
  return (
    <div
      className="rounded-lg shadow-lg flex items-center justify-center overflow-hidden"
      style={{
        width,
        height,
        background:
          "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
        border: "2px solid #e94560",
      }}
    >
      <div
        className="flex items-center justify-center rounded-full"
        style={{
          width: width * 0.7,
          height: height * 0.5,
          background: "#e94560",
          transform: "rotate(-20deg)",
        }}
      >
        <span
          className="font-black italic text-white"
          style={{
            fontSize: width * 0.3,
            textShadow: "2px 2px 4px rgba(0,0,0,0.5)",
          }}
        >
          UNO
        </span>
      </div>
    </div>
  );
}

export function CardDisplay({
  card,
  size = "medium",
  faceDown = false,
}: CardDisplayProps) {
  const config = sizeConfig[size];

  if (!card || faceDown) {
    return <CardBack width={config.width} height={config.height} />;
  }

  const colors = colorMap[card.color] || colorMap.wild;

  const renderCardContent = () => {
    const iconSize = config.fontSize * 1.2;

    switch (card.value) {
      case "skip":
        return <SkipIcon size={iconSize} color={colors.bg} />;
      case "reverse":
        return <ReverseIcon size={iconSize} color={colors.bg} />;
      case "draw2":
        return <Draw2Icon size={iconSize} color={colors.bg} />;
      case "wild":
        return <WildIcon size={iconSize * 1.5} />;
      case "draw4":
        return <Draw4Icon size={iconSize * 1.5} />;
      default:
        return (
          <span
            className="font-black italic"
            style={{
              fontSize: config.fontSize * 1.2,
              color: colors.bg,
              // textShadow: "1px 1px 2px rgba(0,0,0,0.3)",
            }}
          >
            {card.value}
          </span>
        );
    }
  };

  const isWild = card.color === "wild";
  const textColor = "#fff"; //colors.bg === "#FDD835" ? "#000" : "#fff"

  return (
    <div
      className="relative rounded-lg shadow-lg transition-transform hover:scale-105 overflow-hidden"
      style={{
        width: config.width,
        height: config.height,
        backgroundColor: colors.bg,
        border: `3px solid ${isWild ? "#333" : colors.dark}`,
      }}
    >
      {/* Outer border effect */}
      <div
        className="absolute inset-0.5 rounded-md"
        style={{
          border: `1px solid ${isWild ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.4)"}`,
        }}
      />

      {/* Center oval */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
        style={{
          width: config.width * 0.6,
          height: config.height * 0.7,
          backgroundColor: isWild ? "#1a1a1a" : "#fff",
          borderRadius: "50%",
          transform: "rotate(30deg)",
          transformOrigin: "center",
          boxShadow: "inset 0 2px 4px rgba(0,0,0,0.2)",
        }}
      >
        <div className="mr-1.5 mt-1" style={{ transform: "rotate(-30deg)" }}>
          {renderCardContent()}
        </div>
      </div>

      {/* Corner numbers/symbols - top left */}
      <div
        className="absolute top-1 left-1.5 font-bold"
        style={{ fontSize: config.fontSize * 0.5, color: textColor }}
      >
        {card.value === "skip"
          ? "⊘"
          : card.value === "reverse"
            ? "⇄"
            : card.value === "draw2"
              ? "+2"
              : card.value === "wild"
                ? "W"
                : card.value === "draw4"
                  ? "+4"
                  : card.value}
      </div>
      {/* Corner numbers/symbols - bottom right */}
      <div
        className="absolute bottom-1 right-1.5 font-bold rotate-180"
        style={{ fontSize: config.fontSize * 0.5, color: textColor }}
      >
        {card.value === "skip"
          ? "⊘"
          : card.value === "reverse"
            ? "⇄"
            : card.value === "draw2"
              ? "+2"
              : card.value === "wild"
                ? "W"
                : card.value === "draw4"
                  ? "+4"
                  : card.value}
      </div>
    </div>
  );
}
