# Компонентна архітектура — Web Gym Application

Доповнює [`project-plan.md`](project-plan.md). Дані локальні (`src/data/`), у форматі DTO бекенду. Маршрутизації поки немає: обидві сторінки виводяться одна за одною на одній сторінці браузера, переходи між секціями виконуються якорями.

## Ієрархія

```
App
└─ SelectedTrainerProvider (selectedUsername)
   └─ AppLayout (title, subtitle, links, status, children)
      ├─ header
      │  ├─ h1, p (title, subtitle)
      │  ├─ Navigation (links)
      │  └─ SelectedTrainerStatus            ← споживач контексту
      ├─ main
      │  ├─ HomePage                          ← useTrainingFilters
      │  │  ├─ Section id="about" (опис)
      │  │  └─ Section id="trainings" (тренування)
      │  │     ├─ TrainingFilters (query, onlyUpcoming, callbacks)
      │  │     ├─ повідомлення (якщо немає збігів)
      │  │     └─ TrainingList (items)
      │  │        ├─ TrainingCard (training)  ← локальний стан expanded
      │  │        │  ├─ TrainingTypeBadge (type, className)
      │  │        │  ├─ TrainingStatus (date)
      │  │        │  └─ Button (деталі)
      │  │        └─ повідомлення (якщо список порожній)
      │  └─ NewTrainingPage                   ← споживач контексту, ефект заголовка
      │     └─ Section id="new-training" (нове тренування)
      │        ├─ повідомлення (якщо тренерів немає)
      │        ├─ TrainerList (items, selectedUsername, onSelect)
      │        │  └─ TrainerCard (trainer, selected, onSelect)
      │        │     ├─ TrainingTypeBadge (type)
      │        │     └─ Button (вибір)
      │        ├─ повідомлення (якщо тренера не вибрано)
      │        └─ TrainingDraft key=username (trainer, onCancel)  ← стан draft
      │           ├─ TrainingForm (trainer, draft, onChange, onClear, onCancel)
      │           │  ├─ FormField (×3)
      │           │  └─ Button (очищення, скасування вибору, надсилання — вимкнено)
      │           └─ TrainingDraftSummary (trainer, draft)
      └─ footer
```

Каталоги: `components/layout` — оболонка, `components/ui` — спільні елементи без предметної логіки, `components/trainings` і `components/trainers` — предметні компоненти, `pages` — поєднання даних і компонентів, `data` — локальні дані, `context` — контекст вибору тренера, `hooks` — власні хуки. Стилі компонента лежать поруч із ним (`Button.css`, `TrainingDraft.css` тощо) і імпортуються в його файлі; в `src/index.css` залишено лише глобальні правила: скидання, секції, сітку карток, службові підписи й видимий фокус.

## Карта стану

| Значення | Початкове | Власник | Споживачі | Скидання |
|---|---|---|---|---|
| `expanded` | `false` | `TrainingCard` (кожен екземпляр) | ця картка | перезавантаження |
| `query`, `onlyUpcoming` | `''`, `false` | `HomePage` через `useTrainingFilters` | `TrainingFilters` | «Reset filters» |
| `visible` | — | обчислюється в `useTrainingFilters` | `TrainingList`, лічильник «shown» | — |
| `selectedUsername` | `null` | `SelectedTrainerProvider` | `SelectedTrainerStatus`, `NewTrainingPage` → `TrainerList`, `TrainingDraft` | «Cancel selection» |
| `selectedTrainer` | — | обчислюється в `NewTrainingPage` за `username` | `TrainingDraft`, `TrainingForm`, `TrainingDraftSummary` | — |
| `draft` `{ trainingName, trainingDate, trainingDuration }` | порожні рядки | `TrainingDraft` | `TrainingForm`, `TrainingDraftSummary` | «Clear fields»; новий тренер — новий `key` |

Усі значення існують лише в пам'яті: після перезавантаження сторінки вони повертаються до початкових.

## Контракти

| Компонент | Props | Домовленість |
|---|---|---|
| `AppLayout` | `title`, `subtitle`, `links`, `status`, `children` | Одна оболонка з `header`, одним `main` і `footer`; `status` — довільний вузол у `header` |
| `Navigation` | `links` | Масив `{ href, label }`; посилання лише на наявні секції |
| `Section` | `id`, `title`, `children` | `id` унікальний, використовується як якір |
| `FormField` | `id`, `label`, `hint`, `children` | Вкладене поле має той самий `id`; підказка — `${id}-hint` |
| `Button` | `children`, `type`, `variant`, `disabled`, `onClick`, `aria-*` | `type` за замовчуванням `button`; `variant`: `primary` або `secondary`; інші атрибути передаються в `<button>` |
| `TrainingList` | `items` | Масив тренувань; порожній допустимий; `key` = `id` |
| `TrainingCard` | `training` | Запис списку спортсмена (`trainerUsername`); розгортання — власний стан |
| `TrainingFilters` | `query`, `onQueryChange(value)`, `onlyUpcoming`, `onOnlyUpcomingChange(checked)`, `onReset()` | Керовані поля; значення зберігає сторінка |
| `TrainingTypeBadge` | `type`, `className` | `{ id, name }`; невідомий тип — нейтральний колір |
| `TrainingStatus` | `date` | `YYYY-MM-DD`, порівнюється з поточною місцевою датою |
| `TrainerList` | `items`, `selectedUsername`, `onSelect(username)` | Порожній допустимий; `key` = `username`; лише передає вибір карткам |
| `TrainerCard` | `trainer`, `selected`, `onSelect(username)` | Повідомляє про вибір угору, сама вибір не зберігає |
| `TrainingDraft` | `trainer`, `onCancel()` | Власник чернетки; на сторінці отримує `key={trainer.username}` |
| `TrainingForm` | `trainer`, `draft`, `onChange(field, value)`, `onClear()`, `onCancel()` | Повністю керована; надсилання вимкнене до Л 3.1 |
| `TrainingDraftSummary` | `trainer`, `draft` | Лише відображає поточну чернетку |

## Хуки, контекст і ефект

- `useTrainingFilters(items)` повертає `{ query, setQuery, onlyUpcoming, setOnlyUpcoming, visible, reset }`. Вхідний масив не змінюється, `visible` обчислюється під час кожного відображення.
- `SelectedTrainerProvider` охоплює `AppLayout`, тому вибір доступний і в `header`, і в `main`. `useSelectedTrainer()` повертає `{ selectedUsername, selectTrainer, clearSelection }`; поза провайдером хук кидає помилку.
- Ефект у `NewTrainingPage` встановлює `document.title` за вибраним тренером. Залежність — `selectedUsername`; очищення відновлює попередній заголовок. У StrictMode React двічі виконує ефект і очищення, і результат однаковий.

## Правила сценарію

- Вибраний тренер позначається на картці, у формі, у `header` і в заголовку вкладки.
- Повторний вибір того самого тренера чернетку не змінює. Вибір іншого тренера або скасування вибору скидає чернетку; про це повідомляє підпис форми.
- «Clear fields» очищає лише поля, вибір тренера залишається.
- Фільтри не впливають на вибір і чернетку.
- Тип тренування визначається спеціалізацією тренера і показується в підсумку.

## Рішення

1. **`TrainingTypeBadge` — спільне подання типу.** Спеціалізація тренера — це той самий тип тренування, тому колір і підпис визначено в одному компоненті.
2. **Дані імпортують лише сторінки.** Списки, картки й форма отримують записи через props. Контекст зберігає лише `username`, тому не залежить від джерела даних, і в Л 3.2 зміниться лише рівень сторінок.
3. **Сторінка окремо від форми.** `NewTrainingPage` відповідає за сценарій, `TrainingDraft` — за стан чернетки, `TrainingForm` — лише за поля.
4. **Контекст лише для вибору тренера.** Він потрібен у двох гілках (`header` і `NewTrainingPage`). Фільтри, розгортання карток і чернетка мають одного споживача, тому залишаються локальними. Після підключення API та входу через JWT (Л 3.2) так само через контекст передаватиметься поточний користувач.
