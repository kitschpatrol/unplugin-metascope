/**
 * This entry file is for Rsbuild plugin.
 *
 * @module
 */

import { metascope } from './index'

/**
 * Rsbuild plugin
 *
 * @example
 * 	;```ts
 * 	// rsbuild.config.ts
 * 	import { defineConfig } from '@rsbuild/core'
 * 	import metascope from 'unplugin-metascope/rsbuild'
 *
 * 	export default defineConfig({
 * 	  plugins: [metascope()],
 * 	})
 * 	```
 */
const { rsbuild } = metascope
export default rsbuild
export { rsbuild as 'module.exports' }
