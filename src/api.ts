/**
 * This entry file is for calling the plugin's internals from your own scripts,
 * and for writing custom templates.
 *
 * @module
 */

export { generateMetadataFile, writeMetadataFile } from './core/metadata-file'
export { resolveOptions } from './core/options'
export type { Options, ResolvedOptions } from './core/options'
export { defineTemplate, helpers } from 'metascope'
