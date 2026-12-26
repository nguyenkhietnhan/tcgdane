# D20: Card images and set logos (SCRUM-149)

- **Status:** Approved by the owner on 2026-12-26
- **Checked:** 2026-12-26 (TCGdex terms read on the page itself)

## Decision

TCG Dane copies card images and set logos from TCGdex (`assets.tcgdex.net`) into its own storage (a local folder now, Cloudflare R2 at deploy) and shows them. Pages show only our copy. No code change: `copy:images` already does this.

**Accepted risk:** no source read gives a right to reuse the images or the logos.

## What the terms say

[TCGdex Terms and Conditions](https://ko.tcgdex.net/terms-and-conditions), effective 2024-07-15, section 5:

- The site's content is licensed CC BY-SA 4.0.
- "Pokémon card information and images are licensed by The Pokémon Company."
- The footer says the site is not produced, endorsed, supported or affiliated with The Pokémon Company, Creatures Inc, Game Freak or Nintendo.

The terms are silent on hosting copies, hotlinking, commercial use, logos and trademarks, and attribution for images. They do not say whether the CC BY-SA licence covers the images. The MIT licence of [tcgdex/cards-database](https://www.github.com/tcgdex/cards-database) covers the code and data, not the artwork.

Set logos are the Pokémon sets' own logos, not TCGdex's, so they carry the trademarks of The Pokémon Company as well as its artwork.

## Safeguards (not yet done)

- A footer line: not affiliated with The Pokémon Company, data from TCGdex.
- Be able to remove images or logos fast (placeholder or text label) on a takedown request.
- Ask terms@tcgdex.net, and read The Pokémon Company's terms for the target market, for a written answer.
