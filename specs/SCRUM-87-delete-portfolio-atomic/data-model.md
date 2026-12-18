# Data model

No table or column change. `holding.portfolio_id` references `portfolio` with `on delete cascade`; that foreign key is what makes the row lock stop concurrent writers.
