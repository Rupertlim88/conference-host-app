// The abstract sits in the middle of the picture, and each match around it, the best nearest.

/** The picture is a square this many units wide. */
export const SIZE = 1000;
const NEAREST = 200;
const FARTHEST = 400;

/** Where the abstract and each match sit: the abstract in the middle; the matches spread evenly round it, clockwise
 *  from the top in their order, each farther out the lower its score among them. */
export function placeAround(matches) {
  const centre = { x: SIZE / 2, y: SIZE / 2 };
  const scores = matches.map((match) => match.score);
  const high = Math.max(...scores);
  const low = Math.min(...scores);
  const nodes = matches.map((match, i) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / matches.length;
    const weakness = high === low ? 0 : (high - match.score) / (high - low);
    const radius = NEAREST + weakness * (FARTHEST - NEAREST);
    return { id: match.id, x: centre.x + radius * Math.cos(angle), y: centre.y + radius * Math.sin(angle), angle };
  });
  return { centre, nodes };
}
