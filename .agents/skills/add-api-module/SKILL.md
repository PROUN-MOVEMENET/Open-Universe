---
name: add-api-module
description: Добавить модуль или эндпоинт в бэкенд Hayverse (apps/api, NestJS + TypeORM + Bun) — сущность, DTO, сервис, контроллер, миграция, тесты и метод в packages/api-client. Использовать, когда нужен новый ресурс, роут или таблица в apps/api.
---

# add-api-module — модуль / эндпоинт `apps/api`

Рецепт по шагам — раздел «Как добавить модуль / эндпоинт» в
[apps/api/AGENTS.md](../../../apps/api/AGENTS.md); список модулей и правило границ — там же. Этот
skill не дублирует рецепт, а задаёт порядок и проверки вокруг него.

## 0. Перед началом

1. Прочитать `apps/api/AGENTS.md` целиком и `docs/backend-todo.md` — нет ли задачи и принятых
   по ней решений; `docs/DECISIONS.md` — перед тем как менять устройство существующего модуля.
2. Новый модуль или эндпоинт в существующем? Ресурс принадлежит существующему модулю — роут
   идёт туда. Новый модуль — только для нового ресурса.
3. Границы модулей: чужие данные — только через **экспортированный сервис** модуля-владельца,
   никаких `@InjectRepository(ЧужаяСущность)`. Нужного метода нет — добавить его во владельца.
4. Нужен закрытый список значений (статус, тип) — он живёт в `@hayverse/shared`, а `apps/api`
   ставит shared из npm. Новое значение → сначала PR в shared с bump версии, публикация
   пользователем (`npm publish -w packages/shared` — агент выдаёт команду, не запускает),
   потом PR с bump в `apps/api/package.json` и `bun install` из `apps/api/`.

## 1. Реализация

Шаги 1–9 рецепта из `apps/api/AGENTS.md`: сущность (регистрация в **двух** местах) → DTO
(`class-validator` + `@ApiProperty` на каждом поле; ответ — отдельный `<name>-response.dto.ts`, не
сущность) → сервис (вся логика) → тонкий контроллер (`@ApiTags`, `@ApiOperation`,
`@ApiOkResponse({ type })` и т.п. на каждом роуте, `JwtAuthGuard` + `@ApiBearerAuth()` для
защищённых) → модуль →
env → миграция → тесты → `packages/api-client`.

Обязательное, что легко пропустить:

- код `apps/api` форматируется **его** prettier-конфигом (одинарные кавычки, 2 пробела);
- `bun install` — только из `apps/api/`, никогда из корня;
- миграция — `bun run migration:generate src/database/migrations/<Имя>` при поднятом
  `docker compose`, сгенерированный файл прочитать, обратная совместимость — по правилам
  `apps/api/README.md#миграции`; `synchronize` не включать; существующие миграции не править;
- миграции — только против локальной БД; к прод-БД не подключаться никогда;
- нативные npm-зависимости проверять на совместимость с Bun (`bcryptjs`, не `bcrypt`);
- типы клиента **не писать руками**: `bun run openapi:emit` (из `apps/api/`) →
  `npm run generate -w packages/api-client` (из корня), закоммитить `openapi.json` и
  `src/generated/`; в `src/types.ts` — только алиас на `components["schemas"][...]`; метод в
  `src/client.ts`, экспорт в `src/index.ts`, тест в `src/client.test.ts`; фронтенд зовёт эндпоинт
  только через клиент.

## 2. Проверки

Pre-commit hook `apps/api` не покрывает. Из `apps/api/`:

```bash
bun run typecheck
bunx eslint "{src,apps,libs,test}/**/*.ts"
bun run build
bun run test
bun run test:e2e   # нужен docker compose
```

Миграция: `bun run migration:run` → `bun run migration:revert` → `bun run migration:run`
локально. Клиент: `npm test -w packages/api-client`, `npm run build -w packages/api-client`,
`git status` — после `openapi:emit` + `generate` нет незакоммиченных изменений в
`packages/api-client` (CI проверяет то же).
Swagger (`/api`) показывает новый роут с описанием.

## 3. PR

- Доки: таблица модулей в `apps/api/AGENTS.md` (новый модуль / новый экспорт сервиса),
  `docs/backend-todo.md` (закрытая задача), `docs/DECISIONS.md` (архитектурное решение),
  `apps/api/.env.example` (новая переменная).
- В чек-листе PR отметить «после merge нужен `railway up`». Сам агент `railway …` не запускает —
  деплой делает мейнтейнер.
