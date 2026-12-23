# Data model

No change. `app_user` is referenced `on delete cascade` by `session`, `account`, `profile`, `portfolio` (and `holding` through it) and `watch`. `verification` has no foreign key; its `value` holds the user id for reset links.
