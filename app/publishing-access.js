import { createHmac, timingSafeEqual } from 'node:crypto';

const challengePattern = /^[a-f0-9]{64}$/;
export function publishingChallenge(value) {
  return typeof value === 'string' && challengePattern.test(value);
}
function signature(config, challenge, expires) {
  return createHmac('sha256', config.passwordHash)
    .update(['goldtrails-publishing-owner-v1', config.origin, challenge, expires].join('\n'))
    .digest('hex');
}
export function publishingProof(config, challenge, now = Date.now()) {
  if (!publishingChallenge(challenge)) throw new Error('Invalid sign-in request');
  const expires = String(Math.floor(now / 1000) + 300);
  return [challenge, expires, signature(config, challenge, expires)].join('.');
}
export function verifyPublishingProof(config, proof, now = Date.now()) {
  const match = /^([a-f0-9]{64})\.(\d{10})\.([a-f0-9]{64})$/.exec(proof || '');
  if (!match) return false;
  const [,challenge,expires,received] = match;
  const current = Math.floor(now / 1000);
  if (+expires < current || +expires > current + 300) return false;
  return timingSafeEqual(Buffer.from(received,'hex'),Buffer.from(signature(config,challenge,expires),'hex'));
}
