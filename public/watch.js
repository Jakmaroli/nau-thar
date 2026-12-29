// "Judges: watch a round". A sample of about a minute and a half, with people on film (reel.js), or the painted person if the film does not load.
// The camera stays off and nothing is saved.
// Every yield is a pause in seconds. A pause with `heard` also waits until the one speaking has finished.
export const ROUND = [['lunge', 4], ['squat', 5], ['pushup', 10], ['raise', 4], ['reach', 1]];

export function* sample(g) {
  const heard = (secs) => ({ secs, heard: true });
  function* reps(from, to) { for (let n = from; n > to; n--) yield* g.rep(n - 1); }

  g.exercise(0);
  g.tell('The camera watches you. Every rep helps someone climb.');
  yield 2.6;
  yield* reps(4, 0);
  g.climb();
  yield heard(1.8);

  g.exercise(1);
  yield* reps(5, 2);
  g.tell('Slow down, and they wobble and shout.');
  g.wobble(0.75);
  yield 1.2;
  g.shout('hurry');
  yield heard(3);
  g.tell('Give an excuse, and they answer back. A good one buys you rest.');
  g.player('My chai is getting cold');
  yield 3.2;
  g.wobble(0);
  g.chai('manju');
  yield* g.rest(5);
  g.player('How many left?');
  yield 2;
  g.haggle('bhima', 'left', 2);
  yield heard(2);
  yield* reps(2, 0);
  g.climb();
  yield heard(1.8);

  g.exercise(2);
  g.tell('The camera watches you. Every rep helps someone climb.');
  yield* reps(10, 8);
  g.tell('Or bargain. They ask for more, and you agree on a number.');
  g.player('Only {n} more!', { n: 4 });
  yield 2.8;
  g.haggle('selvi', 'counter', 7);
  yield heard(3.4);
  g.player('Only {n} more!', { n: 5 });
  yield 2.2;
  g.haggle('selvi', 'deal', 5);
  g.deal(5);
  g.tell('The camera counts what you agreed.');
  yield heard(2.8);
  yield* reps(5, 0);
  g.haggle('selvi', 'kept');
  g.deal(0);
  g.climb(true);
  yield heard(2.8);

  g.exercise(3);
  g.tell('The camera watches you. Every rep helps someone climb.');
  yield* reps(4, 2);
  g.tell('Too tired? A friend steps in and carries on for you.');
  g.player('Friend, save me!');
  yield 2.6;
  g.friend();
  yield heard(2.4);
  yield* reps(2, 0);
  g.climb();
  yield heard(1.6);

  g.exercise(4);
  g.tell('Everyone is up. Reach up, and the pot breaks!');
  yield 2.2;
  yield* g.reach();
  g.smash();
  yield 3.4;
  g.done();
}
