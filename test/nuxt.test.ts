import type { Nuxt } from '@nuxt/schema'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import metascope from '../src/nuxt'
import { createProject, readJson } from './project'

describe('nuxt', () => {
	it("should save version.json with Nitro's public files", async () => {
		type Hook = (nitro: { options: { output: { publicDir: string } } }) => Promise<void>
		const { directory, expected } = await createProject()
		const publicDirectory = path.join(directory, '.output/public')

		// Stands in for Nuxt, which is too large to install just for this test
		const hooks = new Map<string, Hook>()
		const nuxt = {
			hook(name: string, hook: Hook) {
				hooks.set(name, hook)
			},
			options: { rootDir: directory },
		}
		await metascope({}, nuxt as unknown as Nuxt)
		await hooks.get('nitro:build:public-assets')?.({
			options: { output: { publicDir: publicDirectory } },
		})

		expect(await readJson(publicDirectory, 'version.json')).toEqual(expected)
	})
})
