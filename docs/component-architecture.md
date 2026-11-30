# Компонентна архітектура — Web Gym Application

Доповнює [`project-plan.md`](project-plan.md). Початкові дані локальні (`src/data/`), у форматі DTO бекенду; колекція тренувань зберігається в пам'яті застосунку. Сторінки обирає React Router за адресою; карта адрес, параметрів і правила полів тренування — у плані.

## Дерево маршрутів

```
BrowserRouter (main.jsx)
└─ App
   └─ ProfileProvider (profile, notice)
      └─ TrainingsProvider (trainings, notice)   ← trainee у деталях береться з профілю
         └─ SelectedTrainerProvider (selectedUsername)
            └─ Route: AppLayout (title, subtitle, links, status)
               ├─ header: Navigation (NavLink), SelectedTrainerStatus   ← споживач контексту вибору
               ├─ main: Outlet
               │  ├─ /                      HomePage
               │  ├─ /trainings             TrainingsLayout (підменю, Notice, Outlet)  ← повідомлення операції
               │  │  ├─ index               TrainingsPage                ← items, remove; useTrainingFilters (URL)
               │  │  │                      └─ TrainingFilters, TrainingList → TrainingCard (Show details, Delete)
               │  │  ├─ new?trainer=        NewTrainingPage              ← create; trainer з URL (без нього — пояснення), ефект заголовка
               │  │  │                      └─ TrainingDraft mode="create" → TrainingForm, TrainingDraftSummary
               │  │  ├─ :trainingId         TrainingDetailsPage          ← getById, remove; Edit name, Delete
               │  │  └─ :trainingId/edit    EditTrainingPage             ← getById, update
               │  │                         └─ TrainingDraft mode="edit" → TrainingForm, TrainingDraftSummary
               │  ├─ /trainers              TrainersPage                 ← споживач контексту вибору, navigate
               │  │                         ├─ TrainerList → TrainerCard (призначені, з вибором)
               │  │                         └─ TrainerList → TrainerCard (непризначені, без кнопок)
               │  ├─ /profile               ProfilePage                  ← profile, notice; → ProfileDetails
               │  ├─ /profile/edit          ProfilePage editing          ← update; → ProfileEditor → ProfileForm, ProfileDetails
               │  └─ *                      NotFoundPage
               └─ footer
```

Каталоги: `components/layout` — оболонка й підменю, `components/ui` — спільні елементи без предметної логіки, `components/trainings`, `components/trainers`, `components/profile` — предметні компоненти, `pages` — сторінки маршрутів, `data` — початкові дані, `domain` — правила тренування й профілю, `context` — контексти, `hooks` — власні хуки. Стилі компонента лежать поруч із ним; в `src/index.css` — глобальні правила і класи, спільні для кількох сторінок.

## Джерела стану

| Значення | Де зберігається | Після перезавантаження |
|---|---|---|
| Колекція тренувань `trainings` | `TrainingsProvider`, початкове значення — `trainingDetails.js` | відновлюються початкові записи |
| Повідомлення про останню операцію `notice` | `TrainingsProvider` | скидається; закривається кнопкою «Dismiss» |
| Відкрита сторінка, `trainingId` | шлях URL | відновлюється з адреси |
| Пошук `q`, тип `type`, сортування `sort`, «лише майбутні» `upcoming` | query parameters | відновлюються з адреси |
| Тренер нового тренування | query parameter `trainer` | визначається з адреси |
| `items`, `visible`, помилки форми | обчислюються | — |
| Останній явний вибір тренера `selectedUsername` | `SelectedTrainerProvider` | скидається |
| `expanded` картки | `TrainingCard` | скидається |
| Чернетка й ознака спроби надсилання `submitted` | `TrainingDraft` | скидається; також при виході зі сторінки й зміні `key` |
| Профіль `profile` і повідомлення про його оновлення | `ProfileProvider`, початкове значення — `trainee.js` | відновлюються початкові дані |
| Чернетка профілю й ознака спроби надсилання `submitted` | `ProfileEditor` | скидається; також при виході зі сторінки |

## Операції з колекцією

`useTrainings()` повертає `{ trainings, items, getById, create, update, remove, notice, clearNotice }`. `items` — записи у форматі картки, похідні від `trainings` через `toTrainingItem`.

| Операція | Вхід | Результат |
|---|---|---|
| `create(values)` | `trainerUsername`, `name`, `date`, `duration` | `{ ok: true, training }` — запис `TrainingDetails` з новим `id`, типом зі спеціалізації тренера й числовою тривалістю; або `{ ok: false, errors }` |
| `update(id, values)` | `name` | `{ ok: true, training }` зі зміненою назвою; інші поля не змінюються; або `{ ok: false, errors }` |
| `remove(id)` | `id` | запис вилучається з колекції |

Усі оновлення незмінні (`[...list, record]`, `map`, `filter`), після успішної операції встановлюється `notice`. Перед записом операції повторно викликають `validateTraining`, тому некоректні дані не потрапляють у колекцію навіть в обхід форми.

`useProfile()` повертає `{ profile, update, notice, clearNotice }`. `update(values)` перед записом викликає `validateProfile` і повертає `{ ok: true }` або `{ ok: false, errors }`; після успіху встановлює `notice`. `TrainingsProvider` читає профіль і підставляє його дані як `trainee` в усі записи, тому зміна імені одразу видно в деталях тренувань.

## Валідація

- `validateTraining(values, { trainers, mode })` у `domain/trainingRules.js` — єдине джерело правил для створення й редагування; у режимі `edit` перевіряється лише `name`.
- `validateProfile(values)` у `domain/profileRules.js` — правила профілю (ім'я та прізвище, дата народження з мінімальним віком, адреса); `ProfileEditor` працює за тією самою схемою, що й `TrainingDraft`: помилки з'являються після першої спроби збереження.
- Тренер у формі тренування не редагується, тому поля вибору немає; правило `trainerUsername` лишається в `validateTraining` як захист від невідомого `?trainer` і від запису в обхід форми.
- `TrainingDraft` показує помилки після першої спроби надсилання, далі перераховує їх із поточних значень під час введення; окремого стану помилок немає.
- Поле з помилкою має `aria-invalid="true"` і `aria-describedby` на підказку та текст помилки; браузерна перевірка вимкнена (`noValidate`), щоб повідомлення були однаковими.
- Невалідні поля залишаються заповненими; після успіху виконується перехід на сторінку деталей.

## Контракти

| Компонент | Props | Домовленість |
|---|---|---|
| `AppLayout` | `title`, `subtitle`, `links`, `status` | Маршрут компонування; дочірня сторінка виводиться в `Outlet` |
| `Navigation` | `links` | Масив `{ to, label }`; `NavLink`, для `/` — `end` |
| `TrainingsLayout` | — | Підменю, `Notice` з повідомленням операції, `Outlet` |
| `Notice` | `message`, `onClose()` | Без `message` нічого не відображає; `role="status"` |
| `Section` | `id`, `title`, `children` | `id` унікальний на сторінці |
| `FormField` | `id`, `label`, `hint`, `error`, `children` | Вкладене поле має той самий `id`; підказка — `${id}-hint`, помилка — `${id}-error` |
| `Button` | `children`, `type`, `variant`, `disabled`, `onClick`, `aria-*` | `type` за замовчуванням `button`; `variant`: `primary`, `secondary`, `danger` |
| `ButtonLink` | `to`, `variant`, `children` | `Link` з виглядом кнопки для переходів-дій |
| `TrainingList` | `items`, `onDelete(training)` | Порожній масив допустимий; `key` = `id`; `onDelete` передається карткам |
| `TrainingCard` | `training`, `onDelete(training)` | Посилання в назві розтягнуте на картку; кнопки «Show details» і «Delete» лежать вище; без `onDelete` кнопки видалення немає |
| `TrainingFilters` | `filters` | Об'єкт, який повертає `useTrainingFilters`; поля керовані |
| `TrainingTypeBadge` | `type`, `className` | `{ id, name }`; невідомий тип — нейтральний колір |
| `TrainingStatus` | `date` | `YYYY-MM-DD`, порівнюється з поточною місцевою датою |
| `TrainerList` | `items`, `selectedUsername`, `onSelect(username)` | Без `onSelect` — список лише для перегляду |
| `TrainerCard` | `trainer`, `selected`, `onSelect(username)` | Повідомляє про вибір угору |
| `TrainingDraft` | `mode`, `initialValues`, `trainers`, `onSubmit(values)`, `onCancel()` | Власник чернетки й помилок; скасування зі змінами потребує підтвердження |
| `TrainingForm` | `mode`, `values`, `errors`, `trainer`, `onChange(field, value)`, `onSubmit()`, `onClear()`, `onCancel()` | Повністю керована; тренер показується текстом (у режимі `create` з посиланням на `/trainers`); у режимі `edit` активне лише поле назви |
| `TrainingDraftSummary` | `trainer`, `draft` | Лише відображає чернетку |
| `ProfileDetails` | `profile` | Відображає запис профілю або чернетку |
| `ProfileEditor` | `profile`, `onSave(values)`, `onCancel()` | Власник чернетки й помилок профілю; скасування зі змінами потребує підтвердження |
| `ProfileForm` | `draft`, `errors`, `onChange(field, value)`, `onSubmit()`, `onCancel()` | Повністю керована; `noValidate`, помилки біля полів |

## Хуки, контекст і ефект

- `useTrainings()` читає `TrainingsContext` і повідомляє про помилку поза провайдером. Провайдер охоплює всі маршрути, тому створений чи змінений запис видно після переходу між сторінками.
- `useTrainingFilters(items)` читає й записує `q`, `type`, `sort`, `upcoming` через `useSearchParams`; власних `useState` не має. Текстовий пошук оновлює адресу з `replace`; сортування за датою за замовчуванням в адресу не записується. `visible` — новий масив після `filter` і `sort`, тому колекція не змінюється.
- `SelectedTrainerProvider` зберігає останній вибір тренера; `useSelectedTrainer()` повертає `{ selectedUsername, selectTrainer, clearSelection }`.
- `ProfileProvider` охоплює всі маршрути й стоїть над `TrainingsProvider`, який від нього залежить.
- Ефект у `NewTrainingPage` встановлює `document.title` за тренером з адреси й відновлює попередній заголовок під час очищення.

## Переходи

- Меню й підменю — `NavLink`; переходи до деталей, редагування, профілю, тренерів — `Link`.
- «Choose» на `/trainers` → вибір у контексті та `navigate('/trainings/new?trainer=<username>')`; без параметра `/trainings/new` показує пояснення й посилання на `/trainers`, так само порожній список тренувань веде на `/trainers`.
- Успішне збереження профілю → `/profile` з повідомленням; «Cancel» у формі профілю → підтвердження за наявності змін, потім `/profile`.
- Успішне створення → `/trainings/:id`; успішне редагування → деталі того самого запису.
- «Cancel» у формі тренування → підтвердження за наявності змін, потім список (створення) або деталі (редагування).
- «Delete» → `window.confirm` з назвою й датою; зі сторінки деталей після видалення — перехід до `/trainings`.
- Відкриття адреси видаленого запису показує «Training not found».

## Рішення

1. **Колекція в окремому провайдері.** Список, деталі, створення й редагування працюють з одним джерелом, тому в Л 3.2 зміниться лише реалізація операцій провайдера, а не сторінки.
2. **Правила поза компонентами.** `trainingRules.js` не залежить від React; ним користуються і форма, і операції колекції.
3. **Одна форма для двох режимів.** Створення й редагування мають однакові поля й повідомлення; режим лише вимикає поля, які не можна змінювати.
4. **Редагування лише назви.** Зміна тренера, дати чи тривалості потребує синхронізації із сервісом звітів, тому дату й тривалість показано вимкненими з поясненням, а тренера — текстом.
5. **Локальне видалення.** На бекенді видаляти може лише тренер; у Л 3.1 видалення демонструє повний цикл, після підключення API воно перейде до інтерфейсу тренера.
6. **Тренер має одного власника — адресу.** Вибір тренера лишається на `/trainers` (рішення Л 2.1); форма лише показує його, тому адреса й форма не розходяться.
7. **Тип визначається тренером.** Окремого поля типу немає: тип тренування дорівнює спеціалізації тренера, тому правило тривалості для Yoga і Stretching залежить від вибраного тренера.
8. **Сторінка окремо від форми.** Сторінки відповідають за сценарій, відсутні записи й операції, `TrainingDraft` — за чернетку й помилки, форма — лише за поля.
9. **Картка — посилання без вкладених інтерактивних елементів.** Посилання назви розтягнуте на картку, кнопки розташовані над ним.
10. **Профіль за тією самою схемою.** Правила в `profileRules.js`, чернетка й помилки в `ProfileEditor`, запис у `ProfileProvider`: у Л 3.2 зміниться лише `update`.
