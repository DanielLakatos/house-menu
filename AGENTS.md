# Cocktail menu updates

The user may supply cocktails in natural language. Convert their instructions into edits to `data/menu.json`. The guest page reads this file; committing to main publishes it through GitHub Pages.

- Read the latest file before editing. Preserve unrelated drinks, settings, and existing IDs.
- Keep `schemaVersion: 1`. Every cocktail has a stable unique string ID, name, description, tastingNotes, ingredients array of strings, recipe, image, imageAlt, imageCredit, and available boolean.
- Use an HTTPS image URL supplied by the user, or a local image asset with a path starting `assets/`. For new photos do not use `imageCrop`; that optional enum exists for the four-panel example asset only.
- Do not infer that the host can serve a cocktail just because a recipe exists. Follow their availability instruction. New unconfirmed drinks default to `available: false`.
- Preserve quantities and units. Ask about missing recipe details rather than inventing the user's recipe.
- Use photo credits when known. Never add credentials or tokens to source files or menu data.
- The host owns coupe, old-fashioned and highball glasses. Use only these in generated images and serving instructions. Preserve the optional `glass` field and recipe `source` metadata when editing a drink.
- The settings object has title, intro, and demo boolean. Turn demo off when the user is ready to serve the real menu.
- Array order is display order. Do not add search, navigation or ordering features unless asked.
- Guest search covers names, ingredients, tasting notes and the optional `tags` string array. Maintain tags when updating a drink. Photos and Compact are the supported guest views.
- `additionalDrinks` is an optional array of plain names shown in a separate section below the cocktails. The host can edit it in the admin page. An empty array hides the section. Do not invent brands or varieties the host has not confirmed.
- Run `npm test` after data changes. Inspect the guest view if layout or images change.
- For concurrent updates use the current blob SHA or commit and reject stale writes. Do not overwrite another writer's update automatically.
- A browser draft is not the live menu. Commit only the user-authorized content and report the result.
- The guest menu supports English and Hungarian. English is stored in the original fields. Hungarian cocktail text is in `cocktail.translations.hu`; translate name where appropriate, description, tastingNotes, ingredients, recipe, imageAlt, imageCredit and tags. Keep quantities, drink IDs, availability and images identical across languages.
- Hungarian menu settings and the other-drinks list are in `menu.translations.hu.settings` and `menu.translations.hu.additionalDrinks`. Update both languages when changing menu content. Recognizable cocktail and brand names may stay in their original form.
- Search indexes both languages and ignores accents. Language and view preferences are browser-local. The admin interface edits English; it preserves existing translations and discards a translated field if its English source changes, allowing an accurate English fallback until retranslated.
