# Компонентна архітектура — Web Gym Application

Доповнює [`project-plan.md`](project-plan.md). Дані локальні (`src/data/`), у форматі DTO бекенду. Маршрутизації та стану поки немає: обидві сторінки виводяться одна за одною на одній сторінці браузера, переходи між секціями виконуються якорями.

## Ієрархія

```
App
└─ AppLayout (title, subtitle, links, children)
   ├─ header
   │  ├─ h1, p (title, subtitle)
   │  └─ Navigation (links)
   ├─ main
   │  ├─ HomePage
   │  │  ├─ Section id="about" (опис)
   │  │  └─ Section id="trainings" (тренування)
   │  │     └─ TrainingList (items)
   │  │        ├─ TrainingCard (training) (для кожного запису)
   │  │        │  ├─ TrainingTypeBadge (type, className)
   │  │        │  └─ TrainingStatus (date)
   │  │        └─ повідомлення (якщо список порожній)
   │  └─ NewTrainingPage
   │     └─ Section id="new-training" (нове тренування)
   │        ├─ повідомлення (якщо тренерів немає)
   │        ├─ TrainerList (items)
   │        │  ├─ TrainerCard (trainer) (для кожного запису)
   │        │  │  └─ TrainingTypeBadge (type)
   │        │  └─ повідомлення (якщо список порожній)
   │        └─ TrainingForm (trainers)
   │           ├─ FormField (для кожного поля, ×4)
   │           └─ Button (кнопки)
   └─ footer
```

Каталоги: `components/layout` — оболонка, `components/ui` — спільні елементи без предметної логіки, `components/trainings` і `components/trainers` — предметні компоненти, `pages` — поєднання даних і компонентів, `data` — локальні дані.

## Контракти

| Компонент | Props | Домовленість |
|---|---|---|
| `AppLayout` | `title`, `subtitle`, `links`, `children` | Одна оболонка з `header`, одним `main` і `footer` |
| `Navigation` | `links` | Масив `{ href, label }`; посилання лише на наявні секції |
| `Section` | `id`, `title`, `children` | `id` унікальний, використовується як якір |
| `FormField` | `id`, `label`, `hint`, `children` | Вкладене поле має той самий `id`; підказка — `${id}-hint` |
| `Button` | `children`, `type`, `variant`, `disabled` | `type` за замовчуванням `button`; `variant`: `primary` або `secondary` |
| `TrainingList` | `items` | Масив тренувань; порожній допустимий; `key` = `id` |
| `TrainingCard` | `training` | Запис списку спортсмена (`trainerUsername`); не змінюється |
| `TrainingTypeBadge` | `type`, `className` | `{ id, name }`; невідомий тип — нейтральний колір; `className` задає вигляд |
| `TrainingStatus` | `date` | `YYYY-MM-DD`, порівнюється з поточною місцевою датою |
| `TrainerList` | `items` | Масив тренерів; порожній допустимий; `key` = `username` |
| `TrainerCard` | `trainer` | Запис у форматі `TrainerItemResponseDto` |
| `TrainingForm` | `trainers` | Непорожній масив тренерів; макет без збереження, логіка — у Л 3.1 |

`HomePage` і `NewTrainingPage` props не мають: кожна сторінка сама імпортує потрібні їй дані.

## Рішення

1. **`TrainingTypeBadge` — спільне подання типу.** Спеціалізація тренера — це той самий тип тренування, тому колір і підпис визначено в одному компоненті. Він використовується в заголовку картки тренування і в картці тренера, тож зміна типу застосовується всюди.
2. **Дані імпортують лише сторінки.** `HomePage` імпортує тренування, `NewTrainingPage` — тренерів. Списки, картки й форма отримують записи через props і не знають джерела, тому під час підключення API в Л 3.2 зміниться лише рівень сторінок.
3. **Сторінка окремо від форми.** `NewTrainingPage` відповідає за сценарій (наявність тренерів, порожній стан), а `TrainingForm` — лише за поля. Назву `TrainingForm` обрано так, щоб у Л 3.1 не довелося перейменовувати компонент.
