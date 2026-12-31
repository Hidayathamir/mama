import { texts } from './config/texts.ts'

// Hide the browser and phone bars, and keep the phone sideways.
// Some phones, such as iPhones, may not allow it.
async function enter() {
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen({navigationUI:'hide'})
    const orientation = screen.orientation as ScreenOrientation & {lock?:(to:string)=>Promise<void>}
    await orientation?.lock?.('landscape')
  } catch { /* The game stays playable in the normal window. */ }
}

export function fullscreenButton(button:HTMLButtonElement) {
  if (!document.fullscreenEnabled) return
  button.hidden = false
  const refresh = ()=>{
    button.setAttribute('aria-label',document.fullscreenElement ? texts.leaveFullscreen : texts.fullscreen)
    button.classList.toggle('on',!!document.fullscreenElement)
  }
  button.onclick = ()=>void (document.fullscreenElement ? document.exitFullscreen().catch(()=>{}) : enter())
  document.addEventListener('fullscreenchange',refresh)
  refresh()
}

// An upright phone sees this cover. One tap turns the game sideways.
export function rotateCover(cover:HTMLElement) {
  const text = document.createElement('p')
  text.textContent = texts.rotate
  cover.replaceChildren(text)
  if (!document.fullscreenEnabled) return
  const button = document.createElement('button')
  button.id = 'play-sideways'
  button.textContent = texts.playSideways
  button.onclick = ()=>void enter()
  cover.append(button)
}
