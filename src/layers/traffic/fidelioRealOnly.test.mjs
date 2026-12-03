import test from 'node:test';
import assert from 'node:assert/strict';
import { createTrafficSource } from './source.js';
import { createState } from './state.js';
import { roadModesSimulate } from './roadModes.js';

const bounds = { south: -23.6, west: -46.7, north: -23.5, east: -46.6 };

function strictTraffic() {
  // If any path tries to fetch synthetic OpenStreetMap roads, this fails.
  const mapTiles = {
    async getMetadata() { throw new Error('Synthetic road source must not run'); },
    async fetchBounds() { throw new Error('Synthetic road source must not run'); },
    clear() {},
  };
  return createTrafficSource({
    mapTiles,
    roadModes: ['tomtom'],
    realOnly: true,
    label: 'TomTom measured flow',
  });
}

test('Fidelio real-only traffic offers no simulated road mode or vehicle dots', () => {
  const source = strictTraffic();
  const state = createState({ source });
  assert.deepEqual([...source.roadModes], ['tomtom']);
  assert.equal(roadModesSimulate(source.roadModes), false);
  assert.equal(state._realOnly, true);
  assert.equal(state._showLines, true);
  assert.equal(state._showDots, false);
  assert.equal(state._uncoveredMode, 'hide');
});

test('without a TomTom key, Fidelio returns unavailable instead of simulating traffic', async () => {
  const source = strictTraffic();
  const flowSnapshot = Promise.resolve({ segments: [], hasKey: false });
  await assert.rejects(
    () => source.requestRoads(bounds, { flowSnapshot }),
    /TomTom.*key|TomTom.*unavailable/,
  );
});
