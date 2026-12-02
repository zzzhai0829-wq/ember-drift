// Keyboard and mouse, kept separate from the rules so the world never
// touches the DOM. The input object holds the held keys and a pointer
// position; one-shot actions (dash, start, restart, pause, mute) are queued
// as flags the frame loop reads and clears, so a quick keypress between
// frames is never lost.

export function createInput() {
  return {
    left: false,
    right: false,
    pointerX: null,
    dashQueued: false,
    startQueued: false,
    restartQueued: false,
    pauseQueued: false,
    muteQueued: false,
  };
}

// Wire window and canvas events into the input object. `audio` is only used
// to unlock sound on the first gesture; `onFirstGesture` runs once.
export function bindInput(input, canvas, audio, onFirstGesture) {
  let gestured = false;
  const gesture = () => {
    if (gestured) return;
    gestured = true;
    if (onFirstGesture) onFirstGesture();
  };

  const keyDown = (event) => {
    const key = event.key;
    if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
      input.left = true;
      event.preventDefault();
    } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
      input.right = true;
      event.preventDefault();
    } else if (key === ' ') {
      input.dashQueued = true;
      gesture();
      event.preventDefault();
    } else if (key === 'Enter') {
      input.startQueued = true;
      gesture();
    } else if (key === 'r' || key === 'R') {
      input.restartQueued = true;
      gesture();
    } else if (key === 'p' || key === 'P') {
      input.pauseQueued = true;
    } else if (key === 'm' || key === 'M') {
      input.muteQueued = true;
    }
  };

  const keyUp = (event) => {
    const key = event.key;
    if (key === 'ArrowLeft' || key === 'a' || key === 'A') input.left = false;
    else if (key === 'ArrowRight' || key === 'd' || key === 'D') input.right = false;
  };

  const pointerMove = (event) => {
    const rect = canvas.getBoundingClientRect();
    const scale = canvas.width / rect.width;
    input.pointerX = (event.clientX - rect.left) * scale;
  };

  const pointerDown = (event) => {
    gesture();
    pointerMove(event);
    input.dashQueued = true;
  };

  const pointerLeave = () => {
    input.pointerX = null;
  };

  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  canvas.addEventListener('pointermove', pointerMove);
  canvas.addEventListener('pointerdown', pointerDown);
  canvas.addEventListener('pointerleave', pointerLeave);
  canvas.addEventListener('click', gesture);
}
