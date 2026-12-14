export type ReferralSource = 'student' | 'steward-companion' | 'direct';

export function getReferralSource(): ReferralSource {
  if (typeof window === 'undefined') return 'direct';
  const ref = new URLSearchParams(window.location.search).get('ref');
  return ref === 'student' || ref === 'steward-companion' ? ref : 'direct';
}
