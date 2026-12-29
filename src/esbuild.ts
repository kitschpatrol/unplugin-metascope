/**
 * This entry file is for esbuild plugin.
 *
 * @module
 */

import { metascope } from './index'

// @case-police-ignore esbuild

/**
 * Esbuild plugin
 *
 * @example
 * 	;```ts
 * 	import { build } from 'esbuild'
 * 	import metascope from 'unplugin-metascope/esbuild'
 *
 * 	build({ plugins: [metascope()] })
 * 	```
 */
const { esbuild } = metascope
export default esbuild
export { esbuild as 'module.exports' }
