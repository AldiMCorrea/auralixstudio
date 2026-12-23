// Ya no hay modo app: esta versión borra lo guardado y se quita sola. Se puede eliminar más adelante.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('apero-')).map(x => caches.delete(x)))).then(() => self.registration.unregister()).then(() => clients.matchAll({ type: 'window' })).then(l => l.forEach(c => c.navigate(c.url)))));
