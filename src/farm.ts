/**
 * This entry file is for Farm plugin.
 *
 * @module
 */

import { metascope } from './index'

/**
 * Farm plugin
 *
 * @example
 * 	;```ts
 * 	// farm.config.js
 * 	import metascope from 'unplugin-metascope/farm'
 *
 * 	export default {
 * 	  plugins: [metascope()],
 * 	}
 * 	```
 */
const { farm } = metascope
export default farm
export { farm as 'module.exports' }
