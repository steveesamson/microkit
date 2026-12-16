# Plan: split the UI kit into its own package

Draft, 14 Dec 2026, revised during the day. The UI kit now lives in its own repo; the steps below track what's left.

## Decided

- **Separate repos, not a workspace.** Core stays in `~/codes/ts/microform` (`@steveesamson/microform`). The UI kit is a new repo at `~/codes/ts/microform-ui` (`@steveesamson/microform-ui`), with its own docs site.
- **Core keeps the media list and returns `{ data, files }` on submit.** Core does no uploading. `data.media` lists each item once, by url; `files` is the picked `File`s still in that list, each once, matched to items by `fileName`.
- **The UI kit is now `@steveesamson/microkit`** (15 Dec 2026). `microkit()` takes `microform()`'s options and returns the field components already wired to the form, with `name` typed against `data`. The components are still exported on their own. The local folder is `~/codes/ts/microkit` (moved from `microform-ui` on 17 Dec 2026), matching the GitHub repo and Pages site.
- **`DeferredMediaUploader` moved with the UI kit, unchanged and unexported.** It will be migrated to `svesta` later.

## Where things stand

### Core (`microform`, branch `feature/v2-media-and-validation`)

The branch was rebuilt from `main` as core-only commits (the old history, with the UI-kit commits, is kept on `backup/feature-ui-kit-media`):

1. 82b5349 Ignore local tooling and pin Node 22
2. 96ae2c5 Restyle the docs site with Tailwind and daisyUI
3. 004c1dd Tidy core's field helpers and validation labels
4. 5b4d477 Pass { data, files } to submit and keep the media list in core (breaking)
5. 2e59e25 Drop a field's rules when it leaves the page
6. 01433e0 Add unit tests for core
7. f533787 Attach picked files from file inputs (multiple adds, single replaces; submit gets files { pendings, clear } only when files are pending)
8. a30e64d Default a field's label to its resolved name
9. a32e462 Test the validators and what the docs promise
10. f3efef7 Release 2.0.0
11. 16b4b55 Document upgrading to 2.0.0 and sync the README
12. a848e8f Rebuild docs for 2.0.0

No commit touches UI-kit files. `docs/` is unchanged from `main`. Core has no runtime dependencies and declares `svelte` as a peer.

Checks: 64 tests pass, svelte-check 0 errors and 0 warnings, ESLint clean, `svelte-package` + `publint` clean. `/` and `/demo` work.

### UI kit (`microform-ui`, new repo, `git init` done, nothing committed)

- `src/lib`: `form/`, `common/`, `icons/`, `utils/` copied from core. Imports of core now use `@steveesamson/microform`.
- `src/lib/types.ts`: the 13 UI-only types, plus `export type *` from core so components import everything from one place.
- `src/lib/index.ts`: named exports for the field components, media forms, `Dialog` and `Prompt`, and the kit's types. Icons are a subpath export (`@steveesamson/microkit/icons/*`).
- Package: version 0.1.0; dependencies `quill` and `highlight.js`; peers `@steveesamson/microform ^2.1.0` (microkit's `reset(data)` needs 2.1.0), `svelte`, `tailwindcss`, `daisyui`. Core is linked from `../microform` as a dev dependency.
- Docs site: the old `/ui-kit` page is the home page, with install and styling notes, and examples importing from the package.
- README with install, styling, a usage example and dev setup.

Checks: svelte-check 0 errors (the 2 known warnings in the demo page), ESLint clean, `pnpm build` writes the docs site and the package, publint clean, no `$lib` paths in `dist`. In the browser: invalid submits are blocked, the image, video and empty document forms behave, and the code dialog inserts a block.

## Gotchas found

- **Use Node 22** (`.nvmrc` is `lts/jod`). Under Node 18, pnpm skips Tailwind's native binary (it needs Node ≥ 20), and builds fail with "Cannot find native binding". `pnpm install --force` under Node 22 fixes an affected `node_modules`.
- **svelte-package left two `$lib/utils/uid.js` imports unrewritten** in the UI kit. They are now relative imports. Check `dist` for `$lib` after packaging.
- The UI kit's dev setup depends on core's `dist`: run `pnpm prepack` in core after changing it.

## Steps left

1. **Commit the UI kit repo.** An initial commit, then create the GitHub repo `steveesamson/microkit` and enable Pages from `docs/` (build with `BASE_PATH=/microkit`). Optionally rename the local folder to `microkit`. Core is committed. Delete `backup/feature-ui-kit-media`, `backup/before-attachments-reorder`, `backup/before-docs-reorder`, `backup/before-files-api` and `backup/before-label-fix` once the rebuilt branch is merged.
2. ~~**Rebuild core's `docs/`.**~~ Done: "Rebuild docs for 2.0.0".
3. **Publish order.** Publish core 2.1.0 first (2.0.0 plus `reset(data)`), then switch the UI kit's dev dependency from `link:../microform` to `^2.1.0` and publish `@steveesamson/microkit` 0.1.0. Add a migration note to core: `save(values)` becomes `save({ data })`, and a hidden field no longer blocks submit.
4. **Tests for the UI kit.** It has none. Start with the media form (`{ id, caption, media, files }`, single vs multiple) and `Input type="file"`.
5. **Verify like a user would.** `pnpm pack` both, install the tarballs in a fresh SvelteKit app with Tailwind and daisyUI, check the styles, the editor and the media forms.

## Open questions

- The payload's `files` (a `File[]`) shares its name with `MicroFormReturn.files` (the add/remove API). Rename the API, for example to `media`, before 2.0.0 ships?
- Rename `PendingUploads` to `MediaList`? It no longer has anything to do with uploading.
- A form with no `use:form` fields never becomes valid, so it can't submit. Document it, or treat such a form as valid?
- `FormButtons` still has a leftover `$inspect({ onsubmit, ok })`, which logs in apps' dev builds. Remove it before publishing the kit.
- Keep the icon set (137 components) in the UI kit, or make it its own package?
