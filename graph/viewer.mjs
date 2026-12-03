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

/** Where the camera looks, from how far, and which way it turns, to frame a match and the abstract together, with
 *  the match beside the abstract rather than behind it. */
export function frame(centre, node) {
  const target = { x: (centre.x + node.x) / 2, y: (centre.y + node.y) / 2, z: (centre.z + node.z) / 2 };
  const apart = Math.hypot(node.x - centre.x, node.y - centre.y, node.z - centre.z);
  const yaw = Math.atan2(-(node.z - centre.z), node.x - centre.x);
  return { target, distance: Math.max(560, apart * 2.4 + 300), yaw };
}

/** Runs the picture in the browser: the abstract a pale-gold star at the centre, each match a glowing node, blue for
 *  the same field and amber for another, joined to it by a glowing trail with small particles moving along it. It
 *  turns slowly until touched, and dragging turns it. Choosing a match, on the picture or in the panel, frames it
 *  with the abstract, fades everything else to a tenth, and fills the panel; choosing empty space goes back to the
 *  abstract. */
export function run(data) {
  const canvas = document.getElementById("graph");
  const panel = document.getElementById("panel");
  const counts = document.getElementById("counts");
  const context = canvas.getContext("2d");
  const COLOUR = { core: [124, 196, 255], unexpected: [255, 179, 71], centre: [255, 243, 176] };
  const FIELD = { core: "Same field", unexpected: "Different field" };
  const centreTalk = { ...data.abstract, x: 0, y: 0, z: 0, centre: true };
  const talks = [centreTalk, ...data.matches];
  const home = { distance: 1150, target: { x: 0, y: 0, z: 0 } };
  const view = { yaw: 0.6, pitch: -0.35, distance: home.distance, target: { ...home.target }, width: 0, height: 0 };
  let goal = home;
  let spinning = true;
  let selected = null;
  let hovered = null;
  let press = null;
  let dots = [];

  const rgba = ([r, g, b], a) => `rgba(${r},${g},${b},${a})`;
  const different = data.matches.filter((match) => match.kind === "unexpected").length;

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    view.width = canvas.clientWidth;
    view.height = canvas.clientHeight;
    canvas.width = view.width * ratio;
    canvas.height = view.height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function add(parent, tag, text, className) {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    if (className) element.className = className;
    parent.append(element);
    return element;
  }

  function matchButtons(heading, except) {
    const others = data.matches.filter((match) => match.id !== except);
    if (others.length === 0) return;
    add(panel, "h3", heading);
    const list = add(panel, "div", undefined, "partners");
    for (const match of others) {
      const button = add(list, "button", undefined, "partner");
      add(button, "span", undefined, `dot ${match.kind}`);
      add(button, "span", match.title, "partner-title");
      add(button, "span", `${Math.round(match.score * 100)}`, "partner-score");
      button.addEventListener("click", () => choose(match.id));
    }
  }

  function showAbstract() {
    panel.replaceChildren();
    add(panel, "p", "The abstract", "eyebrow");
    add(panel, "h2", centreTalk.title ?? `Talk ${centreTalk.id}`);
    add(panel, "p", data.summary, "muted");
    add(panel, "p", centreTalk.text ?? "No abstract given for this talk.", "abstract");
    matchButtons("Its matches", null);
  }

  function showMatch(match) {
    panel.replaceChildren();
    add(panel, "p", `${FIELD[match.kind]} · ${sharing(match.shared)} · score ${Math.round(match.score * 100)}`, "eyebrow");
    add(panel, "h2", match.title);
    add(panel, "p", match.text ?? "No abstract given for this talk.", "abstract");
    add(panel, "h3", "Why these two meet");
    add(panel, "p", "From the abstract's side", "route-label");
    add(panel, "p", match.mainSide, "route");
    add(panel, "p", "From this talk's side", "route-label");
    add(panel, "p", match.otherSide, "route");
    const back = add(panel, "button", "Back to the abstract", "back");
    back.addEventListener("click", () => choose(null));
    matchButtons("Other matches", match.id);
  }

  function choose(id) {
    const match = data.matches.find((m) => m.id === id) ?? null;
    selected = match ? match.id : null;
    spinning = !match;
    goal = match ? frame(centreTalk, match) : home;
    if (match) showMatch(match);
    else showAbstract();
    updateCounts();
    panel.scrollTop = 0;
  }

  function updateCounts() {
    const parts = [`${data.matches.length} matches`, `${data.talks} talks`, `${different} different field`];
    if (selected) parts.push(`viewing #${data.matches.findIndex((m) => m.id === selected) + 1}`);
    counts.textContent = parts.join(" · ");
  }

  function glow(x, y, radius, colour, strength) {
    const halo = context.createRadialGradient(x, y, 0, x, y, radius);
    halo.addColorStop(0, rgba(colour, strength));
    halo.addColorStop(0.4, rgba(colour, strength * 0.3));
    halo.addColorStop(1, rgba(colour, 0));
    context.fillStyle = halo;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }

  function draw(time) {
    const seconds = time / 1000;
    if (spinning) view.yaw += 0.0016;
    view.distance += (goal.distance - view.distance) * 0.08;
    for (const axis of ["x", "y", "z"]) view.target[axis] += (goal.target[axis] - view.target[axis]) * 0.08;
    if (goal.yaw !== undefined) {
      const turn = Math.atan2(Math.sin(goal.yaw - view.yaw), Math.cos(goal.yaw - view.yaw));
      view.yaw += turn * 0.08;
      view.pitch += (-0.15 - view.pitch) * 0.08;
    }
    context.clearRect(0, 0, view.width, view.height);

    dots = talks.map((talk) => {
      const at = project(talk, view);
      const grow = hovered === talk.id ? 1.2 : 1;
      return { ...at, id: talk.id, r: (talk.centre ? 14 : 9) * at.scale * 1.6 * grow, talk };
    });
    const centre = dots[0];
    const opacity = (id) => (!selected || id === selected || id === centreTalk.id ? 1 : 0.1);

    context.globalCompositeOperation = "lighter";
    for (const dot of dots.slice(1)) {
      const colour = COLOUR[dot.talk.kind];
      const shared = dot.talk.shared;
      const both = shared.length > 1;
      const dashed = !both && shared[0] === "technique";
      const alpha = opacity(dot.id);
      context.lineCap = "round";
      for (const [width, strength] of [[both ? 10 : 7, 0.12], [both ? 3 : 1.6, 0.85]]) {
        context.strokeStyle = rgba(colour, strength * alpha);
        context.lineWidth = width;
        context.setLineDash(dashed ? [5, 7] : []);
        context.lineDashOffset = dashed ? -seconds * 12 : 0;
        context.beginPath();
        context.moveTo(centre.x, centre.y);
        context.lineTo(dot.x, dot.y);
        context.stroke();
      }
      context.setLineDash([]);
      for (let k = 0; k < 3; k++) {
        const t = (seconds * 0.25 + k / 3 + dot.talk.score) % 1;
        glow(centre.x + (dot.x - centre.x) * t, centre.y + (dot.y - centre.y) * t, 6, colour, 0.9 * alpha * Math.sin(Math.PI * t));
      }
    }

    for (const dot of [...dots].sort((a, b) => b.depth - a.depth)) {
      const colour = dot.talk.centre ? COLOUR.centre : COLOUR[dot.talk.kind];
      const alpha = opacity(dot.id);
      glow(dot.x, dot.y, dot.r * (dot.talk.centre ? 5 : 3.5), colour, 0.45 * alpha);
      context.globalCompositeOperation = "source-over";
      context.fillStyle = rgba(colour, alpha);
      context.beginPath();
      context.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
      context.fill();
      if (dot.talk.centre) {
        context.strokeStyle = rgba(COLOUR.centre, 0.55 * alpha);
        context.lineWidth = 1.2;
        for (const angle of [0, Math.PI / 2]) {
          context.beginPath();
          context.moveTo(dot.x - Math.cos(angle) * dot.r * 3, dot.y - Math.sin(angle) * dot.r * 3);
          context.lineTo(dot.x + Math.cos(angle) * dot.r * 3, dot.y + Math.sin(angle) * dot.r * 3);
          context.stroke();
        }
      }
      if (selected === dot.id) {
        context.strokeStyle = rgba(colour, 0.9);
        context.lineWidth = 1.5;
        context.beginPath();
        context.arc(dot.x, dot.y, dot.r + 6, 0, Math.PI * 2);
        context.stroke();
      }
      context.globalCompositeOperation = "lighter";
    }
    context.globalCompositeOperation = "source-over";
    window.requestAnimationFrame(draw);
  }

  function talkAt(event) {
    const box = canvas.getBoundingClientRect();
    return pick(dots.map((dot) => ({ ...dot, r: Math.max(dot.r * 1.6, 20) })), event.clientX - box.left, event.clientY - box.top);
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
    goal = { ...goal, yaw: undefined };
    view.yaw += dx * 0.006;
    view.pitch = Math.max(-1.4, Math.min(1.4, view.pitch + dy * 0.006));
    press.x = event.clientX;
    press.y = event.clientY;
  });
  canvas.addEventListener("pointerup", (event) => {
    if (press && !press.moved) choose(talkAt(event)?.talk.centre ? null : (talkAt(event)?.id ?? null));
    press = null;
  });
  new ResizeObserver(resize).observe(canvas);
  resize();
  choose(null);
  window.requestAnimationFrame(draw);
}
