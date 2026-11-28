// input.js — keyboard, mouse and touch controls, all funnelled into one state.
// The game polls `pressed` edges each frame (jump, duck, pause, restart, start)
// and the held state for ducking. Touch buttons in the page call the same methods.
export class Input {
  constructor(canvas) {
    this.jumpQueued = false;
    this.duckHeld = false;
    this.pauseQueued = false;
    this.startQueued = false;
    this.restartQueued = false;
    this.muteQueued = false;
    this._keys = new Set();
    this._canvas = canvas;

    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      const code = event.code;
      if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
        this.jumpQueued = true;
        event.preventDefault();
      } else if (code === 'ArrowDown' || code === 'KeyS') {
        this.duckHeld = true;
        event.preventDefault();
      } else if (code === 'KeyP' || code === 'Escape') {
        this.pauseQueued = true;
      } else if (code === 'Enter') {
        this.startQueued = true;
      } else if (code === 'KeyR') {
        this.restartQueued = true;
      } else if (code === 'KeyM') {
        this.muteQueued = true;
      }
      this._keys.add(code);
    });

    window.addEventListener('keyup', (event) => {
      if (event.code === 'ArrowDown' || event.code === 'KeyS') this.duckHeld = false;
      this._keys.delete(event.code);
    });

    // A tap on the canvas starts the game, restarts it, or jumps.
    canvas.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      this.jumpQueued = true;
      this.startQueued = true;
    });

    // The two big touch buttons (shown on coarse pointers) share this API.
    const jumpButton = document.getElementById('btn-jump');
    const duckButton = document.getElementById('btn-duck');
    if (jumpButton) {
      jumpButton.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        this.jumpQueued = true;
        this.startQueued = true;
      });
    }
    if (duckButton) {
      duckButton.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        this.duckHeld = true;
      });
      duckButton.addEventListener('pointerup', () => {
        this.duckHeld = false;
      });
      duckButton.addEventListener('pointerleave', () => {
        this.duckHeld = false;
      });
    }
  }

  // The game calls this once per frame after reading the edges.
  consumeEdges() {
    this.jumpQueued = false;
    this.pauseQueued = false;
    this.startQueued = false;
    this.restartQueued = false;
    this.muteQueued = false;
  }
}
