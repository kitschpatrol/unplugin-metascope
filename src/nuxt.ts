/**
 * This entry file is for Nuxt module.
 *
 * @module
 */

import type { NuxtModule } from '@nuxt/schema'
import { defineNuxtModule } from '@nuxt/kit'
import type { Options } from './core/options'
import { writeMetadataFile } from './core/metadata-file'
import { resolveOptions } from './core/options'

/**
 * Nuxt module
 *
 * @example
 * 	;```ts
 * 	// nuxt.config.ts
 * 	export default defineNuxtConfig({
 * 	  modules: ['unplugin-metascope/nuxt'],
 * 	})
 * 	```
 */
const nuxtModule: NuxtModule<Options> = defineNuxtModule<Options>({
	meta: {
		configKey: 'metascope',
		name: 'unplugin-metascope',
	},
	setup(rawOptions, nuxt) {
		const options = resolveOptions(rawOptions)

		// Nuxt doesn't publish files that bundler plugins emit outside of `/_nuxt/`. This
		// hook runs before Nitro lists the public files that its server can respond with.
		nuxt.hook('nitro:build:public-assets', async (nitro) => {
			const { publicDir: publicDirectory } = nitro.options.output as { publicDir: string }
			await writeMetadataFile(publicDirectory, options, nuxt.options.rootDir)
		})
	},
})

export default nuxtModule
