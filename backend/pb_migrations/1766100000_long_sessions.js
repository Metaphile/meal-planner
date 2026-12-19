/// <reference path="../pb_data/types.d.ts" />

// Signed in stays signed in. A sign-in lasts three years, PocketBase's most
// (it was five days, so a phone not opened for a week was signed out), and
// the app renews it each time it's opened or comes back to the front (see
// AuthProvider) — so in use it never runs out. (Still ended at will: by
// signing out, or deleting the account, as before.)
migrate(
  (app) => {
    const users = app.findCollectionByNameOrId('users')
    users.authToken.duration = 3 * 365 * 24 * 60 * 60
    app.save(users)
  },
  (app) => {
    const users = app.findCollectionByNameOrId('users')
    users.authToken.duration = 432000 // (5 days)
    app.save(users)
  },
)
