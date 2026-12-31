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

// The button is only on screen while it is useful. The pause menu has the way out.
export function fullscreenButton(button:HTMLButtonElement, leave:HTMLButtonElement) {
  if (!document.fullscreenEnabled) return
  button.setAttribute('aria-label',texts.fullscreen)
  leave.textContent = texts.leaveFullscreen
  const refresh = ()=>{
    button.hidden = !!document.fullscreenElement
    leave.hidden = !document.fullscreenElement
  }
  button.onclick = ()=>void enter()
  leave.onclick = ()=>void document.exitFullscreen().catch(()=>{})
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
