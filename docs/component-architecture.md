# Компонентна архітектура — Web Gym Application

Доповнює [`project-plan.md`](project-plan.md). Дані надають сервіси (`src/services/`) з одним контрактом для mock-джерела й REST API; провайдери тримають знімки отриманих даних, сторінки обирають стан інтерфейсу, форми відповідають за поля. Сторінки обирає React Router за адресою; карта адрес, параметрів, правила полів і контракт сервісів — у плані.

## Схема залежностей

```
Сторінки та форми
  ↓
AuthProvider · ProfileProvider · TrainingsProvider · useQuery
  ↓
services/index.js   ← єдина точка вибору реалізації (VITE_DATA_SOURCE)
  ↓
mock-адаптери                     API-адаптери
  ↓                                 ↓
localStorage (gymapp.mock.db)     fetch → REST API (VITE_API_BASE_URL)
```

Межі відповідальності:

- **Форми** відповідають за поля, помилки й стан надсилання; не знають про URL, HTTP і сховище.
- **Сторінки** відповідають за параметри маршруту, вибір стану (завантаження, помилка, дані) і перехід після успіху.
- **Провайдери** тримають знімок даних і повідомлення та виконують операції з поверненням `{ ok, ... }`.
- **Сервіси** читають і записують дані, перетворюють формати й відхиляють лише `ServiceError`.
- **`domain/`** містить правила й нормалізацію та не залежить від React чи мережі.

## Дерево маршрутів

```
BrowserRouter (main.jsx)
└─ App
   └─ AuthProvider (session, notice)
      ├─ Route: AppLayout (guestLinks)                   ← гостьова гілка
      │  ├─ /login                  LoginPage            ← login; useAuthForm → LoginForm
      │  └─ /register               RegisterPage         ← register, login; useAuthForm → RegistrationForm
      └─ Route: ProtectedLayout (links, trainerLinks)     ← без сесії: Navigate /login (state.from); меню за роллю
         └─ ProfileProvider key={username} (профіль, notice)
            └─ TrainingsProvider (знімок тренувань, notice)
               └─ SelectedTrainerProvider (selectedUsername)
                  └─ AppLayout (title, subtitle, links, status)
                     ├─ header: Navigation (NavLink), SelectedTrainerStatus, UserStatus
                     ├─ main: Outlet
                     │  ├─ /                      HomePage
                     │  ├─ /trainings             TrainingsLayout (підменю, Notice, Outlet)  ← повідомлення операції
                     │  │  ├─ index               TrainingsPage                ← items, remove, canDelete; useTrainingFilters (URL)
                     │  │  │                      └─ LoadState, TrainingFilters, TrainingList → TrainingCard
                     │  │  └─ :trainingId         TrainingDetailsPage          ← useQuery(fetchById), remove, canDelete
                     │  ├─ TraineeOnly                                          ← роль ≠ TRAINEE: Navigate /
                     │  │  ├─ /trainings/new?trainer=  NewTrainingPage         ← профіль, create; trainer з URL, ефект заголовка
                     │  │  │                      └─ TrainingDraft mode="create" → TrainingForm, TrainingDraftSummary
                     │  │  ├─ /trainings/:trainingId/edit  EditTrainingPage    ← useQuery(fetchById), update
                     │  │  │                      └─ TrainingDraft mode="edit" → TrainingForm, TrainingDraftSummary
                     │  │  ├─ /trainers           TrainersPage                 ← профіль, setTrainers, useQuery(fetchNotAssignedTrainers)
                     │  │  │                      ├─ TrainerList → TrainerCard (призначені: «Choose», «Remove»)
                     │  │  │                      └─ TrainerList → TrainerCard (непризначені: «Add»)
                     │  │  └─ /profile/edit       ProfilePage editing          ← update; → ProfileEditor → ProfileForm, ProfileDetails
                     │  ├─ /profile               ProfilePage                  ← profile, notice; → ProfileDetails (за роллю)
                     │  ├─ /profile/password      ChangePasswordPage           ← changePassword; useAuthForm → ChangePasswordForm → PasswordInput
                     │  └─ *                      NotFoundPage
                     └─ footer
```

Каталоги: `components/layout` — оболонка, захищена гілка й підменю, `components/ui` — спільні елементи без предметної логіки, `components/auth` (форми входу, реєстрації й зміни пароля), `components/trainings`, `components/trainers`, `components/profile` — предметні компоненти, `pages` — сторінки маршрутів, `services` — контракт і реалізації джерел даних (`mock/`, `api/`), `data` — початкові дані mock-джерела й довідник типів для фільтра, `domain` — правила тренування, профілю й автентифікації, відбір списку й поточна дата, `context` — контексти, `hooks` — власні хуки, `test` — спільні засоби тестів. Стилі компонента лежать поруч із ним; в `src/index.css` — глобальні правила і класи, спільні для кількох сторінок (зокрема `.form-error`).

## Джерела стану

| Значення | Де зберігається | Після перезавантаження |
|---|---|---|
| Токен сесії | `sessionStorage` (`gymapp.token`) | зберігається до `exp` і до закриття вкладки |
| Сесія `session` (`username`, `role`, `expiresAt`) | `AuthProvider`, початкове значення розбирається з токена | відновлюється з токена |
| Повідомлення про вихід чи закінчення сесії | `AuthProvider` | скидається |
| Дані mock-джерела (користувачі, спортсмени, тренери, тренування) | `localStorage` (`gymapp.mock.db`) | зберігаються; `gymMock.reset()` повертає початкові |
| Керування mock (затримка, наступна відмова) | `sessionStorage` (`gymapp.mock.control`) | зберігається до закриття вкладки |
| Знімок тренувань `{ status, items, error }` і `notice` | `TrainingsProvider` | завантажується з джерела |
| Знімок профілю `{ status, profile, error }` і `notice` | `ProfileProvider` | завантажується з джерела |
| Одне тренування, непризначені тренери | `useQuery` у сторінці | читається під час відкриття |
| Відкрита сторінка, `trainingId`, `state.from` | шлях URL, стан навігації | шлях відновлюється з адреси |
| Пошук `q`, тип `type`, сортування `sort`, «лише майбутні» `upcoming` | query parameters | відновлюються з адреси |
| Тренер нового тренування | query parameter `trainer` | визначається з адреси |
| `visible`, помилки форми | обчислюються | — |
| Останній явний вибір тренера `selectedUsername` | `SelectedTrainerProvider` | скидається |
| `expanded` картки | `TrainingCard` | скидається |
| Чернетка, ознаки `submitted`, `submitting`, `submitError`, серверні помилки полів | `TrainingDraft`, `ProfileEditor`, `useAuthForm` | скидаються; також при виході зі сторінки й зміні `key` |
| `deletingId`, помилка видалення | `TrainingsPage`; `deleting` і помилка — `TrainingDetailsPage` | скидаються |

Джерело, знімок колекції та чернетка мають різний життєвий цикл: джерело переживає перезавантаження (`localStorage` або сервер), знімок завантажується заново під час монтування провайдера, чернетка живе, поки відкрита форма.

## Стани читання

- Провайдери (`TrainingsProvider`, `ProfileProvider`) тримають `status`: `loading`, `success` або `error`. Читання виконує ефект із `AbortController`; результат записується у стан, крім скасованого запиту, а очищення ефекту скасовує незавершений запит.
- `retry()` викликається в обробнику події: він ставить `loading` і збільшує лічильник спроб, тому в ефекті немає синхронного `setState`.
- Помилка читання ніколи не стає порожнім списком: `error` відображає `LoadState` з кнопкою «Retry», а порожня колекція — окремий стан «You have no trainings yet.». Ще один стан — «No trainings match the filters.» (колекція не порожня, фільтри нічого не знайшли). Ці три стани не змішуються.
- `useQuery(key, queryFn)` читає окремий ресурс (тренування за `id`, непризначені тренери). Функція зберігається в `ref`, ефект залежить від `key` і `attempt`. Результат зберігається разом із `key` і `attempt`, тому якщо вони не збігаються з поточними, хук повертає `loading`: відповідь на застарілий запит не з'являється під новою адресою, навіть якщо адаптер проігнорував `signal`.
- Деталі й редактор щоразу читають запис через `getById` під час відкриття, тому після збереження назви сторінка деталей показує підтверджене значення.

## Операції

`useTrainings()` повертає `{ status, error, items, retry, fetchById, create, update, remove, canDelete, notice, clearNotice }`. `items` — записи у форматі списку (`id`, `name`, `date`, `type`, `duration`, `trainerUsername` для спортсмена або `traineeUsername` для тренера).

| Операція | Вхід | Результат |
|---|---|---|
| `create(values)` | `trainerUsername`, `name`, `date`, `duration` | `{ ok: true, training }` — `TrainingDetails` з новим `id`; або `{ ok: false, message, errors }` |
| `update(id, values)` | `name` | `{ ok: true, training }` зі зміненою назвою; інші поля не змінюються; або `{ ok: false, message, errors }` |
| `remove(training)` | запис | `{ ok: true }` або `{ ok: false, message, errors }`; запис лишається в списку |
| `fetchById(id, options)` | `id`, `{ signal }` | `Promise<TrainingDetails>`, відхиляється `ServiceError` |

Порядок кожної операції запису: клієнтська перевірка (`validateTraining`) → виклик сервісу з нормалізованим входом (`toTrainingInput`) → **лише після підтвердження** незмінне оновлення `items` (`[...items, record]`, `map`, `filter`) і `notice`. У разі відмови знімок не змінюється, а результат повертається формі як `toFailure(error)`: `message` — загальна помилка, `errors` — помилки полів із відповіді сервера.

`canDelete` обчислюється як `trainingService.canDelete(session)`: у mock-режимі `true`, в API-режимі — лише для ролі `TRAINER`. Без права видалення кнопки «Delete» немає на списку й на сторінці деталей.

Сервіси вибирають запит за роллю з сесії: `getAll` і `profileService.get` для тренера читають `/trainers/{username}…`, тому елемент списку має `traineeUsername` замість `trainerUsername`, а профіль — спеціалізацію й спортсменів. Інтерфейс (`TrainingCard`, `ProfileDetails`) лише обирає підпис за наявним полем і роллю й не знає про адреси.

`useProfile()` повертає `{ status, error, profile, retry, update, setTrainers, fetchNotAssignedTrainers, notice, clearNotice }`. `update(values)` виконує `validateProfile`, надсилає `toProfileInput(values)`, а в знімок записує профіль, повернений джерелом, і встановлює `notice`. `setTrainers(usernames)` зберігає список тренерів спортсмена, а в знімок записує повернений список; результат — `{ ok }` або `{ ok: false, message }`.

`useAuth()` повертає `{ session, login, register, changePassword, logout, notice, clearNotice }`. `login(values)` перевіряє поля (`validateLogin`), викликає `authService.login`, розбирає токен у сесію (некоректний токен дає помилку `UNAUTHORIZED`), зберігає токен і повертає `{ ok, session }`. `register(values)` перевіряє поля й повертає `{ ok, credentials }`. `changePassword(values)` перевіряє поля (`validatePasswordChange`), викликає `authService.changePassword` і повертає `{ ok }` або `{ ok: false, message, errors }`; невірний старий пароль (401) не завершує сеанс. `logout()` викликає `authService.logout()` з ігноруванням помилки, очищає токен і сесію та встановлює повідомлення «You have signed out.».

## Валідація й подання форм

- `validateTraining(values, { trainers, mode })` у `domain/trainingRules.js` — єдине джерело правил для створення й редагування; у режимі `edit` перевіряється лише `name`. `validateProfile(values)` у `domain/profileRules.js` — правила профілю; `validateLogin` і `validateRegistration` у `domain/authRules.js` (реєстрація повторно використовує правила профілю).
- `validatePasswordChange(values)` у `domain/authRules.js` — правила зміни пароля (старий обов'язковий, новий ≥ 10 символів і відмінний від старого, підтвердження збігається).
- Тренер у формі тренування не редагується, тому поля вибору немає; правило `trainerUsername` лишається у валідаторі й у `create` як захист від невідомого `?trainer`.
- Форми (`TrainingDraft`, `ProfileEditor`, `useAuthForm`) працюють за однією схемою: помилки з'являються після першої спроби надсилання й перераховуються під час введення; з клієнтськими помилками запит не надсилається.
- Під час запиту (`submitting`) кнопки «Save», «Cancel», «Clear» вимкнені, поля лишаються доступними: повторне натискання не створює другий запис, а скасування не може перебити навігацію після успіху.
- У разі відмови введення лишається, загальна помилка показується над формою (`submitError`, `role="alert"`), а `fieldErrors` сервера — біля відповідних полів; зміна поля очищає серверну помилку.
- Перехід і повідомлення про успіх виконуються лише після підтвердження від джерела.
- Поле з помилкою має `aria-invalid="true"` і `aria-describedby` на підказку та текст помилки (`describedBy`); браузерна перевірка вимкнена (`noValidate`).

## Контракти компонентів

| Компонент | Props | Домовленість |
|---|---|---|
| `AppLayout` | `title`, `subtitle`, `links`, `status`, `children` | Значення `title` і `subtitle` за замовчуванням; вміст — `children ?? <Outlet/>` |
| `ProtectedLayout` | `links`, `trainerLinks` | Без сесії перенаправляє на `/login` зі `state.from`; інакше підключає провайдери даних (`key` — username) і показує меню за роллю; `SelectedTrainerStatus` лише для спортсмена |
| `TraineeOnly` | — | Layout-маршрут: для ролі, відмінної від `TRAINEE`, `Navigate` на `/`; інакше `Outlet` |
| `UserStatus` | — | «Signed in as @username (role) · data: mock/api · Sign out»; після виходу перехід на `/login` |
| `Navigation` | `links` | Масив `{ to, label }`; `NavLink`, для `/` — `end` |
| `TrainingsLayout` | — | Підменю, `Notice` з повідомленням операції, `Outlet` |
| `LoadState` | `status`, `error`, `label`, `onRetry()` | `loading` — «Loading …» з `role="status"`; `error` — блок із текстом помилки (`role="alert"`) і «Retry»; інакше нічого |
| `Notice` | `message`, `variant`, `onClose()` | `variant`: `success` (за замовчуванням) або `error` (`role="alert"`, червоне тло); без `message` нічого не відображає |
| `Section` | `id`, `title`, `children` | `id` унікальний на сторінці |
| `FormField` | `id`, `label`, `hint`, `error`, `children` | Вкладене поле має той самий `id`; підказка — `${id}-hint`, помилка — `${id}-error` |
| `Button` | `children`, `type`, `variant`, `disabled`, `onClick`, `aria-*` | `type` за замовчуванням `button`; `variant`: `primary`, `secondary`, `danger` |
| `ButtonLink` | `to`, `variant`, `children` | `Link` з виглядом кнопки для переходів-дій |
| `TrainingList` | `items`, `deletingId`, `onDelete(training)` | Порожній масив допустимий; `key` = `id`; `deletingId` вимикає кнопку відповідної картки |
| `TrainingCard` | `training`, `deleting`, `onDelete(training)` | Для спортсмена показує «Trainer: @…», для тренера — «Trainee: @…»; посилання в назві розтягнуте на картку; кнопка «Delete» показує «Deleting…» і вимкнена під час видалення; без `onDelete` кнопки немає |
| `TrainingFilters` | `filters` | Об'єкт, який повертає `useTrainingFilters`; поля керовані |
| `TrainingTypeBadge` | `type`, `className` | `{ id, name }`; невідомий тип — нейтральний колір |
| `TrainingStatus` | `date` | `YYYY-MM-DD`, порівнюється з поточною місцевою датою |
| `TrainerList` | `items`, `selectedUsername`, `onSelect(username)`, `onAdd(trainer)`, `onRemove(trainer)`, `busy`, `emptyMessage` | Без обробників — список лише для перегляду; `busy` вимикає кнопки під час збереження |
| `TrainerCard` | `trainer`, `selected`, `onSelect(username)`, `onAdd(trainer)`, `onRemove(trainer)`, `busy` | Кнопки «Choose», «Add», «Remove» з'являються лише за наявності відповідного обробника; рішення й підтвердження — на сторінці |
| `TrainingDraft` | `mode`, `initialValues`, `trainers`, `onSubmit(values)`, `onCancel()` | Власник чернетки, помилок і стану надсилання; `onSubmit` повертає `Promise<{ ok, message, errors }>`; скасування зі змінами потребує підтвердження |
| `TrainingForm` | `mode`, `values`, `errors`, `submitting`, `submitError`, `onChange(field, value)`, `onSubmit()`, `onClear()`, `onCancel()` | Повністю керована; у режимі `edit` активне лише поле назви; кнопка показує «Saving…» |
| `TrainingDraftSummary` | `trainer`, `draft` | Лише відображає чернетку |
| `ProfileDetails` | `profile` | Відображає запис профілю або чернетку; для тренера — спеціалізацію й спортсменів |
| `ProfileEditor` | `profile`, `onSave(values)`, `onCancel()` | Власник чернетки, помилок і стану надсилання профілю; `onSave` повертає `Promise` з результатом |
| `ProfileForm` | `draft`, `errors`, `submitting`, `submitError`, `onChange(field, value)`, `onSubmit()`, `onCancel()` | Повністю керована; `noValidate`, помилки біля полів |
| `LoginForm` | `values`, `errors`, `submitting`, `submitError`, `onChange(field, value)`, `onSubmit()` | Керована форма входу; кнопка вимкнена під час запиту |
| `ChangePasswordForm` | `values`, `errors`, `submitting`, `submitError`, `onChange(field, value)`, `onSubmit()`, `onCancel()` | Керована форма зміни пароля з трьома полями `PasswordInput`; «Cancel» повертає в профіль |
| `PasswordInput` | `label`, `...inputProps` | Поле пароля з кнопкою «Show/Hide»; кнопка має `aria-label` `Show/Hide <label>` і `aria-controls`; використовується у входу й зміні пароля |
| `RegistrationForm` | `values`, `errors`, `submitting`, `submitError`, `onChange(field, value)`, `onSubmit()` | Керована форма реєстрації спортсмена |

## Хуки, контекст і ефекти

- `useAuth()`, `useProfile()`, `useTrainings()` читають свої контексти й повідомляють про помилку поза провайдером.
- `useAuthForm(initialValues, validate, submit)` — спільний власник стану форм входу й реєстрації: повертає `{ values, errors, submitting, submitError, onChange, onSubmit }`.
- `useQuery(key, queryFn)` повертає `{ status, data, error, retry }` і захищає від застарілої відповіді (див. «Стани читання»).
- `useTrainingFilters(items)` читає й записує `q`, `type`, `sort`, `upcoming` через `useSearchParams`; власних `useState` не має. Текстовий пошук оновлює адресу з `replace`; сортування за датою за замовчуванням в адресу не записується. `visible` обчислює чиста функція `filterTrainings` (`domain/trainingFilters.js`) новим масивом, тому колекція не змінюється.
- `useMountedRef()` повертає `ref`, що дорівнює `true`, поки сторінка відкрита; сторінки створення, редагування й деталей перевіряють його перед переходом після відповіді.
- `SelectedTrainerProvider` зберігає останній вибір тренера; `useSelectedTrainer()` повертає `{ selectedUsername, selectTrainer, clearSelection }`.
- `AuthProvider` охоплює всі маршрути. Ефект 1 реєструє обробник `onUnauthorized` (скидає сесію з повідомленням «Your session has expired. Sign in again.»), ефект 2 ставить таймер на `expiresAt`. `TrainingsProvider` використовує сесію (право видалення) і профіль (тренери для перевірки створення), тому стоїть під `ProfileProvider`.
- Ефект у `NewTrainingPage` встановлює `document.title` за тренером з адреси й відновлює попередній заголовок під час очищення.

## Переходи

- Меню й підменю — `NavLink`; переходи до деталей, редагування, профілю, тренерів — `Link`.
- Відкриття захищеної адреси без сесії → `/login` зі `state.from`; після входу → `navigate(from, { replace: true })`, за відсутності — `/`. Вхід, коли сесія вже є, одразу веде на `from`.
- «Continue to my account» після реєстрації → `login(credentials)` і `/`; помилку входу показано над карткою з обліковими даними.
- «Sign out» → `/login` з повідомленням «You have signed out.».
- «Change password» на `/profile` → `/profile/password`; після успіху `/profile` з повідомленням «Your password was changed.», «Cancel» → `/profile`.
- «Add» і «Remove» на `/trainers` → `setTrainers`; «Remove» спершу запитує підтвердження, вибраний тренер, якого вилучили, скидається, перелік доступних тренерів читається повторно. Останнього тренера вилучити не можна: бекенд вимагає непорожній список, тому кнопки немає.
- Сторінки лише для спортсмена за адресою тренера → `/` (`TraineeOnly`).
- «Choose» на `/trainers` → вибір у контексті та `navigate('/trainings/new?trainer=<username>')`; без параметра `/trainings/new` показує пояснення й посилання на `/trainers`, так само порожній список тренувань веде на `/trainers`.
- Успішне збереження профілю → `/profile` з повідомленням; «Cancel» у формі профілю → підтвердження за наявності змін, потім `/profile`.
- Успішне створення → `/trainings/:id`; успішне редагування → деталі того самого запису.
- «Cancel» у формі тренування → підтвердження за наявності змін, потім список (створення) або деталі (редагування).
- «Delete» → `window.confirm` з назвою й датою; зі сторінки деталей після підтвердженого видалення — перехід до `/trainings`, у разі відмови запис лишається, а повідомлення показано на сторінці.
- Відкриття адреси неіснуючого запису показує «Training not found».
- Якщо під час збереження чи видалення користувач перейшов в інший розділ, перехід після відповіді не виконується: операція не відкочується, провайдер оновлює знімок і показує повідомлення.

## Синхронізація та її межі

- Список оновлюється лише значенням, яке повернуло джерело: створеним чи оновленим записом або підтвердженим видаленням.
- Деталі й редактор читають запис через `getById` під час відкриття; кешу деталей немає.
- Дані спортсмена в деталях тренування джерело підставляє під час читання, тому зміна профілю видна під час наступного відкриття.
- Знімок списку не оновлюється сам, якщо дані змінилися в іншій вкладці чи в іншого користувача: допомагає «Retry» або перезавантаження. Конфлікти паралельного редагування не обробляються.

## Тестування

Команди: `npm run test` (спостереження), `npm run test:run` (одноразовий запуск). Середовище — Vitest + jsdom, React Testing Library, user-event, jest-dom; налаштування в `vite.config.js` і `src/test/setup.js` (очищення розмітки, сховищ, таймерів і підмін після кожного тесту).

| Рівень | Файли | Що перевіряється |
|---|---|---|
| Логіка | `trainingRules`, `profileRules`, `authRules`, `trainingFilters`, `session` | межові значення, зв'язок тривалості з типом, правила зміни пароля, нормалізація, відбір і сортування без зміни колекції, розбір і строк токена |
| Адаптери | `api/http`, `mock/mockControl`, `mock/mockProfileService` | статуси → коди `ServiceError`, `fieldErrors`, 204, порожнє й нерозбірне тіло (`readBody`), мережа, 401 і `keepSession`; затримка, відмова й скасування в mock; `setTrainers` (порожній список, невідомий тренер) |
| Компонент | `TrainingDraft` | введення, некоректне подання, очікування з блокуванням, відмова без втрати чернетки, режим `edit`, скасування |
| Інтеграція | `App.integration` | справжні `App`, провайдери й маршрути; доступ, loading → error → Retry, empty, відсутність збігів, створення за повернутим `id`, зміна назви, видалення, невідомі запис і адреса, вихід зі сторінки під час збереження |

- Межа підміни — модуль `services/index.js` (`vi.mock`); сесія задається тестовим токеном (`makeToken`) у `sessionStorage`, очікування — керованою `Promise` (`deferred`), дата — `vi.setSystemTime`.
- Помічник відповіді в `http.test.js` має і `json()`, і `text()`, бо `readBody` читає тіло через `text()`.
- Інтерфейс тренера й зміна пароля перевірені в mock-режимі вручну; не перевіряються автоматично мережа, CORS і бекенд (ручний прохід в API-режимі: деталі тренування тренером, невірний старий пароль із збереженням сеансу, вхід тренером) та вигляд сторінок.

## Продуктивність

Взаємодія — введення «yoga» в пошук на `/trainings` (кожна літера змінює адресу й перераховує список). Вимірювання тимчасовою обгорткою `<Profiler id="TrainingList">` у dev-режимі, mock-джерело; `actualDuration` / `baseDuration`, мс:

| Обсяг | Монтування | Оновлення на літеру (y, o, g, a) |
|---|---|---|
| 8 записів | 11,3 / 8,6 | 20,3; 30,0; 7,6; 5,8 |
| 308 записів | 717,5 / 646,3 | 11,4; 6,3; 7,5; 7,1 |

Оновлення не зростає з обсягом: уже після першої літери список звужується, а різниця між вимірюваннями в межах шуму dev-режиму. Монтування 308 карток відбувається один раз і в реальних даних не трапляється. Тому `memo`, `useMemo` і `useCallback` не додано: вони не зменшили б помітної затримки, але ускладнили б код. За значного зростання обсягу доречніша серверна пагінація.

## Рішення

1. **Вибір реалізації в одному місці.** `services/index.js` обирає mock або API за `VITE_DATA_SOURCE`; сторінки, провайдери й форми не залежать від конкретного джерела, тому перехід між режимами не змінює інтерфейс.
2. **Помилки на межі сервісу.** Сервіси відхиляють лише `ServiceError` з кодом і `fieldErrors`; HTTP-статуси, `ErrorResponseDto` і збої сховища не виходять за межі адаптерів. Скасований запит не вважається помилкою.
3. **Перехід і повідомлення лише після підтвердження.** Провайдер змінює знімок тільки після відповіді джерела; у разі відмови введення й знімок лишаються, форма показує помилку.
4. **Права з ролі.** Кнопку видалення визначає `canDelete(session)`: на бекенді видаляти може лише тренер, тому в API-режимі спортсмен кнопки не бачить, а mock дозволяє видалення для демонстрації повного циклу.
5. **Токен у `sessionStorage`.** Сесія закінчується разом із вкладкою; на клієнті токен лише розбирається (`sub`, `role`, `exp`), підпис перевіряє сервер.
6. **Скидання даних між користувачами.** `ProfileProvider key={username}` створює провайдери заново під час зміни користувача, тому дані попереднього користувача не показуються.
7. **Колекція й чернетка окремо.** Знімок тримає провайдер, чернетка локальна для форми й не стає частиною сервісу.
8. **Правила поза компонентами.** `trainingRules.js`, `profileRules.js` і `authRules.js` не залежать від React; ними користуються і форми, і операції провайдерів.
9. **Одна форма для двох режимів.** Створення й редагування мають однакові поля й повідомлення; режим лише вимикає поля, які не можна змінювати.
10. **Редагування лише назви.** Зміна тренера, дати чи тривалості потребує синхронізації із сервісом звітів, тому дату й тривалість показано вимкненими з поясненням, а тренер видно в підсумку чернетки.
11. **Тренер має одного власника — адресу.** Вибір тренера лишається на `/trainers`; форма його не показує й не змінює, тренер видно в підсумку чернетки, тому адреса й форма не розходяться.
12. **Тип визначається тренером.** Окремого поля типу немає: тип тренування дорівнює спеціалізації тренера, тому правило тривалості для Yoga і Stretching залежить від вибраного тренера.
13. **Сторінка окремо від форми.** Сторінки відповідають за сценарій, відсутні записи й операції, форми — за чернетку, помилки й стан надсилання.
14. **Картка — посилання без вкладених інтерактивних елементів.** Посилання назви розтягнуте на картку, кнопки розташовані над ним.
15. **Ті самі компоненти для двох ролей.** Тренер користується списком, деталями й профілем спортсмена; різницю (адреса запиту, підпис у картці, поля профілю) визначають сервіси за роллю з сесії та дані елемента, а сторінки лише приховують дії, недоступні ролі. Сторінки лише для спортсмена закриває `TraineeOnly`, меню залежить від ролі.
16. **Перехід лише з відкритої сторінки.** Відповідь, що прийшла після виходу зі сторінки, не перекидає користувача назад; дефект відтворено інтеграційним тестом до виправлення.
17. **Без мемоізації.** Рішення ґрунтується на вимірюванні введення в пошук (розділ «Продуктивність»).
18. **Невірний пароль не завершує сеанс.** Бекенд відповідає 401 і на невірний старий пароль; запит зміни пароля виконується з `keepSession`, тому `onUnauthorized` не спрацьовує.
19. **Останній тренер лишається.** `PUT …/trainers` не приймає порожній список, тому інтерфейс не пропонує вилучити останнього тренера й пояснює це.
20. **Безпечне читання відповіді.** `readBody` у `api/http.js` читає тіло через `text()`: 204 і порожнє тіло дають `undefined`, нерозбірний JSON — `ServiceError` `SERVER`, тому відповідь без тіла (зміна пароля) не ламає адаптер.
21. **Пароль із кнопкою «Show/Hide».** `PasswordInput` спільний для входу й зміни пароля; перемикає тип поля `password`/`text` без змін у стані форми.
