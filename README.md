# Movie Revizor plugin SDK

**English** | [Українська](README.uk.md)

Types, a client and example plugins for [Movie Revizor](https://github.com/web-revizor). A plugin is a JavaScript file that the app downloads from a plugin repository and runs in its own QuickJS engine. It looks up content on a third-party service and returns either video links (`playerData`) or a list of entries (`dataList`).

The full API for plugin authors (repository format, permissions, entry points, host functions, limits) is in [docs/plugin-api.md](docs/plugin-api.md) (in Ukrainian).

Example repository for the app: `https://raw.githubusercontent.com/web-revizor/movie-revizor-plugin-ts/refs/heads/main/repository.json`

## Structure

```
src/shared/
├── types/          # data and entry point types (index.ts), host channels (global.d.ts)
├── client/         # fetchFlutter / fetchText / fetchJson: HTTP through the host
├── libs/
│   ├── host.ts             # dialogs, forms, itemData, toast, login flag
│   ├── search-data.ts      # searchDataGlobal: title choice and search across several titles
│   └── episode-from-path.ts# season / episode numbers from torrent file names
├── utils/          # okResponse / errorResponse, expose (global entry points)
└── plugins/        # examples; each file is built into dist/<name>.js
```

## Examples

All examples use legal content only.

| Plugin | Type | Shows |
|--------|------|-------|
| `demoPlayer` | `playerData` | no network: a movie and a "show" with groups / seasons / episodes and `number`, subtitles with `lang` / `format`, title choice, "Continue" (`resume`, `itemData`, `start`), `onItemSelected`, background `onDetailsOpened` + `showToast` from its own data only |
| `publicDomain` | `playerData` | real requests: Wikidata by TMDB id → video from Wikimedia Commons or Internet Archive, only when marked as public domain |
| `demoDataList` | `dataList` | Internet Archive search (public domain): fields with `poster`, `link`, `torrentUrl`, a `resume` row, a "Nothing found" form with `value`, `mapTorrentFiles` |
| `demoLogin` | `playerData` | login without a real site: a form with `saveData`, `getSavedData`, `setPluginInit` / `isPluginInit` |
| `selfTest` | `testPlugin` | calls every host function and returns the answers |

Example content:

- Big Buck Bunny, Sintel, Tears of Steel: © Blender Foundation, [www.blender.org](https://www.blender.org), licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Streams: `test-streams.mux.dev`, `demo.unified-streaming.com`, `download.blender.org`; subtitles: `download.blender.org`.
- Movies in `publicDomain` and `demoDataList` are only records that Wikidata (P6216 = Q19652) or Internet Archive (`licenseurl` containing `publicdomain`) mark as public domain. The mark belongs to the source; check a movie's status in your own country before distributing it.

## Setup

Node.js 24, Yarn 1. The SDK is not published to npm: clone the repository and write plugins inside it.

```bash
git clone https://github.com/web-revizor/movie-revizor-plugin-ts.git
cd movie-revizor-plugin-ts
yarn install --frozen-lockfile
```

## Build and checks

```bash
yarn typecheck
yarn lint
yarn test           # tests/*.test.ts (node:test)
yarn build-es        # dist/*.js (esbuild, ES2020, no import/export)
```

CI (`.github/workflows/vite.yml`) runs the same steps and checks that the committed `dist/` matches the source.

## Minimal `playerData` plugin

```typescript
import { PlayerData, SearchParams } from '../types/index.ts';
import searchDataGlobal, { IFetchFunctionPromise } from '../libs/search-data.ts';
import { fetchJson } from '../client/mainClient.ts';
import { expose } from '../utils/utils.ts';

async function fetchFunction(params: SearchParams): Promise<IFetchFunctionPromise> {
  const found = await fetchJson<{ url?: string }>(
    `https://api.example.com/search?q=${encodeURIComponent(params.query)}`
  );
  // null: nothing for this title, searchDataGlobal tries the next one.
  return found.url ? new PlayerData({ file: found.url }) : null;
}

expose({ searchData: (params: SearchParams) => searchDataGlobal({ params, fetchFunction }) });
```

`searchDataGlobal` asks which title to start with and tries the titles in turn. If none works, it shows a "Nothing found" form where the title can be corrected. The title that worked is remembered for that movie or show and tried first next time. See [docs/plugin-api.md](docs/plugin-api.md) for the details.

## New plugin

1. Create `src/shared/plugins/<name>.ts`; make the entry points global with `expose({ searchData })` (or `getDataList`, `runTest`, `onItemSelected`, `onDetailsOpened`, `mapTorrentFiles`).
2. Run `yarn build-es` to get `dist/<name>.js`.
3. Add an entry to `repository.json` (your own repository) with `type`, `supported_types` and `permissions`, listing only what the plugin actually uses.
4. Bump `version` with every code change (the app caches the script by `src` + `version`).

## License

The SDK code is released under the [MIT License](LICENSE). The example videos and subtitles keep their own licenses (see [Examples](#examples)).
