# OnlyPD portfolio

Use Node 22+ and run `npm ci`, then `npm run dev`. For production use `npm run build` and `npm start`.

## Instagram

Use a Meta app with Instagram API with Instagram Login and authorize the **onlypd__** professional creator or business account with instagram_business_basic. Put the resulting long-lived user access token in the deployment's server secret INSTAGRAM_ACCESS_TOKEN, or .env.local for local development. Restart after changing secrets. Never prefix it with NEXT_PUBLIC_. Renew the token before expiry. The optional INSTAGRAM_API_VERSION overrides v23.0.

The server checks the username and reads followers_count. Requests share a 30-second server cache per instance. Visible browsers refresh every minute and on tab return. Instagram controls data freshness. Public clips link out unless matching authorized reel URLs are available. Before publication confirm rights for covers, likeness and clips, and verify DM routing. No form data is submitted to a backend. Visitors paste their brief in Instagram.
