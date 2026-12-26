// F3: how fast the game runs. For making the game, not for playing it.
const debug = (() => {
  const box = document.createElement('pre'), info = renderer.info;
  box.style.cssText = 'position:fixed;left:12px;top:64px;margin:0;padding:8px 12px;display:none;z-index:9;pointer-events:none;background:rgba(0,0,0,.7);color:#9fe8a8;font:13px/1.45 Consolas,monospace;border-radius:3px';
  document.body.append(box);
  info.autoReset = false;                                    // one frame is several passes; they are counted together
  let on = false, last = 0, since = 0, times = [];
  addEventListener('keydown', e => {
    if (e.code !== 'F3') return;
    e.preventDefault();                                      // the browser's search
    e.stopImmediatePropagation();
    if (e.repeat) return;
    on = !on;
    times = [];
    box.style.display = on ? 'block' : 'none';
  }, true);
  return {
    // At the start of every frame: shows the one before it, and starts counting anew.
    frame() {
      const t = performance.now(), { calls, triangles } = info.render;
      info.reset();
      if (on && last) times.push(t - last);
      last = t;
      if (!on || t - since < 300 || !times.length) return;
      since = t;
      const mean = times.reduce((a, b) => a + b) / times.length, heap = performance.memory;
      box.textContent = [
        `FPS         ${(1000 / mean).toFixed(0)}`,
        `frame       ${mean.toFixed(1)} ms, longest ${Math.max(...times).toFixed(1)}`,
        `draw calls  ${calls}`,
        `triangles   ${triangles.toLocaleString('en-US')}`,
        `sharpness   ${Math.round(pace.scale * 100)}%  ${target.width} x ${target.height}`,
        `textures    ${info.memory.textures}, geometries ${info.memory.geometries}, programs ${info.programs.length}`,
        ...(heap ? [`memory      ${Math.round(heap.usedJSHeapSize / 1048576)} MB (scripts)`] : []),
        `place       ${car.active ? 'car' : home.at || '-'}; in memory: ${home.resident.join(', ') || '-'}`
      ].join('\n');
      times = [];
    }
  };
})();
