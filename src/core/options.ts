import type { GetMetadataOptions, Template } from 'metascope'
import { templates } from 'metascope'

/**
 * Accepts every metascope `getMetadata` option, plus the output file name.
 */
export type Options = Partial<Omit<GetMetadataOptions, 'template'>> & {
	/**
	 * Path of the generated file, relative to the build output directory.
	 *
	 * @default 'version.json'
	 */
	fileName?: string
	/**
	 * Project directory to describe. Defaults to the nearest directory with a
	 * `package.json`, searching upward from the Vite, Astro, or Nuxt root, or
	 * from the working directory in other bundlers.
	 */
	path?: string
	/**
	 * Name of a built-in metascope template, or a function that returns the data
	 * to save.
	 *
	 * @default 'versionJson'
	 */
	template?: keyof typeof templates | Template<unknown>
}

export type ResolvedOptions = Omit<Options, 'fileName' | 'template'> & {
	fileName: string
	template: Template<unknown>
}

/**
 * Apply defaults and look up built-in templates by name.
 *
 * @throws {Error} If the template isn't a function or a known name. Metascope
 *   falls back to its full output in this case, which includes local paths that
 *   should not end up on a public site.
 */
export function resolveOptions(options: Options = {}): ResolvedOptions {
	const { fileName = 'version.json', template = 'versionJson', ...metadataOptions } = options

	// Plugins are often configured in JavaScript, so don't rely on the types
	if (typeof template !== 'function' && !Object.hasOwn(templates, template)) {
		throw new Error(
			`Unknown metascope template "${template}". Use a template function or one of: ${Object.keys(templates).join(', ')}`,
		)
	}

	return {
		...metadataOptions,
		fileName,
		template: typeof template === 'string' ? templates[template] : template,
	}
}
