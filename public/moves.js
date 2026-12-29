// The moves. The coach acts out the player's mistake beside the right form.
// The words are needed at once, but the poses need Three.js, which comes later with the painting.
const V = (x = 0, y = 0, z = 0) => new globalThis.THREE.Vector3(x, y, z);
let F, UP;
export function points() { F = V(0, 0, 1); UP = V(0, 1, 0); }

const feet = (w = 0.15) => [V(w, 0, 0.03), V(-w, 0, 0.03)];
const rise = (u, o, h) => (s, e) =>
  s
    .clone()
    .addScaledVector(e, 0.08 + (o + 0.31 * Math.sin(u * Math.PI) - 0.08) * u)
    .addScaledVector(F, 0.06)
    .addScaledVector(UP, -0.5 + (h + 0.5) * u);
const front = (u) => (h, e, f) =>
  h.clone().addScaledVector(f, 0.12 + 0.38 * u).addScaledVector(e, 0.06 - 0.1 * u).addScaledVector(UP, -0.46 * (1 - u) - 0.02);
const hip = (h, e, f) => h.clone().addScaledVector(e, 0.06).addScaledVector(f, 0.06).addScaledVector(UP, -0.41);

// crouch, lean, how far back the hips go, how far out the knees point
const SQUAT = { good: [0.42, 0.42, 0.55, 0.5], shallow: [0.15, 0.2, 0.5, 0.4], lean: [0.36, 1.75, 0.75, 0.4], caving: [0.38, 0.3, 0.4, -1] };

// ---------- on the floor ----------
const mix = (a, b, u) => a + (b - a) * u;
const lerp = (a, b, u) => a.clone().lerp(b, u);
// One straight body from the toes to the shoulders. S: shoulders, A: ankles, drop: how far the hips leave that line.
function plank(S, A, drop, hands, w = 0.12) {
  const H = lerp(A, S, 0.875 / 1.34).addScaledVector(UP, drop);
  return { f: F, base: V(0, H.y - 0.925, H.z), axis: S.clone().sub(H), hands, palm: true, toe: [1, 1], feet: [V(w, A.y - 0.07, A.z), V(-w, A.y - 0.07, A.z)], out: 0.1 };
}
const ground = (x, z) => [V(x, 0.035, z), V(-x, 0.035, z)];
const high = (y, z) => ({ S: V(0, y, z), A: V(0, 0.13, z - Math.sqrt(1.34 ** 2 - (y - 0.13) ** 2)) });
function pushup(k, u) {
  const deep = k === 'high' ? 0.45 : 1, { S, A } = high(mix(0.57, 0.24, u * deep), 0.52);
  return plank(S, A, k === 'sag' ? -0.15 : k === 'pike' ? 0.24 : 0, ground(0.24, 0.54));
}
function hold(k, u) {
  const { S, A } = high(0.33 + Math.sin(u * Math.PI) * 0.006, 0.5);
  return plank(S, A, k === 'sag' ? -0.13 * (0.6 + 0.4 * u) : k === 'pike' ? 0.26 * (0.7 + 0.3 * u) : 0, [V(0.17, 0.045, 0.75), V(-0.17, 0.045, 0.75)]);
}
// Stand, hands to the floor, feet back to a plank. Played forwards and then backwards.
function burpee(k, u) {
  if (k === 'nofloor') u *= 0.5;
  const a = Math.min(1, u * 2), b = Math.max(0, u * 2 - 1), z = 0.45, S = high(0.57, z);
  const turn = mix(0, 0.95, a), stand = V(0, mix(0.915, 0.4, a), mix(0, -0.08, a));
  const H1 = lerp(S.A, S.S, 0.875 / 1.34), H = lerp(stand, H1, b), ax = lerp(V(0, Math.cos(turn), Math.sin(turn)), S.S.clone().sub(H1).normalize(), b);
  const foot = mix(0.02, S.A.z, b), up = Math.sin(b * Math.PI) * 0.12 + mix(0, 0.06, Math.min(1, u * 1.6));
  return {
    f: F, base: V(0, H.y - 0.925, H.z), axis: ax, out: 0.4 * (1 - b) + 0.1, palm: a > 0.85, toe: [Math.min(1, u * 1.6), Math.min(1, u * 1.6)],
    feet: [V(0.13, up, foot), V(-0.13, up, foot)],
    hands: (s, e, f, i) => hip(s, e, f).lerp(ground(0.22, z + 0.02)[i], a),
  };
}
function lunge(k, u) {
  const wide = k === 'narrow' ? 0.2 : 0.46, deep = k === 'short' ? 0.09 : k === 'narrow' ? 0.3 : 0.31, start = k === 'narrow' ? 0.03 : 0.17;
  return { f: F, base: V(0, 0, 0), feet: [V(0.1, 0, wide), V(-0.1, 0.09, -wide - 0.02)], toe: [0, 0.85], crouch: start + deep * u, back: 0, lean: k === 'tip' ? 0.1 + 0.95 * u : 0.03, look: k === 'tip' ? -0.3 * u : 0.05, out: 0.08, hands: (s, e, f) => s.clone().addScaledVector(e, 0.1).addScaledVector(f, 0.1).addScaledVector(UP, -0.4) };
}

// Feet out and arms up at the same time, with a small hop on the way.
function jack(k, u) {
  const w = 0.12 + (k === 'feet' ? 0.03 : 0.36) * u, hop = 0.07 * Math.sin(u * Math.PI);
  return { feet: [V(w, hop, 0.03), V(-w, hop, 0.03)], hands: rise(k === 'half' ? u * 0.55 : u, k === 'half' ? 0.3 : 0.1, 0.52), f: F, base: V(0, hop, 0), crouch: 0.02 + (k === 'feet' ? 0 : 0.07) * u, look: 0.05 * u, out: 0.12 };
}

// faults: title, how to fix it, what Bhima shouts, what that means
export const MOVES = {
  squat: {
    name: 'Squats',
    far: 'Squat',
    unit: ['squat', 'squats'],
    how: 'Feet apart, hips back, chest up.',
    faults: {
      lean: ['Lift your chest', 'Look ahead and keep your weight on your heels. Your back stays long.', 'Zameen pe kya dhoond rahe ho?', 'What are you looking for on the ground?'],
      shallow: ['Go a little lower', 'Push your hips back, as if a low chair is behind you. Stop earlier if it hurts.', 'Aadha squat? Aadha pyramid!', 'Half a squat? Half a pyramid!'],
      caving: ['Push your knees out', 'Point your knees the same way as your toes.', 'Ghutne bahar! Bahar!', 'Knees out! Out!'],
    },
    pose(k, u) {
      const [c, l, b, o] = SQUAT[k];
      return { feet: feet(0.19), hands: front(u), f: F, crouch: c * u - 0.01, lean: l * u, back: b, out: o > 0 ? o : 0.3 + (o - 0.3) * u, look: k === 'lean' ? -0.5 * u : 0.05 };
    },
  },
  raise: {
    name: 'Arm raises',
    far: 'Arms up',
    unit: ['arm raise', 'arm raises'],
    how: 'Both arms up beside your ears, then all the way down.',
    faults: {
      half: ['Reach all the way up', 'Straighten your elbows and bring your arms close to your ears.', 'Patang uda rahe ho kya?', 'Are you flying a kite?'],
    },
    pose: (k, u) => ({ feet: feet(0.13), hands: rise(k === 'good' ? u : u * 0.55, k === 'good' ? 0.04 : 0.3, 0.53), f: F, crouch: -0.01, look: 0.1 * u, lean: k === 'good' ? 0 : -0.12 * u }),
  },
  jack: {
    name: 'Jumping jacks',
    far: 'Jacks',
    unit: ['jumping jack', 'jumping jacks'],
    how: 'Jump your feet apart and swing both arms up, then back. You can step out instead of jumping.',
    faults: {
      half: ['Reach all the way up', 'Straighten your elbows and bring your arms close to your ears.', 'Patang uda rahe ho kya?', 'Are you flying a kite?'],
      feet: ['Jump your feet wider', 'Land softly with your feet wider than your shoulders. You can step out instead of jumping.', 'Pair chipak gaye kya?', 'Are your feet glued together?'],
    },
    pose: jack,
  },
  lunge: {
    name: 'Lunges',
    far: 'Lunge',
    unit: ['lunge', 'lunges'],
    how: 'One long step forward, then lower your back knee. Swap legs.',
    faults: {
      short: ['Drop your back knee', 'Lower until your front thigh is nearly level. Stop earlier if it hurts.', 'Jhuke bhi nahi aur ho gaya?', "You didn't even bend, and it's done?"],
      tip: ['Keep your chest up', 'Stay tall, with your shoulders over your hips.', 'Chappal dhoond rahe ho?', 'Are you looking for your slippers?'],
      narrow: ['Take a longer step', 'Leave a big gap between your front and back foot.', 'Itna chhota kadam?', 'Such a tiny step?'],
    },
    pose: lunge,
  },
  pushup: {
    name: 'Push-ups',
    far: 'Push up',
    unit: ['push-up', 'push-ups'],
    floor: true,
    wide: true,
    how: 'Side on to the camera. Chest down, body straight, then push.',
    faults: {
      high: ['Go lower', 'Bend your elbows until they make a square corner.', 'Zameen kaat-ti nahi hai!', "The floor doesn't bite!"],
      sag: ['Lift your hips', 'Squeeze your belly so your body is one straight line.', 'Beech mein jhoola kyun?', 'Why is there a swing in the middle?'],
      pike: ['Lower your hips', 'Your seat is too high. Make one straight line from head to heels.', 'Tambu lagaya hai kya?', 'Have you put up a tent?'],
    },
    pose: pushup,
  },
  plank: {
    name: 'Plank',
    far: 'Plank',
    unit: ['second of plank', 'seconds of plank'],
    floor: true,
    wide: true,
    how: 'Side on to the camera. Elbows down, body straight, hold still.',
    faults: {
      sag: ['Lift your hips', 'Squeeze your belly so your body is one straight line.', 'Beech mein jhoola kyun?', 'Why is there a swing in the middle?'],
      pike: ['Lower your hips', 'Your seat is too high. Make one straight line from head to heels.', 'Tambu lagaya hai kya?', 'Have you put up a tent?'],
    },
    pose: hold,
  },
  burpee: {
    name: 'Burpees',
    far: 'Burpee',
    unit: ['burpee', 'burpees'],
    floor: true,
    how: 'Side on to the camera. Hands down, feet back, feet in, stand up.',
    faults: {
      nofloor: ['Kick your feet back', 'Put your hands on the floor and go all the way to a plank before you stand up.', 'Yeh toh sirf uthak-baithak hai!', "That's only a sit-up-stand-up!"],
    },
    pose: burpee,
  },
  reach: {
    name: 'Break the pot',
    far: 'Reach!',
    how: 'Reach up with both hands and hold it.',
    faults: {
      bend: ['Reach with both arms', 'Stretch both arms straight up and stay tall.', 'Ek haath se matki nahi tootegi!', "You can't break the pot with one hand!"],
    },
    pose: (k, u) => ({ feet: feet(0.14), hands: (s, e, f, i) => (k !== 'good' && i ? hip(s, e, f) : rise(u, 0.1, 0.5)(s, e)), f: F, crouch: k === 'good' ? 0.1 * (1 - u) - 0.012 : 0.1, look: 0.3 * u }),
  },
};

// A quiet pose for the page that shows when something hurts: sitting on a stool with a glass of water.
export const SIT = { pose: (k, u) => ({ feet: feet(0.14).map((v) => v.add(V(0, 0, 0.36))), base: V(0, 0, 0), hands: (s, e, f, i) => (i ? s.clone().addScaledVector(f, 0.24).addScaledVector(e, -0.06).addScaledVector(UP, -0.12 + 0.2 * u) : s.clone().addScaledVector(f, 0.36).addScaledVector(UP, -0.34)), f: F, crouch: 0.4, back: 0, out: 0.2, lean: 0.04, look: 0.1 * u }) };
