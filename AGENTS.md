# Working on Homie Town

Use a branch of the public repository and synthetic examples. Read README.md and OPERATIONS.md first. Never check in an address book, member identifiers, phone list, contact notes, production data, screenshots of real users, keys or service logs.

1. Run npm ci --ignore-scripts, npm test and npm run demo. The map and studios share the same Three.js rig. build.mjs lists the order of the shared engine files.
2. For a **new place**, append a fresh ID on an unused integer plot from 30 through 39 in places/index.mjs. Keep Star Hill as a working example. The build function gets a Three.js group, drawing helpers and Three.js. It may return a tick function receiving scene time and the time since activation. While inactive the activation argument is zero. An action can animate props or give the visitor a pose. Use engine/neighbourhood.js for custom interactions. Keep a clear space in front of the door. Never renumber existing plots.
3. For an **entirely new feature**, update the actual engine, client and member logic as needed. Persist only allowed fields. Derive identity from the server session. Validate on the server. Keep the simulation usable at phone width, respect reduced motion and batch distant objects. Never execute scripts from member inputs.
4. For new art keep stable IDs and slots. Validate shapes and paths. Houses have a detailed close view and simplified distant view.
5. Test change, undo, reload, narrow and wide screens, keyboard navigation and a populated map. Check for hidden doors behind trees. Add an automated regression test and include the fictional preview, steps, performance impact and limitations in your pull request. Changes are reviewed by the operator before deployment.
