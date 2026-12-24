import { toggled } from './toggled';

describe('toggled', () => {
  it('adds a value, and takes it away when it is there', () => {
    const chosen = new Set(['a']);

    expect([...toggled(chosen, 'b')]).toEqual(['a', 'b']);
    expect([...toggled(chosen, 'a')]).toEqual([]);
    expect([...chosen]).toEqual(['a']);
  });
});
