// Service Worker for Safety App
const CACHE_NAME = 'safety-app-v1';
const urlsToCache = [
  '/',
  '/mobile-app',
  '/mobile-download',
  '/accident-detection',
  '/static/js/bundle.js',
  '/static/css/main.css',
  '/manifest.json'
];

// Install event
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

// Fetch event
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached version or fetch from network
        return response || fetch(event.request);
      }
    )
  );
});

// Activate event
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Background sync for offline accident detection
self.addEventListener('sync', (event) => {
  if (event.tag === 'accident-sync') {
    event.waitUntil(
      // Sync accident data when back online
      syncAccidentData()
    );
  }
});

// Push notification for emergency alerts
self.addEventListener('push', (event) => {
  const options = {
    body: event.data ? event.data.text() : 'Emergency alert from Safety App',
    icon: '/icon-192x192.png',
    badge: '/icon-192x192.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'explore',
        title: 'View Details',
        icon: '/icon-192x192.png'
      },
      {
        action: 'close',
        title: 'Close',
        icon: '/icon-192x192.png'
      }
    ]
  };

  event.waitUntil(
    self.registration.showNotification('Safety App Alert', options)
  );
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'explore') {
    event.waitUntil(
      clients.openWindow('/mobile-app')
    );
  }
});

// Helper function for syncing accident data
async function syncAccidentData() {
  try {
    // Get stored accident data from IndexedDB
    const accidentData = await getStoredAccidentData();
    
    if (accidentData.length > 0) {
      // Send data to server
      await fetch('/api/accident/sync-offline-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(accidentData)
      });
      
      // Clear stored data after successful sync
      await clearStoredAccidentData();
    }
  } catch (error) {
    console.error('Error syncing accident data:', error);
  }
}

// Helper functions for IndexedDB operations
async function getStoredAccidentData() {
  // Implementation for getting stored accident data
  return [];
}

async function clearStoredAccidentData() {
  // Implementation for clearing stored accident data
  return;
}

