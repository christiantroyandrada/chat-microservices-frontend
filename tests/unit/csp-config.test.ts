import { afterEach, expect, it, vi } from 'vitest';

async function loadDirectives(mode: string, api?: string, websocket?: string) {
	vi.resetModules();
	vi.stubEnv('NODE_ENV', mode);
	vi.stubEnv('PUBLIC_API_URL', api);
	vi.stubEnv('PUBLIC_WS_URL', websocket);
	const { default: config } = await import('../../svelte.config.js');
	return config.kit?.csp?.directives;
}

afterEach(() => vi.unstubAllEnvs());

it('limits production to the configured origins and allows existing theme attributes', async () => {
	const directives = await loadDirectives(
		'production',
		'https://api.example.test/v1',
		'wss://chat.example.test:8443/ws/v1'
	);
	expect(directives).toMatchObject({
		'connect-src': ['self', 'https://api.example.test', 'wss://chat.example.test:8443'],
		'style-src': ['self'],
		'style-src-attr': ['unsafe-inline']
	});
});

it.each([
	['https://chat.example.test', undefined, 'wss://chat.example.test'],
	['http://localhost:4173', undefined, 'ws://localhost:4173'],
	['http://localhost:4173', 'ws://localhost:8090', 'ws://localhost:8090']
])('supports the WebSocket origin for %s with override %s', async (api, websocket, expected) => {
	const directives = await loadDirectives('production', api, websocket);
	expect(directives?.['connect-src']).toEqual(['self', api, expected]);
});

it.each([
	[undefined, undefined],
	['invalid', 'invalid'],
	['file:///tmp/api', 'ftp://relay.example.test']
])('keeps self when the configured URLs are absent or unsupported (%s, %s)', async (api, ws) => {
	const directives = await loadDirectives('production', api, ws);
	expect(directives?.['connect-src']).toEqual(['self']);
});

it('allows Vite HMR and the local API during development', async () => {
	const directives = await loadDirectives('development');
	expect(directives?.['connect-src']).toEqual(['self', 'ws:', 'wss:', 'http://localhost']);
});
