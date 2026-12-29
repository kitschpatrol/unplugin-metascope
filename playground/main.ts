const app = document.querySelector('#app')

if (app) {
	const response = await fetch('/version.json')
	app.textContent = await response.text()
}

export {}
