import { HIKER_TOP, LEGS_A, LEGS_B } from "@/widgets/game/hiker";
import { pixels } from "./lib/pixel";

const colors = {
  H: "var(--red)", S: "#e8b48a", G: "var(--accent)",
  b: "var(--edge)", P: "var(--muted)", B: "var(--text)",
};

export function Hiker() {
  return (
    <>
      {pixels(HIKER_TOP, colors)}
      <g className="px-walk-a">{pixels(LEGS_A, colors, 1, 0, 6)}</g>
      <g className="px-walk-b">{pixels(LEGS_B, colors, 1, 0, 6)}</g>
    </>
  );
}
