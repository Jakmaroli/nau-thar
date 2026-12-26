import test from 'node:test';
import assert from 'node:assert/strict';
import { SWAP, callsFriend } from '../public/friend.js';
import { CODES } from '../public/tongues.js';

test('a call for a friend is understood in every language', () => {
  for (const s of ['Friend, save me!', 'friend, help!', 'दोस्त, मदद करो', 'मैत्रिणी, वाचव!', "my friend's turn", 'swap with my friend', 'dost bachao', 'दोस्त, बचाओ!', 'দোস্ত, বাঁচাও!', 'मित्रा, वाचव!', 'દોસ્ત, બચાવ!', 'ਦੋਸਤ, ਬਚਾ ਲੈ!', 'நண்பா, காப்பாத்து!', 'మిత్రమా, కాపాడు!', 'ಗೆಳೆಯಾ, ಕಾಪಾಡು!', 'കൂട്ടുകാരാ, രക്ഷിക്കൂ!', 'ସାଙ୍ଗ, ବଞ୍ଚାଅ!']) assert.ok(callsFriend(s), s);
});
test('an excuse about a friend is still an excuse', () => {
  for (const s of ["my friend's wedding is today", "I have to turn up at my friend's wedding", 'मेरे दोस्त ने मुझे बचाया था', 'my friend is calling', 'दोस्त की शादी है', 'दोस्त का फ़ोन आया', 'বন্ধুর জন্মদিন', 'நண்பன் கல்யாணம்', 'save me', 'my turn is over', '']) assert.ok(!callsFriend(s), s);
});
test('both lines exist in every language', () => { for (const k in SWAP) { assert.equal(SWAP[k].length, CODES.length); SWAP[k].forEach((l) => assert.ok(l.say && l.rom)); } });
