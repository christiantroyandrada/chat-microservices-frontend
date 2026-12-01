import adapter from '@sveltejs/adapter-node';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @typedef {NonNullable<NonNullable<import('@sveltejs/kit').KitConfig['csp']>['directives']>['connect-src']} ConnectSources */

const connectSources = ['self'];
const development = process.env.NODE_ENV === 'development';
const apiUrl = process.env.PUBLIC_API_URL || (development ? 'http://localhost' : '');
if (development) connectSources.push('ws:', 'wss:'); // Vite HMR
if (URL.canParse(apiUrl)) {
	const { origin, protocol } = new URL(apiUrl);
	if (protocol === 'http:' || protocol === 'https:') connectSources.push(origin);
}
const websocketUrl = process.env.PUBLIC_WS_URL || apiUrl;
if (!development && URL.canParse(websocketUrl)) {
	const { protocol, host } = new URL(websocketUrl);
	if (protocol === 'https:' || protocol === 'wss:') connectSources.push(`wss://${host}`);
	if (protocol === 'http:' || protocol === 'ws:') connectSources.push(`ws://${host}`);
}

/** @type {import('@sveltejs/kit').Config} */
const config = {
	// Consult https://svelte.dev/docs/kit/integrations
	// for more information about preprocessors
	preprocess: vitePreprocess(),

	kit: {
		// Use adapter-node for Docker deployment
		adapter: adapter({
			out: 'build',
			precompress: true
		}),
		// CSP with nonces — SvelteKit auto-adds nonces to its inline scripts/styles
		csp: {
			mode: 'auto',
			directives: {
				'default-src': ['self'],
				'script-src': ['self'],
				'style-src': ['self'],
				'style-src-attr': ['unsafe-inline'],
				'connect-src': /** @type {ConnectSources} */ (connectSources),
				'img-src': ['self', 'data:', 'https://res.cloudinary.com'],
				'font-src': ['self'],
				'manifest-src': ['self'],
				'worker-src': ['self'],
				'frame-ancestors': ['none'],
				'base-uri': ['self'],
				'form-action': ['self']
			}
		}
	}
};

export default config;
