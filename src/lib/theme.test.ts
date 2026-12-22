import { expect, it } from 'vitest';
import page from '../../index.html?raw';
import hosting from '../../netlify.toml?raw';

it('the theme script in index.html is allowed by the security policy', async () => {
  const script = /<script>(.*?)<\/script>/s.exec(page)?.[1] ?? '';
  expect(script).toContain('eoka.theme');
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(script));
  const hash = btoa(String.fromCharCode(...new Uint8Array(digest)));
  expect(hosting).toContain(`'sha256-${hash}'`);
});
