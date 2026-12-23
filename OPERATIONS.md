# Member server

This is a single-process Node application with SQLite and Twilio. Keep the member server separate from development. Use a dedicated account on a persistent host. Serve the local port through an HTTPS reverse proxy on the same machine. Forward the original Origin header, limit requests and body sizes, and avoid logging phone numbers, cookies or request bodies. Do not expose the SQLite folder, a source tree, the registration list or an environment file as static assets.

## Configure outside Git

| Environment variable | Value |
| --- | --- |
| TOWN_ORIGIN | Exact HTTPS origin without a trailing slash |
| TOWN_ALLOWLIST | Absolute path to a private text file containing one approved E.164 phone number per line |
| TOWN_DATA | Persistent data directory outside the repo, default ~/.homie-town |
| PORT | Local port, default 4207 |
| TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN | Server credentials supplied through a secret store |
| TWILIO_VERIFY_SID | Verify service with six-digit SMS verification enabled |
| TWILIO_SERVICE_SID | Messaging service with an approved sender, country settings and opt-out handling |

Use a blank database. Only the operator adds numbers. Removing a number stops subsequent access and hides the profile. Before reassigning a phone number to a different person, retire the old account and its sessions and pair records. Removal alone does not erase stored data. No invitation or public registration endpoint exists.

Install with `npm ci --ignore-scripts`, run `npm test`, then use `npm start`. Production uses a Secure HttpOnly session cookie with a 30-day lifetime. Keep the data directory readable only by the service account. Use encrypted storage and protected backups. Restore into an isolated environment when testing recovery. This version stores the small group's state in one SQLite JSON record, uses one process, and does not provide automatic retention or account erasure tools.

## Before enabling texts

Set provider spending limits, geographic restrictions, rate limits and sender registration. Configure STOP and HELP handling with the messaging provider. Review consent language and delivery with two owned test numbers before opening membership. Test verification, invalid codes, duplicate requests, decline, mutual exchange, all notification toggles and opt-out. Delivery is best effort. An inbox event remains if a provider call fails. No automatic SMS retries or delivery receipts are implemented.

An approved phone number and a valid code are both required for access. The server includes a contact number in another member’s state only after mutual agreement. Optional exchange texts include that number and a sign-in-protected profile URL. Phone numbers already sent cannot be recalled. See [Twilio Verify](https://www.twilio.com/docs/verify/api/verification), [verification checks](https://www.twilio.com/docs/verify/api/verification-check), [messaging](https://www.twilio.com/docs/messaging/api/message-resource) and [session management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html).

Use only reviewed source on the member server. Pull requests can change server behaviour. Never give a contributor or a CI job for unreviewed code production credentials or live data.
