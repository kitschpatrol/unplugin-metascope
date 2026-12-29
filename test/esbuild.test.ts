import { build } from 'esbuild'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import metascope from '../src/esbuild'
import { createProject, findFiles, readJson } from './project'

describe('esbuild', () => {
	it('should save the file next to a single output file', async () => {
		const { directory, expected } = await createProject()

		await build({
			absWorkingDir: directory,
			bundle: true,
			entryPoints: ['main.js'],
			outfile: 'public/bundle.js',
			plugins: [metascope({ path: directory })],
		})

		expect(await readJson(directory, 'public/version.json')).toEqual(expected)
	})

	it('should not save the file when the build fails', async () => {
		const { directory } = await createProject()

		await expect(
			build({
				absWorkingDir: directory,
				bundle: true,
				entryPoints: ['missing.js'],
				logLevel: 'silent',
				outdir: 'dist',
				plugins: [metascope({ path: directory })],
			}),
		).rejects.toThrow('Could not resolve')

		expect(await findFiles(directory, 'version.json')).toEqual([])
	})

	it('should not save the file when the build stays in memory', async () => {
		const { directory } = await createProject()

		const { outputFiles } = await build({
			absWorkingDir: directory,
			bundle: true,
			entryPoints: ['main.js'],
			outfile: path.join(directory, 'public/bundle.js'),
			plugins: [metascope({ path: directory })],
			write: false,
		})

		expect(outputFiles).toHaveLength(1)
		expect(await findFiles(directory, 'version.json')).toEqual([])
	})
})
