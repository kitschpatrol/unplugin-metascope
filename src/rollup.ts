/**
 * This entry file is for Rollup plugin.
 *
 * @module
 */

import { metascope } from './index'

/**
 * Rollup plugin
 *
 * @example
 * 	;```ts
 * 	// rollup.config.js
 * 	import metascope from 'unplugin-metascope/rollup'
 *
 * 	export default {
 * 	  plugins: [metascope()],
 * 	}
 * 	```
 */
const { rollup } = metascope
export default rollup
export { rollup as 'module.exports' }
