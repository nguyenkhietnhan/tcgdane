# GET /api/search?q=

Public, `Cache-Control: no-store`. Errors unchanged (`500 {"error":"search_failed"}` only when the card search fails).

```json
{
  "results": [
    { "id": 1, "name": "Pikachu", "number": "025", "rarity": "Common", "imageUrl": null,
      "setName": "Base", "setCode": "base1",
      "price": { "finish": "Normal", "usd": 12.5, "previousUsd": 10 } }
  ],
  "currency": "USD",
  "vndRate": null
}
```

`price` is null when the card has no priced variant or prices could not be read. `vndRate` is read only when `currency` is `VND`; null means no usable rate. A query under 2 characters answers `{"results":[]}`.
