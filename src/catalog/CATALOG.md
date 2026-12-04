# Каталог компонентов

Все переиспользуемые компоненты для роликов. Смотреть: Studio → composition **Playground** → в пропсах выбрать `name`. Крупный заголовок сверху кадра — имя компонента: по нему и просим правки («chip: сделай …»). `title` — заголовок, `safeZone` — рамка. Демо — `src/catalog/entries.tsx`.

- **Свои** (`own`) — `src/catalog/own/` (`text`, `surfaces`, `icons`, `fx`), в одном стиле reui.io (`src/catalog/own/ui.ts`): плоская белая карточка `CARD` с тонкой рамкой #E5E5E5 (2 px), почти без тени (shadow-xs), приглушенная заливка #F5F5F5 для дорожек / полей / плиток, радиус 32 у карточек, 16 у кнопок и полей, полный у бейджей и чипов, иконки lucide `strokeWidth` 1.5; текст `INK` / белый, заголовки Inter 400 + ключевое слово 700 (`*слово*` в `Words`/`Headline`, `<b>` в `Big`/`Header`), абзацы Raleway, цифры Inter, равные внутренние отступы, только светлый режим. Цвет ролика передается пропом `accent` (по умолчанию `INK`); красный/зеленый — только статусы. Старые ролики эти файлы не импортируют.
- **Сторонние** (`remocn`, `tactile`, `shadcn`, `paper`) в библиотеке не правим: стиль задаем пропсами (`theme="light"`, `accent`, `ink`, `background`), шрифт — оберткой `InterScope`, shadcn в `WebScale` — поверхностью `webSurface(s)`.
- **Приоритетные** (⭐, `GlassPlate`) — брать в первую очередь, но **максимум 3 раза за ролик и каждый раз разные по смыслу** (например CTA, статус «готово», бейдж; не три одинаковые кнопки).
- Новый компонент: файл в `src/catalog/own/` (поверхности, рамки, заливки и радиусы — только из `own/ui.ts`) + запись в `ENTRIES` + строка здесь.

## Свои (src/catalog/own) — в дизайн-системе (33)

| name | для чего | откуда |
|---|---|---|
| `tactile-button-accent` | ⭐ ПРИОРИТЕТ. Главная CTA: `GlassPlate` — стекло поверх цветного градиента, белый текст + иконка. | catalog/own/glass |
| `tactile-button-palette` | ⭐ ПРИОРИТЕТ. Цветные кнопки-плашки `GlassPlate` (`PLATE.emerald/sunset/ocean/smoke`): успех, подписка, ссылка, темная. | catalog/own/glass |
| `tactile-badges` | ⭐ ПРИОРИТЕТ. Маленькие стеклянные бейджи (статус, скидка, «новое»). | catalog/own/glass |
| `tactile-icon-buttons` | ⭐ ПРИОРИТЕТ. Круглые стеклянные иконки (`circle`): play / лайк / поделиться. | catalog/own/glass |
| `words` | Фраза по словам: каждое слово поднимается с блюром; *слово* = жирное ключевое. | kit/reel → catalog/own/text |
| `said` | Слова появляются ровно в момент, когда их произносят (тайминги из words.ts), hi-слова акцентом. | v18 → catalog/own/text |
| `headline` | Сменяющийся заголовок сверху, он же субтитры без звука. | kit/reel → catalog/own/text |
| `strike` | «Нет / не то»: выделение как у текста на телефоне, все краснеет, рядом красный крестик. |
| `mark` | Акцент на слове: выделение как у текста на телефоне (ручки с точками, от начала до конца), потом слово и заливка в акцентный фиолетовый. Без иконок. | v13–v15 → catalog/own/text |
| `big` | Огромная центральная фраза-панчлайн. | v16 → catalog/own/text |
| `header` | Заголовок сцены сверху поверх полноэкранного компонента. | v17 → catalog/own/text |
| `card` | Базовая карточка в стиле reui (белая, тонкая рамка #E5E5E5, радиус 32, shadow-xs, отступ 40). | kit/reel → catalog/own/surfaces |
| `pill` | Маленький тег / подпись: текст 500, иконка по смыслу. | kit/reel → catalog/own/surfaces |
| `chip` | Чипы-фильтры с иконкой по смыслу (текст 500): выскакивают по очереди, один выбирается (заливка акцентом). | v19 → catalog/own/surfaces |
| `bubble` | Реплики/комментарии людей слева и справа с тегом. | v13 → catalog/own/surfaces |
| `ai-bubble` | Реплика ИИ-ассистента внизу кадра, слова печатаются. | v17 → catalog/own/surfaces |
| `sticker` | Наклонная плашка-стикер цвета акцента для панчлайна. | v17 Badge → catalog/own/surfaces |
| `stamp` | Штамп, который «впечатывается»: вердикт, отказ, «одобрено». | v11, v15 → catalog/own/surfaces |
| `stat-tile` | Плитка метрики: подпись + большое число. | v3 → catalog/own/surfaces |
| `meter` | Горизонтальная шкала с процентом, краснеет ниже порога. | v13 → catalog/own/surfaces |
| `browser` | Окно браузера с адресной строкой — показать сайт/страницу. | v11 → catalog/own/surfaces |
| `terminal` | Окно терминала (светлое) для команд и логов. | v9 → catalog/own/surfaces |
| `check-circle` | Круглая галочка, которая прорисовывается (чек-листы). | v5 → catalog/own/icons |
| `verdict` | Статус да/нет: зеленая ✓ или красный ✕. | v11 → catalog/own/icons |
| `db-icon` | Иконка базы данных. | v11 → catalog/own/icons |
| `wordmark` | Вордмарк сайта «name.tld» с цветной точкой. | v18 → catalog/own/icons |
| `dot-grid` | Сетка точек (год = 365 дней), выделенные точки горят: «1 день из 365». | v14 Year → catalog/own/fx |
| `pointer` | Курсор мыши: плавно ездит по ключам, клик с рябью. | kit/reel → catalog/own/fx |
| `punch` | Жесткая склейка с коротким наездом камеры (вход в сцену). | v17 → catalog/own/fx |
| `power-off` | Выключение телевизора (светлое): картинка схлопывается в линию и точку. Конец ролика/сцены. | v17 → catalog/own/fx |
| `shake` | Тряска от удара (helper shake() из kit/reel) для любого элемента. | kit/reel |
| `web-scale` | Обертка для web-UI (shadcn): верстка в нативном размере и масштаб — текст остается четким. Есть также ScaleFill, FrameBox, Skip. | v19 Zoom → catalog/own/fx |
| `scale-fill` | Масштабировать полноэкранный 16:9-компонент внутри 9:16. | v17 Zoom → catalog/own/fx |

## Свои: рекламная графика (src/catalog/own/posts, dial, swarm, halo, workspace) (13)

По референсам posts.design (Ramp Glass, fomo, Grok, OpenAI, motion.dev, Krea, daz), 9:16, светлые. Все берут `frame` (+ `at` / ключи).

| name | для чего | откуда |
|---|---|---|
| `glass-title` | `GlassTitle`: огромное слово на белом, цветные матовые стекла с зерном выезжают из углов и размывают края букв. Запуск, название, тема. `panes` — свои стекла. | posts.design Ramp → catalog/own/posts |
| `orbit-ring` | `OrbitRing` + `SkyBg` + `OrbitCaption`: кольцо аватарок вращается вокруг фразы, глубина резкости (ближние/дальние мягкие). Сообщество, друзья, «зови своих». | posts.design fomo → catalog/own/posts |
| `orbit-objects` | `OrbitRing kind="object"`: лого/слово в центре, по орбите плывут предметы (эмодзи или вырезки). Темы вокруг идеи. | posts.design OpenAI → catalog/own/posts |
| `deal-sheet` | `DealSheet` (+ `EmojiShot`): карточка товара как в приложении — карусель фото с точками, шторка снизу, цена считается вниз, старая зачеркивается, бейдж скидки, кнопка. | posts.design Grok → catalog/own/posts |
| `old-film` | `OldFilm`: обертка «кинопленка 1910-х» — сепия, мерцание, дрожание, зерно, пыль, царапины, виньетка; `strength` 0..1. История, «как раньше». | posts.design OpenAI 1915 → catalog/own/posts |
| `rotary-dial` | `RotaryDial`: компас-шкала под стрелкой + огромное число (курс), быстрые повороты с настоящим размытием в движении; `keys` = трек значений, `labelFor` / `readout` — свои подписи. | posts.design motion.dev → catalog/own/dial |
| `smear` | `Smear`: настоящий motion blur для чего угодно — `render(t)` рисуется в несколько моментов внутри затвора и усредняется. `keyed()` — трек значений на пружинах (дробные кадры). | posts.design motion.dev → catalog/own/dial |
| `ball-swarm` | `BallSwarm` + `Phrases`: глянцевые шарики перестраиваются по ключам (scatter / ring / arc / cluster / trail / dots), фраза по словам, `*слово*` = акцент, продолжение фразы не перерисовывается. | posts.design daz → catalog/own/swarm |
| `letter-swarm` | `LetterSwarm`: облако букв крутится и собирается в слово, лишние разлетаются. Язык, алфавит. | posts.design Krea → catalog/own/swarm |
| `halo-type` | `HaloType` (+ `HalftoneHalo` фон): бумага с растром и фиолетовым ореолом, строка печатается с кареткой градиентом; `tone: "white"` — ореол разгорается, завиток, белый текст. | posts.design Krea → catalog/own/halo |
| `word-wall` | `WordWall`: стена огромных слов с иконками, ряды едут в разные стороны; `hi` — слова акцентом. «Все сразу». | posts.design Ramp → catalog/own/workspace |
| `cursor-cards` | `CursorCards`: карточки файлов вокруг заголовка, к каждой прилетает курсор с плашкой-именем и таскает ее. Команда, «все в одном месте». | posts.design Ramp → catalog/own/workspace |
| `prompt-bar` | `PromptBar`: большое поле сообщения — печать, длинный текст уезжает влево, кнопка «отправить» нажимается, сообщение улетает. | posts.design Grok → catalog/own/workspace |

## Камера (src/kit/camera) (9)

2.5D-камера для «дорогого» вида: сцена = слои `<Layer z>` на глубине (1 = объект, 3-6 = фон с `bleed="auto"`, 0.3-0.7 = передний план), одна `<Camera>` двигается сквозь них: параллакс, глубина резкости (`aperture`, `focus`), авто motion blur на быстрых движениях, дрейф `float`. Объектив `lens`: `tele` (по умолчанию, сжатие), `standard`, `wide`. Ходы - функции, раскладываются в `keys`. Правила - new-v SKILL «Камера».

| name | для чего | откуда |
|---|---|---|
| `cam-push` | `slowPush`: медленный наезд 1 → 1.07 за 4 с, передний план растет быстрее. Под каждым тезисом. | kit/camera |
| `cam-pull-back` | `pullBack`: старт близко, камера оседает назад и раскрывает окружение. Финал, кульминация. | kit/camera |
| `cam-arc` | `arc`: дуга 12-15° вокруг объекта, фон и передний план расходятся. | kit/camera |
| `cam-truck` | `truck`: параллакс-проезд вбок. | kit/camera |
| `cam-pedestal` | `pedestal`: вертикальный проезд, раскрывает заголовок или число. | kit/camera |
| `cam-rack-focus` | `rackFocus`: фокус переходит между планами (передний → объект → фон). | kit/camera |
| `cam-float` | `float` у `Camera`: дрейф 3-6 px и еле заметный крен, кадр не стоит мертво. | kit/camera |
| `cam-whip` | `whip`: рывок к следующей сцене (`Layer x`) с настоящим motion blur. Максимум один на ролик. | kit/camera |
| `cam-fly-through` | `flyThrough`: пролет сквозь размытый передний план к объекту (`lens="standard"`, слои z 0.3-0.45). | kit/camera |

## Свои общие (используются старыми роликами) (8)

| name | для чего | откуда |
|---|---|---|
| `design-system` | Сводка дизайн-системы: заголовок Inter, абзац Raleway, карточка с числом, плашки, аватар со стойками. | kit/design + kit/TatAvatar |
| `tat-avatar` | Аватар-ведущий @the_tatarverse: эмоции по ключам, стойки вправо/влево/центр, субтитры на glass-плашках без иконок; `outline="#fff"` - белая обводка-стикер. | kit/TatAvatar |
| `relay-hosts` | Эстафета (`RelayReel`, kit/relay): четыре ведущие по очереди, у каждой свой вход в кадр (`motion.host` пресета) и белая обводка; в финале все в ряд. | kit/relay + presets |
| `tat-duo` | Два ведущих в одном ролике (диалог, V51): Ahu слева, Alicja справа, обе всегда в кадре; говорящая крупнее и впереди, ее слова-субтитры летят к центру, вторая слушает и реагирует позами. Контент сцен выше ~1330 px. | kit/TatDuo |
| `dot-orbit-bg` | Фон по умолчанию (paper.design Dot Orbit), 6 вариантов `variant` 1-6 — чуть отличаются; меняй от ролика к ролику. | kit/DotOrbitBg |
| `odometer` | Цифры прокручиваются как на счетчике (старое значение → новое). | ui/Odometer |
| `outro` | Концовка @const_proxima (RU/EN), добавляется withOutro(). | outro/Outro |
| `outro-tatarverse` | Концовка @the_tatarverse: лого, «@» 400 + the_tatarverse 700, три иконки выглядывают из-за краев экрана; withOutro(..., 'tatarverse'). | outro/TatarverseOutro |
| `cover` | Обложка ролика (Still Cover / CoverWide). | cover/Cover |

## tactile-glass-ui (5)

| name | для чего | откуда |
|---|---|---|
| `tactile-glass-word` | Слово из жидкого стекла — акцент в заголовке. На белом почти не видно — нужен цветной/текстурный фон за ним. | tactile-glass-ui (v1, v3, v5, v7) |
| `tactile-prompt-input` | Стеклянное поле ввода промпта (печать текста — через value). | tactile-glass-ui (v1, v3, v5, v19) |
| `tactile-switch` | Стеклянный переключатель. | tactile-glass-ui (v1, v7) |
| `tactile-tabs` | Стеклянные табы. | tactile-glass-ui (v1) |
| `tactile-button` | Стеклянная кнопка (shape='circle' для круглой). | tactile-glass-ui (v1, v19) |

## shadcn/ui (3)

| name | для чего | откуда |
|---|---|---|
| `shadcn-card` | Карточка shadcn (оборачивать в WebScale). | components/ui/card (v19) |
| `shadcn-button` | Кнопки shadcn: default / outline / secondary. | components/ui/button (v19) |
| `shadcn-badge` | Бейджи shadcn. | components/ui/badge (v19) |

## ReUI (reui.io, стиль radix-luma)

Установлено `shadcn add @reui/<name>` (style в `components.json` — `radix-luma`). Примеры — `src/components/examples/c-*.tsx` (веб-демо с useState: в ролик переносим разметку, а состояние задаем от `frame`), примитивы — `src/components/reui/`, стоковые shadcn-зависимости — `src/components/ui/`. Кнопка и карточка в стиле luma — `src/components/reui/luma/` (старые `ui/button`, `ui/card` из v19 не тронуты). Recharts — только с `isAnimationActive={false}`. MCP `reui` (`mcp.reui.io`) требует входа через `/mcp`.

| пример | для чего |
|---|---|
| `c-trace-1` | Шаги AI-агента (trace) |
| `c-avatar-18`, `c-avatar-21` | Группа аватаров с онлайн-статусом, social proof |
| `c-tabs-7` | Табы со счетчиками |
| `c-questionnaire-4` | Квиз с сегментным прогрессом |
| `c-progress-7` | Многошаговый прогресс |
| `c-calendar-22` | Календарь со списком событий |
| `c-tooltip-13`, `c-popover-6` | Онлайн-статус, карточка профиля |
| `c-command-5` | Командная палитра, поиск файлов |
| `c-table-8` | Таблица проектов |
| `c-chart-13` | Градиентный area-график |
| `c-card-15` | Карточка метрики с трендом |
| `c-badge-22`, `c-icon-tile-11`, `c-stepper-19` | Бейдж со статусом, фича-карточка с иконкой, степпер на icon-tile |

## paper.design шейдеры (2)

| name | для чего | откуда |
|---|---|---|
| `shader-warp` | Анимированный шейдер-градиент на фон. | components/remocn/shader-warp (@paper-design) |
| `shader-warp-cream` | Шейдер-градиент в акцентном фиолетовом (фон обложки). | components/remocn/shader-warp-cream (@paper-design) |

## Remocn (36)

| name | для чего | откуда |
|---|---|---|
| `chat-gpt` | Интерфейс ChatGPT с печатью промпта. | components/remocn/chat-gpt (v17) |
| `prompt-to-app` | Промпт → сборка → задеплоенное приложение. | components/remocn/prompt-to-app (v17) |
| `prompt-restyle` | Сайт перекрашивается по промптам «сделай красивее». | components/remocn/prompt-restyle (v17) |
| `exploded-view` | Стек слоев разлетается с подписями. | components/remocn/exploded-view (v17) |
| `speedrun-timer` | Таймер спидрана со сплитами. | components/remocn/speedrun-timer (v17) |
| `long-vowel` | Растянутая гласная: «Оооочень много». | components/remocn/long-vowel (v17) |
| `compact-stat` | Большое число со счетчиком: 12 млн. | components/remocn/compact-stat (v17) |
| `crash-zoom` | Подводка → резкий зум на ответ. | components/remocn/crash-zoom (v17) |
| `impact-shake` | Слово-удар с тряской. | components/remocn/impact-shake (v17) |
| `rank-climb` | Рейтинг: позиция поднимается с 6 на 1. | components/remocn/rank-climb (v17) |
| `analytics-funnel` | Воронка аналитики. | components/remocn/analytics-funnel (v17 Lab) |
| `shards-to-grid` | Скриншоты осколками собираются в сетку сайта. | components/remocn/shards-to-grid (v18) |
| `screenshot-tour` | Тур по скриншоту: зум на зоны с подписями. | components/remocn/screenshot-tour (v18, v19Wide) |
| `grid-montage` | Монтаж картинок сеткой в ритм. | components/remocn/grid-montage (v18) |
| `phone-scroll` | Телефон, в котором скроллится сайт. | components/remocn/phone-scroll (v19, v19Wide) |
| `number-split` | Итоговое число раскладывается на части. | components/remocn/number-split (v19) |
| `crew-of-one` | Один человек — много ролей (роли сменяются). | components/remocn/crew-of-one (v19) |
| `telegram-chat-flow` | Переписка в Telegram: фон-обои, скругленные плашки шапки и ввода. | components/remocn/telegram-chat-flow (v19) |
| `confetti` | Конфетти: успех, праздник. | components/remocn/confetti (v19, v19Wide) |
| `icon-check` | Анимированная галочка. | components/remocn/icon-check (v19) |
| `quadtree-mark` | Логотип собирается из квадродерева + имя. | components/remocn/quadtree-mark (v19, v19Wide) |
| `flash-sweep` | Вспышка-шторка: переход между сценами. | components/remocn/flash-sweep (v19) |
| `parallax-depth` | Параллакс холмов с глубиной. | components/remocn/parallax-depth (v19Wide) |
| `search-reveal` | Поисковая строка: печать запроса и раскрытие. | components/remocn/search-reveal (v19Wide) |
| `dot-map` | Карта мира из точек с городами и счетчиком. | components/remocn/dot-map (v19Wide) |
| `fraction-split` | Дробь из фразы: 3/8 выделяется. | components/remocn/fraction-split (v19Wide) |
| `tile-wave` | Волна плиток меняет одну фразу на другую. | components/remocn/tile-wave (v19Wide) |
| `halftone-cut` | Растровый (halftone) переход между фразами. | components/remocn/halftone-cut (v19Wide) |
| `unit-grid` | Цифры и статистика: сетка из N единиц, часть загорается («33 из 100»). | components/remocn/unit-grid |
| `contribution-heatmap` | Поддержка во времени: сетка-календарь заполняется — «благодаря вам», вклад сообщества. | components/remocn/contribution-heatmap |
| `achievement-pop` | Достижения: что добавлено / сделано, всплывающие карточки с очками (`totalLabel`, `unit`, `logo={false}`). | components/remocn/achievement-pop |
| `testimonial-stack` | Комментарии и отзывы: карточки цитат складываются в стопку. | components/remocn/testimonial-stack |
| `github-sponsors` | Подписчики/поддержка: красное сердце, аватарки, «Спасибо за подписку и поддержку проекта» (`thanks`, `caption`, `cta`, `link`). | components/remocn/github-sponsors |
| `caret` | Мигающая каретка ввода. | components/remocn/caret (не использовался в роликах) |
| `font-cycle` | Слово перебирает шрифты. | components/remocn/font-cycle (не использовался) |
| `tv-power-off` | Выключение ТВ (canvas): в рендере падает, вместо него power-off. | components/remocn/tv-power-off (не использовался) |
