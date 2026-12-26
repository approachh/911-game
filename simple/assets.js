// Fetches what the game needs, when it needs it. The page has to work opened from disk, where pictures and models cannot be read
// as plain files, so each of them is a small script in assets/ (made by bake_flat.py and bake_people.py) that calls assets.put().
const assets = (() => {
  const scripts = {}, stock = {}, pictures = {};
  let open = 0, waiting = [];
  // Runs a script once. A second call gives the same promise; after a failure it may be tried again.
  function script(src) {
    return scripts[src] || (scripts[src] = new Promise((done, failed) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = () => { s.remove(); done(); };
      s.onerror = () => { s.remove(); delete scripts[src]; failed(new Error('Could not load ' + src)); };
      document.head.append(s);
    }));
  }
  async function data(name) {
    if (!(name in stock)) await script(`assets/${name}.js`);
    return stock[name];
  }
  function forget(name) { delete stock[name]; delete scripts[`assets/${name}.js`]; }
  function closed() { if (!--open) { for (const go of waiting) go(); waiting = []; } }
  return {
    script, data, forget,
    stock: name => stock[name],
    put(name, value) { stock[name] = value; },
    // A texture that can be used at once; its picture comes in later. Each is fetched once and shared by all places.
    picture(name, options) {
      if (pictures[name]) return pictures[name];
      const image = new Image(), t = pictures[name] = Object.assign(new THREE.Texture(image), options);
      open++;
      image.onload = () => { t.needsUpdate = true; closed(); };
      image.onerror = () => { console.error('No picture ' + name); closed(); };
      data('tex_' + name).then(src => { image.src = src; forget('tex_' + name); }, image.onerror);
      return t;
    },
    ready: () => new Promise(go => { if (open) waiting.push(go); else go(); })      // when no picture is on its way
  };
})();
