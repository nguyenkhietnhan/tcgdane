# Implementation Plan: App shell: sidebar, breadcrumb, header search, currency and account menus

**Spec**: [spec.md](spec.md)

## Constitution check

Pass: no data or money change; 360px supported.

## Design

- `layout.tsx`: `SideNav` beside a panel with `TopBar`, the page and the footer.
- `shell.module.css`: grid with a 244px sidebar; below 768px the navigation is a fixed bottom bar.
- `lib/nav.ts`: Home section and `crumbsFor`; `Breadcrumbs.tsx`.
- B1: `SignInPrompt`; B2: search panel anchored right; B6: shell padding.
