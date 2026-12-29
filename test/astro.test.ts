import { build } from 'astro'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import metascope from '../src/astro'
import { createProject, findFiles, readJson } from './project'

describe('astro', () => {
	it('should save version.json in a site without client JavaScript', async () => {
		const { directory, expected } = await createProject()

		await build({
			configFile: false,
			integrations: [metascope()],
			logLevel: 'silent',
			root: directory,
		})

		expect(await findFiles(path.join(directory, 'dist'), 'version.json')).toEqual(['version.json'])
		expect(await readJson(directory, 'dist/version.json')).toEqual(expected)
	})
})
