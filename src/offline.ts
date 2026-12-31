async function enableOffline() {
  await navigator.serviceWorker.register('/sw.js')
  const registration = await navigator.serviceWorker.ready
  const channel = new MessageChannel()
  channel.port1.onmessage = ({data}) => {
    channel.port1.close()
    if (!data) return
    const notice = document.createElement('div')
    notice.setAttribute('role','status')
    notice.textContent = 'Siap dimainkan offline'
    notice.style.cssText = 'position:fixed;top:calc(max(6px,env(safe-area-inset-top)) + 58px);z-index:0;left:50%;transform:translateX(-50%);background:#493453;color:white;padding:6px 12px;border-radius:12px;pointer-events:none'
    document.body.append(notice)
    setTimeout(() => notice.remove(), 4000)
  }
  registration.active?.postMessage('verify', [channel.port2])
}

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  void enableOffline().catch(error => console.warn('Offline tidak tersedia', error))
}
