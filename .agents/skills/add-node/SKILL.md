---
name: add-node
description: Добавить новый тип ноды в Hayverse — сущность (персонаж, локация, транспорт…) или AI-ноду (генерация через apps/api). Полный список файлов от @hayverse/shared до params-панели, бэкенда и api-client, включая публикацию shared для apps/api. Использовать, когда просят новую ноду или новый тип ноды.
---

# add-node — новый тип ноды

Где что лежит и как писать код — в [AGENTS.md](../../../AGENTS.md),
[apps/web/AGENTS.md](../../../apps/web/AGENTS.md) (структура, карта переиспользования) и
[apps/api/AGENTS.md](../../../apps/api/AGENTS.md) (рецепт эндпоинта). Этот skill — только
порядок шагов и список точек, которые нода затрагивает. Пути ниже — от корня репозитория.

## 0. Перед началом

1. Прочитать каталог нод — `docs/DESIGN.md` и `docs/features.md` («Каталог нод»): нет ли уже
   похожей ноды, в какую группу браузера она попадает.
2. Определить вид ноды — от него зависит объём:
    - **сущность** (~8 файлов, только фронтенд + shared) — образец `transport` (простая) или
      `character` (богатая: промпт-колонка, генерация фото);
    - **AI-нода** (~20 файлов, фронтенд + `apps/api` + `packages/api-client`) — образец
      `gemini_lyria` (синхронная), `gemini_veo` (асинхронная джоба);
    - утилита (`text_prompt`) — как сущность, но без схемы сущности и пресетов.
3. Пройтись `git grep -n "<образец>"` по `apps/` и `packages/` — это и есть актуальный список
   мест; список ниже — ориентир, если код уехал, верить grep'у.

## 1. Сущность (образец — `transport`)

1. **Тип** — `packages/shared/src/enums/nodes.ts` → `NODE_TYPES`. Свои закрытые списки значений
   (опции select'ов) — `packages/shared/src/enums/entities/<type>.ts` + реэкспорт в
   `packages/shared/src/index.ts`. Пересобрать: `npm run build -w packages/shared`.
2. **Реестр** — `apps/web/src/data/nodes.ts`: запись в `NODE_TEMPLATES` (`label`, `icon: "ti-…"`,
   `color: "var(--color-node-<type>)"`, `outputs` с `entityKind`), `ENTITY_NODE_TYPES`, место в
   `NODE_BROWSER_GROUPS`. Опционально — `RICH_ENTITY_NODE_TYPES` (промпт-колонка, JSON-превью),
   `ENTITY_GENERATION_NODE_TYPES` (генерация фото; тогда ещё `ENTITY_VISUAL_KEYS` в `schemas/entities/schemas.ts`).
3. **Цвет** — `apps/web/src/styles/tokens.css` → `--color-node-<type>`. Единственное место, где
   задаётся значение цвета.
4. **Схема** — `apps/web/src/schemas/entities/<type>.schema.ts` по образцу
   `transport.schema.ts` (`entityIdentityShape`, `entityPhotoShape`, хелперы из
   `schemaHelpers.ts`) + регистрация в `schemas/entities/schemas.ts` (`ENTITY_PARAM_SCHEMAS`,
   `ENTITY_PARAM_DEFAULTS`). Дефолты при создании ноды `GraphContext` берёт оттуда сам.
5. **Params** — `apps/web/src/ui/NodeCard/params/entity/<Type>Params.tsx` (поля — из карты
   переиспользования, пресеты — `PresetsField`, логика — в хуке) + ветка
   `nodeType === "<type>"` в `ui/NodeCard/params/NodeParamsPanel.tsx`.
6. **Пресеты** (если нужны готовые) — живут в бэкенде: **новая** сид-миграция в
   `apps/api/src/database/migrations/` по образцу `…-SeedInitialPresets.ts`. Существующие
   миграции не править.
7. **Доки** — `docs/features.md` (каталог нод), при необходимости `docs/DESIGN.md`.

## 2. AI-нода (образец — `gemini_lyria`)

Фронтенд:

1. **Тип** — `NODE_TYPES` в `packages/shared/src/enums/nodes.ts`, пересобрать shared.
2. **Реестр** — `apps/web/src/data/nodes.ts`: `NODE_TEMPLATES` (входы/выходы с `PORT_TYPES`),
   `AI_MODEL_NODE_TYPES` (кнопка ▶ вместо автопересчёта), `HISTORY_NODE_TYPES` (если хранит
   историю генераций), `NODE_BROWSER_GROUPS`.
3. **Сид** — `apps/web/src/core/seed.ts` → `SEED_CAPABLE_NODE_TYPES`, только если провайдер
   реально принимает seed.
4. **Схема** — `apps/web/src/schemas/gemini/<name>.schema.ts` + `schemas/gemini/schemas.ts`
   (`GEMINI_PARAM_SCHEMAS`, `GEMINI_PARAM_DEFAULTS`).
5. **Params** — `apps/web/src/ui/NodeCard/params/gemini/<Name>Params.tsx` (`useNodeParamsForm`,
   `WirableTextField` для полей с пином) + ветка в `params/NodeParamsPanel.tsx`.
6. **Исполнение** — `apps/web/src/core/graph.ts`: ветка `d.nodeType === "<type>"` в вычислении
   выхода ноды (входы — через `edgeInput`).
7. **История** — `apps/web/src/store/hooks/useGraphExecution.ts`: `HISTORY_OUTPUT_KIND`
   (`blob` / `text`) и `WIRABLE_FIELD`; `apps/web/src/ui/NodeCard/hooks/useNodeOutputHistory.ts`
   — вид выхода (`image` / `video` / `audio` / `text`). Новый вид медиа → проверить
   `MediaSlider` / `HistoryNav`.
8. **Клиент провайдера** — `apps/web/src/core/api/gemini/client.ts` (метод с toast'ами и mock на
   `501`) + `core/api/gemini/dto.ts`. Вызов — только через `hayverseApiClient`.

`apps/api` (рецепт — «Как добавить модуль / эндпоинт» в `apps/api/AGENTS.md`):

9. `src/ai-gateway/gemini/dto/generate-<name>.dto.ts` (`class-validator` + `@ApiProperty`),
   ответ — класс в `dto/gemini-response.dto.ts`; роут в `gemini.controller.ts` (`@ApiOperation`
    - `@ApiOkResponse({ type })`), `run<Name>` в `gemini.service.ts`.
10. Долгая генерация — асинхронно: `JobsService.enqueue()` → `202 {jobId}`
    (`@ApiAcceptedResponse({ type: JobAcceptedResponseDto })`), обработка в
    `AiGatewayProcessor`, на фронтенде — `pollJob` (образец — `veo`).
11. Новая env-переменная — `src/config/env.validation.ts` + `apps/api/.env.example`; ключ
    провайдера необязателен — без него роут отвечает `501`.

`packages/api-client` (тот же PR, после `apps/api` — типы генерируются из него):

12. `bun run openapi:emit` (из `apps/api/`) → `npm run generate -w packages/api-client` (из
    корня); в `src/types.ts` — алиасы `Generate<Name>Input` и ответа на
    `components["schemas"][...]` (руками форму не писать), `src/client.ts` (метод),
    `src/index.ts` (экспорт), `src/client.test.ts` (тест). Пересобрать:
    `npm run build -w packages/api-client`.

Доки: `docs/features.md` (каталог нод, раздел Gemini AI), `docs/backend-todo.md` при закрытии
задачи.

## 3. Подвох: `@hayverse/shared` в `apps/api`

`apps/web` берёт shared через workspace-симлинк, а `apps/api` — **из npm-реестра** по
фиксированной версии. Если бэкенду нужно новое значение из shared (новый статус джобы, новый
enum для колонки/DTO), одним PR не обойтись:

1. PR 1 — изменение в `packages/shared` + bump `version` в `packages/shared/package.json`;
   бэкенд в этом PR новое значение ещё не использует.
2. После merge пользователь **сам** публикует пакет — агент `npm publish` не запускает, а выдаёт
   команду: `npm publish -w packages/shared`.
3. PR 2 — bump `@hayverse/shared` в `apps/api/package.json`, `bun install` **из `apps/api/`**
   (не из корня), использовать значение.

Если бэкенд нового значения не импортирует (например, `NODE_TYPES` ему не нужен) — шаги 2–3 не
нужны.

## 4. Проверка

- Корень: `npx prettier --check .`, `npm run lint`, `npm run typecheck`, `npm run build`.
- Бэкенд тронут — из `apps/api/`: команды из раздела «Проверки» `apps/api/AGENTS.md`.
- Dev-сервер: создать ноду из браузера нод, открыть params, соединить пины, для AI-ноды —
  запустить генерацию (без ключа — mock/501 обрабатывается без падения), консоль без ошибок.
- Изменение `apps/api` → в PR отметить «после merge нужен `railway up`».
