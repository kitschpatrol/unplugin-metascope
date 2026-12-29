/**
 * This entry file is for Rspack plugin.
 *
 * @module
 */

import { metascope } from './index'

/**
 * Rspack plugin
 *
 * @example
 * 	;```js
 * 	// rspack.config.js
 * 	import metascope from 'unplugin-metascope/rspack'
 *
 * 	export default {
 * 	  plugins: [metascope()],
 * 	}
 * 	```
 */
const { rspack } = metascope
export default rspack
export { rspack as 'module.exports' }
