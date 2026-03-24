## Student Management System (SMS)

This is a simple **Student Management System** built with:

- **Frontend**: HTML, CSS, JavaScript (vanilla)
- **Backend**: Node.js with Express
- **Database**: SQLite (SQL)

The UI follows the provided screenshots for sign up, login, dashboard, subjects, courses, credits, timing, forgot password, and profile update.

### Run locally

1. Install **Node.js** (which includes `npm`) on your machine.
2. In a terminal, navigate to the `sms-project` folder.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the server:

   ```bash
   npm start
   ```

5. Open `http://localhost:3000` in your browser.

The SQLite database file `sms.db` will be created automatically on first run, with seed data for subjects. You can register a new student on the sign-up page, then log in to access the dashboard and other pages.

