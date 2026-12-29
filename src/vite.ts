/**
 * This entry file is for Vite plugin.
 *
 * @module
 */

import { metascope } from './index'

/**
 * Vite plugin
 *
 * @example
 * 	;```ts
 * 	// vite.config.ts
 * 	import metascope from 'unplugin-metascope/vite'
 *
 * 	export default defineConfig({
 * 	  plugins: [metascope()],
 * 	})
 * 	```
 */
const { vite } = metascope
export default vite
export { vite as 'module.exports' }
