# Takedown: remove a card image or set logo

For a request under `/takedown` (SCRUM-163, D20). It removes the picture from the pages and from storage, and the image copy does not bring it back.

## 1. Find the target

- A card: the number at the end of its page address, `/cards/<id>`.
- A set logo: the code at the end of the set's page address. This removes only the logo, not the set's cards.

## 2. Settings for the live site

The command runs on your computer. Do not run `copy:images` at the same time.

1. Vibe Host database page: turn **Kết nối từ bên ngoài** (external connection) on with **only your own IP address**. It is not encrypted.
2. In PowerShell, in the repository folder (nothing is saved to a file):

   ```powershell
   $env:JOB_DATABASE_URL = "postgresql://tcgdane_jobs:$(Read-Host 'Jobs password, URL-encoded' -MaskInput)@<external-host>:<external-port>/<database>"
   $env:JOB_DATABASE_PLAIN_HOST = "<external-host>"
   $env:STORAGE_MODE = "r2"
   $env:STORAGE_URL = "https://images.tcgdane.com"
   $env:R2_ACCOUNT_ID = "<account id>"
   $env:R2_BUCKET = "<bucket>"
   $env:R2_ACCESS_KEY_ID = Read-Host "R2 access key id" -MaskInput
   $env:R2_SECRET_ACCESS_KEY = Read-Host "R2 secret access key" -MaskInput
   ```

The host database needs the migration `image_removal` once (`vibehost-deploy-steps.md`, step 3, points 2 and 3).

Without these settings the command works on your local database and folder.

## 3. Remove

```powershell
npm run image:takedown -- --card <id>
npm run image:takedown -- --set-logo <set code>
```

Check the first line (`Database: ...; storage: r2`) and the list of cards and sets it names: two cards can share one picture. If a file is reported "Not deleted", run the same command again.

## 4. Purge the CDN (required with R2)

Cloudflare keeps a copy for up to a year. In Cloudflare: `tcgdane.com` > Caching > Configuration > **Purge Cache** > Custom Purge > URL, and paste each address the command printed.

## 5. Check and close

- Open the card or set page: it shows the placeholder or the text label.
- Open each printed address: it must answer "not found".
- Close the terminal, turn the external connection off, and answer the requester.

A browser that already loaded the picture may keep its own copy; that cannot be reached.

**Not covered:** the old app on Vercel (`main`) shows pictures straight from TCGdex, so this does not remove them there. An older file left behind when TCGdex changed a picture's address is not found either; delete it in the R2 bucket if a request names it.

## Put a picture back

```powershell
npm run image:takedown -- --card <id> --restore
npm run copy:images
```
