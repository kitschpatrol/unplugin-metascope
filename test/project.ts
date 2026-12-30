import { execFileSync } from 'node:child_process'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { expect, onTestFinished } from 'vitest'

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/v
const fixtureDirectory = path.resolve(import.meta.dirname, 'fixtures/site')

/**
 * Copy the fixture site to a temporary directory, or to a subdirectory of it,
 * and commit it to a new Git repository. The directory is deleted when the test
 * finishes.
 */
export async function createProject({ subdirectory = '' } = {}) {
	// Vite needs the real path, and the macOS temp directory is a symlink
	const temporaryDirectory = await fs.realpath(os.tmpdir())
	const directory = await fs.mkdtemp(path.join(temporaryDirectory, 'unplugin-metascope-'))
	onTestFinished(async () => fs.rm(directory, { force: true, maxRetries: 3, recursive: true }))
	await fs.cp(fixtureDirectory, path.join(directory, subdirectory), { recursive: true })

	const git = (...args: string[]) =>
		execFileSync(
			'git',
			[
				'-c',
				'commit.gpgSign=false',
				'-c',
				'tag.gpgSign=false',
				'-c',
				'user.email=test@example.com',
				'-c',
				'user.name=Test',
				...args,
			],
			{
				cwd: directory,
				encoding: 'utf8',
				// eslint-disable-next-line ts/naming-convention -- Git's name for the variable.
				env: { ...process.env, GIT_COMMITTER_DATE: '2026-01-02T03:04:05+02:00' },
			},
		).trim()

	git('init', '--quiet', '--initial-branch=trunk')
	git('add', '.')
	git('commit', '--quiet', '--message=Test')
	git('tag', 'v1.2.0')

	return {
		directory,
		/** What the default template should save for this project. */
		expected: {
			date: expect.stringMatching(ISO_DATE_REGEX) as string,
			deployment: 'preview',
			git: {
				branch: 'trunk',
				commit: git('rev-parse', '--short', 'HEAD'),
				commitDate: '2026-01-02T01:04:05.000Z',
				tag: 'v1.2.0',
			},
			package: { name: 'fixture-site', version: '1.3.0-beta.1' },
		},
	}
}

/** Read a JSON file. */
export async function readJson(...segments: string[]): Promise<unknown> {
	return JSON.parse(await fs.readFile(path.join(...segments), 'utf8'))
}

/** List all files in a directory with a given name, as POSIX relative paths. */
export async function findFiles(directory: string, name: string): Promise<string[]> {
	const files = await fs.readdir(directory, { recursive: true })
	return files
		.filter((file) => path.basename(file) === name)
		.map((file) => file.replaceAll('\\', '/'))
		.toSorted()
}
