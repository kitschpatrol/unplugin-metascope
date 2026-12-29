/**
 * This entry file is for webpack plugin.
 *
 * @module
 */

import { metascope } from './index'

// @case-police-ignore webpack

/**
 * Webpack plugin
 *
 * @example
 * 	;```js
 * 	// webpack.config.js
 * 	import metascope from 'unplugin-metascope/webpack'
 *
 * 	export default {
 * 	  plugins: [metascope()],
 * 	}
 * 	```
 */
const { webpack } = metascope
export default webpack
export { webpack as 'module.exports' }
