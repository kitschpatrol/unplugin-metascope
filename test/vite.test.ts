import type { InlineConfig } from 'vite'
import type { PluginOption } from 'vite5'
import fs from 'node:fs/promises'
import path from 'node:path'
import { build, createBuilder } from 'vite'
import { build as buildVite5 } from 'vite5'
import { describe, expect, it } from 'vitest'
import metascope from '../src/vite'
import { createProject, findFiles, readJson } from './project'

const baseConfig: InlineConfig = { configFile: false, logLevel: 'error' }

describe('vite', () => {
	it('should only save the file with client output', async () => {
		const { directory } = await createProject()

		const builder = await createBuilder({
			...baseConfig,
			builder: {
				async buildApp(app) {
					await app.build(app.environments.client!)
					await app.build(app.environments.ssr!)
				},
			},
			environments: {
				client: { build: { outDir: 'dist/client' } },
				ssr: {
					build: {
						// Vite discards server assets by default, but some frameworks keep them
						emitAssets: true,
						outDir: 'dist/server',
						rolldownOptions: { input: './main.js' },
					},
				},
			},
			plugins: [metascope()],
			root: directory,
		})
		await builder.buildApp()

		expect(await findFiles(path.join(directory, 'dist'), 'main.js')).toEqual(['server/main.js'])
		expect(await findFiles(path.join(directory, 'dist'), 'version.json')).toEqual([
			'client/version.json',
		])
	})

	it('should not save the file in a server build', async () => {
		const { directory } = await createProject()

		await build({
			...baseConfig,
			build: { emitAssets: true, ssr: './main.js' },
			plugins: [metascope()],
			root: directory,
		})

		expect(await findFiles(path.join(directory, 'dist'), 'main.js')).toHaveLength(1)
		expect(await findFiles(path.join(directory, 'dist'), 'version.json')).toEqual([])
	})

	it('should only save the file with client output in Vite 5', async () => {
		const { directory, expected } = await createProject()

		for (const ssr of [false, './main.js']) {
			await buildVite5({
				build: {
					outDir: ssr === false ? 'dist/client' : 'dist/server',
					ssr,
					// Vite discards server assets by default, but some frameworks keep them
					ssrEmitAssets: true,
				},
				configFile: false,
				logLevel: 'error',
				plugins: [metascope() as PluginOption],
				root: directory,
			})
		}

		expect(await findFiles(path.join(directory, 'dist'), 'main.js')).toEqual(['server/main.js'])
		expect(await findFiles(path.join(directory, 'dist'), 'version.json')).toEqual([
			'client/version.json',
		])
		expect(await readJson(directory, 'dist/client/version.json')).toEqual(expected)
	})

	it('should describe the project that contains the Vite root', async () => {
		const { directory, expected } = await createProject()
		await fs.mkdir(path.join(directory, 'app'))
		await fs.rename(path.join(directory, 'index.html'), path.join(directory, 'app/index.html'))
		await fs.rename(path.join(directory, 'main.js'), path.join(directory, 'app/main.js'))

		await build({ ...baseConfig, plugins: [metascope()], root: path.join(directory, 'app') })

		expect(await readJson(directory, 'app/dist/version.json')).toEqual(expected)
	})

	it('should support multiple instances with different file names', async () => {
		const { directory, expected } = await createProject()

		await build({
			...baseConfig,
			plugins: [metascope(), metascope({ fileName: 'meta/about.json', template: 'metadata' })],
			root: directory,
		})

		expect(await readJson(directory, 'dist/version.json')).toEqual(expected)
		expect(await readJson(directory, 'dist/meta/about.json')).toEqual({
			description: 'A site for testing build output.',
		})
	})

	it('should only report the original error when a build fails', async () => {
		const { directory } = await createProject()
		await fs.writeFile(path.join(directory, 'main.js'), 'const = 1')

		await expect(
			build({
				...baseConfig,
				logLevel: 'silent',
				plugins: [metascope({ path: path.join(directory, 'missing') })],
				root: directory,
			}),
		).rejects.toMatchObject({
			message: expect.not.stringContaining('Path does not exist') as string,
		})
	})

	it('should fail the build when the project path does not exist', async () => {
		const { directory } = await createProject()

		await expect(
			build({
				...baseConfig,
				logLevel: 'silent',
				plugins: [metascope({ path: path.join(directory, 'missing') })],
				root: directory,
			}),
		).rejects.toThrow('Path does not exist')
	})
})
