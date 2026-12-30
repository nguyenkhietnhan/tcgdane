# Command

`npm run image:takedown -- (--card <product id> | --set-logo <set code>) [--restore]`

Prints the database host and storage mode, then what was changed, and (R2) each address to purge.

Exit status: 0 done; 1 unknown target, nothing to remove, or something failed; 2 wrong arguments, missing setting, a bad storage setting, or a database and storage that do not match.
