import { describe, expect, it } from 'vitest';
import { decodeShare, encodeShare } from './shareCode';

const raw = (value: unknown) => 'RP1:' + btoa(JSON.stringify(value));

describe('share codes', () => {
  it('restores what was shared, including Ukrainian text', () => {
    const data = {
      raid: [{ k: 'bb_stone', q: 2, hp: '' as const }],
      kit: [{ s: 'rifle.ak', q: 1 }],
      binds: ['bind j chat.say "Привіт"'],
    };
    expect(decodeShare(encodeShare(data))).toEqual({ v: 1, ...data });
  });

  it('ignores line breaks added by messengers', () => {
    const code = encodeShare({ binds: ['bind z +zoom'] });
    expect(decodeShare(code.slice(0, 12) + '\n ' + code.slice(12))?.binds).toEqual(['bind z +zoom']);
  });

  it('rejects markup hidden in a quantity, as in the old version', () => {
    const attack = '"><img src=x onerror="alert(1)">';
    expect(decodeShare(raw({ v: 1, raid: [{ k: 'bb_stone', q: attack, hp: '' }] }))).toBeNull();
    expect(decodeShare(raw({ v: 1, raid: [{ k: 'bb_stone', q: 1, hp: attack }] }))).toBeNull();
    expect(decodeShare(raw({ v: 1, kit: [{ s: attack, q: 1 }] }))).toBeNull();
  });

  it('rejects a bind that hides a second console command on a new line', () => {
    expect(decodeShare(raw({ v: 1, binds: ['bind z +zoom\nquit'] }))).toBeNull();
  });

  it('drops unknown fields', () => {
    expect(decodeShare(raw({ v: 1, binds: [], mapKey: 'secret' }))).toEqual({ v: 1, binds: [] });
  });

  it.each(['', 'hello', 'RP1:', 'RP1:%%%', raw(null), raw([]), raw({ v: 2 }), raw({ v: 1, raid: 5 })])(
    'returns null for a damaged code: %s',
    (code) => {
      expect(decodeShare(code)).toBeNull();
    },
  );
});
