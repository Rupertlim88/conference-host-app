// Dragging turns the picture, and a tap flies into a talk and opens its abstract.

/** Where a point in space lands on the screen, and how large it is drawn: the picture turned by yaw and pitch, and
 *  seen from `distance` away, looking at `target`, which is drawn at the screen's middle moved by `shift`. */
export function project(point, view) {
  const x0 = point.x - view.target.x;
  const y0 = point.y - view.target.y;
  const z0 = point.z - view.target.z;
  const x1 = x0 * Math.cos(view.yaw) - z0 * Math.sin(view.yaw);
  const z1 = x0 * Math.sin(view.yaw) + z0 * Math.cos(view.yaw);
  const y2 = y0 * Math.cos(view.pitch) - z1 * Math.sin(view.pitch);
  const z2 = y0 * Math.sin(view.pitch) + z1 * Math.cos(view.pitch);
  const depth = z2 + view.distance;
  const scale = (Math.min(view.width, view.height) * 0.9) / Math.max(depth, 1);
  const shift = view.shift ?? { x: 0, y: 0 };
  return { x: view.width / 2 + shift.x + x1 * scale, y: view.height / 2 + shift.y + y2 * scale, depth, scale };
}

/** The drawn talk under a tap, the nearest to the camera when two overlap, or null on empty space. */
export function pick(dots, x, y) {
  let best = null;
  for (const dot of dots) {
    if (Math.hypot(dot.x - x, dot.y - y) > dot.r) continue;
    if (!best || dot.depth < best.depth) best = dot;
  }
  return best;
}

/** What two talks share, in words, from the sides the API names: "intent" (the aim) and "technique". */
export function sharing(shared) {
  if (shared.includes("intent") && shared.includes("technique")) return "Same aim and same technique";
  return shared[0] === "intent" ? "Same aim, different technique" : "Same technique, different aim";
}

/** Runs the picture in the browser: the abstract a deep-navy sphere at the centre, each match a shaded sphere joined
 *  to it by a gently curved line, with faint rings that show how near a match sits. It turns slowly until touched,
 *  dragging turns it, a tap on a talk zooms to it and opens its panel, and a tap on empty space or the close button
 *  zooms back out. */
export function run(data) {
  const canvas = document.getElementById("graph");
  const panel = document.getElementById("panel");
  const context = canvas.getContext("2d");
  const COLOUR = { core: [31, 59, 112], unexpected: [201, 162, 39], centre: [15, 29, 56] };
  const FIELD = { core: "Same field", unexpected: "Different field" };
  const talks = [{ ...data.abstract, x: 0, y: 0, z: 0, centre: true }, ...data.matches];
  const rings = data.rings;
  const home = { distance: 1100, target: { x: 0, y: 0, z: 0 }, shift: { x: 0, y: 0 } };
  const view = { yaw: 0.6, pitch: -0.35, distance: home.distance, target: { ...home.target }, shift: { ...home.shift }, width: 0, height: 0 };
  let goal = home;
  let spinning = true;
  let selected = null;
  let hovered = null;
  let press = null;
  let dots = [];

  const rgba = ([r, g, b], a) => `rgba(${r},${g},${b},${a})`;
  const lighter = (colour, amount) => colour.map((c) => Math.round(c + (255 - c) * amount));

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    view.width = canvas.clientWidth;
    view.height = canvas.clientHeight;
    canvas.width = view.width * ratio;
    canvas.height = view.height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function line(tag, text, className) {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) element.className = className;
    panel.append(element);
  }

  function open(talk) {
    selected = talk.id;
    spinning = false;
    // The panel sits along the bottom of a phone and down the right of a computer; the talk moves to the open part.
    const shift = view.width <= 640 ? { x: 0, y: -view.height * 0.3 } : { x: -(Math.min(420, view.width - 32) + 16) / 2, y: 0 };
    goal = { distance: talk.centre ? 780 : 540, target: { x: talk.x, y: talk.y, z: talk.z }, shift };
    panel.replaceChildren();
    const close = document.createElement("button");
    close.textContent = "×";
    close.setAttribute("aria-label", "Close");
    close.addEventListener("click", shut);
    panel.append(close);
    if (talk.centre) line("p", "The abstract", "eyebrow");
    else line("p", `${FIELD[talk.kind]} · ${sharing(talk.shared)} · score ${Math.round(talk.score * 100)}%`, "eyebrow");
    line("h2", talk.title ?? `Talk ${talk.id}`);
    if (talk.centre) line("p", data.summary, "tags");
    line("p", talk.text ?? "No abstract given for this talk.", "abstract");
    if (!talk.centre) {
      line("h3", "Why the matching API connected them");
      line("p", talk.mainSide, "reason");
      line("p", talk.otherSide, "reason");
    }
    panel.hidden = false;
    panel.scrollTop = 0;
  }

  function shut() {
    selected = null;
    spinning = true;
    goal = home;
    panel.hidden = true;
  }

  function ring(radius) {
    context.beginPath();
    for (let step = 0; step <= 96; step++) {
      const turn = (step / 96) * Math.PI * 2;
      const at = project({ x: radius * Math.cos(turn), y: 0, z: radius * Math.sin(turn) }, view);
      if (step === 0) context.moveTo(at.x, at.y);
      else context.lineTo(at.x, at.y);
    }
    context.stroke();
  }

  function sphere(dot, colour, alpha) {
    const halo = context.createRadialGradient(dot.x, dot.y, dot.r * 0.9, dot.x, dot.y, dot.r * 2.2);
    halo.addColorStop(0, rgba(colour, 0.16 * alpha));
    halo.addColorStop(1, rgba(colour, 0));
    context.fillStyle = halo;
    context.beginPath();
    context.arc(dot.x, dot.y, dot.r * 2.2, 0, Math.PI * 2);
    context.fill();
    const body = context.createRadialGradient(dot.x - dot.r * 0.35, dot.y - dot.r * 0.4, dot.r * 0.1, dot.x, dot.y, dot.r);
    body.addColorStop(0, rgba(lighter(colour, 0.55), alpha));
    body.addColorStop(0.55, rgba(colour, alpha));
    body.addColorStop(1, rgba(colour.map((c) => c * 0.7), alpha));
    context.fillStyle = body;
    context.beginPath();
    context.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
    context.fill();
  }

  function draw(time) {
    const seconds = time / 1000;
    if (spinning) view.yaw += 0.0016;
    view.distance += (goal.distance - view.distance) * 0.08;
    for (const axis of ["x", "y", "z"]) view.target[axis] += (goal.target[axis] - view.target[axis]) * 0.08;
    for (const axis of ["x", "y"]) view.shift[axis] += (goal.shift[axis] - view.shift[axis]) * 0.08;
    context.clearRect(0, 0, view.width, view.height);

    context.strokeStyle = "rgba(31,59,112,0.09)";
    context.lineWidth = 1;
    for (const radius of rings) ring(radius);

    dots = talks.map((talk) => {
      const at = project(talk, view);
      const grow = hovered === talk.id ? 1.15 : 1;
      return { ...at, id: talk.id, r: (talk.centre ? 30 : 17) * at.scale * grow, talk };
    });
    const centre = dots[0];
    const near = Math.min(...dots.map((dot) => dot.depth));
    const far = Math.max(...dots.map((dot) => dot.depth));
    const fade = (dot) => (far === near ? 1 : 1 - 0.45 * ((dot.depth - near) / (far - near)));
    const dimmed = (dot) => (selected && selected !== dot.id && selected !== centre.id ? 0.22 : 1);

    for (const dot of dots.slice(1)) {
      const colour = COLOUR[dot.talk.kind];
      const both = dot.talk.shared.length > 1;
      const dashed = !both && dot.talk.shared[0] === "technique";
      const mx = (centre.x + dot.x) / 2;
      const my = (centre.y + dot.y) / 2;
      const bend = 0.12;
      const cx = mx - (dot.y - centre.y) * bend;
      const cy = my + (dot.x - centre.x) * bend;
      const stroke = context.createLinearGradient(centre.x, centre.y, dot.x, dot.y);
      stroke.addColorStop(0, rgba(COLOUR.centre, 0.5));
      stroke.addColorStop(1, rgba(colour, 0.85));
      context.globalAlpha = dimmed(dot) * fade(dot);
      context.strokeStyle = stroke;
      context.lineWidth = both ? 3.5 : 2;
      context.lineCap = "round";
      context.setLineDash(dashed ? [6, 7] : []);
      context.lineDashOffset = dashed ? -seconds * 14 : 0;
      context.beginPath();
      context.moveTo(centre.x, centre.y);
      context.quadraticCurveTo(cx, cy, dot.x, dot.y);
      context.stroke();
    }
    context.setLineDash([]);

    for (const dot of [...dots].sort((a, b) => b.depth - a.depth)) {
      const colour = dot.talk.centre ? COLOUR.centre : COLOUR[dot.talk.kind];
      const alpha = (selected && selected !== dot.id ? 0.3 : 1) * fade(dot);
      context.globalAlpha = 1;
      sphere(dot, colour, alpha);
      if (dot.talk.centre || selected === dot.id) {
        context.strokeStyle = selected === dot.id ? "rgba(201,162,39,0.95)" : "rgba(201,162,39,0.5)";
        context.lineWidth = selected === dot.id ? 2.5 : 1.5;
        context.beginPath();
        context.arc(dot.x, dot.y, dot.r + 7, 0, Math.PI * 2);
        context.stroke();
      }
    }
    context.globalAlpha = 1;
    window.requestAnimationFrame(draw);
  }

  function talkAt(event) {
    const box = canvas.getBoundingClientRect();
    return pick(dots.map((dot) => ({ ...dot, r: Math.max(dot.r * 1.4, 22) })), event.clientX - box.left, event.clientY - box.top);
  }

  canvas.addEventListener("pointerdown", (event) => {
    press = { x: event.clientX, y: event.clientY, moved: false };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!press) {
      hovered = talkAt(event)?.id ?? null;
      canvas.style.cursor = hovered ? "pointer" : "grab";
      return;
    }
    const dx = event.clientX - press.x;
    const dy = event.clientY - press.y;
    if (Math.hypot(dx, dy) > 4) press.moved = true;
    if (!press.moved) return;
    spinning = false;
    view.yaw += dx * 0.006;
    view.pitch = Math.max(-1.4, Math.min(1.4, view.pitch + dy * 0.006));
    press.x = event.clientX;
    press.y = event.clientY;
  });
  canvas.addEventListener("pointerup", (event) => {
    if (press && !press.moved) {
      const hit = talkAt(event);
      if (hit) open(hit.talk);
      else shut();
    }
    press = null;
  });
  window.addEventListener("resize", resize);
  resize();
  window.requestAnimationFrame(draw);
}
