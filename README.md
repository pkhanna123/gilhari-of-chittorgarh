# Gilhari of Chittorgarh

A free 3D browser game. You are an Indian palm squirrel exploring Chittorgarh Fort, Rajasthan.
**Created and made by Parikshit Khanna.**

**Play it here: https://pkhanna123.github.io/gilhari-of-chittorgarh/**

Or build it yourself (see Build below) and open `docs/index.html`. It is one file and needs no internet.

## What is in it

- The whole fort on its hill, laid out from the real map (OpenStreetMap) at half distance: the seven gates and the gate road, the outer wall and bastions, 33 monuments and 20 tanks.
- Two views: squirrel's eyes (first person) and follow view (third person). Press V to switch.
- Run, sprint, jump, swim, and climb any wall, tower or tree.
- Go inside temples and palaces. Each place shows a short, checked history note.
- 13 people from the fort's past give timed tasks, from easy to extreme. Hawks hunt you on the hardest ones.
- Four times of day, a map with fast travel, a journal, peanuts to collect, touch controls for phones.

## Keys

W A S D move, mouse look, Shift sprint, Space jump, run into a wall to climb, E talk,
V view, T time of day, M map, J journal, K tasks, P menu, Q chirp, X give up a task.

## Honest notes

- Trees are real branching trees grown with ez-tree, grass grows in tufts and bends in the wind, squirrels have fur, and dust drifts in the light.
- Stone and ground textures are real photo scans, and the sky is a real 360° photo for each time of day (Poly Haven, CC0). History cards carry real photos of the monuments from Wikimedia Commons, credited on each card.
- Buildings are hand-modelled likenesses, not surveys. Distances are halved so the fort is fun to cross.
- The people's requests are fiction set around real history. Legends (Padmini, Bhima, Bappa Rawal's capture of the fort) are marked as legend or tradition in the text.
- This is not an official guide to the monument.

## Build

    npm install
    node tools/extract.mjs   (only if data/osm.json changes)
    node build.mjs
    node tools/serve.mjs     (then open http://127.0.0.1:8131/?q=low)

Test: load `/t.js` then run `/test.js` in the page console. Every line should say good.
