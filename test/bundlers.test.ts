import { build as buildFarm, NoopLogger } from '@farmfe/core'
import { createRsbuild } from '@rsbuild/core'
import { rspack } from '@rspack/core'
import { build as buildEsbuild } from 'esbuild'
import path from 'node:path'
import { promisify } from 'node:util'
import { rolldown } from 'rolldown'
import { rollup } from 'rollup'
import { build as buildVite } from 'vite'
import { describe, expect, it } from 'vitest'
import webpack from 'webpack'
import esbuildPlugin from '../src/esbuild'
import farmPlugin from '../src/farm'
import rolldownPlugin from '../src/rolldown'
import rollupPlugin from '../src/rollup'
import rsbuildPlugin from '../src/rsbuild'
import rspackPlugin from '../src/rspack'
import vitePlugin from '../src/vite'
import webpackPlugin from '../src/webpack'
import { createProject, readJson } from './project'

/** Builds `main.js` in the project directory to `dist`. */
const builders: Record<string, (directory: string) => Promise<unknown>> = {
	async esbuild(directory) {
		await buildEsbuild({
			bundle: true,
			entryPoints: [path.join(directory, 'main.js')],
			outdir: path.join(directory, 'dist'),
			plugins: [esbuildPlugin({ path: directory })],
		})
	},
	async farm(directory) {
		await buildFarm({
			compilation: { output: { showFileSize: false }, progress: false },
			configFile: false,
			customLogger: new NoopLogger(),
			plugins: [farmPlugin({ path: directory })],
			root: directory,
		})
	},
	async rolldown(directory) {
		await using bundle = await rolldown({
			input: path.join(directory, 'main.js'),
			plugins: [rolldownPlugin({ path: directory })],
		})
		await bundle.write({ dir: path.join(directory, 'dist') })
	},
	async rollup(directory) {
		await using bundle = await rollup({
			input: path.join(directory, 'main.js'),
			plugins: [rollupPlugin({ path: directory })],
		})
		await bundle.write({ dir: path.join(directory, 'dist') })
	},
	async rsbuild(directory) {
		const rsbuild = await createRsbuild({
			config: {
				logLevel: 'error',
				plugins: [rsbuildPlugin({ path: directory })],
				source: { entry: { index: './main.js' } },
			},
			cwd: directory,
		})
		const { close } = await rsbuild.build()
		await close()
	},
	async rspack(directory) {
		const compiler = rspack({
			context: directory,
			entry: './main.js',
			mode: 'production',
			output: { path: path.join(directory, 'dist') },
			plugins: [rspackPlugin({ path: directory })],
		})
		await promisify(compiler.run.bind(compiler))()
		await promisify(compiler.close.bind(compiler))()
	},
	async vite(directory) {
		await buildVite({
			configFile: false,
			logLevel: 'error',
			plugins: [vitePlugin()],
			root: directory,
		})
	},
	async webpack(directory) {
		const compiler = webpack({
			context: directory,
			entry: './main.js',
			mode: 'production',
			output: { path: path.join(directory, 'dist') },
			plugins: [webpackPlugin({ path: directory })],
		})
		await promisify(compiler.run.bind(compiler))()
		await promisify(compiler.close.bind(compiler))()
	},
}

describe('bundlers', () => {
	it.for(Object.entries(builders))('should save version.json with %s', async ([, build]) => {
		const { directory, expected } = await createProject()

		await build(directory)

		expect(await readJson(directory, 'dist/version.json')).toEqual(expected)
	})
})
