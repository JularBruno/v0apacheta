// v3
// Every notification opens the fogón unless the push names another page.
const FOGON_URL = 'https://apacheta.ar/dashboard/fogon'

self.addEventListener('push', function (event) {
	let data = {}

	try {
		data = event.data ? event.data.json() : {}
	} catch {
		data = { body: event.data?.text() }
	}

	const options = {
		body: data.body,
		icon: '/iconwbg-192x192.png',  // expanded notification icon — must be PNG, SVG not supported
		badge: '/logo.svg',            // status bar badge — SVG works here
		data: {
			url: data.url || FOGON_URL
		},
		tag: 'apacheta',       // replaces previous notification with same tag
		renotify: true,
		requireInteraction: false,
		timestamp: Date.now(),
	}

	event.waitUntil(
		self.registration.showNotification(data.title || 'Apacheta', options)
	)
})

self.addEventListener('notificationclick', function (event) {
	event.notification.close()

	if (event.action === 'dismiss') return

	const url = new URL(event.notification.data?.url || FOGON_URL, self.location.origin).href

	event.waitUntil(
		clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (clientList) {
			// already on that page: bring it to the front
			for (const client of clientList) {
				if (client.url === url && 'focus' in client) return client.focus()
			}
			// the app is open on another page: take that window to the page
			const open = clientList.find(function (client) {
				return new URL(client.url).origin === new URL(url).origin && 'navigate' in client
			})
			if (open) {
				return open.navigate(url)
					.then(function (client) { return (client || open).focus() })
					.catch(function () { return clients.openWindow(url) })
			}
			return clients.openWindow(url)
		})
	)
})