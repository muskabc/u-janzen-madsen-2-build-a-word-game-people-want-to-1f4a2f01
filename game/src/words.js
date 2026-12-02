// The word bank for Vowel Void: everyday words, each with a short original clue.
// The clue is the player's lifeline in the late rounds, when the void has eaten
// almost every letter, so each one is written to pin the word down on its own.

export const WORDS = [
  { word: 'PLANET', clue: 'A world that circles a star' },
  { word: 'GUITAR', clue: 'Six strings you strum' },
  { word: 'HARBOR', clue: 'Where ships come to rest' },
  { word: 'PUZZLE', clue: 'It begs to be solved' },
  { word: 'LANTERN', clue: 'A portable light in a cage' },
  { word: 'VOYAGE', clue: 'A long trip by sea' },
  { word: 'CASTLE', clue: "A king's stone fortress" },
  { word: 'MEADOW', clue: 'A field of grass and flowers' },
  { word: 'ROCKET', clue: 'It blasts off to space' },
  { word: 'BRIDGE', clue: 'It carries you over water' },
  { word: 'GARDEN', clue: 'Where vegetables grow' },
  { word: 'THUNDER', clue: "The sky's loud drumroll" },
  { word: 'COMPASS', clue: 'It always points north' },
  { word: 'DIAMOND', clue: 'A gem that can cut glass' },
  { word: 'FEATHER', clue: "A bird's light coat" },
  { word: 'GLACIER', clue: 'A slow river of ice' },
  { word: 'HAMSTER', clue: 'A pet that stuffs its cheeks' },
  { word: 'ISLAND', clue: 'Land with water all around' },
  { word: 'JUNGLE', clue: 'A hot, tangled forest' },
  { word: 'KETTLE', clue: 'It whistles when water boils' },
  { word: 'LIBRARY', clue: 'A house full of books' },
  { word: 'MOUNTAIN', clue: 'A very tall climb' },
  { word: 'NECKLACE', clue: 'Jewellery worn at the neck' },
  { word: 'OCTOPUS', clue: 'Eight arms, three hearts' },
  { word: 'PENGUIN', clue: 'A bird that swims, not flies' },
  { word: 'QUILT', clue: 'A patchwork blanket' },
  { word: 'RAINBOW', clue: 'Colours that follow the rain' },
  { word: 'SAILBOAT', clue: 'The wind pushes it along' },
  { word: 'TELESCOPE', clue: 'It brings the stars closer' },
  { word: 'UMBRELLA', clue: 'A roof you carry' },
  { word: 'VOLCANO', clue: 'A mountain that erupts' },
  { word: 'WHISPER', clue: 'Talking very, very quietly' },
  { word: 'XYLOPHONE', clue: 'Wooden bars you tap with mallets' },
  { word: 'YOGURT', clue: 'A tangy dairy snack' },
  { word: 'ZIPLINE', clue: 'Slide down a cable, wheee' },
  { word: 'ASTRONAUT', clue: 'A traveller to the stars' },
  { word: 'BUTTERFLY', clue: 'It was a caterpillar once' },
  { word: 'CHOCOLATE', clue: "Cocoa's sweet gift" },
  { word: 'ELEPHANT', clue: 'The largest land animal' },
  { word: 'FIREWORK', clue: 'It bursts in the night sky' },
];

/** A tiny seeded random generator (mulberry32) so a seed always deals the same game. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deal `count` words for one game: shuffle the bank with the seeded rng, take the
 * first `count`, then order them shortest first so the early rounds feel gentle
 * while the void is still small.
 */
export function dealWords(seed, count) {
  const rng = makeRng(seed);
  const pool = [...WORDS];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count).sort((a, b) => a.word.length - b.word.length);
}
