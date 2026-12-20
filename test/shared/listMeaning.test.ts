import { describe, expect, it } from 'vitest';
import { listMeaning } from '../../src/shared/listMeaning';

describe('listMeaning', () => {
  it.each([
    ['to work; to operate, to function', 'work; operate, function'],
    ['to be advanced, to be promoted', 'be advanced, be promoted'],
    ['to land (a plane); to impose (a task, responsibility) (coll.)', 'land (a plane); impose (a task, responsibility) (coll.)'],
    ['To yawn', 'yawn'],
    ['digitise, digitalise', 'digitise, digitalise'],
    ['to listen to, to obey', 'listen to, obey'],
    ['rarely used in this sense (לְהוֹרִיק, to become green); the same form', 'rarely used in this sense (לְהוֹרִיק, to become green); the same form'],
    ['to land (a plane, to the ground); to impose', 'land (a plane, to the ground); impose'],
    ['  to wait', '  wait'],
  ])('%s', (input, output) => {
    expect(listMeaning(input)).toBe(output);
  });
});
