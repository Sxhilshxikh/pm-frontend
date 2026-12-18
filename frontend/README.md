# Projects frontend

Run `npm ci` once, then run `npm run dev` from this folder. Open http://127.0.0.1:5173 with the C# API running on port 5184. `npm run build` creates the frontend build.

## Source layout

- `src/App.jsx` loads the workspace and handles startup errors.
- `src/features/workspace` manages navigation and the workspace layout.
- `src/features/overview` renders the dashboard and timeline.
- `src/features/records` contains module definitions, listings, and record editing.
- `src/components` contains shared UI controls.
- `src/services/api.js` handles HTTP requests to the C# API.
- `src/styles` contains the shared styles, dashboard styles, and themes.
