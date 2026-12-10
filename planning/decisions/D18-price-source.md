# D18: Price and catalog source (F-03 / SCRUM-15)

- **Status:** Approved by the owner on 2026-12-11
- **Checked:** 2026-12-11

## Decision

- **Catalog:** TCGdex (https://tcgdex.dev).
- **Prices:** TCGCSV (https://tcgcsv.com), a daily mirror of TCGplayer prices, joined to the catalog on the TCGplayer product ID that TCGdex returns.
- **Fallback:** the TCGplayer prices embedded in TCGdex.

pokemontcg.io is out: it is deprecated, takes no new registrations, and existing keys stop on 2027-03-01 (https://docs.pokemontcg.io/).

**Accepted risk:** no source read gives an explicit licence to show TCGplayer prices publicly.

Graded prices are left for later. Until then, users can enter a graded card's value with the manual price override (H-07).

## Candidates

| Source | Cost | Prices | Sealed | Graded | Verdict |
|---|---|---|---|---|---|
| TCGCSV | Free, no key | TCGplayer USD, bulk file per set | Yes | No | Use for prices |
| TCGdex | Free, no key | TCGplayer USD and Cardmarket EUR, one request per card | Not found | No | Use for catalog, fallback for prices |
| PokéWallet | Free: 100/hour, 1,000/day. History needs €20/month | TCGplayer USD, Cardmarket EUR | Yes (their docs) | Not checked | No: limits are low, terms not read |
| Scrydex | From $29/month, no free plan seen | Raw and graded | Not checked | Yes | No: breaks D12. The upgrade path for graded prices |
| PriceCharting | Paid, reported $49/month (secondary sources). Public display needs a separate commercial licence, price unpublished | Raw and graded, current values only | Not checked | Yes | No for the MVP: breaks D12 and the standard plan is internal use only. Their site blocks automated reads, so this comes from search results (https://www.pricecharting.com/api-documentation) |
| TCGplayer API | n/a | n/a | n/a | n/a | Closed: "no longer granting new API access" |
| PokemonPriceTracker, JustTCG | Free tiers | n/a | n/a | n/a | No: search results say commercial use needs a paid plan (terms not read) |

## The criteria

### Caching and display terms

**TCGCSV** (https://tcgcsv.com/faq, https://tcgcsv.com/docs)
- "How do I get permission to use TCGCSV? You don't. Permission is implicit."
- "If you are merely making a free website to display information, I would not be worried..." The author says this is not legal advice, and warns that products seeking to profit tend to be shut down.
- Storing is expected: "Please design your integration to ingest the data into your own database or cache."
- The browser must not call it directly.

**TCGdex** (https://tcgdex.dev/faq)
- Free, no key. Asks users to cache for bulk needs.
- The repository is MIT licensed. No terms found for price data or card images.

**TCGplayer** owns the underlying prices. Its API terms page returned 403, so its rules are **unknown**.

| | Store | Keep history | Show publicly |
|---|---|---|---|
| TCGCSV | Yes | Yes, publishes its own archive | Tolerated for free sites, not licensed |
| TCGdex | Yes | Unstated | Unstated |

This matters again before any paid PRO plan (D6): the licence question must be settled first.

### Rate limits

- **TCGCSV:** one sync per 24 hours, more than 10,000 requests a day may get banned, about 100 ms between requests, custom User-Agent required.
- **TCGdex:** no published hard limit.
- **Measured:** all Pokémon prices took 223 requests and 74 seconds (45,837 price rows, 30,984 products with a market price).

### Sealed and graded coverage

Sealed, from TCGCSV (non-card products with a market price; may include items that are not sealed):

| Set | Priced / listed |
|---|---|
| Base Set | 5 / 7 |
| Darkness Ablaze | 23 / 43 |
| Surging Sparks | 33 / 37 |
| Pitch Black | 26 / 28 |

Graded: **none** from either free source. P-06 can deliver sealed only.

### Free-tier limits

Both are free with no plan tiers. Neither promises uptime. TCGCSV is a one-person hobby project.

## Test results

Sample of 805 cards, up to 4 from each of TCGdex's physical sets (Pocket sets excluded):

| Check | Result |
|---|---|
| Has a TCGplayer product ID | 768 (95%) |
| That ID has a market price in TCGCSV | 759 (94%) |
| TCGdex itself returns a TCGplayer price | 686 (85%) |
| Has rarity | 679 (84%) |
| Has an image | 596 (74%) |

Weak sets include some promo sets (`dpp`, `bwp`, `xyp`) and subsets (`ex5.5`, `ex15`, `xya`, `sma`).

## What this changes

- **F-02:** a variant needs external IDs: TCGdex card ID, TCGplayer product ID and finish (`subTypeName`: Normal, Holofoil, Reverse Holofoil). One product ID can carry several finishes.
- **C-01:** import from TCGdex. The product ID is in `variants_detailed[].thirdParty` for some cards and only in `pricing.tcgplayer` for others, so read both. Plan a placeholder for missing images.
- **C-01 / P-06:** sealed products come from TCGCSV, not TCGdex.
- **P-01:** one adapter for TCGCSV, run once a day from a server job, never from the browser.
- **P-04:** TCGCSV has daily archives back to 2024-02-08 (about 4 MB each), so charts could have history at launch. Backfill once and slowly; repeated downloads may get banned.
- **S-02:** credit TCGCSV, TCGdex and TCGplayer, and say prices are estimates.

## Not checked

- TCGplayer API terms (403) and PokéWallet terms.
- Rights to show card images from either source.
- How accurate the ID matching is beyond "a price exists".
