/**
 * This entry file is for Bun plugin.
 *
 * @module
 */

import type { UnpluginInstance } from 'unplugin'
import type { Options } from './index'
import { metascope } from './index'

/**
 * Bun plugin
 *
 * @example
 * 	;```ts
 * 	// Build with Bun
 * 	import metascope from 'unplugin-metascope/bun'
 *
 * 	Bun.build({ plugins: [metascope()] })
 * 	```
 */
// eslint-disable-next-line prefer-destructuring -- The inferred type isn't importable from the declaration file
const bun: UnpluginInstance<Options | undefined, false>['bun'] = metascope.bun
export default bun
export { bun as 'module.exports' }
