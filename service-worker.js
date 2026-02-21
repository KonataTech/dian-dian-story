const CACHE_NAME = 'dian-dian-story-v1';
const AUDIO_CACHE = 'dian-dian-audio-v1';

// 需要预缓存的核心资源
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/chapter-1',
  '/chapter-2',
  '/chapter-3',
  '/chapter-4',
  '/chapter-5',
  '/chapter-6',
  '/chapter-7',
  '/chapter-8',
  '/chapter-9',
  '/chapter-10',
  '/chapter-11',
  '/chapter-12',
  '/manifest.json'
];

// 音频文件列表
const AUDIO_FILES = [
  '/full-story.mp3',
  '/chapter1-audio.mp3',
  '/chapter2-audio.mp3',
  '/chapter3-audio.mp3',
  '/chapter4-audio.mp3',
  '/chapter5-audio.mp3',
  '/chapter6-audio.mp3',
  '/chapter7-audio.mp3',
  '/chapter8-audio.mp3',
  '/chapter9-audio.mp3',
  '/chapter10-audio.mp3',
  '/chapter11-audio.mp3',
  '/chapter12-audio.mp3'
];

// 安装事件 - 预缓存核心资源
self.addEventListener('install', (event) => {
  console.log('[SW] Installing...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('[SW] Caching core assets');
        return cache.addAll(CORE_ASSETS);
      })
      .then(() => self.skipWaiting())
  );
});

// 激活事件 - 清理旧缓存
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating...');
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames
          .filter(name => name !== CACHE_NAME && name !== AUDIO_CACHE)
          .map(name => {
            console.log('[SW] Deleting old cache:', name);
            return caches.delete(name);
          })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch 事件 - 缓存策略
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // 只处理同源请求
  if (url.origin !== location.origin) {
    return;
  }

  // 音频文件使用 Cache First 策略(优先缓存,加载快)
  if (request.url.endsWith('.mp3')) {
    event.respondWith(
      caches.open(AUDIO_CACHE).then(cache => {
        return cache.match(request).then(cached => {
          if (cached) {
            console.log('[SW] Audio from cache:', request.url);
            return cached;
          }
          return fetch(request).then(response => {
            // 只缓存成功的响应
            if (response.status === 200) {
              cache.put(request, response.clone());
            }
            return response;
          });
        });
      })
    );
    return;
  }

  // HTML 和其他资源使用 Network First 策略(优先网络,保持更新)
  event.respondWith(
    fetch(request)
      .then(response => {
        // 缓存成功的响应
        if (response.status === 200) {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(request, responseClone);
          });
        }
        return response;
      })
      .catch(() => {
        // 网络失败时使用缓存
        return caches.match(request).then(cached => {
          if (cached) {
            console.log('[SW] Serving from cache:', request.url);
            return cached;
          }
          // 如果是 HTML 请求且没有缓存,返回离线页面
          if (request.headers.get('accept').includes('text/html')) {
            return caches.match('/');
          }
        });
      })
  );
});

// 后台同步 - 预加载音频
self.addEventListener('message', (event) => {
  if (event.data.action === 'CACHE_AUDIO') {
    console.log('[SW] Caching audio files...');
    event.waitUntil(
      caches.open(AUDIO_CACHE).then(cache => {
        return cache.addAll(AUDIO_FILES)
          .then(() => {
            console.log('[SW] All audio files cached!');
            event.ports[0].postMessage({ success: true });
          })
          .catch(err => {
            console.error('[SW] Audio caching failed:', err);
            event.ports[0].postMessage({ success: false, error: err.message });
          });
      })
    );
  }
});
