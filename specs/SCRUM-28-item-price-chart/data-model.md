# Data model

No schema change. Read: `price_point(variant_id, source, effective_date, market_price_usd)`, `price_check(variant_id, source, last_checked_on)`, `fx_rate`.

View model: `CardVariant` = `{ id, finish, language, grade, checkedOn, price }`, where `price` is null or `{ end, points: [{ date, usd }] }`: the chosen source's last checked date and its points, oldest first. The current price is the last point.
