# Компонентна архітектура — Web Gym Application

Доповнює [`project-plan.md`](project-plan.md). Дані локальні (`src/data/`), у форматі DTO бекенду. Сторінки обирає React Router за адресою; карта адрес і параметрів — у розділі «Маршрути» плану.

## Дерево маршрутів

```
BrowserRouter (main.jsx)
└─ App
   └─ SelectedTrainerProvider (selectedUsername)
      └─ Route: AppLayout (title, subtitle, links, status)
         ├─ header: Navigation (NavLink), SelectedTrainerStatus   ← споживач контексту
         ├─ main: Outlet
         │  ├─ /                      HomePage
         │  ├─ /trainings             TrainingsLayout (підменю, Outlet)
         │  │  ├─ index               TrainingsPage                ← useTrainingFilters (query у URL)
         │  │  │                      └─ TrainingFilters, TrainingList → TrainingCard (уся картка — посилання на деталі)
         │  │  ├─ new?trainer=        NewTrainingPage              ← trainer з URL, ефект заголовка
         │  │  │                      └─ TrainingDraft key=username → TrainingForm, TrainingDraftSummary
         │  │  └─ :trainingId         TrainingDetailsPage          ← useParams; тренування, тренер, спортсмен, ButtonLink
         │  ├─ /trainers              TrainersPage                 ← споживач контексту, navigate
         │  │                         ├─ TrainerList → TrainerCard (призначені, з вибором)
         │  │                         └─ TrainerList → TrainerCard (непризначені, без кнопок)
         │  ├─ /profile               ProfilePage                  → ProfileDetails
         │  ├─ /profile/edit          ProfilePage editing          → ProfileEditor → ProfileForm, ProfileDetails
         │  └─ *                      NotFoundPage
         └─ footer
```

Каталоги: `components/layout` — оболонка й підменю, `components/ui` — спільні елементи без предметної логіки, `components/trainings`, `components/trainers`, `components/profile` — предметні компоненти, `pages` — сторінки маршрутів, `data` — локальні дані, `context` — контекст вибору тренера, `hooks` — власні хуки. Стилі компонента лежать поруч із ним; в `src/index.css` — глобальні правила (зокрема базовий стиль посилань) і класи, спільні для кількох сторінок (`details-card`, `details-grid`, `page-links`, `form-actions`, `checkbox-field`).

## Джерела стану

| Значення | Де зберігається | Після перезавантаження |
|---|---|---|
| Відкрита сторінка, `trainingId` | шлях URL | відновлюється з адреси |
| Пошук `q`, «лише майбутні» `upcoming` | query parameters | відновлюються з адреси |
| Тренер нового тренування | query parameter `trainer` | визначається з адреси |
| `visible` | обчислюється в `useTrainingFilters` | — |
| Останній явний вибір тренера `selectedUsername` | `SelectedTrainerProvider` у спільній оболонці | скидається |
| `expanded` картки | `TrainingCard` | скидається |
| Чернетка тренування | `TrainingDraft` | скидається; також при виході зі сторінки й зміні тренера (`key`) |
| Чернетка профілю | `ProfileEditor`, початкове значення — запис профілю | скидається; також при виході зі сторінки |

Останній вибір у контексті й тренер в адресі мають різні ролі: пряме посилання `/trainings/new?trainer=…` не залежить від того, чи вибирав користувач тренера раніше.

## Контракти

| Компонент | Props | Домовленість |
|---|---|---|
| `AppLayout` | `title`, `subtitle`, `links`, `status` | Маршрут компонування; дочірня сторінка виводиться в `Outlet` |
| `Navigation` | `links` | Масив `{ to, label }`; `NavLink`, для `/` — `end` |
| `TrainingsLayout` | — | Підменю розділу тренувань і `Outlet` |
| `Section` | `id`, `title`, `children` | `id` унікальний на сторінці |
| `FormField` | `id`, `label`, `hint`, `children` | Вкладене поле має той самий `id`; підказка — `${id}-hint` |
| `Button` | `children`, `type`, `variant`, `disabled`, `onClick`, `aria-*` | `type` за замовчуванням `button`; не використовується для переходів |
| `ButtonLink` | `to`, `variant`, `children` | `Link` з виглядом кнопки для переходів-дій; залишається елементом `<a>` |
| `TrainingList` | `items` | Масив тренувань; порожній допустимий; `key` = `id` |
| `TrainingCard` | `training` | Посилання в назві розтягнуте на всю картку (`::after`); кнопка розгортання лежить вище й працює окремо; розгортання — власний стан |
| `TrainingFilters` | `query`, `onQueryChange(value)`, `onlyUpcoming`, `onOnlyUpcomingChange(checked)`, `onReset()` | Керовані поля; значення бере сторінка з адреси |
| `TrainingTypeBadge` | `type`, `className` | `{ id, name }`; невідомий тип — нейтральний колір |
| `TrainingStatus` | `date` | `YYYY-MM-DD`, порівнюється з поточною місцевою датою |
| `TrainerList` | `items`, `selectedUsername`, `onSelect(username)` | Лише передає вибір карткам; без `onSelect` — список лише для перегляду |
| `TrainerCard` | `trainer`, `selected`, `onSelect(username)` | Повідомляє про вибір угору; кнопка показується лише за наявності `onSelect` |
| `TrainingDraft` | `trainer`, `onCancel()` | Власник чернетки; на сторінці отримує `key={trainer.username}` |
| `TrainingForm` | `trainer`, `draft`, `onChange(field, value)`, `onClear()`, `onCancel()` | Повністю керована; надсилання вимкнене до Л 3.1 |
| `TrainingDraftSummary` | `trainer`, `draft` | Лише відображає чернетку |
| `ProfileDetails` | `profile` | Відображає запис профілю або чернетку |
| `ProfileEditor` | `profile`, `onCancel()` | Власник чернетки профілю; початкове значення — `profile` |
| `ProfileForm` | `draft`, `onChange(field, value)`, `onCancel()` | Керована; збереження вимкнене до Л 3.1 |

## Хуки, контекст і ефект

- `useTrainingFilters(items)` зберігає контракт Л 2.1 (`query`, `setQuery`, `onlyUpcoming`, `setOnlyUpcoming`, `visible`, `reset`), але читає й записує значення через `useSearchParams`; власних `useState` не має. Текстовий пошук оновлює адресу з `replace`, щоб кожна літера не додавала запис до історії; прапорець і скидання додають звичайний запис.
- `SelectedTrainerProvider` охоплює маршрут оболонки, тому вибір переживає переходи між сторінками. `useSelectedTrainer()` повертає `{ selectedUsername, selectTrainer, clearSelection }`.
- Ефект у `NewTrainingPage` встановлює `document.title` за тренером з адреси; залежність — `trainerUsername`, очищення відновлює попередній заголовок.

## Переходи

- Меню й підменю — `NavLink` з ознакою активного пункту; переходи до деталей, профілю, тренерів — `Link`.
- «Choose» на `/trainers` → вибір у контексті та `navigate('/trainings/new?trainer=<username>')`.
- «Cancel selection» у формі тренування → очищення вибору та `navigate('/trainers')`.
- «Cancel» у формі профілю → `navigate('/profile')`; запис профілю не змінюється.
- Деталі тренування мають фіксоване посилання «Back to trainings» на `/trainings`; кнопка «Назад» браузера повертає до списку з попередніми фільтрами.
- Повідомлень про успішне збереження немає, бо збереження з'явиться в Л 3.1.

## Рішення

1. **`TrainingTypeBadge` — спільне подання типу.** Спеціалізація тренера — це той самий тип тренування.
2. **Дані імпортують лише сторінки.** Списки, картки й форми отримують записи через props, тому в Л 3.2 зміниться лише рівень сторінок.
3. **Сторінка окремо від форми.** Сторінки відповідають за сценарій і відсутні записи, `TrainingDraft` і `ProfileEditor` — за стан чернетки, форми — лише за поля.
4. **Контекст лише для останнього вибору тренера.** Тренер нового тренування й відкритий запис визначаються адресою; фільтри, розгортання карток і чернетки залишаються локальними або в URL.
5. **Профіль — одна сторінка на двох адресах.** `/profile` і `/profile/edit` використовують `ProfilePage`, режим визначається маршрутом, тому редагування має пряму адресу без окремої сторінки.
6. **Деталі тренування у форматі відповіді API.** `trainingDetails.js` повторює `TrainingDetails` з вкладеними `trainer` і `trainee`, а не склеює список із тренерами, тому в Л 3.2 зміниться лише джерело запису.
7. **Картка — посилання без вкладених інтерактивних елементів.** Обгортання всієї картки в `Link` зробило б кнопку «Show details» вкладеною в посилання, тому використано розтягнуте посилання назви.
8. **Редагування тренування відсутнє.** API не має `PUT /trainings/{id}`, тому роль редагування виконує профіль (`PUT /trainees/{username}`).
