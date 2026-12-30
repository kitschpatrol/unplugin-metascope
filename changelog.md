# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Entries are drafted with LLM assistance via [Chagent](https://github.com/kitschpatrol/chagent).

## [1.0.0] - 2026-12-30

### Added

- Initialize `unplugin-metascope` from the `unplugin` template of [@kitschpatrol/create-project](https://github.com/kitschpatrol/create-project).
- Generate `version.json` at the root of the build output by default, with the build date, package name and version, Git branch, short commit hash, commit date, and tag.
- Set `deployment` to `preview` for prerelease versions and `main` otherwise. Preserve non-semver package versions as written and use `null` for missing values, including Git details when the project has no tracked files.
- Export the `metascope` plugin and its `Options` type, with dedicated entry points for Vite, webpack, Rspack, Rsbuild, Rollup, Rolldown, esbuild, Farm, and Bun.
- Limit Vite metadata generation to client builds, including on Vite 5 and earlier, and skip generation when a build reports an error.
- Write metadata directly to disk for Bun, Farm, and esbuild, supporting Farm's persistent cache and both `outdir` and `outfile` in esbuild. Skip in-memory esbuild builds.
- Add an Astro 4–7 integration that writes metadata to the site's public output when the build finishes, including for sites without client-side JavaScript.
- Add a Nuxt module for Nuxt 3.3 and later in the 3.x series and Nuxt 4. Read options from `metascope` in `nuxt.config.ts` and write the file to Nitro's public assets directory.
- Find the nearest `package.json` by searching upward from the Vite, Astro, or Nuxt root, or from the working directory for other bundlers. Support an explicit project directory through `path`.
- Customize the output path with `fileName` and select a built-in metascope template or supply a custom function. Support multiple plugin instances for separate files and reject invalid templates to prevent accidental publication of local paths.
- Accept metascope's `getMetadata` options, including `sources`, `templateData`, and `offline`, with `versionJson` as the default template.
- Support projects in Git repository subdirectories with `metascope` 0.15.1. Custom templates can combine repository-wide `gitStats` and `gitConfig` with project-specific package data, and `codemeta` links to the project's own readme on the correct branch.
- Expose `generateMetadataFile` and `writeMetadataFile` from `unplugin-metascope/api` so scripts can generate JSON in memory or save it to a directory and receive the resulting file path.
- Export `resolveOptions`, `defineTemplate`, `helpers`, and the `Options` and `ResolvedOptions` types from `unplugin-metascope/api` for custom templates and integrations.
- Provide an ES module package with TypeScript declarations for Node.js `^24.16.0 || >=26.3.0`, with optional bundler and framework peer dependencies and support for type checking with `skipLibCheck` disabled.

### Documentation

- Document installation as a development dependency, the Git requirement for commit details, and configuration examples for every supported bundler and framework.
- Show the default JSON output, built-in and custom templates, multiple output files, offline operation, and script-based usage. Explain which metadata can become public when the site is deployed.
- Explain output locations, base paths, development server behavior, SvelteKit route conflicts and skipped client builds, Nuxt's single-file limitation, and Git metadata in shallow clones and monorepos.

### Maintenance

- Add Vitest coverage using temporary Git repositories for eight bundlers, Astro, and the Nuxt public assets hook, including Vite 5 and 8 client and server builds, failed builds, custom templates, and nested projects.
- Set up `tsdown` builds, linting and formatting, cross-platform CI, link checks, scheduled dependency updates, and npm and GitHub release automation.
- Refresh the Astro and webpack development dependencies and update pnpm's minimum release age exceptions.

[1.0.0]: https://github.com/kitschpatrol/unplugin-metascope/releases/tag/v1.0.0
