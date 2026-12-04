// Keyboard and mouse input: one shared input object for the whole game.
// Mouse clicks set a course marker or press an on-screen button; keys fly.
export function makeInput() {
  return {
    thrust: false,
    left: false,
    right: false,
    brake: false,
    dead: false,
    click: null,
    clickHandled: true,
  };
}

export function bindInput(input, canvas, callbacks) {
  const keys = {};
  function refresh() {
    input.thrust = Boolean(keys["ArrowUp"] || keys["KeyW"]);
    input.left = Boolean(keys["ArrowLeft"] || keys["KeyA"]);
    input.right = Boolean(keys["ArrowRight"] || keys["KeyD"]);
    input.brake = Boolean(keys["ArrowDown"] || keys["KeyS"]);
  }
  window.addEventListener("keydown", (event) => {
    keys[event.code] = true;
    refresh();
    if (event.code === "Space") {
      event.preventDefault();
      callbacks.onScan();
    }
    if (event.code === "Enter") callbacks.onConfirm();
    if (event.code === "KeyR") callbacks.onRestart();
    if (event.code === "KeyP") callbacks.onPause();
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(event.code)) {
      event.preventDefault();
    }
  });
  window.addEventListener("keyup", (event) => {
    keys[event.code] = false;
    refresh();
  });
  window.addEventListener("blur", () => {
    for (const k of Object.keys(keys)) keys[k] = false;
    refresh();
  });

  canvas.addEventListener("click", (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 1280;
    const y = ((event.clientY - rect.top) / rect.height) * 720;
    callbacks.onClick(x, y);
  });
  canvas.addEventListener("mousemove", (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 1280;
    const y = ((event.clientY - rect.top) / rect.height) * 720;
    callbacks.onHover(x, y);
  });
}
