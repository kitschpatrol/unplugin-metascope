import { defineConfig } from 'vite'
import metascope from '../src/vite'

export default defineConfig({
	plugins: [metascope()],
	preview: {
		open: true,
	},
})
