# 911 (working title; the game still calls itself "Apartment 4C")

First-person police horror for the browser, in plain JavaScript and three.js. The player is Sgt. Ryan Hale (#2291, unit 4-17), who runs the night shift of the 4th Precinct and answers to the captain. A mother and her son are missing. The player chooses where to drive, collects clues, talks to people and works out what happened.

The owner writes in Russian; talk to them in Russian. The game itself is in English. They are new to game development and want Claude to take the lead and change code freely. Two people work on the project.

**The owner also plays the game: do not give away the solutions of the case in replies.** They are in `simple/case.js`.

## Run
- Open `simple/index.html` by double-clicking it. No server and no build step; three.js r128 comes from a CDN, so it needs the internet.
- It must keep working from `file://`: no `fetch`, no ES modules. Textures, models and sounds are packed as base64 into the `*-data.js` files; only the music is played as plain files.
- `?case=husband|brother|staged` fixes the story, which is otherwise picked at random. `?start=road`, `?start=car` and `?start=flat` begin elsewhere than at the desk.

## Working together
- Pull before starting, make small commits, push when the owner asks. Avoid two people changing the same file at once.
- Never edit a `*-data.js` file by hand, and never merge one: change the source files and run the script that packs it.
- The repository is public: no passwords, keys or personal details in it.

## Direction
- Grounded. No supernatural, ever. Fear comes from not knowing.
- No puzzle keys. Clues change your theory, people may lie, and the conclusion can be wrong. Actions must have consequences.
- "Realistic" means convincing and full of detail, not documentary-exact. Do not remove details because real equipment lacks them.
- Every menu and setting is a page on the officer's laptop (`laptop.js`). No classic menus or overlay screens. One exception: V switches body camera and plain view anywhere.
- Sound: real recordings, not synthesised effects. The owner has rejected background hum, loud dripping, "scary reveal" sounds and cloth rustle.
- Pistol lowered points at the floor, held in both hands, close to the body. The hands took many rounds to get right; do not change them without being asked.

## Files in `simple/`
- `index.html`: page, HUD, body camera effect, movement, main loop, adaptive resolution (`pace`).
- `case.js`: which story is true, clues, neighbours and what they say. `staff.js`: what the people of the precinct say.
- `talk.js`: conversations, examining things, notebook.
- `flat.js`: the building and flat 4C, and the shared building pieces (`kit`). `places.js`: pieces shared by the other places.
- `motel.js`, `bar.js`, `precinct.js`: places in the same scene, far apart at x = 100, 200, 300.
- `road.js`: Route 9 in the woods, x = 600, the start of the planned Chapter 1, "Lost Contact". Only reachable with `?start=road` so far; no clues, talk or events yet. It alone has fog, a sky and a far view, set in its `dim()`. Its headlights are a point light with the decay `LOW_BEAM`, shaped into a low beam in `index.html`.
- `car.js`: the patrol car, a scene of its own. `laptop.js`: the laptop, shown on the desk and in the car.
- `people.js`: skeletons, poses, gaze, speech movement. `hands.js`: pistol and gloved hands. `items.js`: pistol or flashlight in hand. `shooting.js`: firing, reloading, hits.
- `sounds.js`, `music.js`: sound and the four songs. Origins and licences: `sounds/SOURCES.md`.

## Packing assets (run from the project root)
- `python simple/bake_flat.py`: textures from `data/` into `flat-data.js`.
- `python simple/bake_people.py`: `data/people.json` and `data/staff.json` into `people-data.js`.
- `python simple/bake_hands.py`: the hand model in `simple/source/` into `hands-data.js`.
- `python simple/bake_sounds.py`: `simple/sounds/*.ogg` into `sounds-data.js`. Add every new sound to `SOURCES.md`.
- `tools/build_staff.py` builds the precinct's people from MakeHuman data; what it needs is written at its top.

## Speed
The owner's computer has integrated Intel graphics.
- Exactly three building point lights burn at once, chosen per place.
- Static meshes are merged by material and map part. A mesh that moves or changes needs `userData.keep`.
- Standard materials that differ only in colour are merged; a transparent one needs a roughness no other material has.
- The three burning lamps share three shadow maps: a lamp gets one when it starts to burn. Do not give each lamp its own, they fill the graphics memory.
- Shadows are not redrawn every frame: call `home.redraw()` after moving something that casts one.

## Not done yet
A report and an ending (the case cannot be closed yet; next in line), the garage, consequences of shooting people, faster loading.

## Older version
`index.html`, `js/`, `data/` and `tools/` in the root come from the first browser game. It is no longer developed, but `data/` and `tools/` are still used by the scripts above. A Godot version was dropped as too hard to develop; do not suggest going back.

## Licences
- MakeHuman people and clothes: CC0. three.js and the hand model: MIT. Textures: made by `tools/tex.py`.
- **Not cleared:** the shot recording (no licence stated), `magazine_in` and `slide`, and the four songs. Settle these before a release; details in `simple/sounds/SOURCES.md`.
