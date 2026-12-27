<p align="center"><img src="docs/banner.png" width="320" alt="Movie Revizor"></p>

<h1 align="center">Movie Revizor Plugin SDK</h1>

<p align="center">
Types, a client and examples for plugins in TypeScript
</p>

<p align="center">
<a href="docs/plugin-api.md"><b>API reference (in Ukrainian)</b></a> ·
<a href="https://github.com/web-revizor/movie-revizor-releases/blob/main/README.en.md">The app</a> ·
<a href="https://t.me/movie_revizor_chat">Chat</a>
</p>

<p align="center"><a href="README.md">Українська</a> · <b>English</b></p>

[Movie Revizor](https://github.com/web-revizor/movie-revizor-releases/blob/main/README.en.md) is a movie and TV show catalog with a player for Android TV, Android and Windows. It contains no video: sources are added with plugins. A plugin is a JavaScript file that looks for a video on another service and gives the app a link.

## A new plugin

You need Node.js 24 and Yarn 1. Fork this repository and install the dependencies: `yarn install --frozen-lockfile`.

**1. Create a file** `src/shared/plugins/<name>.ts`. The smallest plugin looks for a video by the movie's title:

```ts
import { PlayerData, SearchParams } from '../types/index.ts';
import searchDataGlobal, { IFetchFunctionPromise } from '../libs/search-data.ts';
import { fetchJson } from '../client/mainClient.ts';
import { expose } from '../utils/utils.ts';

async function fetchFunction(params: SearchParams): Promise<IFetchFunctionPromise> {
  const found = await fetchJson<{ url?: string }>(
    `https://api.example.com/search?q=${encodeURIComponent(params.query)}`
  );
  // null: nothing under this title, the search tries the next one.
  return found.url ? new PlayerData({ file: found.url }) : null;
}

expose({ searchData: (params: SearchParams) => searchDataGlobal({ params, fetchFunction }) });
```

Make the other entry points (`getDataList`, `runTest`, `onItemSelected`, `onDetailsOpened`, `mapTorrentFiles`) global with `expose` too.

**2. Build it:** `yarn build-es` creates `dist/<name>.js`.

**3. Add an entry to `repository.json`** with `type`, `supported_types` and `permissions`. List only the permissions the plugin really uses; the one above needs `network`, `dialogs` and `itemData`.

**4. Publish the files** and add the address of your `repository.json` in the app's settings.

Raise `version` with every code change: the app caches the script by `src` and `version`.

## Examples

To try them, add this repository in the app:

```
https://raw.githubusercontent.com/web-revizor/movie-revizor-plugin-ts/refs/heads/main/repository.json
```

| Plugin | Type | What it shows |
|--------|------|---------------|
| [`demoPlayer`](src/shared/plugins/demoPlayer.ts) | `playerData` | no network: a movie and a "series" with groups / seasons / episodes and `number`, subtitles with `lang` / `format`, the title picker, Continue (`resume`, `itemData`, `start`), `onItemSelected`, background `onDetailsOpened` + `showToast` from its own data only |
| [`publicDomain`](src/shared/plugins/publicDomain.ts) | `playerData` | real requests: Wikidata by TMDB id → a video from Wikimedia Commons or the Internet Archive, only when marked as public domain |
| [`demoDataList`](src/shared/plugins/demoDataList.ts) | `dataList` | a search in the Internet Archive (public domain): fields with `poster`, `link`, `torrentUrl`, a `resume` row, the "Nothing found" form with `value`, `mapTorrentFiles` |
| [`demoLogin`](src/shared/plugins/demoLogin.ts) | `playerData` | a login without a real site: a form with `saveData`, `getSavedData`, `setPluginInit` / `isPluginInit` |
| [`selfTest`](src/shared/plugins/selfTest.ts) | `testPlugin` | calls every host function and returns the answers |

The examples use legal content only:

- Big Buck Bunny, Sintel, Tears of Steel: © Blender Foundation, [www.blender.org](https://www.blender.org), licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Streams: `test-streams.mux.dev`, `archive.org`, `demo.unified-streaming.com`; subtitles: `download.blender.org`.
- The movies of `publicDomain` and `demoDataList` are only entries that Wikidata (P6216 = Q19652) or the Internet Archive (`licenseurl` with `publicdomain`) marks as public domain. The mark is the source's own; check a movie's status yourself before you distribute it in your country.

## Structure

```
src/shared/
├── types/          # data and entry point types (index.ts), host channels (global.d.ts)
├── client/         # fetchFlutter / fetchText / fetchJson: HTTP through the host
├── libs/
│   ├── host.ts             # dialogs, forms, itemData, toast, the login flag
│   ├── search-data.ts      # searchDataGlobal: the title picker and a search by several titles
│   └── episode-from-path.ts# season / episode numbers from torrent file names
├── utils/          # okResponse / errorResponse, expose (global entry points)
└── plugins/        # examples; each file is built into dist/<name>.js
```

## Build and checks

```bash
yarn typecheck
yarn lint
yarn test           # tests/*.test.ts (node:test)
yarn build-es        # dist/*.js (esbuild, ES2020, no import/export)
```

CI (`.github/workflows/vite.yml`) runs the same and checks that the committed `dist/` matches the code.

## License

[MIT](LICENSE)
