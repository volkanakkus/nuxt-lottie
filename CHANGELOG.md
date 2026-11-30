# Changelog

## v1.1.0

[compare changes](https://github.com/volkanakkus/nuxt-lottie/compare/v1.0.9...v1.1.0)

### 🚀 Enhancements

- Add `#fallback` slot for SSR support ([#22](https://github.com/volkanakkus/nuxt-lottie/pull/22))
- Support Nuxt 4 Kit while keeping Nuxt 3 support ([#26](https://github.com/volkanakkus/nuxt-lottie/pull/26))
- Support `rendererSettings` in module defaults ([b72e6f7](https://github.com/volkanakkus/nuxt-lottie/commit/b72e6f7))

### 🩹 Fixes

- Keep the fallback server component out of Nuxt islands, which broke `nuxi generate` ([b907f24](https://github.com/volkanakkus/nuxt-lottie/commit/b907f24))
- Keep class and style on the SSR placeholder ([fe39f51](https://github.com/volkanakkus/nuxt-lottie/commit/fe39f51))
- Destroy the animation when the component unmounts ([d517ee9](https://github.com/volkanakkus/nuxt-lottie/commit/d517ee9))
- Keep the animation visible during leave transitions ([9f3e21e](https://github.com/volkanakkus/nuxt-lottie/commit/9f3e21e))
- Stop a stale delay timer from driving a newer animation ([6a626d4](https://github.com/volkanakkus/nuxt-lottie/commit/6a626d4))
- Apply playback prop changes without recreating the animation ([81bcb8d](https://github.com/volkanakkus/nuxt-lottie/commit/81bcb8d))
- Replay finished non-looping animations on direction and pause toggles ([459ab0f](https://github.com/volkanakkus/nuxt-lottie/commit/459ab0f))
- Load once when the source and a loading option change together ([d84ecb8](https://github.com/volkanakkus/nuxt-lottie/commit/d84ecb8))
- Ignore stale link responses ([295c5ec](https://github.com/volkanakkus/nuxt-lottie/commit/295c5ec))
- Check the response status before loading a link ([fdca5fe](https://github.com/volkanakkus/nuxt-lottie/commit/fdca5fe))
- Keep the module working when the lottie folder cannot be created ([cdb712f](https://github.com/volkanakkus/nuxt-lottie/commit/cdb712f))
- Skip the animation glob when the lottie folder path is not a directory ([cb7e01c](https://github.com/volkanakkus/nuxt-lottie/commit/cb7e01c))
- Normalize `lottieFolder` paths for the animation glob ([eff2cc5](https://github.com/volkanakkus/nuxt-lottie/commit/eff2cc5))
- Resolve the lottie folder with the webpack and rspack builders ([07badc7](https://github.com/volkanakkus/nuxt-lottie/commit/07badc7))
- Apply the container class and hover listeners on Nuxt 3.0 ([3287f00](https://github.com/volkanakkus/nuxt-lottie/commit/3287f00))
- Ship the component prop types with the runtime ([b8b21b1](https://github.com/volkanakkus/nuxt-lottie/commit/b8b21b1))

### 📖 Documentation

- Document `#fallback` slot for SSR support ([3c3675b](https://github.com/volkanakkus/nuxt-lottie/commit/3c3675b))
- Update README for folder paths, fallback timing and dev scripts ([485d1ce](https://github.com/volkanakkus/nuxt-lottie/commit/485d1ce))

### ⚠️ Behavior changes

- The package is ESM only now: the CommonJS build (`module.cjs`) is no longer shipped ([#26](https://github.com/volkanakkus/nuxt-lottie/pull/26)).
- `pauseAnimation`, `speed`, `direction` and `playOnHover` now update the running animation instead of reloading it, so pausing keeps the current frame instead of jumping back to the first one.

### ❤️ Contributors

- [@volkanakkus](https://github.com/volkanakkus)
- [@stijns96](https://github.com/volkanakkus/nuxt-lottie/pull/22)
- [@gabrielstuff](https://github.com/volkanakkus/nuxt-lottie/pull/26)

## v1.0.9

### 🚀 Enhancements

- Add module-level default prop values via lottie.defaults config ([3273ffb](https://github.com/volkanakkus/nuxt-lottie/commit/3273ffb))

### 🩹 Fixes

- Add null guard after loadAnimation to resolve TS18047 errors ([dae829f](https://github.com/volkanakkus/nuxt-lottie/commit/dae829f))
- Potential fix for pull request finding ([ee4c574](https://github.com/volkanakkus/nuxt-lottie/commit/ee4c574))
- Apply fixes for default prop values feat. ([8f33c89](https://github.com/volkanakkus/nuxt-lottie/commit/8f33c89))

### 📖 Documentation

- Document module-level defaults option ([12e7186](https://github.com/volkanakkus/nuxt-lottie/commit/12e7186))
- [compare changes](https://github.com/volkanakkus/nuxt-lottie/compare/v1.0.8...v1.0.9)

### ❤️ Contributors

- [@volkanakkus](https://github.com/volkanakkus)
- [@stijns96](https://github.com/volkanakkus/nuxt-lottie/pull/23)

## v1.0.8

### 🩹 Fixes

- Refactor animation playback control logic ([#14](https://github.com/volkanakkus/nuxt-lottie/pull/14))

[compare changes](https://github.com/volkanakkus/nuxt-lottie/compare/v1.0.7...v1.0.8)

### ❤️ Contributors

- [@f3yisayo](https://github.com/volkanakkus/nuxt-lottie/pull/14)

## v1.0.7

### 🩹 Fixes

- Introduce `types` folder to package ([#5](https://github.com/volkanakkus/nuxt-lottie/issues/5))

[compare changes](https://github.com/volkanakkus/nuxt-lottie/compare/v1.0.6...v1.0.7)

### ❤️ Contributors

- [@volkanakkus](https://github.com/volkanakkus)

## v1.0.6

### 🩹 Fixes

- Fix a bug which `vue-tsc` cannot access the type templates ([#5](https://github.com/volkanakkus/nuxt-lottie/issues/5))

[compare changes](https://github.com/volkanakkus/nuxt-lottie/compare/v1.0.5...v1.0.6)

### ❤️ Contributors

- [@volkanakkus](https://github.com/volkanakkus)

### ✨ Thanks To:

- @ilyasaftr, @thomas-auffroy, @Valgri - [#5](https://github.com/volkanakkus/nuxt-lottie/issues/5)

## v1.0.5

### 🩹 Fixes

- Fix a bug which the types not exporting from the `dist/types.d.ts` ([#9](https://github.com/volkanakkus/nuxt-lottie/pull/9))

### ❤️ Contributors

- [@volkanakkus](https://github.com/volkanakkus)

## v1.0.4

### 🚀 Enhancements

- Expose types with public api ([#6](https://github.com/volkanakkus/nuxt-lottie/pull/6))
- Introduce `autoFolderCreation` and `enableLogs` options ([#7](https://github.com/volkanakkus/nuxt-lottie/pull/7))

### 📖 Documentation

- Add new typescript export to README.md ([ee895e6](https://github.com/volkanakkus/nuxt-lottie/commit/ee895e6))
- Add sponsor badge ([0f1980a](https://github.com/volkanakkus/nuxt-lottie/commit/0f1980a))

[compare changes](https://github.com/volkanakkus/nuxt-lottie/compare/v1.0.3...v1.0.4)

### ❤️ Contributors

- [@volkanakkus](https://github.com/volkanakkus)

## v1.0.3

### 🩹 Fixes

- Resolve es6 issue and drop some deps ([8a12f3e](https://github.com/volkanakkus/nuxt-lottie/commit/8a12f3e))

[compare changes](https://github.com/volkanakkus/nuxt-lottie/compare/v1.0.1...v1.0.3)

### ❤️ Contributors

- [@volkanakkus](https://github.com/volkanakkus)

### ✨ Thanks To:

- [@OleksiiKDev: #3](https://github.com/volkanakkus/nuxt-lottie/issues/3)

## v1.0.2

### 🚀 Enhancements

- Drop dependency support and bump nuxt deps ([7d9cf08](https://github.com/volkanakkus/nuxt-lottie/commit/7d9cf08))

### 📖 Documentation

- Correct props in README.md ([0f10307](https://github.com/volkanakkus/nuxt-lottie/commit/0f10307))

### 🏡 Chore

- Add new eslint config ([9297d10](https://github.com/volkanakkus/nuxt-lottie/commit/9297d10))

[compare changes](https://github.com/volkanakkus/nuxt-lottie/compare/v1.0.1...v1.1.0)

### ❤️ Contributors

- [@volkanakkus](https://github.com/volkanakkus)

## v1.0.1

### 🩹 Fixes

- Define type to fix strict type errors ([#1](https://github.com/volkanakkus/nuxt-lottie/issues/1))

### 📖 Documentation

- Add cover image ([ac9d5a1](https://github.com/volkanakkus/nuxt-lottie/commit/ac9d5a1))
- Add fix typo ([0d0fdf5](https://github.com/volkanakkus/nuxt-lottie/commit/0d0fdf5))
- Update playground to test every option ([09466b5](https://github.com/volkanakkus/nuxt-lottie/commit/09466b5))

### 🏡 Chore

- Shorten data and link props ([c14e878](https://github.com/volkanakkus/nuxt-lottie/commit/c14e878))

[compare changes](https://github.com/volkanakkus/nuxt-lottie/compare/v1.0.0...v1.0.1)

### ❤️ Contributors

- [@volkanakkus](https://github.com/volkanakkus)

### ✨ Thanks To:

- [@OleksiiKDev: #1](https://github.com/volkanakkus/nuxt-lottie/issues/1)

---

## v1.0.0

- Initial release of the package!

### 🚀 Enhancements

- Add lottie folder create ([db528a2](https://github.com/volkanakkus/nuxt-lottie/commit/db528a2))
- Add auto import and generate lottie folder ([5bc884a](https://github.com/volkanakkus/nuxt-lottie/commit/5bc884a))

### 📖 Documentation

- Update README ([65d517a](https://github.com/volkanakkus/nuxt-lottie/commit/65d517a))

### ❤️ Contributors

- [@volkanakkus](https://github.com/volkanakkus)
