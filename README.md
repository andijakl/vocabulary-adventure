# Witch Vocab Adventure

A 3D browser game in which children practice spelling English words. As a young witch, they explore a cozy apartment, a school at night, a grand castle, a magic garden, a Christmas party and a snowy winter wonderland, and cast spelling spells on everyday objects to catch the playful monsters hiding behind them.

The project was created with **Google Pillowfort** and uses **Three.js** for the 3D world. In the original platform, Pillowfort provides optional platform-wide storage. When self-hosted, the game falls back to the browser's local storage.

## Play on Pillowfort

- [Play Witch Vocab Adventure on Pillowfort](https://labs.google.com/pillowfort/g/a05c951b-8623-4687-a28a-28b41998eb5f)
  Requires a Google account in a region where Pillowfort is available.
- [Learn about Pillowfort, an AI experiment from Google Labs](https://labs.google.com/pillowfort/about)

## Screenshots

![Title screen of Witch Vocab Adventure in the Christmas Party world](docs/screenshots/title-screen.jpg)

![The witch catching a monster in the apartment](docs/screenshots/gameplay-screen.jpg)

![Spelling the word "lamp" with the on-screen keyboard](docs/screenshots/spell-screen.jpg)

![Winter Wonderland in first-person view](docs/screenshots/winter-wonderland.jpg)

![Enchanted World Map with all realms](docs/screenshots/world-map.jpg)

## Features

- six worlds with 60 English words: apartment, night-time school, grand castle (color + object), bonus magic garden, Christmas party (family words) and Winter Wonderland
- Winter Wonderland in first-person view: first learn ten winter words with German hints, then spell them
- spelling spells with clues, step-by-step word parts and accepted spelling variants
- optional read-aloud of every word using the browser's speech synthesis
- monsters to catch, a monster bag and market stalls to sell them for coins
- shops for furniture, garden, school and castle decorations
- a Trophy Hall that displays nine luxury trophies bought at the market
- the King and Queen's royal court with reward reports
- enchanted world map to travel between locations
- music and sound effects, with a mute button
- automatic saving in the browser plus save codes to move progress to another device
- keyboard (WASD or arrow keys), mouse and touchscreen controls (click or tap to walk)

## Run locally

Requirements: Node.js 26 LTS or newer and npm.

```bash
npm ci
npm run build
npm run serve
```

The game is then available at [http://localhost:8080](http://localhost:8080).

Open `index.html` through an HTTP server, not by double-clicking it, so that the ES modules, 3D models, audio and fonts load consistently.

## Development

The TypeScript source code is in [`src/`](src/). The entry point is [`src/main.ts`](src/main.ts); the word list and level data are in [`src/vocabData.ts`](src/vocabData.ts).

Useful commands:

```bash
npm run check         # type-check the TypeScript code
npm run build         # regenerate dist/bundle.js
npm run release       # check and build
npm run serve         # start a local static web server
npm run package:site  # create the publishable site in _site/
```

### What is `bundle.js`?

[`dist/bundle.js`](dist/bundle.js) is the browser build generated from the TypeScript modules. The web server does not run TypeScript and does not need Node.js at runtime.

The `esbuild` build:

1. starts at [`src/main.ts`](src/main.ts),
2. follows the local imports,
3. compiles TypeScript to JavaScript,
4. writes the result as a single ES module to `dist/bundle.js`.

Three.js is not copied into the bundle. The `three` and `three/addons/` imports stay external and are resolved by the import map in [`index.html`](index.html), which loads Three.js from the CDN.

### Asset generator scripts

[`scripts/`](scripts/) also contains the Python scripts that were used to generate the game's assets:

- `gen_*_models.py` and `gen_models.py`: Blender (`bpy`) scripts that build the `.glb` model packs in [`assets/models/`](assets/models/)
- `gen_sfx.py`: generates the sound effects in [`assets/audio/`](assets/audio/)

They are not needed to build or run the game. The Blender scripts still write to the original Pillowfort workspace (`/workspace/assets/models`); adjust `OUT_DIR` before running them locally.

## Publish as a static website

The game runs on any static host. A deployment must contain these paths together:

```text
index.html
assets/
dist/bundle.js
```

`npm run package:site` creates a clean [`_site/`](_site/) directory with exactly these runtime files plus the license notices.

Azure Static Web Apps, Azure Storage Static Website or GitHub Pages all work. A Node.js server or Azure App Service is not required, since the game has no backend service.

### GitHub Pages

The automatic deployment is set up in [`.github/workflows/pages.yml`](.github/workflows/pages.yml):

1. Create a repository on GitHub and push the files.
2. In the repository, open **Settings → Pages** and choose **GitHub Actions** as the source.
3. Push changes to the `main` branch or start the workflow manually.

The workflow type-checks the TypeScript code, builds `bundle.js`, creates `_site/` and publishes it to GitHub Pages.

## External browser dependencies

[`index.html`](index.html) loads Three.js 0.186.1 (core and the GLTF loader add-on) from jsDelivr through an import map.

If the Pillowfort storage service is not available, [`src/platform.ts`](src/platform.ts) uses browser storage or, failing that, temporary in-memory storage. When self-hosted, progress is therefore stored per browser and website address. Players can use the save code in the 💾 menu to move their progress elsewhere.

Three.js must be reachable for the game to start. For a fully self-hosted variant, serve Three.js as local files and change the URLs in the import map in `index.html`.

## Licenses and attribution

- Created with [Google Pillowfort](https://labs.google.com/pillowfort/about), an AI experiment from Google Labs.
- [Original release of Witch Vocab Adventure on Pillowfort](https://labs.google.com/pillowfort/g/a05c951b-8623-4687-a28a-28b41998eb5f) (requires a Google account in a supported region).
- Three.js is available under the MIT License; notices for included third-party packages are in [`LICENSES.txt`](LICENSES.txt).
- Font files and their license (SIL Open Font License) are in [`assets/fonts/`](assets/fonts/).

Before a commercial release, also check the rights to all custom images, 3D models, sounds, music and other game content, and add a project license if needed.
