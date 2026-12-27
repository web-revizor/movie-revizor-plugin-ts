<p align="center"><img src="docs/banner.png" width="320" alt="Movie Revizor"></p>

<h1 align="center">Movie Revizor Plugin SDK</h1>

<p align="center">
Типи, клієнт і приклади для плагінів на TypeScript
</p>

<p align="center">
<a href="docs/plugin-api.md"><b>Довідник API</b></a> ·
<a href="https://github.com/web-revizor/movie-revizor-releases">Застосунок</a> ·
<a href="https://t.me/movie_revizor_chat">Чат</a>
</p>

<p align="center"><b>Українська</b> · <a href="README.en.md">English</a></p>

[Movie Revizor](https://github.com/web-revizor/movie-revizor-releases) — каталог фільмів і серіалів із плеєром для Android TV, Android і Windows. Самих відео в ньому немає: джерела підключають плагінами. Плагін — це JavaScript-файл, який шукає відео на сторонньому сервісі й повертає застосунку посилання.

## Новий плагін

Потрібні Node.js 24 і Yarn 1. Зробіть власну копію цього репозиторію (Fork) і встановіть залежності: `yarn install --frozen-lockfile`.

**1. Створіть файл** `src/shared/plugins/<назва>.ts`. Найпростіший плагін шукає відео за назвою фільму:

```ts
import { PlayerData, SearchParams } from '../types/index.ts';
import searchDataGlobal, { IFetchFunctionPromise } from '../libs/search-data.ts';
import { fetchJson } from '../client/mainClient.ts';
import { expose } from '../utils/utils.ts';

async function fetchFunction(params: SearchParams): Promise<IFetchFunctionPromise> {
  const found = await fetchJson<{ url?: string }>(
    `https://api.example.com/search?q=${encodeURIComponent(params.query)}`
  );
  // null: за цією назвою нічого немає, пошук спробує наступну.
  return found.url ? new PlayerData({ file: found.url }) : null;
}

expose({ searchData: (params: SearchParams) => searchDataGlobal({ params, fetchFunction }) });
```

Інші точки входу (`getDataList`, `runTest`, `onItemSelected`, `onDetailsOpened`, `mapTorrentFiles`) так само робіть глобальними через `expose`.

**2. Зберіть його:** `yarn build-es` створить `dist/<назва>.js`.

**3. Додайте запис у `repository.json`** з `type`, `supported_types` і `permissions`. У дозволах вказуйте лише те, що плагін справді використовує. Для прикладу вище це `network`, `dialogs` та `itemData`.

**4. Опублікуйте файли** й додайте адресу свого `repository.json` у налаштуваннях застосунку.

З кожною зміною коду підвищуйте `version`: застосунок кешує скрипт за `src` і `version`.

## Приклади

Щоб спробувати їх, додайте в застосунку цей репозиторій:

```
https://raw.githubusercontent.com/web-revizor/movie-revizor-plugin-ts/refs/heads/main/repository.json
```

| Плагін | Тип | Що показує |
|--------|-----|------------|
| [`demoPlayer`](src/shared/plugins/demoPlayer.ts) | `playerData` | без мережі: фільм і «серіал» з групами / сезонами / серіями й `number`, субтитри з `lang` / `format`, вибір назви, «Продовжити» (`resume`, `itemData`, `start`), `onItemSelected`, фонове `onDetailsOpened` + `showToast` лише за власними даними |
| [`publicDomain`](src/shared/plugins/publicDomain.ts) | `playerData` | справжні запити: Wikidata за TMDB id → відео з Wikimedia Commons чи Internet Archive, лише з позначкою суспільного надбання |
| [`demoDataList`](src/shared/plugins/demoDataList.ts) | `dataList` | пошук в Internet Archive (суспільне надбання): поля з `poster`, `link`, `torrentUrl`, рядок `resume`, форма «Нічого не знайдено» з `value`, `mapTorrentFiles` |
| [`demoLogin`](src/shared/plugins/demoLogin.ts) | `playerData` | вхід без справжнього сайту: форма з `saveData`, `getSavedData`, `setPluginInit` / `isPluginInit` |
| [`selfTest`](src/shared/plugins/selfTest.ts) | `testPlugin` | викликає кожну функцію хоста й повертає відповіді |

Усі приклади використовують лише легальний контент:

- Big Buck Bunny, Sintel, Tears of Steel — © Blender Foundation, [www.blender.org](https://www.blender.org), ліцензія [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Потоки: `test-streams.mux.dev`, `archive.org`, `demo.unified-streaming.com`; субтитри — `download.blender.org`.
- Фільми `publicDomain` і `demoDataList` — лише записи, які Wikidata (P6216 = Q19652) або Internet Archive (`licenseurl` з `publicdomain`) позначають як суспільне надбання. Позначка належить джерелу; перед поширенням у своїй країні перевіряйте статус фільму самі.

## Структура

```
src/shared/
├── types/          # типи даних і точок входу (index.ts), канали хоста (global.d.ts)
├── client/         # fetchFlutter / fetchText / fetchJson — HTTP через хост
├── libs/
│   ├── host.ts             # діалоги, форми, itemData, toast, прапорець входу
│   ├── search-data.ts      # searchDataGlobal: вибір назви й пошук за кількома назвами
│   └── episode-from-path.ts# номери сезону / серії з назв файлів торрента
├── utils/          # okResponse / errorResponse, expose (глобальні точки входу)
└── plugins/        # приклади; кожен файл збирається в dist/<назва>.js
```

## Збірка й перевірки

```bash
yarn typecheck
yarn lint
yarn test           # tests/*.test.ts (node:test)
yarn build-es        # dist/*.js (esbuild, ES2020, без import/export)
```

CI (`.github/workflows/vite.yml`) запускає те саме й перевіряє, що закомічений `dist/` збігається з кодом.

## Ліцензія

[MIT](LICENSE)
