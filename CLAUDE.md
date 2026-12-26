# Apartment 4C

First-person police horror (switched from third person in December 2026: the camera clipped in tight rooms). You are the first officer on the scene of a crime at night: a dark apartment, a body, and you never know whether whoever did it is still inside. You investigate with the pistol in hand. Built in **Godot 4.8** (GDScript), in `godot/`.

The owner writes in Russian; talk to him in Russian. The game itself is in English. He is new to game development and wants Claude to take the lead and change code freely.

## Direction (decided December 2026)
- Feel like a real cop, not an action hero. Fear comes from not knowing: most rooms are empty, some aren't; a shape in a wardrobe may be a scared witness.
- Investigation without puzzle keys: every door is open, clues tell a story and change your theory; at the end you state your conclusion and can be wrong. No Resident Evil style key hunts.
- The pistol gets in the way of investigating: examining needs free hands (`needs_free_hands` on `Interactable`).
- Grounded. No supernatural, ever.
- Two kinds of missions planned: first responder (start here), later detective at a secured scene.
- Inspirations: Resident Evil 4 (Leon, over-the-shoulder), Detroit: Become Human (Connor reading a scene).

## Run
- Play: `godot --path godot` (Godot is installed through winget; the alias needs a new terminal).
- Editor: `godot -e --path godot`.
- Dev start spots: `godot --path godot -- --view=living` (see `VIEWS` in `scripts/main.gd`).
- Check for script errors without a window: `godot --headless --path godot --quit-after 300`.
- Sound check: `godot --headless --path godot -- --view=door --soundtest` lists loaded sounds, room zones and live players. `-- --soundtour` with `--write-movie x.avi` records steps, a door and a shot for measuring levels.
- Door collision check: `godot --headless --path godot -- --doortest` prints whether the player can pass the front door shut and open.
- Screenshots for review: `godot --path godot --write-movie <dir>/shot.png --fixed-fps 30 --quit-after 60 -- --view=hall` writes numbered PNG frames.

## Layout of `godot/`
- `scripts/autoload/`: `GameInput` (all key bindings, in code), `Events` (signal bus: thoughts, prompts, weapon and clue updates), `Sfx` (all sound: recordings by name with random variants, buses, room reverb, wall occlusion, ringing ears, heartbeat from `Sfx.tension`; a few sounds synthesised).
- `scripts/player/`: `Player` (movement relative to camera, body turning, flashlight), `CameraRig` (first-person head: yaw on the rig, pitch on `Pitch`, bob, aim zoom), `ViewModel` (the pistol held in front of the camera; the player's own body is on render layer 2, which the camera culls, so it still casts a shadow), `Weapon` (draw, aim, fire from screen centre, reload), `Interactor` (E on what the crosshair covers).
- `scripts/characters/mannequin.gd`: stand-in body of primitives with simple limb swing. To be replaced by a rigged, animated character.
- `scripts/world/atmosphere.gd`: created by `main.gd`. Starts the steady sounds at the level's `SoundSpots`, the building bed (rain, traffic), lightning with thunder, creaks and knocks in rooms the player is not in, a far siren, and sets `Sfx.tension`.
- `assets/sounds/`: CC0 recordings from OpenGameArt, cut and normalised by `tools/fetch_sounds.py` (raw downloads in `incoming/sounds_raw/`, which has a `.gdignore`). `shot_1..5` is a Walther PPQ. Files named `name_N` are variants of `name`.
- `scripts/world/`: `Interactable` (base, layer 3), `Clue`, `Door`, `Impacts` (bullet holes), flicker light.
- `scenes/world/apartment.tscn`: the apartment, corridor and crime scene. **Generated** by `tools/make_level.py` (run `python godot/tools/make_level.py`); while the layout is still changing, edit the script, not the .tscn. Walls are one CSGCombiner3D (solid block with rooms subtracted); floors, ceilings, trim, glass and rain are separate nodes; furniture is Poly Haven models, each in a StaticBody3D with a box collider sized from the glTF bounds.
- `assets/`: Poly Haven models and 2k textures, downloaded by `tools/fetch_polyhaven.py` (lists of assets at the top; checksums verified, re-run safe). Poly Haven models face +Z; `steel_frame_shelves_01` needs scale 0.1. `service_pistol` holds two variants plus magazines; the mannequin keeps variant A.
- Physics layers: 1 world, 2 player, 3 interact, 4 sound (room zones: floor surface in metadata `surface`, reverb bus per room). Render layer 2: the player's body.
- Layout: rooms, doorways and windows in `make_level.py` are scaled by `S` (1.25) through `scaled()`/`opening()`; furniture, clues and lights are placed in final coordinates. Doorways are 1.0 m wide.
- Doors: the leaf is an AnimatableBody3D rotated directly. Rotating a parent node does not move its collision, which once left every door physically shut.

## Old browser version
The repo root still holds the first version: a first-person browser game in plain JavaScript and three.js (`index.html`, `js/`, `data/`, `tools/`), about a noise complaint at the door of 4C with three possible men behind it (`tenant`, `hostage`, `killer`). The owner liked the door conversation (including free typed text answered by Claude). It may be mined for ideas; it is no longer developed. Run it with `python -m http.server 8000` in the root.

## Ideas for later
Rigged characters with real animations (Mixamo or similar), a hidden suspect with AI, the door conversation as a mission opening, a conclusion screen with a Detroit-style flowchart, rain and real sounds, detective missions.

## Licences
Old version: human models, skins, clothes from MakeHuman, CC0; textures generated by `tools/tex.py`; three.js MIT. New version: models and textures from Poly Haven (CC0); sounds from OpenGameArt (CC0, pages listed in `tools/fetch_sounds.py`) plus a few synthesised in code; everything else made in code.
