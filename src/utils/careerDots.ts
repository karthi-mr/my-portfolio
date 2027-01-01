/*
 * The dots on Home. Every dot is one day of the career on the Experience page. The same dots first spell the name,
 * then sort themselves by job, then become bars (certificates by year), depending on how far the page is scrolled.
 * Plain canvas code; components/CareerStage.tsx has the text around it.
 */

export type DotGroup = { days: number; color: string };
export type DotBar = { percent: number; color: string };

type Rgb = [number, number, number];
type Target = { x: number; y: number; r: number; c: Rgb };
type Dot = Target & { vx: number; vy: number; pull: number; delay: number };

const NAME = "Karthi";
const NAME_FONT = '"Funnel Display Variable"';
/** part of the scroll distance (0 to 1) at which scene 2 and scene 3 start */
const SCENE_STARTS: [number, number] = [0.24, 0.64];
/** where to scroll when the keyboard focus enters a scene */
const SCENE_FOCUS: number[] = [0, 0.44, 0.82];
/** dot radius compared with the distance between dots */
const DOT_SIZE = 0.44;
/** how close (pixels) the pointer pushes dots away; less on phones, where the name is small */
const PUSH_DISTANCE = 114;
/** how close (pixels) to the place of a dot the pointer must be to pick it */
const PICK_DISTANCE = 14;

const rgb = (hex: string): Rgb => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const sum = (numbers: number[]): number => numbers.reduce((a, b) => a + b, 0);
const place = (element: HTMLElement | undefined, left: number, top: number, maxWidth?: number): void => {
  if (!element) return;
  element.style.left = `${left}px`;
  element.style.top = `${top}px`;
  element.style.maxWidth = maxWidth ? `${maxWidth}px` : "";
};

type Options = {
  /** the tall section; its first child stays on screen while the section scrolls by */
  stage: HTMLElement;
  groups: DotGroup[];
  bars: DotBar[];
  /** the text for the dot of one day: `day` counts from the start of the group. Shown next to the dot under the pointer. */
  describe: (group: number, day: number) => [date: string, text: string];
  onScene: (scene: number) => void;
};

/** Starts drawing; returns a function that stops everything. */
export function startCareerDots({ stage, groups, bars, describe, onScene }: Options): () => void {
  const pin = stage.querySelector<HTMLElement>(".stage-pin")!;
  const canvas = pin.querySelector("canvas")!;
  const context = canvas.getContext("2d")!;
  const tip = pin.querySelector<HTMLElement>(".dot-tip")!;
  const scenes: HTMLElement[] = [...stage.querySelectorAll<HTMLElement>(".scene")];
  const texts: HTMLElement[] = scenes.map(scene => scene.querySelector<HTMLElement>(".scene-text")!);
  const labels = (scene: number): HTMLElement[] => [...scenes[scene].querySelectorAll<HTMLElement>(".dot-label")];
  const reducedMotion: MediaQueryList = window.matchMedia("(prefers-reduced-motion: reduce)");

  const count: number = sum(groups.map(group => group.days));
  const pointer = { x: -999, y: -999 };
  const dots: Dot[] = Array.from({ length: count }, () => ({
    x: 0, y: 0, r: 2, c: [255, 255, 255], vx: 0, vy: 0, pull: (0.5 + Math.random() * 0.5) * 0.029, delay: Math.random() * 0.45,
  }));
  // which dot goes where in the name: shuffled, so the dots of one job come from all over it
  const shuffled: number[] = dots.map((_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j: number = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  let width = 0;
  let height = 0;
  let ratio = 1;
  /** squared pixels */
  let pushDistance = PUSH_DISTANCE ** 2;
  let targets: Target[][] = [];
  let scene = -1;
  let sceneStart = 0;
  let request = 0;
  let onScreen = true;
  /** the dot under the pointer, -1 for none */
  let picked = -1;

  /** side margin, the same as the text (see .scene-text in index.css) */
  const margin = (): number => width < 641 ? 20 : Math.max(36, (width - 1320) / 2 + 36);
  const below = (text: HTMLElement): number => text.offsetTop + text.offsetHeight;

  function nameTargets(): Target[] {
    const scratch: HTMLCanvasElement = document.createElement("canvas");
    scratch.width = width;
    scratch.height = height;
    const pen = scratch.getContext("2d", { willReadFrequently: true })!;
    const nameWidth = (): number => pen.measureText(NAME).width;

    // as big as fits between the menu and the text
    const top = 84;
    const bottom: number = texts[0].offsetTop - 24;
    pen.font = `800 300px ${NAME_FONT}`;
    const side: number = width < 641 ? 14 : margin();
    const size: number = Math.max(40, Math.min(300 * (width - 2 * side) / nameWidth(), (bottom - top) / 0.86));
    pen.font = `800 ${size}px ${NAME_FONT}`;
    pen.fillText(NAME, (width - nameWidth()) / 2, top + (bottom - top - size * 0.8) / 2 + size * 0.78);

    const { data } = pen.getImageData(0, 0, width, height);
    const pointsInside = (step: number): [number, number][] => {
      const points: [number, number][] = [];
      for (let y = step / 2; y < height; y += step) {
        for (let x = step / 2; x < width; x += step) {
          if (data[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] > 120) points.push([x, y]);
        }
      }
      return points;
    };
    // the smallest distance between dots at which the letters need no more dots than there are
    let tooSmall = 1;
    let step = 30;
    for (let i = 0; i < 14; i++) {
      const middle: number = (tooSmall + step) / 2;
      if (pointsInside(middle).length > count) tooSmall = middle;
      else step = middle;
    }
    const points = pointsInside(step);
    // small dots nearly touch, or the name looks faint
    const radius: number = step * (step < 4 ? 0.5 : 0.41);
    return shuffled.map((position, i): Target => {
      const point = points[position];
      return point
        ? { x: point[0], y: point[1], r: radius, c: i % 9 === 0 ? [255, 132, 99] : [255, 255, 255] }
        : { x: Math.random() * width, y: Math.random() * height * 0.7, r: step * 0.3, c: [185, 198, 255] }; // left over: dust
    });
  }

  function groupTargets(): Target[] {
    const result: Target[] = [];
    const left: number = margin();
    const room: number = width - 2 * left;
    const groupLabels: HTMLElement[] = labels(1);

    if (width > 900) {
      // side by side, filled column by column
      const rows = 22;
      const gap = 2;
      const columns: number[] = groups.map(group => Math.ceil(group.days / rows));
      const step: number = room / (sum(columns) + gap * (groups.length - 1));
      // labels go below the dots; that of a short period between two others doesn't fit there, so it goes above
      const isAbove = (k: number): boolean => k > 0 && k < groups.length - 1 && columns[k] * step < 120;
      const labelAbove: number = Math.max(0, ...groupLabels.map((label, k) => isAbove(k) ? label.offsetHeight + 14 : 0));
      const top: number = Math.max(below(texts[1]) + 36 + labelAbove, height * 0.9 - rows * step - 90);
      // a label is as wide as its dots, but at least 100px; it never reaches the next one
      const starts: number[] = groups.map((_, k) => left + (sum(columns.slice(0, k)) + gap * k) * step);
      const labelLeft = (k: number): number => k < groups.length ? Math.min(starts[k], width - left - 100) : width - left + 16;
      groups.forEach((group, k) => {
        const x: number = starts[k];
        if (isAbove(k)) {
          place(groupLabels[k], Math.min(x, width - left - 200), top - labelAbove);
        } else {
          let next: number = k + 1;
          while (next < groups.length && isAbove(next)) next++;
          place(groupLabels[k], labelLeft(k), top + rows * step + 22, labelLeft(next) - labelLeft(k) - 16);
        }
        for (let n = 0; n < group.days; n++) {
          result.push({ x: x + (Math.floor(n / rows) + 0.5) * step, y: top + (n % rows + 0.5) * step, r: step * DOT_SIZE, c: rgb(group.color) });
        }
      });
    } else {
      // below each other, filled row by row
      const top: number = below(texts[1]) + 22;
      const available: number = height - top - 24 - groups.length * 44;
      let step = 9;
      while (step > 2 && sum(groups.map(group => Math.ceil(group.days / Math.floor(room / step)))) * step > available) step -= 0.1;
      const columns: number = Math.floor(room / step);
      let y: number = top;
      groups.forEach((group, k) => {
        place(groupLabels[k], left, y);
        y += 24;
        for (let n = 0; n < group.days; n++) {
          result.push({ x: left + (n % columns + 0.5) * step, y: y + (Math.floor(n / columns) + 0.5) * step, r: step * DOT_SIZE, c: rgb(group.color) });
        }
        y += Math.ceil(group.days / columns) * step + 18;
      });
    }
    return result;
  }

  function barTargets(): Target[] {
    const small: boolean = width <= 900;
    const left: number = margin();
    const room: number = width - 2 * left;
    const top: number = below(texts[2]) + (small ? 26 : 40);
    const available: number = height - top - 30 - bars.length * 30;
    const amounts: number[] = bars.map(bar => Math.round(count * bar.percent / 100));
    amounts[0] += count - sum(amounts); // rounding

    // all bars are equally thick, so their lengths can be compared; the longest one fills the width
    let step: number = small ? 7 : 9;
    let rows = 1;
    for (; step > 2; step -= 0.1) {
      rows = Math.ceil(Math.max(...amounts) / Math.floor(room / step));
      if (rows * bars.length * step <= available) break;
    }

    const result: Target[] = [];
    const barLabels: HTMLElement[] = labels(2);
    let y: number = top;
    bars.forEach((bar, k) => {
      place(barLabels[k], left, y);
      y += 24;
      for (let n = 0; n < amounts[k]; n++) {
        result.push({ x: left + (Math.floor(n / rows) + 0.5) * step, y: y + (n % rows + 0.5) * step, r: step * DOT_SIZE, c: rgb(bar.color) });
      }
      y += rows * step + 10;
    });
    return result;
  }

  /** Finds the dot that belongs under the pointer and shows its day: only while the dots are sorted by job. */
  function pick(): void {
    let next = -1;
    let nearest: number = PICK_DISTANCE ** 2;
    if (scene === 1) {
      targets[scene]?.forEach((goal, i) => {
        const distance: number = (goal.x - pointer.x) ** 2 + (goal.y - pointer.y) ** 2;
        if (distance < nearest) {
          nearest = distance;
          next = i;
        }
      });
    }
    showTip(next);
  }

  function showTip(next: number): void {
    if (next === picked) return;
    picked = next;
    tip.classList.toggle("is-on", picked >= 0);
    wake();
    if (picked < 0) return;

    let group = 0;
    let day: number = picked;
    while (day >= groups[group].days) day -= groups[group++].days;
    tip.replaceChildren(...describe(group, day).map((text, i) => {
      const part: HTMLElement = document.createElement(i ? "span" : "b");
      part.textContent = text;
      return part;
    }));
    const goal: Target = targets[scene][picked];
    const half: number = tip.offsetWidth / 2 + 10;
    tip.style.left = `${Math.min(Math.max(goal.x, half), width - half)}px`;
    // above the dot, or below it close to the menu
    const isBelow: boolean = goal.y - tip.offsetHeight < 100;
    tip.style.top = `${isBelow ? goal.y + 22 : goal.y - tip.offsetHeight - 22}px`;
  }

  function wake(): void {
    if (!request && scene >= 0 && targets.length) request = requestAnimationFrame(draw);
  }

  function draw(time: number): void {
    request = 0;
    const goals: Target[] = targets[scene];
    const elapsed: number = (time - sceneStart) / 1000;
    let moving = false;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);

    dots.forEach((dot, i) => {
      const goal: Target = goals[i];
      if (reducedMotion.matches) {
        dot.x = goal.x;
        dot.y = goal.y;
        dot.r = i === picked ? goal.r * 2.4 + 2 : goal.r;
        dot.c = i === picked ? [255, 255, 255] : [...goal.c];
      } else {
        if (i === picked) {
          // stays in its place, big and white, while the others move away
          dot.x += (goal.x - dot.x) * 0.3;
          dot.y += (goal.y - dot.y) * 0.3;
          dot.vx = dot.vy = 0;
          dot.r += (goal.r * 2.4 + 2 - dot.r) * 0.25;
          dot.c = [255, 255, 255];
        } else if (elapsed > dot.delay) {
          dot.vx += (goal.x - dot.x) * dot.pull;
          dot.vy += (goal.y - dot.y) * dot.pull;
          dot.r += (goal.r - dot.r) * 0.08;
          for (let k = 0; k < 3; k++) dot.c[k] += (goal.c[k] - dot.c[k]) * 0.07;
        }
        const dx: number = dot.x - pointer.x;
        const dy: number = dot.y - pointer.y;
        const distance: number = dx * dx + dy * dy;
        if (i !== picked && distance < pushDistance) {
          const push: number = (1 - distance / pushDistance) * 2.6 / Math.sqrt(distance + 1);
          dot.vx += dx * push;
          dot.vy += dy * push;
        }
        dot.vx *= 0.83;
        dot.vy *= 0.83;
        dot.x += dot.vx;
        dot.y += dot.vy;
        if (i === picked || Math.abs(dot.vx) + Math.abs(dot.vy) > 0.02 || elapsed < 1.2) moving = true;
      }
      context.fillStyle = `rgb(${dot.c.map(Math.floor).join()})`;
      context.beginPath();
      context.arc(dot.x, dot.y, dot.r, 0, 6.3);
      context.fill();
    });
    // nothing is drawn while the dots rest or the section is off screen
    if (moving && onScreen) request = requestAnimationFrame(draw);
  }

  function measure(): void {
    width = pin.clientWidth;
    height = pin.clientHeight;
    // the dots are tiny on phones, so they use all the pixels of a sharp screen
    ratio = Math.min(window.devicePixelRatio || 1, width < 641 ? 3 : 2);
    pushDistance = Math.min(PUSH_DISTANCE, width * 0.14) ** 2;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    showTip(-1);
    targets = [nameTargets(), groupTargets(), barTargets()];
    wake();
  }

  function pickScene(): void {
    const { top, height: stageHeight } = stage.getBoundingClientRect();
    const progress: number = -top / (stageHeight - pin.clientHeight);
    const next: number = progress < SCENE_STARTS[0] ? 0 : progress < SCENE_STARTS[1] ? 1 : 2;
    if (next === scene) return;
    showTip(-1);
    scene = next;
    sceneStart = performance.now();
    onScene(scene);
    wake();
  }

  const abort = new AbortController();
  const options: AddEventListenerOptions = { signal: abort.signal, passive: true };
  const observer = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) wake();
  });

  function start(): void {
    if (abort.signal.aborted) return;
    pickScene();
    measure();
    for (const dot of dots) {
      dot.x = Math.random() * width;
      dot.y = Math.random() * height;
    }
    window.addEventListener("scroll", pickScene, options);
    window.addEventListener("resize", () => { measure(); pickScene(); }, options);
    for (const type of ["pointermove", "pointerdown"] as const) {
      pin.addEventListener(type, event => {
        const box: DOMRect = pin.getBoundingClientRect();
        pointer.x = event.clientX - box.left;
        pointer.y = event.clientY - box.top;
        pick();
        wake();
      }, options);
    }
    for (const type of ["pointerleave", "pointerup", "pointercancel"] as const) {
      pin.addEventListener(type, event => {
        // a mouse button was released: the pointer is still there
        if (type === "pointerup" && event.pointerType === "mouse") return;
        pointer.x = pointer.y = -999;
        // after a tap the text stays until the next tap or scene; a scroll (pointercancel) hides it
        if (event.pointerType === "mouse" || type === "pointercancel") showTip(-1);
        wake();
      }, options);
    }
    // a link reached with the Tab key must be visible
    stage.addEventListener("focusin", event => {
      const focused: number = scenes.findIndex(element => element.contains(event.target as Node));
      if (focused < 0 || focused === scene) return;
      const stageTop: number = stage.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, stageTop + (stage.offsetHeight - height) * SCENE_FOCUS[focused]);
    }, options);
    observer.observe(pin);
  }

  // the name is measured with the site's font, so that has to be there first
  document.fonts.load(`800 100px ${NAME_FONT}`, NAME).then(start, start);

  return () => {
    abort.abort();
    observer.disconnect();
    cancelAnimationFrame(request);
  };
}
