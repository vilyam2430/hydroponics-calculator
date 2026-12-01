# Калькулятор гідропоніки (EC & pH)

Онлайн-версия: https://vilyam2430.github.io/hydroponics-calculator/

## Что внутри
- `src/` — исходники (index.src.html, style.css, app.js, calc.js, i18n*.js)
- `docs/` — готовый сайт (его раздаёт GitHub Pages): 6 языковых страниц (`/`, `/ru/`, `/en/`, `/fr/`, `/de/`, `/es/`), PWA (manifest, sw.js, иконки), sitemap.xml
- `dist-single/index.html` — всё в одном файле, открывается двойным кликом
- `tests/calc.test.js` — юнит-тесты расчётов (`node --test tests/`), `tests/smoke.py` — сквозной тест в браузере
- `tools/build.py` — сборка

## Пересборка сайта
После изменений в `src/` выполните:

    python3 tools/build.py --out docs --site https://vilyam2430.github.io/hydroponics-calculator/ "--gsc=-4BlIIn9srEIcuTULZzLo9UDBr5Sv9FD7X2i005vtII"

Затем закоммитьте обновлённую папку `docs/`.

## Публикация
GitHub → Settings → Pages → Branch: `main`, папка `/docs`.
