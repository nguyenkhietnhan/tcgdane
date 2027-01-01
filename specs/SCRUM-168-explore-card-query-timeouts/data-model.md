# Data model

- `product.search_name text generated always as (public.search_text(name)) stored`
- `card_set.search_name text generated always as (public.search_text(name)) stored`
- `price_point_pkey`: `primary key (variant_id, source, effective_date) include (market_price_usd)`

Grants and policies are table-wide and stay as they are.
