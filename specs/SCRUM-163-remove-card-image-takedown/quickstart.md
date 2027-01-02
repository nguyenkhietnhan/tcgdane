# Check it locally

1. `npm run db:up`, `npm run db:migrate`.
2. `npm run image:takedown -- --card <id of a card with a copy>`: the card page shows the placeholder, the file under `apps/web/.storage/` is gone.
3. `npm run copy:images`: the card stays without an image.
4. `npm run image:takedown -- --card <id> --restore`, then `npm run copy:images`: the image is back.
