---
status: superseded
superseded-by: 0009
---

# Categories stay a code constant; the table holds labels

`CATEGORIES` in `src/db/constants.ts` is the source of the slug set. Routing, the listing filters, the Valibot `picklist`, the branded `CategorySlug` and both column `enum`s derive from it. The `categories` table is the source of labels only — `getAllCategories()` feeds the nav, `categories.display_name` is joined into model queries — and `db:seed` rebuilds it as a projection.

**Why:** `CategorySlug` is proof-carrying. Only `picklist` validation via `categorySlugSchema` produces it — `isCategorySlug` narrows a route segment, `parseCategorySlugOrThrow` stops a seed row — so nothing unvalidated reaches the DAL. Making the table the authority would leave the assertion on its own, turning a guarantee into a convention, for a fixed set of ten categories that is never created at runtime. ADR-0006 rule 4 also rests on that union staying literal.

## Considered Options

- **The table as authority.** Every read of a slug would need a runtime guard, and the `picklist` would have to become a query — turning a compile-time guarantee into a per-request check to buy the ability to add a category without a deploy, which has never been wanted.
- **Both, with labels in the table and slugs in code.** This is the decision; the alternative is letting either side write the other, which produces two write paths (seed and admin) for a set that is fixed at build.
- **Drop the brand and rely on the union.** A plain `string` column would then carry any value typed into the database. `.$type<Category["slug"]>()` is what keeps the ten-literal union on the column, and `categorySlugSchema` is what keeps an unlisted slug out of it.

## Consequences

- Adding a category is a code change: the slug goes into `CATEGORIES`, then `db:generate` / `db:migrate` and `db:seed`.
- A label rename rides a deploy. `"use cache: remote"` entries are keyed by `buildId`, so nothing needs `revalidateTag("categories")` and no mutation path exists.
- Reopen only if categories become admin- or user-created. Then the `picklist`, `isCategorySlug()`, both column `enum`s and the route gates have to become runtime reads together — ship any one alone and the brand stops meaning anything.
