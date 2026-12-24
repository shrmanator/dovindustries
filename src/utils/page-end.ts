// Scrolling that goes on after the page has ended. Phones answer it by lifting the whole page, so it is taken over here.
type End = { stage: HTMLElement; signal: AbortSignal; busy: () => boolean; beyond: (pixels: number) => void };

/** Calls `beyond` with how far someone scrolls past the end, unless their finger is `busy` with something else. */
export function followPageEnd({ stage, signal, busy, beyond }: End) {
  const section = stage.parentElement as HTMLElement;
  const ended = () => {
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) return true;
    // Behind a phone's own bars a little of the page can be left, but the stage has already run out.
    const held = section.offsetHeight > stage.offsetHeight + 1;
    return held && section.getBoundingClientRect().bottom - stage.getBoundingClientRect().bottom < 2;
  };
  const push = (pixels: number) => { if (pixels > 0 && ended()) beyond(pixels); };

  addEventListener("wheel", ({ deltaY, deltaMode, ctrlKey }) => { if (!ctrlKey) push(deltaY * [1, 18, innerHeight][deltaMode]); }, { signal, passive: true });
  addEventListener("keydown", ({ key }) => push({ ArrowDown: 40, PageDown: innerHeight * .6, " ": innerHeight * .6 }[key] ?? 0), { signal });

  let finger = 0;
  let taken = false;
  stage.addEventListener("touchstart", ({ touches }) => { finger = touches[0].clientY; taken = false; }, { signal, passive: true });
  stage.addEventListener("touchmove", (event) => {
    const moved = finger - event.touches[0].clientY;
    finger = event.touches[0].clientY;
    if (busy()) { if (event.cancelable) event.preventDefault(); return; }
    if (event.touches.length > 1) return;
    // The browser only lets go of a swipe at its first move. From then on the page is moved from here, both ways.
    taken ||= event.cancelable && moved >= 0 && ended();
    if (taken) {
      event.preventDefault();
      scrollBy({ top: moved, behavior: "instant" });
    }
    push(moved);
  }, { signal, passive: false });
}
