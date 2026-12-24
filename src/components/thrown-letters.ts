import { drops, fall } from "../utils/bear-shake";

const word = "dovindustries";
const STEPS = [0, .2, .4, .6, .8, 1];

/** Letters that fly off the bear when it shakes with nothing on its back. */
export function throwLetters(bear: HTMLElement, drawn: string[]) {
  const [wide, high] = [bear.offsetWidth / 64, bear.offsetHeight / drawn.length];
  return drops(130, drawn.length).map((drop, i) => {
    const letter = document.createElement("span");
    const line = drawn[drop.row];
    letter.className = "thrown-letter";
    letter.textContent = word[i % word.length];
    letter.style.left = `${(drop.side < 0 ? line.search(/\S/) : line.trimEnd().length - 1) * wide}px`;
    letter.style.top = `${drop.row * high}px`;
    letter.animate(STEPS.map((through) => {
      const { x, y } = fall(drop, through);
      return { opacity: 1 - through ** 3, transform: `translate(${x * wide}px, ${y * high}px) rotate(${drop.turn * through}deg) scale(${drop.size})` };
    }), { delay: drop.at, duration: drop.life, fill: "forwards" });
    return letter;
  });
}
