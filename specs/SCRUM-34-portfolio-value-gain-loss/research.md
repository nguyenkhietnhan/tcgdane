# Research

- **Where to compute**: on the server, in `HoldingList`, which passes finished text to the client list. Alternative: compute in the client component; rejected, it would need the rate and duplicate the rules.
- **Exactness**: work in hundredths of the shown currency (whole numbers), as `marketTotal` does; round only when formatting.
- **Signs**: taken from the rounded figure, so "−0 ₫" never appears.
