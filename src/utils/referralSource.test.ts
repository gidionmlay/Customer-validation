import { afterEach, describe, expect, it } from 'vitest';
import { getReferralSource } from './referralSource';

describe('getReferralSource', () => {
  afterEach(() => window.history.replaceState({}, '', '/'));

  it.each([
    ['?ref=student', 'student'],
    ['?ref=steward-companion', 'steward-companion'],
    ['', 'direct'],
    ['?ref=unknown', 'direct'],
  ])('maps %s to %s', (query, expected) => {
    window.history.replaceState({}, '', '/' + query);
    expect(getReferralSource()).toBe(expected);
  });
});
