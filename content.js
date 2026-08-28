(() => {
  const state = globalThis.__elementRotateTool || {
    rotateDeg: 0,
    scale: 1,
    selectedElement: null,
    pickMode: false,
    hoverBox: null,
    cleanup: null,
    messageListener: null
  };
  globalThis.__elementRotateTool = state;

  if (state.messageListener) {
    chrome.runtime.onMessage.removeListener(state.messageListener);
  }

  state.messageListener = msg => {
    if (msg?.type === "startRotate" && Number.isFinite(msg.deg)) {
      state.rotateDeg = msg.deg;
      startPick();
    } else if (msg?.type === "setScale" && Number.isFinite(msg.scale)) {
      state.scale = msg.scale;
      applyTransform();
    }
  };
  chrome.runtime.onMessage.addListener(state.messageListener);

  function startPick() {
    state.cleanup?.();

    state.pickMode = true;
    state.hoverBox = document.createElement('div');
    Object.assign(state.hoverBox.style, {
      position: "fixed",
      border: "2px dashed skyblue",
      pointerEvents: "none",
      zIndex: "999999",
      boxSizing: "border-box"
    });
    document.body.appendChild(state.hoverBox);

    function move(e) {
      const element = document.elementFromPoint(e.clientX, e.clientY);
      if (!element) return;
      const rect = element.getBoundingClientRect();
      state.hoverBox.style.left = rect.left + "px";
      state.hoverBox.style.top = rect.top + "px";
      state.hoverBox.style.width = rect.width + "px";
      state.hoverBox.style.height = rect.height + "px";
    }

    function click(e) {
      if (!state.pickMode) return;
      e.preventDefault();
      e.stopPropagation();
      const target = document.elementFromPoint(e.clientX, e.clientY);
      if (target) {
        state.selectedElement = target;
        target.style.transformOrigin = "50% 50%";
        applyTransform();
      }
      exitPick();
    }

    function esc(e) {
      if (e.key === "Escape") exitPick();
    }

    document.addEventListener('mousemove', move);
    document.addEventListener('click', click, true);
    document.addEventListener('keydown', esc);

    function exitPick() {
      state.pickMode = false;
      state.hoverBox?.remove();
      state.hoverBox = null;
      document.removeEventListener('mousemove', move);
      document.removeEventListener('click', click, true);
      document.removeEventListener('keydown', esc);
      state.cleanup = null;
    }

    state.cleanup = exitPick;
  }

  function applyTransform() {
    if (!state.selectedElement) return;
    state.selectedElement.style.transformOrigin = "50% 50%";
    state.selectedElement.style.transform =
      `rotate(${state.rotateDeg}deg) scale(${state.scale})`;
  }
})();
