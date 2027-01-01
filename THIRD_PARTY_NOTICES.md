# Third-party notices

This library contains original TypeScript and Vue code plus synthetic demonstration data. It does not copy storefront application files, product photographs, or network configuration.

Vue is a peer dependency and is not bundled in the published package. Direct runtime and development dependencies are locked in `package-lock.json`. Their licenses were checked from package metadata:

| Dependency | License |
| --- | --- |
| Vue | MIT |
| Vite | MIT |
| @vitejs/plugin-vue | MIT |
| TypeScript | Apache-2.0 |
| vue-tsc | MIT |
| Vitest | MIT |

Transitive dependencies retain their own licenses and exact versions in the lockfile. Their license texts remain available in the installed packages and upstream distributions.

The option-selection helpers were adapted from an earlier MIT-licensed implementation. The original copyright notice is preserved in `LICENSE`.
