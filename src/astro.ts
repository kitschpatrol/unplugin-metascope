/**
 * This entry file is for Astro integration.
 *
 * Astro is not an official unplugin target, so there is no `metascope.astro`.
 *
 * The package omits the `astro-integration` keyword because `astro add` imports
 * integrations from the package root, not from `/astro`.
 *
 * @module
 */

import type { AstroIntegration } from 'astro'
import { fileURLToPath } from 'node:url'
import type { Options } from './core/options'
import { writeMetadataFile } from './core/metadata-file'
import { resolveOptions } from './core/options'

/**
 * Astro integration
 *
 * @example
 * 	;```ts
 * 	// astro.config.ts
 * 	import { defineConfig } from 'astro/config'
 * 	import metascope from 'unplugin-metascope/astro'
 *
 * 	export default defineConfig({
 * 	  integrations: [metascope()],
 * 	})
 * 	```
 */
export default function astro(rawOptions?: Options): AstroIntegration {
	const options = resolveOptions(rawOptions)
	let root: string | undefined

	return {
		hooks: {
			async 'astro:build:done'({ dir, logger }) {
				const filePath = await writeMetadataFile(fileURLToPath(dir), options, root)
				logger.info(`Wrote ${filePath}`)
			},
			'astro:config:done'({ config }) {
				root = fileURLToPath(config.root)
			},
		},
		name: 'unplugin-metascope',
	}
}

export { astro as 'module.exports' }
