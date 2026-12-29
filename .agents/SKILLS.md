# Навыки KodBilalWeb для Codex

Открой корень проекта в сессии Codex на ветке с этим набором. Введи `$` и название навыка в запросе. Например, `$unslop Проверь первый экран на телефоне. Пока не правь код.` После установки в уже открытой сессии при необходимости начни новую. Ничего глобально устанавливать не требуется.

## Каталог

| Источник | Команды в Codex | Назначение |
| --- | --- | --- |
| [Anthropic](https://github.com/anthropics/skills) | `$frontend-design` | Концепция и реализация интерфейса |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | `$ui-ux-pro-max` | Локальный поиск по UX, палитрам, шрифтам и стекам |
| [GOATED UI](https://github.com/flash-hero/GOATED-UI-SKILL) | `$frontend-atlas` | Приёмы вёрстки, эффекты и аудит движения |
| [GreenSock](https://github.com/greensock/gsap-skills) | `$gsap-core`, `$gsap-timeline`, `$gsap-scrolltrigger`, `$gsap-performance` | Анимации, последовательности, скролл и производительность |
| GreenSock | `$gsap-plugins`, `$gsap-utils`, `$gsap-frameworks`, `$gsap-react` | Плагины, вспомогательные функции и интеграции для соответствующего стека |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) | `$design-taste-frontend` | Арт-дирекция, текст и просмотр в браузере |
| [WebDesignSkills](https://github.com/b4Help/WebDesignSkills) | `$landing-page`, `$image-first-grid-layout`, `$seo-audit` | Структура предложения, визуальная сетка, SEO |
| WebDesignSkills | `$animation-systems`, `$cinematic-gsap-lenis-motion-system`, `$threejs`, `$optimize-web-animations` | Система движения, прокрутка, 3D и профилирование |
| [Unslop](https://github.com/heydamir/unslop) | `$unslop` | Найти и устранить шаблонные решения |
| [Impeccable](https://github.com/pbakaus/impeccable) | `$impeccable` | Критика, доступность, состояния интерфейса и визуальная доводка |

Codex также распознаёт десять вложенных руководств Taste. Выбирай по материалам задачи.

- Для фотографий, печатной композиции, архитектуры и предметов подойдут `$taste-style-photographic`, `$taste-style-print`, `$taste-style-space`, `$taste-style-objects`.
- Для типографики, каталогов и визуальных сигналов используй `$taste-style-type`, `$taste-style-index`, `$taste-style-signal`.
- Для иллюстраций, рабочих пространств и операционных панелей используй `$taste-style-character`, `$taste-style-workspace`, `$taste-style-operations`.

## Сборка и происхождение

Точные версии Git и пути приведены в [sources.json](sources.json). Восемь исходных репозиториев проверены по официальным инструкциям. Файлы находятся прямо в Git. При обновлении сначала сравни новые инструкции, лицензии и скрипты, затем проверь состав в Codex и обнови версии отдельным коммитом.

- Из Anthropic выбран только frontend-design. Из WebDesignSkills взяты семь профильных модулей. Пропущены повторные версии frontend-design, Taste и GSAP, узкие шаблоны, нерелевантные платформы и внешние сервисы. В seo-audit исправлена опечатка и заменена ссылка на отсутствующий документ локальным руководством Taste.
- Для UI UX Pro Max применён шаблон Codex из `cli/assets/templates` с Quick Reference, штатными данными и скриптами. Для поиска нужен Python 3. Сторонние генераторы и другие платформы CLI не устанавливались. Часть тестов разработчиков требует полного дерева исходников.
- Taste 2.6.0 собран штатным `node tools/pack.mjs`. Компактная версия сохраняет руководства, шрифты с лицензиями и инструменты проверки. Она не включает старый набор 2.5 и Claude Stop hook. Отдельный taste-copywriting дублирует [руководство по текстам](skills/design-taste-frontend/references/writing.md).
- Impeccable установлен из каталога Codex. В его SKILL.md уточнён локальный режим. При обычном запуске поставляемый загрузчик способен скачать исполняемый движок. Без отдельного согласования работай по [руководствам](skills/impeccable/reference/) и не запускай загрузчик. Команды, требующие движка, в этом режиме недоступны.
- Автор [Unslop](https://github.com/heydamir/unslop) — [Damir Sokolovsky](https://x.com/heydamir), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Файлы перенесены без изменения. Сохраняй атрибуцию, ссылки и уведомления. Остальные лицензии и NOTICE находятся [в каталоге лицензий](licenses/), в [frontend-design](skills/frontend-design/LICENSE.txt) и [Taste](skills/design-taste-frontend/LICENSE).

## Локальная проверка

Работай из корня проекта. Первые три команды не требуют ключей, аккаунтов или скачивания дополнительных пакетов.

```sh
python3 -B .agents/skills/ui-ux-pro-max/scripts/search.py "accessible navigation" --domain ux -n 2
node .agents/skills/design-taste-frontend/scripts/direct.mjs portfolio "Studio websites" --media ui
node .agents/skills/frontend-atlas/scripts/maintenance/check-links.mjs --links
```

Браузерные инструменты используют Chromium. Для Frontend Atlas и Unslop также нужен Playwright из зависимостей проекта. FFmpeg используется только при создании видео. Проверяй доверенную локальную страницу без реальных данных. Браузер может загружать её внешние ресурсы. Снимки и отчёты оставляй за пределами коммита.

```sh
node .agents/skills/design-taste-frontend/scripts/look.mjs dist/index.html --quick
```

Набор не устанавливает библиотеки в приложение. Статический генератор не включает каталог `.agents` в публичную сборку.
