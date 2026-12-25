"""Static per-plant pages (all site languages). Every number is read from the freshly built calculator, so pages never drift from it."""
import functools, html, http.server, json, os, threading
from playwright.sync_api import sync_playwright

LANGS = {'uk': '', 'ru': 'ru/', 'en': 'en/', 'fr': 'fr/', 'de': 'de/', 'es': 'es/'}
NAMES = {'uk': 'Українська', 'ru': 'Русский', 'en': 'English', 'fr': 'Français', 'de': 'Deutsch', 'es': 'Español'}
ELEMENTS = [('n', 'N'), ('p', 'P'), ('k', 'K'), ('ca', 'Ca'), ('mg', 'Mg'), ('s', 'S'), ('fe', 'Fe'),
            ('mn', 'Mn'), ('b', 'B'), ('zn', 'Zn'), ('cu', 'Cu'), ('mo', 'Mo')]

# slug: profiles, icon, name (uk, ru), "solution for ..." form (uk, ru), note (uk, ru)
CROPS = {
 'cucumber': (['cucumber_seedling', 'cucumber_start', 'cucumber_fruit'], '🥒', ('Огірок', 'Огурец'), ('огірка', 'огурца'),
   ('Огірок швидко росте і п’є багато води, тому рівень і EC у баку варто перевіряти щодня. На плодоношенні зростає потреба в калії.',
    'Огурец быстро растёт и пьёт много воды, поэтому уровень и EC в баке стоит проверять ежедневно. На плодоношении растёт потребность в калии.')),
 'tomato': (['tomato_seedling', 'tomato_start', 'tomato_fruit'], '🍅', ('Томат', 'Томат'), ('томата', 'томата'),
   ('Вершинна гниль плодів часто пов’язана з нестачею кальцію в плоді, зокрема через нерівномірне водопостачання. Не допускайте пересихання коренів.',
    'Вершинная гниль плодов часто связана с нехваткой кальция в плоде, в том числе из-за неравномерного водоснабжения. Не допускайте пересыхания корней.')),
 'pepper': (['pepper_seedling', 'pepper_start', 'pepper_fruit'], '🫑', ('Перець', 'Перец'), ('перцю', 'перца'),
   ('Перець росте повільніше за огірок. Стежте, щоб EC не накопичувався в баку: за потреби доливайте воду.',
    'Перец растёт медленнее огурца. Следите, чтобы EC не накапливался в баке: при необходимости доливайте воду.')),
 'strawberry': (['strawberry_seedling', 'strawberry_start', 'strawberry_fruit'], '🍓', ('Полуниця', 'Клубника'), ('полуниці', 'клубники'),
   ('Полуниця чутлива до засолення, тому не завищуйте концентрацію. Ріжок куща не повинен постійно стояти у воді.',
    'Клубника чувствительна к засолению, поэтому не завышайте концентрацию. Рожок куста не должен постоянно стоять в воде.')),
 'lettuce': (['salad_seedling', 'salad'], '🥬', ('Салат', 'Салат'), ('салату', 'салата'),
   ('Салату вистачає слабшого розчину, ніж плодовим культурам. У теплі та при високому EC частіше з’являється крайовий опік листя.',
    'Салату хватает более слабого раствора, чем плодовым культурам. В тепле и при высоком EC чаще появляется краевой ожог листьев.')),
 'basil': (['greens_seedling', 'herb_basil'], '🌿', ('Базилік', 'Базилик'), ('базиліку', 'базилика'),
   ('Базилік теплолюбний: не охолоджуйте корені та листя. Регулярне прищипування верхівок дає пишніший кущ.',
    'Базилик теплолюбив: не переохлаждайте корни и листья. Регулярная прищипка верхушек даёт более пышный куст.')),
 'arugula': (['greens_seedling', 'herb_arugula'], '🌿', ('Рукола', 'Руккола'), ('руколи', 'рукколы'),
   ('Рукола росте швидко. У спеку вона раніше стрілкується, а листя стає гіркішим.',
    'Руккола растёт быстро. В жару она раньше стрелкуется, а листья становятся горче.')),
 'spinach': (['greens_seedling', 'herb_spinach'], '🌿', ('Шпинат', 'Шпинат'), ('шпинату', 'шпината'),
   ('Шпинат любить прохолоду. За спеки й довгого світлового дня він швидко викидає квітконіс.',
    'Шпинат любит прохладу. В жару и при длинном световом дне он быстро выбрасывает цветонос.')),
 'parsley': (['greens_seedling', 'herb_parsley'], '🌿', ('Петрушка', 'Петрушка'), ('петрушки', 'петрушки'),
   ('Насіння петрушки сходить повільно, іноді кілька тижнів. Під час зрізання залишайте молоді листки в центрі.',
    'Семена петрушки всходят медленно, иногда несколько недель. При срезке оставляйте молодые листья в центре.')),
 'dill': (['greens_seedling', 'herb_dill'], '🌿', ('Кріп', 'Укроп'), ('кропу', 'укропа'),
   ('Кріп погано переносить пересаджування, тому сійте одразу в той субстрат, у якому він ростиме.',
    'Укроп плохо переносит пересадку, поэтому сейте сразу в тот субстрат, в котором он будет расти.')),
 'cilantro': (['greens_seedling', 'herb_cilantro'], '🌿', ('Кінза', 'Кинза'), ('кінзи', 'кинзы'),
   ('Кінза швидко переходить до цвітіння в спеку. Для постійної зелені підсівайте її кожні кілька тижнів.',
    'Кинза быстро переходит к цветению в жару. Для постоянной зелени подсевайте её каждые несколько недель.')),
 'mint': (['greens_seedling', 'herb_mint'], '🌿', ('М’ята', 'Мята'), ('м’яти', 'мяты'),
   ('М’ята має потужні кореневища: тримайте її в окремій місткості. Дані про оптимальний розчин у джерелах різняться.',
    'У мяты мощные корневища: держите её в отдельной ёмкости. Данные об оптимальном растворе в источниках расходятся.')),
 'lemon': (['citrus_seedling', 'lemon', 'lemon_sub'], '🍋', ('Лимон', 'Лимон'), ('лимона', 'лимона'),
   ('Лимон росте повільно, і реакція на зміни живлення помітна не одразу. Коренева шийка не має бути затоплена.',
    'Лимон растёт медленно, и реакция на изменения питания заметна не сразу. Корневая шейка не должна быть затоплена.')),
 'lime': (['citrus_seedling', 'lime_work'], '🍋', ('Лайм', 'Лайм'), ('лайма', 'лайма'),
   ('Лайм теплолюбніший за лимон. Забезпечте багато світла та доступ повітря до коренів.',
    'Лайм теплолюбивее лимона. Обеспечьте много света и доступ воздуха к корням.')),
 'watermelon': (['melon_seedling', 'watermelon'], '🍉', ('Кавун і диня', 'Арбуз и дыня'), ('кавуна та дині', 'арбуза и дыни'),
   ('Баштанним потрібні тепло, багато світла та опора або сітка для важких плодів.',
    'Бахчевым нужны тепло, много света и опора или сетка для тяжёлых плодов.')),
 'banana': (['banana_seedling', 'banana'], '🍌', ('Банан', 'Банан'), ('банана', 'банана'),
   ('Банан споживає багато води та калію і потребує великої місткості, тепла й місця.',
    'Банан потребляет много воды и калия и требует большой ёмкости, тепла и места.')),
}

T = {
 'uk': {'title': 'Розчин для %s на гідропоніці: склад і дозування', 'desc': 'Скільки грамів добрив потрібно на 10 і 100 л розчину для %s: склад у мг/л, EC і pH. Безкоштовний калькулятор.',
        'h1': 'Розчин для %s на гідропоніці', 'fert': 'Добриво', 'g10': 'г на 10 л', 'g100': 'г на 100 л', 'el': 'Елемент', 'target': 'Ціль, мг/л', 'got': 'Вийде, мг/л',
        'ec': 'Розрахунковий EC', 'ph': 'pH', 'open': 'Порахувати на свій об’єм', 'off': 'Відхилення понад 25 %% від цілі: %s.', 'mix': 'Як замішувати',
        'steps': ['Налийте у бак приблизно 3/4 води.', 'Кожне добриво розчиніть окремо і вливайте по черзі, перемішуючи.', 'Не змішуйте концентрати кальцієвої селітри з сульфатами та фосфатами.', 'Долийте воду до потрібного об’єму, виміряйте EC і pH та за потреби скоригуйте pH.'],
        'warn': 'Розрахунок орієнтовний і зроблений для води без кальцію та магнію. Якщо ваша вода жорстка, вкажіть це в калькуляторі. Мікродози зважуйте на точних вагах (0,01 г) або робіть концентрат.',
        'all': 'Усі культури', 'calc': 'Калькулятор', 'idx': 'Розчини для гідропоніки за культурами', 'idxd': 'Склад і дозування поживного розчину для овочів, зелені, ягід і цитрусових.', 'link': 'Розчини за культурами'},
 'ru': {'title': 'Раствор для %s на гидропонике: состав и дозировка', 'desc': 'Сколько граммов удобрений нужно на 10 и 100 л раствора для %s: состав в мг/л, EC и pH. Бесплатный калькулятор.',
        'h1': 'Раствор для %s на гидропонике', 'fert': 'Удобрение', 'g10': 'г на 10 л', 'g100': 'г на 100 л', 'el': 'Элемент', 'target': 'Цель, мг/л', 'got': 'Получится, мг/л',
        'ec': 'Расчётный EC', 'ph': 'pH', 'open': 'Посчитать на свой объём', 'off': 'Отклонение больше 25 %% от цели: %s.', 'mix': 'Как замешивать',
        'steps': ['Налейте в бак примерно 3/4 воды.', 'Каждое удобрение растворите отдельно и вливайте по очереди, перемешивая.', 'Не смешивайте концентраты кальциевой селитры с сульфатами и фосфатами.', 'Долейте воду до нужного объёма, измерьте EC и pH и при необходимости скорректируйте pH.'],
        'warn': 'Расчёт ориентировочный и сделан для воды без кальция и магния. Если ваша вода жёсткая, укажите это в калькуляторе. Микродозы взвешивайте на точных весах (0,01 г) или делайте концентрат.',
        'all': 'Все культуры', 'calc': 'Калькулятор', 'idx': 'Растворы для гидропоники по культурам', 'idxd': 'Состав и дозировка питательного раствора для овощей, зелени, ягод и цитрусовых.', 'link': 'Растворы по культурам'},
}

# name, "solution for ..." form, note
EXTRA = {'en': {'cucumber': ('Cucumber', 'cucumbers', 'Cucumbers grow fast and drink a lot, so check the reservoir level and EC daily. Potassium demand rises during fruiting.'),
  'tomato': ('Tomato', 'tomatoes', 'Blossom end rot is often linked to a lack of calcium in the fruit, including from uneven water supply. Do not let the roots dry out.'),
  'pepper': ('Pepper', 'peppers', 'Peppers grow more slowly than cucumbers. Watch that EC does not build up in the reservoir: top up with water when needed.'),
  'strawberry': ('Strawberry', 'strawberries', 'Strawberries are sensitive to salt build-up, so do not raise the concentration too far. The crown should not sit in water.'),
  'lettuce': ('Lettuce', 'lettuce', 'Lettuce needs a weaker solution than fruiting crops. Tip burn appears more often in warm conditions and at high EC.'),
  'basil': ('Basil', 'basil', 'Basil likes warmth: do not chill the roots or leaves. Regular pinching of the tips gives a bushier plant.'),
  'arugula': ('Arugula', 'arugula', 'Arugula grows fast. In hot weather it bolts earlier and the leaves turn more bitter.'),
  'spinach': ('Spinach', 'spinach', 'Spinach prefers cool conditions. Heat and long days make it bolt quickly.'),
  'parsley': ('Parsley', 'parsley', 'Parsley seeds germinate slowly, sometimes over several weeks. When harvesting, leave the young leaves in the centre.'),
  'dill': ('Dill', 'dill', 'Dill does not like transplanting, so sow it straight into the medium where it will grow.'),
  'cilantro': ('Cilantro', 'cilantro', 'Cilantro quickly starts to flower in heat. Sow again every few weeks for a steady supply.'),
  'mint': ('Mint', 'mint', 'Mint has vigorous rhizomes: keep it in its own container. Sources disagree on the best solution.'),
  'lemon': ('Lemon', 'lemon trees', 'Lemon grows slowly and reacts to feeding changes with a delay. The root collar must not be submerged.'),
  'lime': ('Lime', 'lime trees', 'Lime likes more warmth than lemon. Give it plenty of light and air around the roots.'),
  'watermelon': ('Watermelon and melon', 'watermelon and melon', 'Melons need warmth, lots of light and a support or net for the heavy fruit.'),
  'banana': ('Banana', 'bananas', 'Bananas use a lot of water and potassium and need a large container, warmth and space.')},
 'fr': {'cucumber': ('Concombre', 'le concombre', 'Le concombre pousse vite et boit beaucoup : vérifiez chaque jour le niveau et l’EC du réservoir. Les besoins en potassium augmentent pendant la fructification.'),
  'tomato': ('Tomate', 'la tomate', 'La nécrose apicale est souvent liée à un manque de calcium dans le fruit, notamment à cause d’un arrosage irrégulier. Ne laissez pas les racines sécher.'),
  'pepper': ('Poivron', 'le poivron', 'Le poivron pousse plus lentement que le concombre. Évitez que l’EC s’accumule dans le réservoir : complétez avec de l’eau si besoin.'),
  'strawberry': ('Fraisier', 'le fraisier', 'Le fraisier est sensible à la salinité : ne concentrez pas trop la solution. Le collet ne doit pas rester dans l’eau.'),
  'lettuce': ('Laitue', 'la laitue', 'La laitue demande une solution plus faible que les légumes-fruits. La brûlure du bord des feuilles apparaît plus souvent à la chaleur et avec une EC élevée.'),
  'basil': ('Basilic', 'le basilic', 'Le basilic aime la chaleur : ne refroidissez ni les racines ni les feuilles. Un pincement régulier donne un plant plus touffu.'),
  'arugula': ('Roquette', 'la roquette', 'La roquette pousse vite. À la chaleur, elle monte plus tôt en graines et devient plus amère.'),
  'spinach': ('Épinard', 'l’épinard', 'L’épinard préfère la fraîcheur. La chaleur et les jours longs le font vite monter en graines.'),
  'parsley': ('Persil', 'le persil', 'Les graines de persil germent lentement, parfois en plusieurs semaines. À la récolte, laissez les jeunes feuilles au centre.'),
  'dill': ('Aneth', 'l’aneth', 'L’aneth supporte mal le repiquage : semez-le directement dans son substrat définitif.'),
  'cilantro': ('Coriandre', 'la coriandre', 'La coriandre fleurit vite à la chaleur. Semez à nouveau toutes les quelques semaines.'),
  'mint': ('Menthe', 'la menthe', 'La menthe a des rhizomes vigoureux : gardez-la dans un bac séparé. Les sources divergent sur la solution idéale.'),
  'lemon': ('Citronnier', 'le citronnier', 'Le citronnier pousse lentement et réagit avec retard aux changements de nutrition. Le collet ne doit pas être immergé.'),
  'lime': ('Limettier', 'le limettier', 'Le limettier aime plus de chaleur que le citronnier. Offrez-lui beaucoup de lumière et de l’air aux racines.'),
  'watermelon': ('Pastèque et melon', 'la pastèque et le melon', 'Il leur faut de la chaleur, beaucoup de lumière et un support ou un filet pour les fruits lourds.'),
  'banana': ('Bananier', 'le bananier', 'Le bananier consomme beaucoup d’eau et de potassium et demande un grand bac, de la chaleur et de la place.')},
 'de': {'cucumber': ('Gurke', 'Gurken', 'Gurken wachsen schnell und trinken viel, prüfen Sie daher täglich Füllstand und EC im Tank. In der Fruchtphase steigt der Kaliumbedarf.'),
  'tomato': ('Tomate', 'Tomaten', 'Blütenendfäule hängt oft mit Calciummangel in der Frucht zusammen, auch durch ungleichmäßige Wasserversorgung. Lassen Sie die Wurzeln nicht austrocknen.'),
  'pepper': ('Paprika', 'Paprika', 'Paprika wächst langsamer als Gurken. Achten Sie darauf, dass sich die EC im Tank nicht erhöht: bei Bedarf Wasser nachfüllen.'),
  'strawberry': ('Erdbeere', 'Erdbeeren', 'Erdbeeren sind salzempfindlich, erhöhen Sie die Konzentration daher nicht zu stark. Das Herz der Pflanze darf nicht im Wasser stehen.'),
  'lettuce': ('Salat', 'Salat', 'Salat braucht eine schwächere Lösung als Fruchtgemüse. Blattrandnekrosen treten bei Wärme und hoher EC häufiger auf.'),
  'basil': ('Basilikum', 'Basilikum', 'Basilikum mag Wärme: Wurzeln und Blätter nicht unterkühlen. Regelmäßiges Entspitzen macht die Pflanze buschiger.'),
  'arugula': ('Rucola', 'Rucola', 'Rucola wächst schnell. Bei Hitze schießt er früher und die Blätter werden bitterer.'),
  'spinach': ('Spinat', 'Spinat', 'Spinat mag es kühl. Hitze und lange Tage lassen ihn schnell schießen.'),
  'parsley': ('Petersilie', 'Petersilie', 'Petersiliensamen keimen langsam, manchmal erst nach Wochen. Beim Ernten die jungen Blätter in der Mitte stehen lassen.'),
  'dill': ('Dill', 'Dill', 'Dill verträgt das Umpflanzen schlecht, säen Sie ihn direkt in das endgültige Substrat.'),
  'cilantro': ('Koriander', 'Koriander', 'Koriander blüht bei Hitze schnell. Für stetige Ernte alle paar Wochen neu säen.'),
  'mint': ('Minze', 'Minze', 'Minze hat kräftige Ausläufer: halten Sie sie in einem eigenen Gefäß. Die Quellen zur besten Lösung sind uneinig.'),
  'lemon': ('Zitrone', 'Zitronenbäume', 'Zitronen wachsen langsam und reagieren verzögert auf Änderungen der Düngung. Der Wurzelhals darf nicht unter Wasser stehen.'),
  'lime': ('Limette', 'Limettenbäume', 'Die Limette braucht mehr Wärme als die Zitrone. Sorgen Sie für viel Licht und Luft an den Wurzeln.'),
  'watermelon': ('Wassermelone und Melone', 'Wassermelonen und Melonen', 'Melonen brauchen Wärme, viel Licht und eine Stütze oder ein Netz für die schweren Früchte.'),
  'banana': ('Banane', 'Bananen', 'Bananen verbrauchen viel Wasser und Kalium und brauchen ein großes Gefäß, Wärme und Platz.')},
 'es': {'cucumber': ('Pepino', 'pepino', 'El pepino crece rápido y bebe mucho: revise cada día el nivel y la EC del depósito. En la fructificación aumenta la demanda de potasio.'),
  'tomato': ('Tomate', 'tomate', 'La podredumbre apical suele relacionarse con la falta de calcio en el fruto, entre otras causas por un riego irregular. No deje secar las raíces.'),
  'pepper': ('Pimiento', 'pimiento', 'El pimiento crece más despacio que el pepino. Vigile que la EC no se acumule en el depósito: añada agua si es necesario.'),
  'strawberry': ('Fresa', 'fresa', 'La fresa es sensible a la salinidad, así que no suba demasiado la concentración. La corona no debe quedar en el agua.'),
  'lettuce': ('Lechuga', 'lechuga', 'La lechuga necesita una solución más suave que los cultivos de fruto. La quemadura del borde aparece más con calor y EC alta.'),
  'basil': ('Albahaca', 'albahaca', 'A la albahaca le gusta el calor: no enfríe las raíces ni las hojas. Despuntarla con regularidad la hace más frondosa.'),
  'arugula': ('Rúcula', 'rúcula', 'La rúcula crece rápido. Con calor se espiga antes y las hojas amargan más.'),
  'spinach': ('Espinaca', 'espinaca', 'La espinaca prefiere el fresco. El calor y los días largos la hacen espigar pronto.'),
  'parsley': ('Perejil', 'perejil', 'Las semillas de perejil germinan despacio, a veces en varias semanas. Al cosechar, deje las hojas jóvenes del centro.'),
  'dill': ('Eneldo', 'eneldo', 'El eneldo tolera mal el trasplante: siémbrelo directamente en el sustrato definitivo.'),
  'cilantro': ('Cilantro', 'cilantro', 'El cilantro florece pronto con calor. Vuelva a sembrar cada pocas semanas.'),
  'mint': ('Menta', 'menta', 'La menta tiene rizomas vigorosos: manténgala en un recipiente aparte. Las fuentes no coinciden sobre la solución ideal.'),
  'lemon': ('Limonero', 'limonero', 'El limonero crece despacio y responde con retraso a los cambios de nutrición. El cuello de la raíz no debe quedar sumergido.'),
  'lime': ('Limero', 'limero', 'El limero quiere más calor que el limonero. Dele mucha luz y aire en las raíces.'),
  'watermelon': ('Sandía y melón', 'sandía y melón', 'Necesitan calor, mucha luz y un soporte o red para los frutos pesados.'),
  'banana': ('Banano', 'banano', 'El banano consume mucha agua y potasio y necesita un recipiente grande, calor y espacio.')}}
UI = {'en': {'title': 'Hydroponic nutrient solution for %s: recipe and dosage', 'desc': 'Grams of fertilizer per 10 and 100 L of nutrient solution for %s: mg/L profile, EC and pH. Free calculator.', 'h1': 'Nutrient solution for %s', 'fert': 'Fertilizer', 'g10': 'g per 10 L', 'g100': 'g per 100 L', 'el': 'Element', 'target': 'Target, mg/L', 'got': 'Result, mg/L', 'ec': 'Estimated EC', 'ph': 'pH', 'open': 'Calculate for your volume', 'off': 'More than 25 %% off target: %s.', 'mix': 'How to mix', 'steps': ['Fill the reservoir about 3/4 full of water.', 'Dissolve each fertilizer separately and add them one by one, stirring.', 'Do not mix concentrates of calcium nitrate with sulfates or phosphates.', 'Top up to the final volume, measure EC and pH, and adjust pH if needed.'], 'warn': 'The figures are estimates for water without calcium and magnesium. If your water is hard, enter it in the calculator. Weigh tiny doses on precise scales (0.01 g) or make a concentrate.', 'all': 'All crops', 'calc': 'Calculator', 'idx': 'Hydroponic nutrient solutions by crop', 'idxd': 'Recipes and dosage of nutrient solution for vegetables, herbs, berries and citrus.'},
 'fr': {'title': 'Solution nutritive hydroponique pour %s : composition et dosage', 'desc': 'Grammes d’engrais pour 10 et 100 L de solution pour %s : profil en mg/L, EC et pH. Calculateur gratuit.', 'h1': 'Solution nutritive pour %s', 'fert': 'Engrais', 'g10': 'g pour 10 L', 'g100': 'g pour 100 L', 'el': 'Élément', 'target': 'Cible, mg/L', 'got': 'Résultat, mg/L', 'ec': 'EC estimée', 'ph': 'pH', 'open': 'Calculer pour mon volume', 'off': 'Écart de plus de 25 %% par rapport à la cible : %s.', 'mix': 'Comment préparer', 'steps': ['Remplissez le réservoir d’eau aux 3/4 environ.', 'Dissolvez chaque engrais séparément et ajoutez-les un par un en remuant.', 'Ne mélangez pas les concentrés de nitrate de calcium avec les sulfates ou les phosphates.', 'Complétez au volume voulu, mesurez l’EC et le pH, puis corrigez le pH si nécessaire.'], 'warn': 'Valeurs indicatives, calculées pour une eau sans calcium ni magnésium. Si votre eau est dure, indiquez-le dans le calculateur. Pesez les microdoses sur une balance précise (0,01 g) ou préparez un concentré.', 'all': 'Toutes les cultures', 'calc': 'Calculateur', 'idx': 'Solutions nutritives par culture', 'idxd': 'Composition et dosage pour légumes, herbes, petits fruits et agrumes.'},
 'de': {'title': 'Nährlösung für %s in der Hydroponik: Rezept und Dosierung', 'desc': 'Gramm Dünger für 10 und 100 l Nährlösung für %s: Werte in mg/l, EC und pH. Kostenloser Rechner.', 'h1': 'Nährlösung für %s', 'fert': 'Dünger', 'g10': 'g je 10 l', 'g100': 'g je 100 l', 'el': 'Element', 'target': 'Ziel, mg/l', 'got': 'Ergebnis, mg/l', 'ec': 'Berechnete EC', 'ph': 'pH', 'open': 'Für mein Volumen berechnen', 'off': 'Mehr als 25 %% Abweichung vom Ziel: %s.', 'mix': 'So wird angemischt', 'steps': ['Den Tank zu etwa 3/4 mit Wasser füllen.', 'Jeden Dünger einzeln auflösen und nacheinander unter Rühren zugeben.', 'Konzentrate von Calciumnitrat nicht mit Sulfaten oder Phosphaten mischen.', 'Auf das Endvolumen auffüllen, EC und pH messen und den pH bei Bedarf anpassen.'], 'warn': 'Die Werte sind Richtwerte für Wasser ohne Calcium und Magnesium. Bei hartem Wasser geben Sie dies im Rechner an. Kleinstmengen auf einer Feinwaage (0,01 g) wiegen oder als Konzentrat ansetzen.', 'all': 'Alle Kulturen', 'calc': 'Rechner', 'idx': 'Nährlösungen nach Kultur', 'idxd': 'Rezepte und Dosierung für Gemüse, Kräuter, Beeren und Zitrusfrüchte.'},
 'es': {'title': 'Solución nutritiva hidropónica para %s: composición y dosis', 'desc': 'Gramos de fertilizante para 10 y 100 L de solución para %s: perfil en mg/L, EC y pH. Calculadora gratuita.', 'h1': 'Solución nutritiva para %s', 'fert': 'Fertilizante', 'g10': 'g por 10 L', 'g100': 'g por 100 L', 'el': 'Elemento', 'target': 'Objetivo, mg/L', 'got': 'Resultado, mg/L', 'ec': 'EC estimada', 'ph': 'pH', 'open': 'Calcular para mi volumen', 'off': 'Desviación de más del 25 %% respecto al objetivo: %s.', 'mix': 'Cómo preparar', 'steps': ['Llene el depósito con unas 3/4 partes de agua.', 'Disuelva cada fertilizante por separado y añádalos uno a uno removiendo.', 'No mezcle concentrados de nitrato de calcio con sulfatos o fosfatos.', 'Complete hasta el volumen final, mida EC y pH y ajuste el pH si hace falta.'], 'warn': 'Las cifras son orientativas y para agua sin calcio ni magnesio. Si su agua es dura, indíquelo en la calculadora. Pese las microdosis en una báscula precisa (0,01 g) o prepare un concentrado.', 'all': 'Todos los cultivos', 'calc': 'Calculadora', 'idx': 'Soluciones nutritivas por cultivo', 'idxd': 'Composición y dosis para hortalizas, hierbas, frutos rojos y cítricos.'}}
T.update(UI)


def info(slug, lang):
    if lang in EXTRA:
        return EXTRA[lang][slug]
    c, i = CROPS[slug], ('uk', 'ru').index(lang)
    return c[2][i], c[3][i], c[4][i]

# one stylesheet for both themes; the theme chosen in the calculator wins over the phone setting
_DARK = ('color-scheme:dark;--bg:#08130e;--card:#11221a;--tx:#e8f3ec;--mut:#9db5a7;--line:#264034;--ac:#55d399;--on:#06180f;'
         '--soft:#17301f;--g1:rgba(46,214,132,.24);--g2:rgba(48,170,235,.20);--sh:0 10px 30px rgba(0,0,0,.35)')

STYLE = (':root{color-scheme:light;--bg:#eef6f0;--card:#fff;--tx:#12271c;--mut:#52675a;--line:#d3e5d9;--ac:#137348;--on:#fff;'
         '--soft:#e3f3e8;--g1:rgba(92,205,128,.28);--g2:rgba(90,180,235,.22);--sh:0 8px 24px rgba(20,80,48,.09)}'
         '@media(prefers-color-scheme:dark){:root:not([data-theme=light]){' + _DARK + '}}:root[data-theme=dark]{' + _DARK + '}'
         '*{box-sizing:border-box}body{margin:0;min-height:100vh;color:var(--tx);font:16px/1.55 system-ui,sans-serif;'
         'background:radial-gradient(circle at 0 0,var(--g1),transparent 45%),radial-gradient(circle at 100% 40%,var(--g2),transparent 45%),var(--bg) fixed}'
         'main{max-width:760px;margin:auto;padding:16px}a{color:var(--ac)}a:focus-visible,button:focus-visible{outline:3px solid var(--ac);outline-offset:2px}'
         'nav{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px}nav a,nav b{padding:6px 13px;border-radius:99px;border:1px solid var(--line);'
         'background:var(--card);text-decoration:none;font-size:.9rem;font-weight:500}nav a:hover{border-color:var(--ac)}'
         '.langs{gap:6px}.langs a,.langs b{padding:3px 10px;font-size:.82rem}.langs b{background:var(--ac);border-color:var(--ac);color:var(--on)}'
         'h1{font-size:clamp(1.6rem,6vw,2.3rem);line-height:1.15;letter-spacing:-.02em;margin:24px 0 8px}h1+p{color:var(--mut);margin:0 0 20px}'
         'section{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:2px 16px 16px;margin:16px 0;box-shadow:var(--sh);overflow-x:auto}'
         'h2{font-size:1.2rem}table{width:100%;border-collapse:collapse;margin:8px 0 14px;font-size:.95rem;font-variant-numeric:tabular-nums}'
         'th{background:var(--soft);font-size:.85rem}td,th{border-bottom:1px solid var(--line);padding:8px 6px;text-align:right}'
         'td:first-child,th:first-child{text-align:left}li{margin:6px 0}li::marker{color:var(--ac);font-weight:700}'
         '.btn{display:inline-block;background:var(--ac);color:var(--on);padding:12px 20px;border-radius:12px;text-decoration:none;font-weight:600}'
         '.btn:hover{filter:brightness(1.1)}.mut{color:var(--mut);font-size:.9rem}'
         '.list{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px}.list li{margin:0;display:flex}'
         '.list a{flex:1;display:flex;flex-direction:column;align-items:center;gap:8px;padding:18px 8px 14px;text-align:center;text-decoration:none;'
         'color:var(--tx);font-weight:600;background:var(--card);border:1px solid var(--line);border-radius:18px;box-shadow:var(--sh);transition:border-color .15s,background .15s}'
         '.list a:hover{border-color:var(--ac);background:var(--soft)}.ico{font-size:2rem;line-height:1;width:60px;height:60px;border-radius:50%;background:var(--soft);display:grid;place-items:center}'
         'details.why{margin:16px 0;border:1px solid var(--line);border-radius:14px;background:var(--soft);box-shadow:var(--sh);overflow:hidden}'
         'details.why summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:8px;padding:13px 16px;font-weight:600;-webkit-tap-highlight-color:transparent}'
         'details.why summary::-webkit-details-marker{display:none}details.why summary::after{content:"\\25be";margin-left:auto;color:var(--mut);transition:transform .2s}'
         'details.why[open] summary::after{transform:rotate(180deg)}details.why summary:focus-visible{outline:3px solid var(--ac);outline-offset:-3px}'
         'details.why>div{padding:0 16px 14px;color:var(--mut);font-size:.95rem}details.why>div p{margin:8px 0}details.why>div h4{margin:14px 0 4px;color:var(--tx);font-size:1rem}'
         'details.why>div ol{padding-left:20px}details.why .why-warn{padding:9px 12px;border-radius:10px;background:var(--card);border:1px solid var(--line);color:var(--tx)}'
         '.theme{float:right;width:38px;height:38px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--tx);font-size:1.1rem;cursor:pointer;margin-left:8px}')

SCRIPT = ('<script>(function(){var d=document.documentElement,k="hydro_theme";'
          'try{var t=localStorage.getItem(k);if(t==="dark"||t==="light")d.setAttribute("data-theme",t)}catch(e){}'
          'document.addEventListener("DOMContentLoaded",function(){var b=document.createElement("button"),m=matchMedia("(prefers-color-scheme:dark)");'
          'function dark(){var a=d.getAttribute("data-theme");return a?a==="dark":m.matches}'
          'function paint(){b.textContent=dark()?"\\u2600\\ufe0f":"\\ud83c\\udf19"}'
          'b.type="button";b.className="theme";b.setAttribute("aria-label","Light / dark");'
          'b.onclick=function(){var n=dark()?"light":"dark";d.setAttribute("data-theme",n);try{localStorage.setItem(k,n)}catch(e){}paint()};'
          'paint();document.querySelector("main").prepend(b)})})()</script>')

CSS = '<style>' + STYLE + '</style>' + SCRIPT


def collect(out):
    """Open the built calculator and apply every profile exactly as a visitor would (auto-fit, 10 L)."""
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=out))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    data = {}
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for lang, prefix in LANGS.items():
            ctx = browser.new_context(service_workers='block')
            ctx.route('**/fonts.g*/**', lambda r: r.abort())
            page = ctx.new_page()
            page.goto('http://127.0.0.1:%d/%s' % (srv.server_port, prefix))
            page.wait_for_function('document.readyState === "complete"')
            for crop in CROPS.values():
                for key in crop[0]:
                    data[lang, key] = page.evaluate('''key => {
                        document.getElementById('tankVolume').value = 10;
                        const sel = document.getElementById('presetProfile');
                        sel.value = key; applyPresetProfile(); autoFitNorms(); calculateAll();
                        const p = presetProfilesData[key], o = [...sel.options].find(o => o.value === key);
                        return { label: o.textContent.trim(), target: p.targetElements, range: p.range || null,
                                 ec: document.getElementById('headerTotalEc').textContent.trim(),
                                 ph: document.getElementById('targetPh').value, ferts: getFertilizersFromTable() };
                    }''', key)
            ctx.close()
        browser.close()
    srv.shutdown()
    return data


def num(x, lang):
    s = '%.3f' % x if x < 0.1 else '%.2f' % x if x < 10 else '%.1f' % x
    return s if lang == 'en' else s.replace('.', ',')


# seedling rates are a diluted early profile, and the page says so
SEED_NOTE = {
    'uk': 'Норми для молодих рослин орієнтовні: це розведений профіль культури, а не перевірений рецепт. Стежте за рослинами.',
    'ru': 'Нормы для молодых растений ориентировочные: это разбавленный профиль культуры, а не проверенный рецепт. Следите за растениями.',
    'en': 'Rates for young plants are estimates: a diluted crop profile, not a tested recipe. Watch your plants.',
    'fr': 'Les doses pour jeunes plants sont indicatives : un profil de culture dilué, pas une recette éprouvée. Surveillez vos plants.',
    'de': 'Die Mengen für Jungpflanzen sind Richtwerte: ein verdünntes Kulturprofil, kein erprobtes Rezept. Beobachten Sie die Pflanzen.',
    'es': 'Las dosis para plantas jóvenes son orientativas: un perfil de cultivo diluido, no una receta probada. Vigile las plantas.',
}


# collapsible explanation of deviations from the profile (same wording as in the calculator)
WHY = {
 'uk': ("🌱 Чому калькулятор показує відхилення від профілю?",
   "<p>Профіль — це ціль по кожному елементу, а добрива містять кілька елементів одразу у фіксованих пропорціях. Тому підібрати все ідеально з базового набору не завжди виходить. Найчастіше розходяться мікроелементи, наприклад бор (B) і марганець (Mn).</p><p>Невеликі відхилення зазвичай не критичні для домашнього вирощування. Але стежте за рослинами: якщо молоде листя жовтіє або деформується, перевірте розчин і pH.</p><h4>🧪 Хочете точніше?</h4><ol><li>Натисніть «+ Додати добриво» і вкажіть склад свого добрива, наприклад комплексу мікроелементів.</li><li>Натисніть «✨ Автопідбір норм» і перевірте, що вийшло.</li></ol><p class=\"why-warn\">⚠️ Чисті солі мікроелементів (борну кислоту тощо) «на око» не сипте: дози крихітні, перебір шкодить рослинам. Для них готують маточний розчин.</p><p>💧 І після замісу завжди перевіряйте EC і pH.</p>"),
 'ru': ("🌱 Почему калькулятор показывает отклонения от профиля?",
   "<p>Профиль — это цель по каждому элементу, а удобрения содержат несколько элементов сразу в фиксированных пропорциях. Поэтому подобрать всё идеально из базового набора не всегда получается. Чаще всего расходятся микроэлементы, например бор (B) и марганец (Mn).</p><p>Небольшие отклонения обычно не критичны для домашнего выращивания. Но следите за растениями: если молодые листья желтеют или деформируются, проверьте раствор и pH.</p><h4>🧪 Хотите точнее?</h4><ol><li>Нажмите «+ Добавить удобрение» и укажите состав своего удобрения, например комплекса микроэлементов.</li><li>Нажмите «✨ Автоподбор норм» и проверьте, что получилось.</li></ol><p class=\"why-warn\">⚠️ Чистые соли микроэлементов (борную кислоту и т. п.) «на глаз» не сыпьте: дозы крошечные, перебор вредит растениям. Для них готовят маточный раствор.</p><p>💧 И после замеса всегда проверяйте EC и pH.</p>"),
 'en': ("🌱 Why does the calculator show deviations from the profile?",
   "<p>The profile is a target for each element, but fertilizers contain several elements at once in fixed proportions. So a perfect match from a basic set isn't always possible. Trace elements usually drift the most, for example boron (B) and manganese (Mn).</p><p>Small deviations are usually not critical for home growing. Still, watch your plants: if young leaves turn yellow or become deformed, check the solution and the pH.</p><h4>🧪 Want a closer match?</h4><ol><li>Press “+ Add Fertilizer” and enter the composition of your own fertilizer, for example a trace-element complex.</li><li>Press “✨ Auto-fit rates” and check the result.</li></ol><p class=\"why-warn\">⚠️ Don't add pure trace-element salts (boric acid and similar) by eye: the doses are tiny and an overdose harms plants. Prepare a stock solution for them.</p><p>💧 And always check EC and pH after mixing.</p>"),
 'fr': ("🌱 Pourquoi le calculateur affiche-t-il des écarts par rapport au profil ?",
   "<p>Le profil est une cible pour chaque élément, mais les engrais contiennent plusieurs éléments à la fois dans des proportions fixes. Il n'est donc pas toujours possible d'obtenir un résultat parfait avec un jeu de base. Ce sont le plus souvent les oligo-éléments qui s'écartent, par exemple le bore (B) et le manganèse (Mn).</p><p>De petits écarts ne sont généralement pas critiques pour une culture à la maison. Surveillez toutefois vos plantes : si les jeunes feuilles jaunissent ou se déforment, vérifiez la solution et le pH.</p><h4>🧪 Envie de plus de précision ?</h4><ol><li>Cliquez sur « + Ajouter un engrais » et indiquez la composition de votre engrais, par exemple un complexe d'oligo-éléments.</li><li>Cliquez sur « ✨ Ajustement auto » et vérifiez le résultat.</li></ol><p class=\"why-warn\">⚠️ Ne dosez pas à l'œil les sels purs d'oligo-éléments (acide borique, etc.) : les doses sont minuscules et un excès nuit aux plantes. On prépare pour eux une solution mère.</p><p>💧 Et après le mélange, vérifiez toujours l'EC et le pH.</p>"),
 'de': ("🌱 Warum zeigt der Rechner Abweichungen vom Profil?",
   "<p>Das Profil ist ein Zielwert für jedes Element, aber Dünger enthalten mehrere Elemente gleichzeitig in festen Verhältnissen. Deshalb lässt sich mit einem Basis-Set nicht immer alles perfekt treffen. Am häufigsten weichen die Spurenelemente ab, zum Beispiel Bor (B) und Mangan (Mn).</p><p>Kleine Abweichungen sind beim Anbau zu Hause meist unkritisch. Beobachten Sie die Pflanzen aber: Werden junge Blätter gelb oder verformen sich, prüfen Sie Lösung und pH-Wert.</p><h4>🧪 Genauer gewünscht?</h4><ol><li>Klicken Sie auf „+ Dünger hinzufügen“ und tragen Sie die Zusammensetzung Ihres Düngers ein, zum Beispiel eines Spurenelement-Komplexes.</li><li>Klicken Sie auf „✨ Mengen automatisch anpassen“ und prüfen Sie das Ergebnis.</li></ol><p class=\"why-warn\">⚠️ Reine Spurenelement-Salze (Borsäure u. Ä.) nicht nach Augenmaß zugeben: Die Mengen sind winzig, eine Überdosis schadet den Pflanzen. Dafür setzt man eine Stammlösung an.</p><p>💧 Und prüfen Sie nach dem Ansetzen immer EC und pH.</p>"),
 'es': ("🌱 ¿Por qué la calculadora muestra desviaciones del perfil?",
   "<p>El perfil es el objetivo para cada elemento, pero los fertilizantes contienen varios elementos a la vez en proporciones fijas. Por eso no siempre es posible ajustarlo todo a la perfección con un juego básico. Lo que más suele desviarse son los microelementos, por ejemplo el boro (B) y el manganeso (Mn).</p><p>Las desviaciones pequeñas normalmente no son críticas en un cultivo doméstico. Aun así, vigile las plantas: si las hojas jóvenes amarillean o se deforman, revise la solución y el pH.</p><h4>🧪 ¿Quiere más precisión?</h4><ol><li>Pulse «+ Añadir fertilizante» e indique la composición de su fertilizante, por ejemplo un complejo de microelementos.</li><li>Pulse «✨ Autoajuste de dosis» y compruebe el resultado.</li></ol><p class=\"why-warn\">⚠️ No añada a ojo sales puras de microelementos (ácido bórico, etc.): las dosis son diminutas y un exceso daña las plantas. Para ellas se prepara una solución madre.</p><p>💧 Y después de mezclar, compruebe siempre el EC y el pH.</p>"),
}


def profile_html(lang, key, d):
    t, esc = T[lang], html.escape
    label = d['label'].split(':', 1)[-1].strip() if ':' in d['label'] else d['label'].split(' ', 1)[-1]
    used = [f for f in d['ferts'] if f.get('norm', 0) > 0]
    assert used and float(d['ec'].replace(',', '.')) > 0, 'empty recipe for ' + key
    rows = ''.join('<tr><td>%s</td><td>%s</td><td>%s</td></tr>' % (esc(f['name']), num(f['norm'] * 10, lang), num(f['norm'] * 100, lang)) for f in used)
    table, off = '', []
    for k, name in ELEMENTS:
        target = d['target'].get(k, 0) * 10                      # mg/100 ml -> mg/L
        got = sum(f['norm'] * (f.get(k) or 0) for f in used) * 10  # g/L * % -> mg/L
        if target:
            table += '<tr><td>%s</td><td>%s</td><td>%s</td></tr>' % (name, num(target, lang), num(got, lang))
            if abs(got - target) / target > 0.25:
                off.append(name)
    ph = '%s–%s' % tuple(num(v, lang).rstrip('0').rstrip('.,') for v in d['range']['ph']) if d['range'] else (d['ph'] if lang == 'en' else d['ph'].replace('.', ','))
    seed = '<p class="mut">%s</p>' % SEED_NOTE[lang] if key.endswith('_seedling') else ''
    return ('<section><h2>%s</h2><table><tr><th>%s</th><th>%s</th><th>%s</th></tr>%s</table>'
            '<p><b>%s:</b> %s mS/cm · <b>%s:</b> %s</p><table><tr><th>%s</th><th>%s</th><th>%s</th></tr>%s</table>%s'
            '%s<p><a class="btn" href="{calc}?crop=%s">%s</a></p></section>') % (
        esc(label), t['fert'], t['g10'], t['g100'], rows, t['ec'], esc(d['ec'] if lang == 'en' else d['ec'].replace('.', ',')), t['ph'], ph, t['el'], t['target'], t['got'], table,
        '<p class="mut">%s</p>' % (t['off'] % ', '.join(off)) if off else '', seed, key, t['open'])


def shell(site, lang, path, title, desc, body, version):
    esc = lambda s: html.escape(s, quote=True)
    head = ''
    if site:
        url = lambda l: site.rstrip('/') + '/' + LANGS[l] + path
        head = '<link rel="canonical" href="%s">' % url(lang)
        head += ''.join('<link rel="alternate" hreflang="%s" href="%s">' % (l, url(l)) for l in LANGS)
        head += '<link rel="alternate" hreflang="x-default" href="%s">' % url('en')
        head += ('<meta property="og:title" content="%s"><meta property="og:description" content="%s"><meta property="og:url" content="%s">'
                 '<meta property="og:image" content="%s/preview.png">') % (esc(title), esc(desc), url(lang), site.rstrip('/'))
    return ('<!doctype html><html lang="%s"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            '<title>%s</title><meta name="description" content="%s"><meta name="app-version" content="%s">%s%s</head><body><main>%s</main></body></html>\n') % (
        lang, esc(title), esc(desc), version, head, CSS, body)


def build(out, site, version, write):
    """Writes crops/ and ru/crops/; returns the page paths (without language prefix) for the sitemap."""
    data = collect(out)
    for lang, prefix in LANGS.items():
        t = T[lang]

        def languages(root, path):
            """Links from a page to the same page in every language; root = way to the site root."""
            return '<nav class="langs">%s</nav>' % ''.join(
                '<b>%s</b>' % NAMES[l] if l == lang else '<a href="%s%s%s" hreflang="%s">%s</a>' % (root, LANGS[l], path, l, NAMES[l])
                for l in LANGS)

        for slug, (profiles, icon, *_) in CROPS.items():
            name, gen, note = info(slug, lang)
            up = '../../'                       # crops/<slug>/ -> language root
            nav = '<nav><a href="%s">%s</a><a href="../">%s</a></nav>' % (up, t['calc'], t['all'])
            body = '%s%s<h1>%s %s</h1><p>%s</p>%s<section><h2>%s</h2><ol>%s</ol><p class="mut">%s</p></section>%s' % (
                nav, languages(up + ('../' if prefix else ''), 'crops/%s/' % slug), icon, t['h1'] % gen, note,
                ''.join(profile_html(lang, k, data[lang, k]) for k in profiles).replace('{calc}', up)
                + '<details class="why"><summary>%s</summary><div>%s</div></details>' % WHY[lang],
                t['mix'], ''.join('<li>%s</li>' % x for x in t['steps']), t['warn'], nav)
            write(os.path.join(out, prefix + 'crops', slug, 'index.html'),
                  shell(site, lang, 'crops/%s/' % slug, t['title'] % gen, t['desc'] % gen, body, version))
        items = ''.join('<li><a href="%s/"><span class="ico" aria-hidden="true">%s</span>%s</a></li>' % (slug, c[1], info(slug, lang)[0]) for slug, c in CROPS.items())
        body = '<nav><a href="../">%s</a></nav>%s<h1>%s</h1><p>%s</p><ul class="list">%s</ul>' % (
            t['calc'], languages('../' + ('../' if prefix else ''), 'crops/'), t['idx'], t['idxd'], items)
        write(os.path.join(out, prefix + 'crops', 'index.html'), shell(site, lang, 'crops/', t['idx'], t['idxd'], body, version))
    return ['crops/'] + ['crops/%s/' % s for s in CROPS]
