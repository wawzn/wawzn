# WAWZN website

WAWZN’s static website for AI agents, automation and IT services. Run commands from the repository root with Node.js and npm. The site build and preview use only Node’s built-in modules.

## Build and preview

```sh
npm run build
npm run check
npm run dev
```

The build writes HTML pages and the SVG favicon into `dist/`. The check verifies JavaScript syntax, internal links and anchors, local assets, and image reuse across the generated pages. The preview serves that folder at [127.0.0.1:5180](http://127.0.0.1:5180/) with clean URLs. Set `WAWZN_PORT` to change the port.

## Editing

- Edit page templates in `scripts/build-edition.cjs`, `scripts/editorial.cjs` and `scripts/contact.cjs`. Service listings, articles, FAQs and demos live in `scripts/copy.json`. Rebuild after changing these files.
- Edit CSS and browser JavaScript directly in `dist/edition/`, then refresh the preview. Keep this folder intact when rebuilding. It also contains the local Geist fonts and media.

## Optional media rendering

The existing files in `dist/edition/media/` are ready to serve. To regenerate selected assets, install the rendering tools locally. The mockup renderer also needs Google Chrome.

```sh
npm install --no-save --package-lock=false @napi-rs/canvas @ffmpeg-installer/ffmpeg playwright-core
```

| Command | Output |
| --- | --- |
| `node scripts/signal.cjs` | Desktop and mobile particle portrait loops and poster |
| `node scripts/office-film.cjs` | Animated agent desks |
| `node scripts/new-film.cjs` | Studio reel with audio and poster |
| `node scripts/workstation.cjs` | Workstation study and gallery still |
| `node scripts/turn.cjs` | How We Work background film with a rotating enquiry, booking and sales workflow |
| `node scripts/desk.cjs` | Square UI mockups |
| `node scripts/service-art.cjs` | Service page illustrations |
| `node scripts/sequence-screens.cjs` | Calendar and sales dashboard illustrations |
| `node scripts/guide-art.cjs` | Article illustrations |

The AI agent renderer samples the [MediaPipe canonical face model](https://github.com/google-ai-edge/mediapipe/blob/master/mediapipe/modules/face_geometry/data/canonical_face_model.obj) into a moving grid of light. The original mesh is in `scripts/canonical-face.obj` under the [Apache 2.0 license](dist/edition/mediapipe-LICENSE.txt).

## Deployment

Vercel publishes `dist/` as configured in `vercel.json` and skips installation and builds. Include the updated static files in the deployment.

The studio scene and product demonstrations are illustrative. The contact form opens a prefilled WhatsApp or email draft. Visitors send the message in their own app.
