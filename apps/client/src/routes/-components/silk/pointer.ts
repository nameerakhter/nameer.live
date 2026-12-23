const AWAY = 9

export function createPointer(canvas: HTMLCanvasElement) {
  const at = { x: AWAY, y: AWAY, dx: 0, dy: 0, push: 0 }
  let isDown = false

  function move(event: PointerEvent) {
    const { clientWidth: width, clientHeight: height } = canvas
    const x = ((event.clientX / width) * 2 - 1) * (width / height)
    const y = 1 - (event.clientY / height) * 2
    if (isDown && at.x < AWAY) {
      at.dx += (x - at.x) * 260
      at.dy += (y - at.y) * 260
    }
    at.x = x
    at.y = y
  }

  function leave() {
    isDown = false
    at.x = at.y = AWAY
  }

  function release(event: PointerEvent) {
    isDown = false
    if (event.pointerType !== 'mouse') leave()
  }

  function settle(dt: number) {
    const wanted = isDown ? 34 : at.x < AWAY ? -7 : 0
    at.push += (wanted - at.push) * Math.min(1, dt * 10)
    at.dx *= 0.86
    at.dy *= 0.86
  }

  return {
    at,
    move,
    leave,
    release,
    settle,
    grab: (isGrabbed: boolean) => {
      isDown = isGrabbed
    },
  }
}
