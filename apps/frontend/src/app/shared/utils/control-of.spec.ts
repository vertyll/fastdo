import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { controlOf } from './control-of';

describe('controlOf', () => {
  it('follows the signal, and hands over only what is chosen', () => {
    const shown = signal('one');
    const chosen: string[] = [];
    const control = TestBed.runInInjectionContext(() => controlOf(shown, value => chosen.push(value)));

    shown.set('two');
    TestBed.tick();
    expect(control.value).toBe('two');
    expect(chosen).toEqual([]);

    control.setValue('three');
    expect(chosen).toEqual(['three']);
  });
});
