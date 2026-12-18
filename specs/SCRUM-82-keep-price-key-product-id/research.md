# Research

**Decision**: record the ID's origin on the variant.

**Rationale**: live data (2026-12-18, `ex1-5`, `ex1-13`, `ex1-93`, `ex1-94`) shows the wrong IDs SCRUM-80 clears also come with no price key for their finish, so "no price now" cannot tell a good ID from a wrong one.

**Rejected**: not rejecting when the finish has no price (stops SCRUM-80's clearing); not rejecting when the card has no price data at all (still loses the ID when only one finish's price drops).
