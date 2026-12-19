# Data model

No schema change. Derived only:

- **Line**: value = price x quantity (null without a price); gain = value - cost per unit x quantity (null without price or cost); percent null when the cost basis is 0.
- **Portfolio**: total = sum of values (unpriced as 0); gain over lines that have one; `included` = how many.
- In VND without a rate there are no figures.
