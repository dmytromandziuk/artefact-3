<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep the public business homepage independent of the existing authenticated account workspace; a public website rebrand must not change customer data or authentication behavior.
- Use the browser-safe pageHead helper for consistent leaf-page metadata without inherited template image URLs.
- Reference website imagery through its generated asset JSON pointer to keep media outside the repository.
- A signed-in user with no profile row or an incomplete profile is sent to the single-page candidate profile form (`/onboarding`); no signup trigger creates the row, the form's save upserts it.
- Selectable profile option lists (e.g. EQUIPMENT) live in src/lib/constants.ts and are enforced by the server schema in src/lib/validation.ts, so the form and the stored values cannot drift.
- The public contact email and the weekly conversation hours live in src/lib/constants.ts (CONTACT_EMAIL, WEEKLY_SCHEDULE); pages read them from there so they change in one place.
- Keep the profile photo selector in a browser-only presentation component; photo preview does not change profile storage or authentication.
