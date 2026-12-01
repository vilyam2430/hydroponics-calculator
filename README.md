**English** | [Українська](README.uk.md) | [Русский](README.ru.md)

# Hydroponics Calculator (EC & pH)

An online hydroponics calculator: fertilizer amounts per tank, EC, pH, acid dose and water top-up.

**Open:** https://vilyam2430.github.io/hydroponics-calculator/

## Features
- Fertilizer amounts per tank for a target nutrient profile (N, P, K, Ca, Mg, S and micronutrients)
- Ready-made crop profiles: tomato, cucumber, pepper, strawberry, lettuce, citrus and more
- Acid dose calculation (phosphoric, nitric, sulfuric) for a target pH, based on water alkalinity
- EC correction and water top-up to a target volume
- A/B tanks and a measurement log
- Shareable recipe link
- 6 languages: Ukrainian, Russian, English, French, German, Spanish
- Works as an app (PWA): installs on your phone and opens offline

> Calculations are approximate. Always verify EC and pH with a meter before applying to your system.

## For developers

Structure:
- `src/` — source code
- `docs/` — built site (served by GitHub Pages)
- `dist-single/index.html` — the whole app in a single file
- `tests/` — calculation tests
- `tools/build.py` — build script

Rebuild after changing `src/`:

```bash
python3 tools/build.py --out docs --site https://vilyam2430.github.io/hydroponics-calculator/ "--gsc=-4BlIIn9srEIcuTULZzLo9UDBr5Sv9FD7X2i005vtII"
```

Then commit the updated `docs/` folder. Publishing: Settings → Pages → branch `main`, folder `/docs`.

## License
© 2026 vilyam2430. All rights reserved. See the [LICENSE](LICENSE) file for details.
