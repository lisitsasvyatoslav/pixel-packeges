# pixel-grids-ui

Папка в монорепо: `packages/pixel-grids-ui/`.

React-компоненты: пиксельная анимация (корабль, инвейдеры, бластер), прогресс-бар на сетке — стиль Nothing Display.

## Использование

```tsx
import {
  GRID3_FILLED,
  PixelInvaders,
  SPACESHIP_6X6_FILLED,
} from 'pixel-grids-ui'

function App() {
  return (
    <PixelInvaders
      cellSize={12}
      spaceshipFilled={SPACESHIP_6X6_FILLED}
      invaderAliveFilled={GRID3_FILLED}
    />
  )
}
```

### `PixelInvaders`

Пиксельная анимация в духе Space Invaders: корабль, бластер, инвейдеры на широкой сетке.

### Пропсы (`PixelInvadersProps`)

| Проп | Тип | По умолчанию | Описание |
|------|-----|--------------|----------|
| `cellSize` | `number` | `12` | Размер одной ячейки в пикселях |
| `pixelColor` | `string` | `'#ADFF2F'` | Цвет включённых пикселей (корабль, инвейдеры, бластер) |
| `wideCols` | `number` | `127` | Ширина широкой сетки в колонках (число «пикселей» по горизонтали) |
| `spaceshipFilled` | `readonly [number, number][]` | — | Пиксели корабля слева, `[col, row]` 1-based (напр. `GRID1_FILLED`, `SPACESHIP_6X6_FILLED`) |
| `invaderAliveFilled` | `readonly [number, number][]` | — | Пиксели живого инвейдера (`GRID3_FILLED`, `INVADER_7COL_FILLED`, …); взрыв — внутренние GRID4/5 |
| `animationSpeed` | `number` | `1` | Множитель скорости анимации (корабль, бластер, инвейдеры, взрывы); диапазон ~0.1–10 |
| `className` | `string` | — | CSS-класс для корневого контейнера |

### `PixelProgressBar`

Горизонтальная полоса прогресса на пиксельной сетке (тот же визуал, что у `GridCanvas`). Слева от фронта — сплошной яркий `fillColor`; у кончика полоски — три уровня (полный, ~60% прозрачности, «почти не видно») и детерминированный глитч. Справа — тёмная дорожка. Режимы `loading` и обычный `value`.

```tsx
import { PixelProgressBar } from 'pixel-grids-ui'

<PixelProgressBar value={72} rows={4} cols={48} fillColor="#9aac7f" />
```

| Проп | Тип | По умолчанию | Описание |
|------|-----|--------------|----------|
| `value` | `number` | — | Заполнение **0–100** (слева направо по колонкам) |
| `rows` | `number` | — | Высота сетки в пикселях (строк) |
| `cols` | `number` | — | Ширина сетки в пикселях (колонок) |
| `cellSize` | `number` | `12` | Размер ячейки в px |
| `fillColor` | `string` | `'#9aac7f'` | Цвет «включённых» пикселей |
| `loading` | `boolean` | `false` | Режим загрузки: 0→100; сдвиг границы между рядами + тот же трёхуровневый глитч, что у статического бара |
| `loadingDuration` | `number` | `4000` | Длительность одного цикла 0→100 в мс |
| `loadingLoop` | `boolean` | `true` | Зацикливать анимацию загрузки |
| `tipGlitchTiers` | `boolean` | `true` | `true` — три уровня яркости и глитч у кончика; `false` — одна заливка / выкл (как раньше) |
| `className` | `string` | — | CSS-класс обёртки |
| `aria-label` | `string` | — | Подпись для доступности |

Корневой элемент: `role="progressbar"`, `aria-valuenow` / `min` / `max`, при `loading` — `aria-busy="true"`.

### Экспорт типов

- `PixelInvadersProps`, `PixelProgressBarProps`
- `WideInvader`, `WideInvaderState`, `WideGridState` — типы состояния анимации (для кастомных обёрток)

## Производительность

Широкая анимированная сетка: переиспользуется один буфер пикселей, на canvas перерисовываются только изменившиеся ячейки (`incremental` + `drawVersion`).

## Зависимости

- **peer:** `react` и `react-dom` >= 18
