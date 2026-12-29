import { getMetadata } from 'metascope'
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import type { Options } from './options'
import { resolveOptions } from './options'

/**
 * Find the nearest directory with a `package.json`, starting from `directory`
 * and searching upward. Falls back to `directory` itself.
 */
function findProjectDirectory(directory: string): string {
	let current = path.resolve(directory)

	while (!existsSync(path.join(current, 'package.json'))) {
		const parent = path.dirname(current)
		if (parent === current) {
			return directory
		}

		current = parent
	}

	return current
}

/**
 * Extract project metadata and serialize it as JSON.
 *
 * @param options - The same options the plugin takes
 * @param root - Where to start looking for the project when `options.path` is
 *   not set. Defaults to the working directory.
 */
export async function generateMetadataFile(
	options?: Options,
	root: string = process.cwd(),
): Promise<{ fileName: string; source: string }> {
	const {
		fileName,
		path: projectPath = findProjectDirectory(root),
		...metadataOptions
	} = resolveOptions(options)
	const metadata = await getMetadata({ ...metadataOptions, path: projectPath })

	return { fileName, source: `${JSON.stringify(metadata, undefined, 2)}\n` }
}

/**
 * Generate the metadata file and save it to a directory, for build tools that
 * don't have their own way to add a file to the output.
 *
 * @returns The path of the saved file
 */
export async function writeMetadataFile(
	outputDirectory: string,
	options?: Options,
	root?: string,
): Promise<string> {
	const { fileName, source } = await generateMetadataFile(options, root)
	const filePath = path.resolve(outputDirectory, fileName)
	await mkdir(path.dirname(filePath), { recursive: true })
	await writeFile(filePath, source)
	return filePath
}
