# ✴ Homie Town

A little 3D valley for people who know one another. Walk the streets, build a shop, meet someone on the Green and give them a reason to text you.

The **code** is public. Membership in any running town is controlled by its operator. This repository includes the working map, streets, avatar rigs, building tools, client, member server and fictional examples. It contains no membership list.

## 🌱 Run a fictional town

Use Node 24 or newer and a WebGL 2 browser.

```sh
npm ci --ignore-scripts
npm test
npm run demo
```

Open [the local town](http://127.0.0.1:4207). Use the prefilled fictional number and enter **123456**. Demo mode accepts six reserved example numbers, keeps data in memory, binds to loopback and never contacts an SMS provider. Restart to reset. Never put this demo behind a public proxy.

**Try two people.** In a second browser profile or private window, expand “Try a different resident” and pick Juniper. In the first window, open Juniper in Contacts and choose “I’d like to talk”. In the second, respond from Inbox. The town checks for changes every 15 seconds. Only after both people agree does either see the other’s demo number.

## 🗺️ Explore

- **Town** has drag, pinch, scroll, time of day, a rotating programme, a friend finder and selectable buildings. Meet someone to stage a conversation. Use Scenery to swap the setting.
- **Contacts** has member-authored profiles, help offers, introductions, presents and confetti.
- **Areas** groups places and houses. Build a new venue on an unoccupied plot. Only its creator can remove it.
- **Gather** finds people with shared interests, dreams and life updates. Dating discovery requires both members to opt in and self-confirm adulthood.
- **Me** opens the avatar and house studios, theme, links, interests and SMS preferences. Try “blond curls and glasses” or “pink shop and teal roof”. These are local style commands. No AI credentials are needed.
- **Inbox** contains requests, offers and surprises. The simulation also generates a replayable moment approximately once per day while the server is running.

## 🧰 Build with code or an agent

Read [AGENTS.md](AGENTS.md). Work on a branch with fictional fixtures. Make a pull request so a maintainer can try the result before deploying it.

| Change | Start here |
| --- | --- |
| Add an interactive destination | [Star Hill](places/index.mjs) and [neighbourhood.js](engine/neighbourhood.js) |
| Change an avatar, clothing or movement | [rig.js](engine/rig.js), [loom.js](engine/loom.js), [hair.js](engine/hair.js) |
| Design houses and gardens | [cottage](engine/neighbourhood.js), [designs](workshop/designs.mjs) |
| Create a new town event | [programme](engine/programme.js), [festival](engine/festival.js), [show](engine/show.js) |
| Add an interface or feature | [app](web/app.js), [domain logic](town.mjs), [HTTP server](server.mjs) |
| Change the camera, terrain or paths | [main](engine/main.js), [backdrop](engine/backdrop.js), [lanes](engine/lanes.js) |

Example agent brief: “Add a pottery studio on a free code plot. Make its wheel turn when I visit. Add a test for the plot and check the entrance at phone width.”

The existing valley is baked into six lighting plates, depth and pick masks. New homes and venues are real 3D objects over this terrain. The original landscape baking project is outside this distribution. Rebuild with `npm run build` and refresh after editing the engine. Restart the server for changes to server code or place definitions.

## 🔑 Run a member town

See [Operations](OPERATIONS.md) before enabling any real numbers. The production entry point refuses to start without explicit settings. A GitHub repository by itself cannot host this server.
