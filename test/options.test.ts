import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { generateMetadataFile, helpers } from '../src/api'
import metascope from '../src/vite'
import { createProject } from './project'

describe('options', () => {
	it('should pass metascope options to a custom template', async () => {
		const { directory } = await createProject()

		const { fileName, source } = await generateMetadataFile({
			fileName: 'build.json',
			path: directory,
			sources: ['nodePackageJson'],
			template: ({ gitStats, nodePackageJson }, { owner }) => ({
				hasGitStats: gitStats !== undefined,
				hasPackage: nodePackageJson !== undefined,
				owner,
			}),
			templateData: { owner: 'Jane Doe' },
		})

		expect(fileName).toBe('build.json')
		expect(JSON.parse(source)).toEqual({ hasGitStats: false, hasPackage: true, owner: 'Jane Doe' })
	})

	it('should give custom templates the Git repository above the project', async () => {
		const { directory, expected } = await createProject({ subdirectory: 'packages/site' })

		const { source } = await generateMetadataFile({
			path: path.join(directory, 'packages/site'),
			sources: ['gitStats', 'nodePackageJson'],
			template: ({ gitStats, nodePackageJson }) => ({
				branch: helpers.firstOf(gitStats)?.data.branchCurrent,
				name: helpers.firstOf(nodePackageJson)?.data.name,
			}),
		})

		expect(JSON.parse(source)).toEqual({
			branch: expected.git.branch,
			name: expected.package.name,
		})
	})

	it.for([
		['a misspelled name', 'versionJSON'],
		['null', null], // eslint-disable-line unicorn/no-null -- Testing invalid input
		['a template that was not awaited', Promise.resolve(() => ({}))],
	])('should reject %s when the plugin is created', ([, template]) => {
		expect(() =>
			// @ts-expect-error - Testing values that TypeScript users can't pass
			metascope({ template }),
		).toThrow('Unknown metascope template')
	})
})
