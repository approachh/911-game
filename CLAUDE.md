# 911: Last Seen Alive

First-person police horror for the browser, in plain JavaScript and three.js. The player is Ryan Hale (#2291), a patrol officer of the 4th Precinct on night patrol, Unit 17: not a detective, not in charge of anybody. The game is told in chapters. Chapter 1, "Lost Contact", begins at 01:30 in the patrol car, parked at a gas station on Mill Road: dispatch has lost contact with Unit 23 and sends Hale to Route 9. So far it goes as far as Route 9, the talk with Officer Cole (Unit 12) and the arrival at County Road 6, where the search for Unit 23 is run.

The older case, "Apartment 4C" (a mother and her son are missing), is kept and complete as it was: `?chapter=4c`.

The owner writes in Russian; talk to them in Russian. The game itself is in English. They are new to game development and want Claude to take the lead and change code freely. Two people work on the project.

**The owner also plays the game: do not give away the solutions of the case in replies.** They are in `simple/case.js`.

## Run
- Open `simple/index.html` by double-clicking it. No server and no build step; three.js r128 comes from a CDN, so it needs the internet.
- It must keep working from `file://`: no `fetch`, no ES modules. Textures and models are packed as base64 into small scripts in `simple/assets/`, sounds and hands into `*-data.js`; only the music is played as plain files.
- Without anything in the address Chapter 1 starts. `?chapter=4c` starts the old case, with all its places on the map.
- `?case=husband|brother|staged` starts the old case and fixes its story, which is otherwise picked at random. `?start=road`, `county6`, `precinct`, `desk`, `car`, `flat`, `motel` or `bar` goes straight there without the beginning (flat, motel and bar belong to the old case), also to a place that is off the map. In Chapter 1 the call is then already given: `direct` in `chapter1.js`. `simple/debug.html` is a page of links to all of these; a new place gets a line there.
- `?places=all` puts every place back on the map. F3 shows FPS, frame time, draw calls, triangles and memory.

## Working together
- Pull before starting, make small commits, push when the owner asks. Avoid two people changing the same file at once.
- Never edit a `*-data.js` file or anything in `simple/assets/` by hand, and never merge one: change the source files and run the script that packs it.
- The repository is public: no passwords, keys or personal details in it.

## Direction
- Grounded. No supernatural, ever. Fear comes from not knowing.
- No puzzle keys. Clues change your theory, people may lie, and the conclusion can be wrong. Actions must have consequences.
- "Realistic" means convincing and full of detail, not documentary-exact. Do not remove details because real equipment lacks them.
- Every menu and setting is a page on the officer's laptop (`laptop.js`). No classic menus or overlay screens. One exception: V switches body camera and plain view anywhere.
- Sound: real recordings, not synthesised effects. The owner has rejected background hum, loud dripping, "scary reveal" sounds and cloth rustle.
- Pistol lowered points at the floor, held in both hands, close to the body. The hands took many rounds to get right; do not change them without being asked.

## Places
Only the place the officer is in is updated and drawn. `world.js` fetches a place when the officer drives there, builds it once, keeps the last two (`KEPT`) and frees older ones. What a place looked like (bullet holes, open doors) is lost when it is freed; the notebook and what people said are kept.
- For now only the precinct, Route 9 and County Road 6 are on the map (`ON_MAP` in `world.js`). Flat 4C, the motel and the bar are finished and wait there, unloaded, until they are added to `ON_MAP`.
- To add a place: a file with `buildX(kit)` returning the same things as `road.js` (the shortest example); an entry in `REGISTRY` with its file and the people in it; an entry in `PLACES` in `car.js`; its position on a road in `county.js` (`places`; the point must be one of the road's points). `parked` in what the build function returns says where the patrol car stands (`box`: everything inside it is that car, hidden while the officer sits in it; `wild`: no town lamps in the mirrors). No `<script>` tag in `index.html`.
- Code outside a place must not assume that any place, or its people, is in memory: use `home.at`, `home.place`, `home.folk`.

## Driving
Nothing is driven through. After an address is chosen on the laptop the picture goes dark and `travel.js` shows Vesper County (invented) from above at night, with the unit moving along the roads; meanwhile the place is fetched, built and its shaders made. Then the officer sits in the car, parked in the place itself: `index.html` draws the place through `car.lookOut()` and the car over it. Only flat 4C has a city street of the car's own scene outside, and the beginning ("patrol", a gas station on Mill Road at the northern edge of the town) a view that cannot be walked in: `suburb.js`, freed after the first drive.
- `county.js` holds roads, water, addresses for the laptop's map, the drive and the picture. After a change of roads or water run `python simple/bake_county.py`. Kinds of road (city, suburb, industrial, country, forest) differ in pace (`ROAD_KINDS`) and in how they are painted (`ROADS` in the script).
- How long a drive takes on the clock is `COUNTY.minutes` (from the roads), used by the laptop and by `car.js`; patrol to Route 9 is 7 minutes.
- What the story allows (leaving the car, where to drive) is `may` in the chapter's file; the engine asks `story.may`.
- `kindle()` in `index.html` makes the shaders of a scene side by side (KHR_parallel_shader_compile). Never draw with a scene before it is done, and never hide a light: the number of lights must stay the same or all shaders are made again.

## Story
- `chapter1.js`: only data: the radio lines, pauses, when an event starts, the calls. `story.js`: runs it, holds the title, the officer (`OFFICER`) and the choice of chapter (`CHAPTER`). The engine asks `story.call`, `story.status`, `story.busy`; no story text belongs in the engine files.
- A new radio scene is an entry in `events` in the chapter's file; the kinds of steps are explained at its top. `when` must be true for `after` seconds, `first` is the priority, `late` says that its moment has passed. Never a timer alone: a line that supposes something (who is near, who sees whom) gets its condition in an `either` step, with a neutral line last. An event happens once and a line is never said twice. What may be asked: `state()` in `story.js`.
- `tasks`: what there is to do, on the first page of the laptop: what to do, never what will be found.
- How people talk: short, professional, about what is known at that moment. The officer says one short sentence at most.
- However long a drive was, Unit 12 comes about 80 real seconds after Hale has reached Route 9 (`backup_time`). After `hold` Sergeant Whelan (40) runs the search and Unit 31 (Boyd) goes to County Road 6; `found_23`: Boyd reports Mercer's car there, Whelan drives to him. `command_there`: Whelan sends for Hale (call `county6`), Tran (21) closes the road there. On County Road 6 Hale can only look round and talk: what follows is not written.
- `reports`: what the officer can tell dispatch by himself, key T. `clues` and `people` of the chapter: what can be examined, and conversations whose lines depend on what has been found and reported.
- Other police units: `PoliceUnitManager` in `units.js` (call sign, officer, spot, task, status, arrival). Logic only, by the game's clock, no models; the officer's own unit is mirrored from `car.js`. Who is out tonight: `units` in the chapter's file; orders are steps `{ order, to, task, status }`; events ask `s.unit('12')`. The laptop's map and `travel.js` draw `units.list`. A unit can be sent only to an address in `county.js`. The registration of every car is in `FLEET` there, and `units.car(call)` is what `cars.js` paints on it: never write a number on a car anywhere else.
- Recordings: every line has a `voice` name. Put `sounds/<voice>.ogg` or `.mp3` in place and run `bake_sounds.py`; nothing else is needed.
- What differs between the chapter and the old case (people's lines, the board in the precinct) asks `CHAPTER.old`.

What the owner has settled about Chapter 1:
- The car on Route 9 belongs to Emily Walker. She is missing, and she is not a criminal. A suspect nobody knows yet is presumably behind it; Mercer's disappearance belongs to the same case.
- The player has not seen the suspect and knows nothing of one: no hint in the game yet.
- Boyd finds Mercer's car, not Hale. Whelan goes there, Cole stays with the Walker car.
- Open, not to be decided or written without the owner: what became of Walker and Mercer, who the suspect is and why, what happened.
- The next place carries the investigation on. It must not be another car to examine.

## Files in `simple/`
- `index.html`: page, HUD, body camera effect, movement, main loop, adaptive resolution (`pace`).
- `case.js`: which story is true, clues, neighbours and what they say. `staff.js`: what the people of the precinct say.
- `talk.js`: conversations, examining things, notebook.
- `world.js`: places coming and going, lamps, doors, collisions, and the shared building pieces (`kit`). `assets.js`: fetches packed files. `debug.js`: F3.
- `flat.js`: the building and flat 4C, at x = 0. `places.js`: pieces shared by the other places.
- `motel.js`, `bar.js`, `precinct.js`: places in the same scene, far apart at x = 100, 200, 300.
- `road.js`: Route 9 in the woods, x = 600, where Chapter 1 arrives: the car to examine and the places Cole goes about (`posts`). It alone has fog, a sky and a far view, set in its `air` and `dim()`. Its headlights are a point light with the decay `LOW_BEAM`, shaped into a low beam in `index.html`. `eyes`: how far the camera opens there without the flashlight and with it (close together, or everything goes black when the light comes on), and how far the flashlight carries.
- `county6.js`: County Road 6 in the fields, x = 700: corn, the search line (`search`), the taped car of Unit 23, which nobody can reach, and Whelan, Boyd and Tran at work. No rain (`dry`). It shares its ground, plants and glows with `road.js` through `landKit` in `places.js`. Five cars, the most a place can have.
- `cars.js`: cars seen from outside: the patrol car of every place (`buildCruiser`) and the inside of the saloon on Route 9.
- `arrival.js`: a second patrol car that comes to a place, stops, and its officer gets out; built with the place, hidden until `units.js` says it is near. It must not add lights: the place's `choose` gives it two of the three. `?start=road&backup=15` shows it after 15 seconds.
- `car.js`: the patrol car as the officer sits in it, a scene of its own. `laptop.js`: the laptop, shown on the desk and in the car.
- `people.js`: skeletons, poses, gaze, speech movement, walking (`gait`, `legs`: a foot stays where it was put down, the length of a step follows the speed). `officer.js`: what every officer has: belt, badge, radio (`officers.equip`), flashlight, walking up to a point, going about a place and turning to the player (`Round`), and all of it together for somebody on duty in a place (`crew`). They walk in straight lines: the line between two posts must be free. `hands.js`: pistol and gloved hands. `items.js`: pistol or flashlight in hand. `shooting.js`: firing, reloading, hits.
- Steps: `home.surface(p)` says what is underfoot (`asphalt`, `gravel`, `grass`, or '' indoors); a place may give its own `surface(p)`, yards and streets are asphalt. Loudness in `STEPS` (`sounds.js`).
- `sounds.js`, `music.js`: sound and the four songs. Origins and licences: `sounds/SOURCES.md`.

## Packing assets (run from the project root)
- `python simple/bake_flat.py`: textures from `data/` into `assets/tex_*.js`.
- `python simple/bake_county.py`: the county from `county.js` into `assets/tex_county.js`.
- `python simple/bake_people.py`: `data/people.json` and `data/staff.json` into `assets/person_*.js`, one per person, and their pictures into `assets/tex_*.js`.
- `python simple/bake_hands.py`: the hand model in `simple/source/` into `hands-data.js`.
- `python simple/bake_sounds.py`: `simple/sounds/*.ogg` into `sounds-data.js`. Add every new sound to `SOURCES.md`.
- `tools/build_staff.py` builds the police officers from MakeHuman data; what it needs is written at its top. `tools/uniform.py` makes their uniform, one for men and one for women. A new officer is an entry in `build_staff.py`; then run `bake_people.py`.

## Speed
The owner's computer has integrated Intel graphics.
- Exactly three building point lights burn at once, chosen per place.
- Static meshes are merged by material and map part. A mesh that moves or changes needs `userData.keep`.
- Standard materials that differ only in colour are merged; a transparent one needs a roughness no other material has.
- The three burning lamps share three shadow maps: a lamp gets one when it starts to burn. Do not give each lamp its own, they fill the graphics memory.
- Shadows are not redrawn every frame: call `home.redraw()` after moving something that casts one. For somebody who walks call `home.walker(position)` every frame: it redraws only the side of a lamp's shadow they are in, one a frame for all lamps.

## Not done yet
Chapter 1 after the arrival at County Road 6 (its story is not decided), an ending of the old case, the garage, consequences of shooting people, faster loading.

## Older version
`index.html`, `js/`, `data/` and `tools/` in the root come from the first browser game. It is no longer developed, but `data/` and `tools/` are still used by the scripts above. A Godot version was dropped as too hard to develop; do not suggest going back.

## Licences
- MakeHuman people and clothes: CC0. three.js and the hand model: MIT. Textures: made by `tools/tex.py`.
- **Not cleared:** the shot recording (no licence stated), `magazine_in` and `slide`, and the four songs. Settle these before a release; details in `simple/sounds/SOURCES.md`.
