/**
 * Self-check for the homepage's race and club picks.
 *
 * Run: JITI_ALIAS="{\"@\":\"$PWD/src\"}" npx jiti src/lib/home-picks.check.mts
 */
import assert from 'node:assert';
import type { ApiEvent } from '@/app/running-events/page';
import { pickClubs, pickRaces, roundDown, tidyTitle } from '@/lib/home-picks';

assert.equal(roundDown(183, 10), 180);
assert.equal(tidyTitle('CHIPLUN HALF MARATHON 2026'), 'Chiplun Half Marathon');
assert.equal(tidyTitle('7th Edition Christmas Jingle Run 2026'), 'Christmas Jingle Run');
assert.equal(tidyTitle('Mumbai Unity Marathon - Last Month Sale'), 'Mumbai Unity Marathon');
assert.equal(tidyTitle('2027'), '2027');

const now = Date.parse('2027-01-01T00:00:00Z');
const race = (id: string, cats: string[], more: Partial<ApiEvent> = {}): ApiEvent => ({
  id, title: `${id} run`, startTime: '2027-01-10T00:30:00Z', locationName: 'Mumbai', priceMin: 500,
  distanceCategories: cats.map((categoryName) => ({ categoryName })), ...more,
});
const cities = pickRaces([
  race('past', ['10K'], { startTime: '2026-12-30T00:30:00Z' }),
  race('closed', ['10K'], { registrationEndDate: '2026-12-31T00:00:00Z' }),
  race('soldout', ['10K'], { soldOut: true }),
  race('nodistance', []),
  race('bike', ['10K'], { title: 'Century Ride' }),
  race('alpha', ['HM', '10K', '5K']),
  race('twin', ['HM'], { title: 'ALPHA RUN 2027' }), // same race from another listing site
  race('bravo', ['HM'], { priceMin: 0 }),
  race('charlie', ['M'], { startTime: '2027-02-07T00:30:00Z' }),
], now);
const mumbai = cities.find((c) => c.label === 'Mumbai')!;
assert.deepEqual(mumbai.items.map((r) => r.id), ['alpha', 'bravo', 'charlie']);
assert.deepEqual(
  mumbai.items.map((r) => [r.when, r.num, r.fee]),
  [
    ['Sun, 10 Jan', '21K', 'From ₹500'],
    ['Sun, 10 Jan', '21K', 'Free'],
    ['Sun, 7 Feb', '42K', 'From ₹500'],
  ],
);
assert.ok(!cities.some((c) => c.label === 'Pune'), 'a city with no races has no tab');

const clubs = pickClubs([
  { slug: 'a', name: 'A | since 2010', city: 'Pune', tags: ['marathon-training'], postRunActivities: ['rave', 'coffee'] },
  { slug: 'b', name: 'B', city: 'Pune', postRunActivities: ['coffee', 'ice-bath'] },
  { slug: 'c', name: 'C', city: 'Pune' },
]).find((c) => c.label === 'Pune')!.items;
assert.deepEqual(clubs.map((c) => [c.slug, c.name, c.vibe, c.does]), [
  ['a', 'A', 'race', 'Marathon training'],
  ['b', 'B', 'coffee', 'Coffee, ice bath'],
]);

const pics = new Map([['ran', 'run'], ['cover', 'run']]);
assert.deepEqual(
  pickClubs([
    { slug: 'big', name: 'Big', city: 'Pune', postRunActivities: ['coffee'], stats: { members: 900 }, headerImageUrl: 'logo', logoUrl: 'logo' },
    { slug: 'ran', name: 'Ran', city: 'Pune', postRunActivities: ['coffee'], headerImageUrl: 'logo', logoUrl: 'logo' },
    { slug: 'cover', name: 'Cover', city: 'Pune', postRunActivities: ['yoga'], headerImageUrl: 'own', logoUrl: 'logo' },
  ], pics).find((c) => c.label === 'Pune')!.items.map((c) => [c.slug, c.img]),
  [['ran', 'run'], ['cover', 'own'], ['big', 'logo']],
);
console.log('home-picks.check ok');
