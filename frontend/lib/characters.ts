'use client'

import Image from 'next/image'

const characterImages = {
  shinchan: 'https://i.pinimg.com/originals/35/91/2c/35912c67030bfc9f2c67c7e71dbddf65.png',
  doraemon: 'https://i.pinimg.com/originals/6c/49/ab/6c49ab9b8f6c42e14b4b6df692bac64c.png',
  pikachu: 'https://assets.pokemon.com/assets/cms2/img/pokedex/full/025.png',
  totoro: 'https://i.pinimg.com/originals/f1/5e/28/f15e28e8e3e3e5e7e4f9b4a7f2b8d9c3.png',
  nobita: 'https://i.pinimg.com/originals/45/3e/12/453e1245de8c45e8e9f9a8d7c6b5e4f3.png',
  dorami: 'https://i.pinimg.com/originals/8a/7d/3f/8a7d3f923e8d4e8a9f8b7c6d5e4a3b2c.png',
  naruto: 'https://i.pinimg.com/originals/8b/e5/b8/8be5b87b34f1e53e9f89b7c6d5e4f3a2.png',
  goku: 'https://i.pinimg.com/originals/c8/3f/1e/c83f1e92a7b3c4d5e6f7a8b9c0d1e2f3.png',
  sonic: 'https://i.pinimg.com/originals/2a/3b/4c/2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d.png',
  mickey: 'https://i.pinimg.com/originals/4d/5e/6f/4d5e6f7g8h9i0j1k2l3m4n5o6p7q8r9s.png',
  elmo: 'https://i.pinimg.com/originals/5e/6f/7g/5e6f7g8h9i0j1k2l3m4n5o6p7q8r9s0t.png',
  SpongeBob: 'https://i.pinimg.com/originals/6f/7g/8h/6f7g8h9i0j1k2l3m4n5o6p7q8r9s0t1u.png',
  bugsbunny: 'https://i.pinimg.com/originals/d5/4e/a9/d54ea95b9e4f8d6c5a3b2e1f0a9b8c7d.png',
  hellokitty: 'https://i.pinimg.com/originals/e6/5f/ba/e65fba0c1d2e3f4a5b6c7d8e9f0a1b2c.png',
  winniepooh: 'https://i.pinimg.com/originals/f7/6g/cb/f76gcb1d2e3f4a5b6c7d8e9f0a1b2c3d.png',
  po: 'https://i.pinimg.com/originals/a8/7h/dc/a87hdc2e3f4a5b6c7d8e9f0a1b2c3d4e.png',
  stitch: 'https://i.pinimg.com/originals/b9/8i/ed/b98ied3f4a5b6c7d8e9f0a1b2c3d4e5f.png',
  peppapig: 'https://i.pinimg.com/originals/ca/9j/fe/ca9jfe4g5h6i7j8k9l0m1n2o3p4q5r6s.png',
  minions: 'https://i.pinimg.com/originals/db/ak/gf/dbakgf5h6i7j8k9l0m1n2o3p4q5r6s7t.png',
  dory: 'https://i.pinimg.com/originals/ec/bl/hg/ecblhg6i7j8k9l0m1n2o3p4q5r6s7t8u.png',
  garfield: 'https://i.pinimg.com/originals/fd/cm/ih/fdcmih7j8k9l0m1n2o3p4q5r6s7t8u9v.png',
  scoobydoo: 'https://i.pinimg.com/originals/ge/dn/ji/gedniji8k9l0m1n2o3p4q5r6s7t8u9v0w.png',
  simba: 'https://i.pinimg.com/originals/hf/eo/kj/hfeokj9l0m1n2o3p4q5r6s7t8u9v0w1x.png',
  woody: 'https://i.pinimg.com/originals/ig/fp/lk/igfplk0m1n2o3p4q5r6s7t8u9v0w1x2y.png',
  olaf: 'https://i.pinimg.com/originals/jh/gq/ml/jhgqml1n2o3p4q5r6s7t8u9v0w1x2y3z.png',
  mcqueen: 'https://i.pinimg.com/originals/ki/hr/nm/kihrm2o3p4q5r6s7t8u9v0w1x2y3z4a.png',
  dumbo: 'https://i.pinimg.com/originals/lj/is/on/ljison3p4q5r6s7t8u9v0w1x2y3z4a5b.png',
  tigger: 'https://i.pinimg.com/originals/mk/jt/po/mkjtpo4q5r6s7t8u9v0w1x2y3z4a5b6c.png',
  eeyore: 'https://i.pinimg.com/originals/nl/ku/qp/nlkuqp5r6s7t8u9v0w1x2y3z4a5b6c7d.png',
  bambi: 'https://i.pinimg.com/originals/om/lv/rq/omlvrq6s7t8u9v0w1x2y3z4a5b6c7d8e.png',
  cinderella: 'https://i.pinimg.com/originals/pn/mw/sr/pnmwsr7t8u9v0w1x2y3z4a5b6c7d8e9f.png',
  nemo: 'https://i.pinimg.com/originals/qo/nx/ts/qonxts8u9v0w1x2y3z4a5b6c7d8e9f0g.png',
  jasmine: 'https://i.pinimg.com/originals/rp/oy/ut/rpoyut9v0w1x2y3z4a5b6c7d8e9f0g1h.png',
  belle: 'https://i.pinimg.com/originals/sq/pz/vu/sqpzvu0w1x2y3z4a5b6c7d8e9f0g1h2i.png',
  rapunzel: 'https://i.pinimg.com/originals/tr/qa/wv/trqawv1x2y3z4a5b6c7d8e9f0g1h2i3j.png',
  buzz: 'https://i.pinimg.com/originals/us/rb/xw/usrbxw2y3z4a5b6c7d8e9f0g1h2i3j4k.png',
  remy: 'https://i.pinimg.com/originals/vt/sc/yx/vtscyx3z4a5b6c7d8e9f0g1h2i3j4k5l.png',
  wallE: 'https://i.pinimg.com/originals/wu/td/zy/wutdzy4a5b6c7d8e9f0g1h2i3j4k5l6m.png',
  paddington: 'https://i.pinimg.com/originals/xv/ue/az/xvueaz5b6c7d8e9f0g1h2i3j4k5l6m7n.png',
  paddingtonbear: 'https://i.pinimg.com/originals/yw/vf/ba/ywvfba6c7d8e9f0g1h2i3j4k5l6m7n8o.png',
  manny: 'https://i.pinimg.com/originals/zx/wg/cb/zxwgcb7d8e9f0g1h2i3j4k5l6m7n8o9p.png',
}

export type CharacterType = keyof typeof characterImages

interface UnlockedCharacterProps {
  character: CharacterType
  name: string
  description: string
  unlockLevel: number
}

export const UNLOCKED_CHARACTERS: UnlockedCharacterProps[] = [
  { character: 'shinchan', name: 'Shinchan', description: 'Playful & Fun Buddy', unlockLevel: 0 },
  { character: 'doraemon', name: 'Doraemon', description: 'Helpful Guide', unlockLevel: 0 },
  { character: 'pikachu', name: 'Pikachu', description: 'Electric Friend', unlockLevel: 5 },
  { character: 'totoro', name: 'Totoro', description: 'Calm Companion', unlockLevel: 10 },
  { character: 'nobita', name: 'Nobita', description: 'Study Partner', unlockLevel: 15 },
  { character: 'dorami', name: 'Dorami', description: 'Smart Sister', unlockLevel: 20 },
  { character: 'naruto', name: 'Naruto', description: 'Determined Hero', unlockLevel: 25 },
  { character: 'goku', name: 'Goku', description: 'Power Friend', unlockLevel: 30 },
  { character: 'sonic', name: 'Sonic', description: 'Speedster Buddy', unlockLevel: 35 },
  { character: 'mickey', name: 'Mickey Mouse', description: 'Classic Friend', unlockLevel: 40 },
  { character: 'elmo', name: 'Elmo', description: 'Joyful Companion', unlockLevel: 45 },
  { character: 'SpongeBob', name: 'SpongeBob', description: 'Cheerful Friend', unlockLevel: 50 },
  { character: 'bugsbunny', name: 'Bugs Bunny', description: 'Clever Troublemaker', unlockLevel: 55 },
  { character: 'hellokitty', name: 'Hello Kitty', description: 'Sweet & Kind Friend', unlockLevel: 60 },
  { character: 'winniepooh', name: 'Winnie Pooh', description: 'Friendly Bear', unlockLevel: 65 },
  { character: 'po', name: 'Po The Dragon', description: 'Brave Warrior', unlockLevel: 70 },
  { character: 'stitch', name: 'Stitch', description: 'Mischievous Companion', unlockLevel: 75 },
  { character: 'peppapig', name: 'Peppa Pig', description: 'Playful Friend', unlockLevel: 80 },
  { character: 'minions', name: 'Minions', description: 'Crazy & Funny Friends', unlockLevel: 85 },
  { character: 'dory', name: 'Dory', description: 'Optimistic Fish', unlockLevel: 90 },
  { character: 'garfield', name: 'Garfield', description: 'Lazy Cat Friend', unlockLevel: 95 },
  { character: 'scoobydoo', name: 'Scooby Doo', description: 'Mystery Solver', unlockLevel: 100 },
  { character: 'simba', name: 'Simba', description: 'Brave Lion King', unlockLevel: 110 },
  { character: 'woody', name: 'Woody', description: 'Toy Story Leader', unlockLevel: 120 },
  { character: 'olaf', name: 'Olaf', description: 'Huggable Snowman', unlockLevel: 130 },
  { character: 'mcqueen', name: 'Lightning McQueen', description: 'Fast & Cool Car', unlockLevel: 140 },
  { character: 'dumbo', name: 'Dumbo', description: 'Flying Elephant', unlockLevel: 150 },
  { character: 'tigger', name: 'Tigger', description: 'Bouncy Tiger', unlockLevel: 160 },
  { character: 'eeyore', name: 'Eeyore', description: 'Gloomy but Loyal', unlockLevel: 170 },
  { character: 'bambi', name: 'Bambi', description: 'Gentle Deer', unlockLevel: 180 },
  { character: 'cinderella', name: 'Cinderella', description: 'Magical Princess', unlockLevel: 190 },
  { character: 'nemo', name: 'Nemo', description: 'Brave Little Fish', unlockLevel: 200 },
  { character: 'jasmine', name: 'Jasmine', description: 'Independent Princess', unlockLevel: 210 },
  { character: 'belle', name: 'Belle', description: 'Bookworm Princess', unlockLevel: 220 },
  { character: 'rapunzel', name: 'Rapunzel', description: 'Adventurous Princess', unlockLevel: 230 },
  { character: 'buzz', name: 'Buzz Lightyear', description: 'Space Ranger Hero', unlockLevel: 240 },
  { character: 'remy', name: 'Remy The Rat', description: 'Aspiring Chef', unlockLevel: 250 },
  { character: 'wallE', name: 'WALL-E', description: 'Charming Robot', unlockLevel: 260 },
  { character: 'paddington', name: 'Paddington Bear', description: 'Polite & Helpful', unlockLevel: 270 },
  { character: 'paddingtonbear', name: 'Paddington Classic', description: 'Marmalade Lover', unlockLevel: 280 },
  { character: 'manny', name: 'Manny The Mammoth', description: 'Ice Age Hero', unlockLevel: 300 },
]

export function getCharacterImage(character: CharacterType): string {
  return characterImages[character] || characterImages.shinchan
}

export function getUnlockedCharacters(stars: number): UnlockedCharacterProps[] {
  return UNLOCKED_CHARACTERS.filter(char => stars >= char.unlockLevel)
}

export function getNextUnlock(stars: number): UnlockedCharacterProps | null {
  const locked = UNLOCKED_CHARACTERS.find(char => stars < char.unlockLevel)
  return locked || null
}
