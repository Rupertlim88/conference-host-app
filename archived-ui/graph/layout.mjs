// The abstract sits in the middle of the picture, and each match around it, the best nearest.

/** Where the abstract and each match sit in space: the abstract at the centre; the matches spread evenly over a
 *  sphere round it, along a spiral in their order, each farther out the lower its score among them, from 220 for the
 *  best to 440 for the weakest. It runs in the browser too, inlined in the page, so it uses nothing from outside. */
export function placeAround(matches) {
  const NEAREST = 220;
  const FARTHEST = 440;
  const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
  const scores = matches.map((match) => match.score);
  const high = Math.max(...scores);
  const low = Math.min(...scores);
  const nodes = matches.map((match, i) => {
    const height = matches.length === 1 ? 0 : 1 - (2 * (i + 0.5)) / matches.length;
    const ring = Math.sqrt(1 - height * height);
    const turn = GOLDEN_ANGLE * i;
    const weakness = high === low ? 0 : (high - match.score) / (high - low);
    const radius = NEAREST + weakness * (FARTHEST - NEAREST);
    return { id: match.id, x: radius * ring * Math.cos(turn), y: radius * height, z: radius * ring * Math.sin(turn) };
  });
  return { centre: { x: 0, y: 0, z: 0 }, nodes };
}
