# UniEarn Frontend

React + Vite frontend for UniEarn (industry elective). It talks to the Spring Boot backend from the app dev class.

## Run it
1. Start the backend first (port 8080, XAMPP MySQL on).
2. In this folder:
   ```
   npm install
   npm run dev
   ```
3. Open http://localhost:5173

`.env` holds the API address (`VITE_API_URL=http://localhost:8080`). Other commands: `npm run build`, `npm run lint`.

## Test logins
- Admin: admin@uniearn.local / Admin12345
- Student and employer: register from the sign up pages.

## Folder layout
- `src/main.jsx`, `src/App.jsx`: entry and all routes (protected by role)
- `src/index.css`: global styles shared by every page
- `src/components`: sidebar shell, job card, small shared pieces (each with its own css)
- `src/pages/public`, `auth`, `student`, `employer`, `admin`: one file per Figma screen
- `src/context/AuthContext.jsx`: login state
- `src/api.js`: one `api()` function (adds the JWT, handles errors)
- `src/utils`: helpers and hooks

## Notes
- Forgot password screens are UI only (no reset endpoint in the backend yet).
- Filter chips with no backend field are matched on the job text in the browser.
- Uses react-router-dom for the screens (the class sample had a single page).
