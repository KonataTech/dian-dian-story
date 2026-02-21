// PWA 初始化脚本
(function() {
  'use strict';

  // 检查浏览器是否支持 Service Worker
  if (!('serviceWorker' in navigator)) {
    console.warn('浏览器不支持 Service Worker');
    return;
  }

  // 注册 Service Worker
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js')
      .then(registration => {
        console.log('✅ Service Worker 注册成功:', registration.scope);

        // 检查更新
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          console.log('🔄 发现新版本...');
          
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // 新版本可用,提示用户刷新
              if (confirm('📱 发现新版本!点击确定刷新页面查看最新内容。')) {
                window.location.reload();
              }
            }
          });
        });
      })
      .catch(error => {
        console.error('❌ Service Worker 注册失败:', error);
      });
  });

  // 监听安装提示
  let deferredPrompt;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    
    // 显示安装提示
    showInstallPromotion();
  });

  // 显示安装推广
  function showInstallPromotion() {
    const installBanner = document.createElement('div');
    installBanner.id = 'install-banner';
    installBanner.innerHTML = `
      <div style="
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: #4a90e2;
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 9999;
        display: flex;
        align-items: center;
        gap: 16px;
        max-width: 90%;
        animation: slideUp 0.3s ease-out;
      ">
        <div style="flex: 1;">
          <div style="font-weight: 600; margin-bottom: 4px;">📱 安装到主屏幕</div>
          <div style="font-size: 14px; opacity: 0.9;">离线也能阅读故事!</div>
        </div>
        <button onclick="installPWA()" style="
          background: white;
          color: #4a90e2;
          border: none;
          padding: 8px 16px;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
        ">安装</button>
        <button onclick="dismissInstall()" style="
          background: transparent;
          color: white;
          border: 1px solid white;
          padding: 8px 16px;
          border-radius: 8px;
          cursor: pointer;
        ">关闭</button>
      </div>
      <style>
        @keyframes slideUp {
          from { transform: translateX(-50%) translateY(100px); opacity: 0; }
          to { transform: translateX(-50%) translateY(0); opacity: 1; }
        }
      </style>
    `;
    document.body.appendChild(installBanner);
  }

  // 安装 PWA
  window.installPWA = async function() {
    if (!deferredPrompt) return;
    
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`安装结果: ${outcome}`);
    
    deferredPrompt = null;
    dismissInstall();
  };

  // 关闭安装提示
  window.dismissInstall = function() {
    const banner = document.getElementById('install-banner');
    if (banner) banner.remove();
  };

  // 预加载音频
  window.cacheAllAudio = function() {
    if (!navigator.serviceWorker.controller) {
      alert('❌ Service Worker 尚未激活,请刷新页面后重试');
      return;
    }

    const button = event.target;
    button.disabled = true;
    button.textContent = '⏳ 缓存中...';

    const messageChannel = new MessageChannel();
    messageChannel.port1.onmessage = (event) => {
      if (event.data.success) {
        button.textContent = '✅ 已缓存!';
        setTimeout(() => {
          button.textContent = '🔄 更新音频缓存';
          button.disabled = false;
        }, 2000);
      } else {
        button.textContent = '❌ 缓存失败';
        button.disabled = false;
        console.error(event.data.error);
      }
    };

    navigator.serviceWorker.controller.postMessage(
      { action: 'CACHE_AUDIO' },
      [messageChannel.port2]
    );
  };

  // 监听安装完成
  window.addEventListener('appinstalled', () => {
    console.log('✅ PWA 安装成功!');
    deferredPrompt = null;
  });

  // 显示在线/离线状态
  function updateOnlineStatus() {
    const statusDiv = document.getElementById('online-status');
    if (!statusDiv) return;

    if (navigator.onLine) {
      statusDiv.textContent = '🌐 在线';
      statusDiv.style.background = '#4caf50';
    } else {
      statusDiv.textContent = '📵 离线';
      statusDiv.style.background = '#ff9800';
    }
  }

  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);

})();
