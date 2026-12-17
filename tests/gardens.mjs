import assert from 'node:assert/strict';
import { GARDENS, totalBeds, locate } from '../src/data/gardens.ts';
assert.equal(GARDENS.length, 9);
assert.equal(totalBeds(), 90);
const puzzles = new Set();
for (const [garden, chapter] of GARDENS.entries()) {
  assert.equal(chapter.beds.length, 10);
  const lengths = [0, 0, 0, 0, 0, 0];
  for (const [bed, { words, letters }] of chapter.beds.entries()) {
    assert.deepEqual(locate(garden * 10 + bed), { garden, bed });
    assert.equal(words.length, letters.length);
    assert.ok(letters.length >= 3 && letters.length <= 6);
    assert.equal(words.length, new Set(words).size);
    const key = [...words].sort().join(' ');
    assert.ok(!puzzles.has(key), key);
    puzzles.add(key);
    for (const word of words) {
      assert.match(word, /^[آء-ی]{3,5}$/);
      lengths[word.length]++;
      const pool = [...letters];
      for (const ch of word) {
        const pos = pool.indexOf(ch);
        assert.ok(pos >= 0, word);
        pool.splice(pos, 1);
      }
    }
  }
  console.log(chapter.name, lengths.slice(3));
  if (garden < 3) assert.ok(lengths[3] > lengths[4] + lengths[5]);
  if (garden === 8) assert.ok(lengths[5] > lengths[3] + lengths[4]);
}

import { rating } from '../src/data/rating.ts';
for (const [errors, hints, stars] of [
  [0, 0, 3],
  [1, 0, 3],
  [2, 0, 2],
  [0, 1, 2],
  [2, 1, 1],
  [6, 0, 0],
  [1, 3, 0],
  [9, 9, 0],
]) {
  assert.equal(rating(errors, hints), stars);
}
