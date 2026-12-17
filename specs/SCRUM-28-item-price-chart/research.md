# Research

- **Chart**: hand-written SVG. Rationale: one line, no new dependency. Alternative: a chart library (more weight for no need).
- **Range controls**: native radio buttons and a `select`. Keyboard use and selected state come for free.
- **Conversion**: the server reads today's rate and passes it to the chart with the USD points; the chart converts every value with that one rate.
- **Reading history**: embedded in the card query, newest first, so a server row limit would only drop the oldest rows, far beyond 180 days.
- **Ranges**: 1, 7, 30, 90, 180 days; a series has one value per day including both ends.
