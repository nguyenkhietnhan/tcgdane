# Contract: return path

- `safeReturnPath(raw: unknown): string | null` returns the path if valid, else null.
- `withReturnPath(href: string, next: string | null): string` appends `?next=<encoded>` when `next` is valid.
- `RETURN_COOKIE = "return-to"`, `RETURN_COOKIE_MAX_AGE_SECONDS = 3600`.
- Valid: `/portfolio`, `/sets/abc?page=2`. Invalid: `//example.com`, `https://example.com`, `/\example.com`, `portfolio`, empty, over 200 characters, control characters.
- `/sign-in`, `/sign-up`, `/forgot-password` accept `?next=`. `signIn` redirects to the valid path, else `/portfolio`. `/auth/confirm` (types signup, email) redirects to the cookie's valid path, else `/?verified=1`; recovery is unchanged.
- `SignInPrompt({ returnTo })` renders a heading, a Sign in link and a Sign up link, both through `withReturnPath`.
