# Research: product ID of the plain printing

Checked on live TCGdex data on 2026-12-17 (base1-5, neo1, gym1, ex1).

## Findings

- Detailed entries carry `type`, `subtype`, `stamp`, `size`, `foil` and `thirdParty.tcgplayer`.
- Old sets price under `unlimited` / `unlimited-holofoil` and `1st-edition` / `1st-edition-holofoil`; the mapper did not read the first two.
- Four finishes get a stamped printing's ID today: `ex1-5` Normal, `ex1-13` Normal, `ex1-93` Holofoil, `ex1-94` Holofoil.

## Decisions

1. **Plain entry**: no stamp, `subtype` empty or `unlimited`, `size` empty or `standard`, `foil` not a ball, `energy` or `team-rocket` pattern (in me02.5 each is its own product). Rejected: treating every foil as another printing (ex1 uses `cosmos` for the ordinary holo).
2. **Choice**: price keys first (Normal: `normal`, `unlimited`; Holofoil: `holofoil`, `unlimited-holofoil`), then the plain entries with the finish's type; if the finish has no entry with an ID, all plain entries. Exactly one distinct ID, else none. 1st Edition and W Promo keep the old rule.
3. **Replaces** SCRUM-21 research decision 3 (first matching entry).
4. **Stored wrong IDs**: the function keeps an old ID when a run finds none, so the mapper sends the IDs of non-plain entries (minus IDs of plain or 1st-Edition-only entries, and the chosen one) and the function clears a stored ID found there. Rejected: always overwrite with empty (loses good IDs when the source drops pricing); a one-off SQL cleanup (manual list, easy to get wrong).
