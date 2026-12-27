// The film in the judges' round: people exercising, edited from free Pexels clips (the README has the links).
// The game's own tracker followed them picture by picture, and its judges counted them. The lines on their bodies, the moment
// of every count and the depth of every move come from that run. It loads only when somebody asks to watch.

// One row for each stretch of film. of: the exercise in the round. at to end: seconds in the film. reps: when each one counted.
// idle to end: a quiet moment that repeats until the next rep is wanted. at to lead: the same, before the first rep.
export const PARTS = [
  { of: 0, at: 0, reps: [2.04, 3.88, 5.72, 7.48], idle: 7.76, end: 9.68 },
  { of: 1, at: 9.68, reps: [11.28, 13.72, 16.12], idle: 24.6, end: 28.44 },
  { of: 1, at: 28.44, reps: [30.88, 33.76], idle: 34.28, end: 36.52 },
  { of: 2, at: 36.52, reps: [37.6, 39.16], idle: 39.56, end: 41.72 },
  { of: 2, at: 41.72, reps: [42.88, 44.36, 45.92, 47.36, 48.76], idle: 49.12, end: 51.28 },
  { of: 3, at: 51.28, reps: [52, 52.92], idle: 53.2, end: 55.2, rate: 0.75 },
  { of: 3, at: 55.2, lead: 57.6, reps: [58.56, 59.56], idle: 59.84, end: 61.84, rate: 0.75 },
  { of: 4, at: 61.84, reps: [62.52], idle: 63.28, end: 65.84 },
];
// How deep the move is, from 0 to 9, for every 0.16 seconds of the film.
const DEPTH = '0000000489996000027999982000169999940000499999200000000000000368999963100000268999974100000036999984200000000000000000000000000000000000000000000000000000000000000000000000000000000000357888642000000000246787632000000000000000000024443000014355300000000000000000024543000014454100002455200001455300001445200000000000000000696003895000000000000000000000000000000005971004992000000000000001147988799978888998887799';
export const depth = (t) => {
  const i = Math.max(0, Math.min(DEPTH.length - 1, t / 0.16)), a = Math.floor(i), b = Math.min(DEPTH.length - 1, a + 1);
  return (+DEPTH[a] + (DEPTH[b] - DEPTH[a]) * (i - a)) / 9;
};

