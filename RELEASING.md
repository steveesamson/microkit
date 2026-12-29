# Releasing @steveesamson/microkit

Releases are made by two GitHub Actions workflows. You never edit the version by hand.

1. **Prepare release** ([`prepare-release.yml`](.github/workflows/prepare-release.yml)). In the repository's **Actions** tab, choose _Prepare release_ → _Run workflow_ and pick `patch`, `minor` or `major`. It:
   1. checks that `package.json` is at the version npm has;
   2. checks the bump is allowed (see below), and stops if it is too small;
   3. bumps `package.json`;
   4. adds `src/doc-versions/vX.Y.Z/` for the new version (see [Docs versions](#docs-versions));
   5. rebuilds the docs site in `docs/` (with `BASE_PATH=/microkit`), so the site shows the new version;
   6. runs `check`, `lint` and `test`;
   7. opens a **Release vX.Y.Z** pull request. Its description has the compatibility report.
2. **Publish** ([`publish.yml`](.github/workflows/publish.yml)). Merging the release pull request starts it. It checks the bump again, runs the checks, publishes to npm with provenance, then tags `vX.Y.Z` and creates the GitHub Release with generated notes. GitHub Pages serves `docs/` from `main`, so the docs site updates at the same time.

## Docs versions

The docs site keeps the docs of every release. Each lives in its own folder, `src/doc-versions/vX.Y.Z/` (`docs.md` and the demos it imports). The site shows the newest at `/` and each one at `/vX.Y.Z`, and the version select in the header switches between them. A version's folder is never edited once released.

To write the docs for a coming release, start its folder from the newest one and edit the copy:

```bash
node scripts/docs-version.mjs 2.0.1
```

_Prepare release_ runs the same script for the version it releases. If the folder is already there, it is kept. If a folder was started under another number (say `v2.0.1`, and the release is `minor`), it is renamed to the release's version. Otherwise the newest folder is copied, so the release has docs of its own even when they did not change.

The live demos in older versions run the current code from `src/lib`.

## Which bump is allowed

`scripts/release-check.mjs` works out the smallest bump the changes since the last release allow. You can always choose a bigger one, never a smaller one. It looks at:

| Check                                                                                                      | Smallest bump                   |
| ---------------------------------------------------------------------------------------------------------- | ------------------------------- |
| Only documentation (`*.md`, `docs/`, `src/routes/`, `src/doc-versions/`, `static/`) and formatting changed | patch (nothing else is checked) |
| An export of the last release was removed, including an `icons/*` component                                | major                           |
| An export's type changed so that existing code may not compile (see below)                                 | major                           |
| A commit since the last release is marked breaking                                                         | major                           |
| A test from the last release fails against the new code                                                    | major                           |
| New exports (or `icons/*` components) were added                                                           | minor                           |
| None of the above                                                                                          | patch                           |

The check follows plain semver while the package is on `0.x` too, so a breaking change asks for `major` (`1.0.0`).

You can run it locally, which downloads the last release from npm to compare:

```bash
node scripts/release-check.mjs --bump minor
```

### Types

The public types of the last release (from npm) and the current code (built with `svelte-package`) are compared export by export, from `dist/index.d.ts`:

- **Values** (functions such as `microkit`, components): the new one must be usable wherever the old one was.
- **Types** (interfaces, type aliases) are checked both ways: as **output**, values the library returns must still fit code typed with the old type; as **input**, values users build with the old type must still be accepted.

So a type change that is safe for callers but breaks code implementing or building the type still counts as major. For the `icons/*` subpath, only which icons exist is compared.

### The old tests

The tests of the last release (its `*.test.ts` files and everything in `src/tests/`) are copied in next to the current code and run against it, then removed.

### Marking a change breaking

Not every breaking change shows in the types or the old tests. Mark such a commit with a line in its message:

```text
BREAKING: Dialog no longer closes when Escape is pressed
```

A conventional-commit subject with `!` (e.g. `feat(kit)!: ...`) works too.

### Accepting a reported change

If the check reports a change you have decided is not breaking in practice, record it in `.release/compat-exceptions.json`, keyed by the last release's version so it stops applying after the next release. The file is reviewed like any other change:

```json
{
	"0.1.1": {
		"api": [{ "export": "Microkit", "check": "input", "reason": "Why this is safe" }],
		"tests": [{ "name": "Full test name from the report", "reason": "Why this is safe" }]
	}
}
```

`check` is `value`, `output` or `input`, as shown in the report.

## Checks on every push

The CI workflow ([`ci.yml`](.github/workflows/ci.yml)) runs on pull requests and pushes to `main`: `check`, `lint`, `test` and the build (the docs site and the package, including the checks that no `$lib` import is left in `dist/` and that bundlers keep the files the rich editor needs). It never publishes.

## One-time setup

- **npm:** on npmjs.com, `@steveesamson/microkit` → Settings → Trusted publishing: add GitHub Actions, repository `steveesamson/microkit`, workflow `publish.yml`.
- **GitHub:** Settings → Actions → General → turn on _Allow GitHub Actions to create and approve pull requests_.
- **GitHub Pages:** Settings → Pages → Deploy from a branch, `main`, folder `/docs`.

## If something fails

- **Prepare release failed:** nothing was published. Fix the cause and run it again. If it got as far as pushing a `release/vX.Y.Z` branch, delete that branch (or its pull request) first.
- **Publish failed before publishing:** fix the cause on `main`, then run _Publish to npm_ by hand from the Actions tab.
- **Published, but the GitHub Release is missing:** run _Publish to npm_ by hand. It skips publishing a version npm already has and creates the missing tag and Release at the current `main` commit.
