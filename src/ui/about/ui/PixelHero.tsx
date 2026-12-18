import React from "react";
import { pixels } from "@/shared/lib/pixel";

const PALETTE: Record<string, string> = {
    H: "#2a1d14", // hair
    S: "#e8b48a", // skin
    s: "#b9784f", // mouth
    G: "var(--accent)", // hoodie
    g: "var(--edge)", // hoodie shade
    L: "var(--bright)", // hoodie stripe
    P: "var(--line)", // pants
    B: "#ededed", // sneakers
    E: "#050d08", // eyes
};

const BODY = [
    "................",
    ".....HHHHHH.....",
    "....HHHHHHHH....",
    "...HHHHHHHHHH...",
    "...HHSSSSSSHH...",
    "...HSSSSSSSSH...",
    "...HSSSSSSSSH...",
    "....SSSSSSSS....",
    "....SSSssSSS....",
    ".....SSSSSS.....",
    "....GGGGGGGG....",
    "...gGGGGGGGGG...",
    "..gGGGGLLGGGG...",
    "..gGGGGLLGGGG...",
    "..gGGGGGGGGGG...",
    "..SGGGGGGGGGG...",
    "....PPPPPPPP....",
    "....PPP..PPP....",
    "....PPP..PPP....",
    "...BBBB..BBBB...",
];

// Raised right arm, waves around the shoulder
const ARM = ["SS", "SS", "GG", "GG", "GG", "GG"];

export const PixelHero: React.FC = () => (
    <div className="avatar" aria-hidden>
        <div className="greeting">hi, i&apos;m damir<span className="blink">_</span></div>
        <svg viewBox="0 0 16 22" className="pixel relative w-full h-auto overflow-visible">
            <rect className="px-shadow px-part" x="4" y="20.4" width="8" height="1" fill="var(--accent)" opacity=".3" />
            <g>
                {pixels(BODY, PALETTE)}
                <g className="px-blink px-part">
                    <rect x="6" y="6" width="1" height="1" fill={PALETTE.E} />
                    <rect x="9" y="6" width="1" height="1" fill={PALETTE.E} />
                </g>
                <g className="px-wave px-part">{pixels(ARM, PALETTE, 1, 12, 5)}</g>
            </g>
        </svg>
    </div>
);
