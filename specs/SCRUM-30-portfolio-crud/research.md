# Research

- **Default portfolio**: a column `is_default`, set by the sign-up trigger. Rejected: matching the name "Main" (renaming would drop the protection, or renaming would have to be banned).
- **Protection**: the delete row-level policy excludes the default; account deletion cascades are not subject to it. Rejected: a trigger (more code to let cascades through).
- **Without the column**: the reader takes `select *` rows; if none carries `is_default`, the oldest "Main", else the oldest, is the default.
- **All rows**: read in pages of 1,000 (`max_rows`).
- **Holding counts**: embedded `holding(count)`.
- **UI updates**: server actions call `revalidatePath("/portfolio")`; one client component keeps the typed text and messages, so a message survives its row disappearing.
- **Hydration**: controls stay disabled until the page is interactive, so nothing typed or clicked is lost.
