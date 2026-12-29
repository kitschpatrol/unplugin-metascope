/* eslint-disable unicorn/no-this-outside-of-class -- Bundlers provide the plugin context as `this` */

import type { BuildOptions } from 'esbuild'
import type { UnpluginInstance } from 'unplugin'
import path from 'node:path'
import { createUnplugin } from 'unplugin'
import type { Options } from './core/options'
import { generateMetadataFile, writeMetadataFile } from './core/metadata-file'
import { resolveOptions } from './core/options'

export type { Options } from './core/options'

/**
 * Get the directory esbuild writes to, or undefined if the build stays in
 * memory.
 */
function getEsbuildOutputDirectory(options: BuildOptions): string | undefined {
	const directory =
		options.outdir ?? (options.outfile === undefined ? undefined : path.dirname(options.outfile))

	return directory === undefined || options.write === false
		? undefined
		: path.resolve(options.absWorkingDir ?? '', directory)
}

/**
 * Saves project metadata from metascope as a JSON file in the build output.
 */
export const metascope: UnpluginInstance<Options | undefined, false> = createUnplugin(
	(rawOptions, { framework }) => {
		// Bun's own types aren't installed
		type BunBuild = {
			config: { outdir?: string }
			onEnd: (callback: (result: { success: boolean }) => Promise<void>) => void
		}

		const options = resolveOptions(rawOptions)
		// `buildEnd` and `emitFile` aren't reliable in these bundlers. See their hooks below.
		const hasOwnHooks = ['bun', 'esbuild', 'farm'].includes(framework)
		let root: string | undefined
		let isServerBuild = false
		let farmOutputDirectory: string | undefined

		return {
			// Rollup, Rolldown, and Vite pass an error if the build failed
			async buildEnd(error?: Error) {
				if (hasOwnHooks || isServerBuild || error !== undefined) {
					return
				}

				this.emitFile({ ...(await generateMetadataFile(options, root)), type: 'asset' })
			},
			// Unplugin calls `buildEnd` after failed builds too, without passing the error
			bun: {
				setup(build: BunBuild) {
					build.onEnd(async ({ success }) => {
						if (success && build.config.outdir !== undefined) {
							await writeMetadataFile(build.config.outdir, options)
						}
					})
				},
			},
			// Same as Bun, and `emitFile` does nothing with an `outfile` instead of an `outdir`
			esbuild: {
				setup(build) {
					build.onEnd(async ({ errors }) => {
						const outputDirectory = getEsbuildOutputDirectory(build.initialOptions)
						if (outputDirectory !== undefined && errors.length === 0) {
							await writeMetadataFile(outputDirectory, options)
						}
					})
				},
			},
			// Files from `emitFile` go missing with Farm's persistent cache, which is on by default
			farm: {
				configResolved({ command, compilation, root: farmRoot = '' }) {
					// The development server keeps its output in memory. Farm 1 has no `command`.
					if (command !== 'dev') {
						farmOutputDirectory = path.resolve(farmRoot, compilation?.output?.path ?? 'dist')
					}
				},
				finish: {
					async executor() {
						if (farmOutputDirectory !== undefined) {
							await writeMetadataFile(farmOutputDirectory, options)
						}
					},
				},
			},
			name: 'unplugin-metascope',
			vite: {
				apply: 'build',
				// Only browser output is public. Server builds don't need the file.
				applyToEnvironment: (environment) => environment.config.consumer === 'client',
				configResolved(config) {
					;({ root } = config)
					// Vite 5 and earlier have no environments, and run server builds separately
					isServerBuild = config.build.ssr !== false && !('environments' in config)
				},
			},
		}
	},
)
