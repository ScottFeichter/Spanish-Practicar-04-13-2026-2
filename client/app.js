// --- APP CONTROLLER ---
// Components are loaded via script tags in index.html:
//   state.js       - shared state & constants
//   quizLogic.js   - shuffle, randomize functions (components/)
//   enumLoader.js  - enum fetching & detail field building
//   cardForm.js    - form data, clear, populate, CRUD
//   cardLookup.js  - search, edit, delete
//   quizRenderer.js - score, question rendering, answer picking
//   quizControls.js - mode/category toggles, nav, history

loadEnums();
