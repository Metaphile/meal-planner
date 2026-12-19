/// <reference path="../pb_data/types.d.ts" />

// A sign-in link for a member of the group, made on the server — for when no
// one is signed in to make one in the app (Account → the person's row). Only
// whoever can run commands on the server can use it. On the Pi:
//
//   docker compose exec pocketbase ./pocketbase signin-link Adam https://silermeals.duckdns.org
//
// One-time and good for 7 days, like a link made in the app (see
// createInvite in src/auth/group.ts, and invite.pb.js, which accepts it).
$app.rootCmd.addCommand(
  new Command({
    use: 'signin-link <name> [site]',
    short: "Print a one-time sign-in link for a member of the group (by name)",
    run: (cmd, args) => {
      let site = ''
      if (args.length > 1 && /^https?:\/\//.test(args[args.length - 1]))
        site = args.pop().replace(/\/+$/, '')
      const name = args.join(' ').trim().toLowerCase()
      const users = $app.findAllRecords('users')
      const found = users.filter(
        (u) => u.getString('name').trim().toLowerCase() === name,
      )
      if (found.length !== 1) {
        const names = users.map((u) => u.getString('name')).join(', ')
        console.log(
          (found.length ? `More than one member is called "${name}".` : `No member is called "${name}".`) +
            ` Members: ${names}`,
        )
        return
      }
      const raw = $security.randomStringWithAlphabet(64, '0123456789abcdef')
      const invite = new Record($app.findCollectionByNameOrId('invites'))
      invite.set('tokenHash', $security.sha256(raw))
      invite.set('user', found[0].id)
      invite.set(
        'expires',
        new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(),
      )
      $app.save(invite)
      console.log(`${site}/invite#${raw}`)
    },
  }),
)
