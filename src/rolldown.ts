/**
 * This entry file is for Rolldown plugin.
 *
 * @module
 */

import { metascope } from './index'

/**
 * Rolldown plugin
 *
 * @example
 * 	;```ts
 * 	// rolldown.config.js
 * 	import metascope from 'unplugin-metascope/rolldown'
 *
 * 	export default {
 * 	  plugins: [metascope()],
 * 	}
 * 	```
 */
const { rolldown } = metascope
export default rolldown
export { rolldown as 'module.exports' }
