import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
import { sveltekit } from '@sveltejs/kit/vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
	plugins: [tailwindcss(), sveltekit()],
	build: {
		assetsInlineLimit: 0
	},
	optimizeDeps: {
		exclude: []
	},
	ssr: {
		noExternal: []
	},
	// Disable file watcher in CI to prevent hanging processes
	server: {
		watch: process.env.CI
			? null
			: {
					ignored: ['**/node_modules/**', '**/.git/**']
				}
	},
	test: {
		// Explicitly disable watch mode in CI
		watch: false,
		// Pass with no tests to prevent CI failures on empty test runs
		passWithNoTests: true,
		// The hanging-process reporter helps identify open handles locally but
		// itself keeps the process alive on CI runners.  Use it only locally.
		reporters: process.env.CI ? ['default'] : ['default', 'hanging-process'],
		// Disable file parallelism for deterministic ordering
		fileParallelism: false,
		// Set timeouts for proper cleanup
		testTimeout: 30000,
		hookTimeout: 30000,
		teardownTimeout: 10000,
		// Coverage configuration to generate LCOV (for SonarQube/other tools)
		coverage: {
			provider: 'v8', // use V8 coverage provider
			reporter: ['lcovonly', 'lcov', 'text', 'json', 'html'],
			reportsDirectory: 'coverage',
			all: true,
			include: ['src/**/*.{ts,js,svelte}', 'scripts/**/*.mjs', 'svelte.config.js'],
			exclude: [
				'tests/**',
				'scripts/__tests__/**',
				'node_modules/**',
				'src/**/*.d.ts',
				'src/**/types.ts',
				'src/**/*.spec.ts',
				'src/**/*.test.ts',
				'src/lib/types/**',
				'src/**/index.{ts,js}',
				// Observability infrastructure — prom-client registry setup and /metrics
				// endpoint. Covered by integration/e2e, not unit tests.
				'src/lib/server/metrics.ts',
				'src/routes/metrics/+server.ts'
			],
			thresholds: {
				lines: 84,
				functions: 83,
				branches: 75,
				statements: 84
			}
		},
		expect: { requireAssertions: false },
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'client',
					environment: 'browser',
					browser: {
						enabled: true,
						provider: 'playwright',
						instances: [{ browser: 'chromium' }],
						// Ensure browser closes properly after tests
						headless: true
					},
					include: ['tests/unit/**/*.svelte.{test,spec}.{js,ts}'],
					exclude: ['src/lib/server/**'],
					setupFiles: ['./vitest-setup-client.ts'],
					// Pool options to ensure proper cleanup - use forks in CI for better cleanup
					pool: 'forks',
					poolOptions: {
						forks: {
							singleFork: true,
							isolate: true
						}
					}
				}
			},
			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['tests/unit/**/*.{test,spec}.{js,ts}'],
					exclude: [
						'tests/unit/**/*.svelte.{test,spec}.{js,ts}',
						'tests/unit/service-worker.test.ts'
					],
					// Pool options to ensure proper cleanup - use forks in CI for better cleanup
					pool: 'forks',
					poolOptions: {
						forks: {
							singleFork: true,
							isolate: true
						}
					}
				}
			},
			{
				resolve: {
					alias: {
						'$service-worker': fileURLToPath(
							new URL('./tests/fixtures/service-worker-assets.ts', import.meta.url)
						)
					}
				},
				test: {
					name: 'service-worker',
					environment: 'node',
					include: ['tests/unit/service-worker.test.ts']
				}
			}
		]
	}
});
