<!-- title -->

# unplugin-metascope

<!-- /title -->

<!-- badges -->

[![NPM Package unplugin-metascope](https://img.shields.io/npm/v/unplugin-metascope.svg)](https://www.npmjs.com/package/unplugin-metascope)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/license/mit)
[![CI](https://github.com/kitschpatrol/unplugin-metascope/actions/workflows/ci.yml/badge.svg)](https://github.com/kitschpatrol/unplugin-metascope/actions/workflows/ci.yml)

<!-- /badges -->

<!-- short-description -->

**Unplugin for writing project metadata to your site's build output.**

<!-- /short-description -->

## Overview

It's a thin wrapper around [metascope](https://github.com/kitschpatrol/metascope), a tool for extracting metadata from software projects.

Output is highly customizable, but by default this plugin adds a `version.json` file to your site's build output, so you can check what's deployed by visiting `/version.json`:

```json
{
  "date": "2026-12-28T22:22:07.960Z",
  "deployment": "main",
  "git": {
    "branch": "main",
    "commit": "b0059cf",
    "commitDate": "2026-12-28T22:22:04.000Z",
    "tag": "v1.0.5"
  },
  "package": {
    "name": "cad-nauseam",
    "version": "1.0.5"
  }
}
```

It's built on [unplugin](https://unplugin.unjs.io), so it works with Vite, webpack, Rspack, Rsbuild, Rollup, Rolldown, esbuild, Farm, and Bun. An Astro integration and a Nuxt module are also included.

## Getting started

<!-- dependencies -->

### Dependencies

- [Node.js](https://nodejs.org/) 24.16.0 or newer (specifically `^24.16.0 || >=26.3.0`)

<!-- /dependencies -->

[Git](https://git-scm.com/) must also be on your path to include commit details.

### Installation

#### 1. Install the plugin package

```sh
npm install --save-dev unplugin-metascope
```

#### 2. Add the plugin to your bundler's configuration file

<details open>
<summary>Vite</summary>

```ts
// Your vite.config.ts
import metascope from 'unplugin-metascope/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [metascope()],
})
```

This also covers SvelteKit and other frameworks configured through `vite.config.ts`.

</details>

<details>
<summary>Astro</summary>

```ts
// Your astro.config.ts
import { defineConfig } from 'astro/config'
import metascope from 'unplugin-metascope/astro'

export default defineConfig({
  integrations: [metascope()],
})
```

</details>

<details>
<summary>Nuxt</summary>

```ts
// Your nuxt.config.ts
export default defineNuxtConfig({
  metascope: {
    // Plugin options here
  },
  modules: ['unplugin-metascope/nuxt'],
})
```

</details>

<details>
<summary>Rollup</summary>

```js
// Your rollup.config.js
import metascope from 'unplugin-metascope/rollup'

export default {
  plugins: [metascope()],
}
```

</details>

<details>
<summary>Rolldown</summary>

```ts
// Your rolldown.config.ts
import { defineConfig } from 'rolldown'
import metascope from 'unplugin-metascope/rolldown'

export default defineConfig({
  plugins: [metascope()],
})
```

</details>

<details>
<summary>webpack</summary>

```js
// Your webpack.config.js
import metascope from 'unplugin-metascope/webpack'

export default {
  plugins: [metascope()],
}
```

</details>

<details>
<summary>Rspack</summary>

```js
// Your rspack.config.js
import metascope from 'unplugin-metascope/rspack'

export default {
  plugins: [metascope()],
}
```

</details>

<details>
<summary>Rsbuild</summary>

```ts
// Your rsbuild.config.ts
import { defineConfig } from '@rsbuild/core'
import metascope from 'unplugin-metascope/rsbuild'

export default defineConfig({
  plugins: [metascope()],
})
```

</details>

<details>
<summary>esbuild</summary>

```ts
import { build } from 'esbuild'
import metascope from 'unplugin-metascope/esbuild'

await build({
  bundle: true,
  entryPoints: ['./src/index.ts'],
  outdir: './dist',
  plugins: [metascope()],
})
```

</details>

<details>
<summary>Farm</summary>

```ts
// Your farm.config.ts
import { defineConfig } from '@farmfe/core'
import metascope from 'unplugin-metascope/farm'

export default defineConfig({
  plugins: [metascope()],
})
```

</details>

<details>
<summary>Bun</summary>

```ts
import metascope from 'unplugin-metascope/bun'

await Bun.build({
  entrypoints: ['./src/index.ts'],
  outdir: './dist',
  plugins: [metascope()],
})
```

</details>

## Usage

Build your site, and `version.json` appears at the root of the output. If your site has a base path, the file is served from there, like `/docs/version.json`.

If something else in your project already creates the file, like a script or a route, remove it first. SvelteKit builds fail if there's also a prerendered route at the same path.

The `deployment` value is `preview` when the package version is a prerelease, like `1.2.0-beta.1`, and `main` otherwise. Missing values are `null`, so a build without a Git repository or tags still gets every key. The Git values are also `null` if the repository doesn't track any files in your project's directory, like a new site in a monorepo before you run `git add`.

Hosted builds often check out only part of the Git history. In a shallow clone, `tag` is `null` unless the tag was fetched too. `branch` is `HEAD` if the build checks out a commit instead of a branch.

### Options

| Option     | Type                 | Default                                   | Description                                                                                                                                                                                                      |
| ---------- | -------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fileName` | `string`             | `'version.json'`                          | Path of the generated file, relative to the build output directory.                                                                                                                                              |
| `template` | `string \| Template` | `'versionJson'`                           | Name of a [built-in metascope template](https://github.com/kitschpatrol/metascope#built-in-templates), or your own [template function](#custom-templates).                                                       |
| `path`     | `string`             | _nearest directory with a `package.json`_ | Project directory to describe, relative to the working directory. By default, the plugin searches upward from the Vite, Astro, or Nuxt root directory, or from the working directory if you use another bundler. |

You can also set any other option of metascope's [`getMetadata`](https://github.com/kitschpatrol/metascope#getmetadata) function, such as `sources`, `templateData`, or `offline`.

### Built-in templates

Set `template` and `fileName` to save something other than `version.json`. To save several files, add the plugin more than once:

```ts
// Your vite.config.ts
import metascope from 'unplugin-metascope/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [metascope(), metascope({ fileName: 'codemeta.json', template: 'codemeta' })],
})
```

Every built-in template except `versionJson` can make network requests, for example to GitHub or npm. Set `offline: true` to skip them.

> [!WARNING]
>
> The generated file is public once you deploy your site. Some templates and metascope sources include details you might not want to share, like paths on the machine that ran the build.

### Custom templates

A template is a function that takes the metadata from metascope's [sources](https://github.com/kitschpatrol/metascope#sources) and returns the data to save:

```ts
// Your vite.config.ts
import { helpers } from 'unplugin-metascope/api'
import metascope from 'unplugin-metascope/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    metascope({
      sources: ['gitStats', 'nodePackageJson'],
      template: ({ gitStats, nodePackageJson }) => ({
        commit: helpers.firstOf(gitStats)?.data.commitHashLast,
        license: helpers.firstOf(nodePackageJson)?.data.license,
      }),
    }),
  ],
})
```

A source can return one record or several, so use `helpers.firstOf` to get the first.

List the sources your template reads in `sources`. Otherwise metascope runs all of them, including the ones that make network requests.

If your site is in a subdirectory of its Git repository, like in a monorepo, `gitStats` describes the whole repository, while sources like `nodePackageJson` describe your site.

If you'd rather keep the template in its own file, wrap it in the `defineTemplate` function from `unplugin-metascope/api` to get the same autocomplete.

### Scripts

If your build doesn't have a bundler configuration file to add a plugin to, you can call `writeMetadataFile` from a script instead. It takes an output directory, relative to the working directory, and the same options as the plugin:

```ts
import { writeMetadataFile } from 'unplugin-metascope/api'

await writeMetadataFile('./dist')
```

In more complex cases, it's probably easier to just skip this unplugin and call the [metascope](https://github.com/kitschpatrol/metascope#library-1) API directly.

## Implementation notes

The generated metadata file goes wherever each framework keeps its public files:

- **Vite**\
  The plugin only runs in builds for the browser, so server bundles don't get a copy. The file can go missing if a framework skips the client build, like SvelteKit when the root layout sets `csr = false`. In that case, call [`writeMetadataFile`](#scripts) with your `static` directory before the build.

- **Astro**\
  The integration writes the file when Astro finishes building, instead of registering the Vite plugin. Astro 4 and 5 skip the client build if a site has no client-side JavaScript, so a file from a Vite plugin would go missing.

- **Nuxt**\
  The module adds the file to Nitro's public assets. Nuxt doesn't publish files that Vite or webpack plugins add outside of `/_nuxt/`. Nuxt also sets up each module only once, so it can't save several files.

The Vite, Astro, and Nuxt development servers don't generate the file.

## Maintainers

[kitschpatrol](https://github.com/kitschpatrol)

<!-- contributing -->

## Contributing

[Issues](https://github.com/kitschpatrol/unplugin-metascope/issues) are welcome and appreciated.

Please open an issue to discuss changes before submitting a pull request. Unsolicited PRs are unlikely to be merged.

This repository uses [ksc](https://github.com/kitschpatrol/shared-config) to handle linting and formatting with the usual tools, plus [mdat](https://github.com/kitschpatrol/mdat) for readme placeholder expansion, and [chagent](https://github.com/kitschpatrol/chagent) to maintain the [changelog](changelog.md).

<!-- /contributing -->

<!-- license -->

## License

[MIT](license.txt) © [Eric Mika](https://ericmika.com)

<!-- /license -->
