import { pieces } from "../utils/bear-walk";

// The faint copies behind the letters. As a text shadow they took Safari half a second to draw.
const TRAILS = `<style>
  i { position: absolute; inset: 0; z-index: -1; font-style: normal; color: color-mix(in srgb, currentColor 13%, transparent); transform: translate(-2.5cqw, 1.3cqw); }
  i + i { color: color-mix(in srgb, currentColor 21%, transparent); transform: translate(-1.25cqw, .65cqw); }
</style><i></i><i></i><span></span><slot></slot>`;

/**
 * The closing bear in its six pieces: four legs, its head with an eye, and its body. Its letters change many times a
 * second, so they are kept in closed shadow roots, where the script that records visits does not copy every change.
 */
export function buildBear(text: string) {
  const bear = document.createElement("span");
  bear.className = "bear-whole";
  const parts = Array.from({ length: 6 }, () => document.createElement("span"));
  const letters = parts.map((part) => {
    const inside = part.attachShadow({ mode: "closed" });
    inside.innerHTML = TRAILS;
    return Array.from(inside.querySelectorAll("i, span"));
  });
  const eye = document.createElement("span");
  eye.className = "bear-eye";
  parts[4].append(eye);
  bear.append(...parts);

  let written: string[] = [];
  const write = (next: string) => {
    const texts = pieces(next);
    letters.forEach((copies, i) => {
      if (texts[i] !== written[i]) for (const copy of copies) copy.textContent = texts[i];
    });
    written = texts;
  };
  write(text);
  return { bear, parts, write };
}
