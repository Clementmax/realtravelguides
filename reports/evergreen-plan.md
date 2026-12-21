# Evergreen wording plan

Plan only. Nothing was written to Supabase. No article, slug, or code was changed. Waiting for approval before any edit.

Scan date: 21 December 2026.

## How live articles were chosen

All 182 `posts` rows were fetched in one Supabase query.

A live article is one that is listed on the live sitemap and returns 200.

The live sitemap listed 169 post URLs. Each of those URLs was checked on `https://www.realtravelguides.com`.

Excluded, and confirmed on the live site:

- Four retired slugs, each returning 410:
  - `summer-in-venice-what-to-do-if-you-missed-the-bezos-wedding-and-why-you-re-better-off`
  - `truffle-season-in-italy-white-vs-black-where-to-hunt-taste-in-2025`
  - `tuscany-umbria-autumn-food-festivals-2025-chestnuts-chocolate-truffles-by-train`
  - `venice-in-autumn-at-the-biennale-2025-where-to-eat-stay-near-the-pavilions`
- Eight merged slugs, each returning 308 to another article
- `porto-ercole-weekend-getaway-beaches-forts-from-rome-by-train-1`, returning 308 to the canonical Porto Ercole article
- `5-easy-day-trips-from-bordeaux-by-trainwine-villages-atlantic-air-medieval-streets`, excluded by request

**Live articles scanned: 168**

## Dating rule used

Flagged:

- the years 2023, 2024, 2025 and 2026
- 2027 and 2028 where they date a launch, season, or “look forward” piece
- “this summer”, “this autumn”, “this fall”, “this spring”, “this winter”, “this year”, “next year”, “last year”
- “upcoming 2025” and similar upcoming-year lists
- month names used as a specific event date, especially with a year or a numbered day tied to one edition
- close variants that pin the piece to a past moment, such as “currently showing” a named exhibition, or “now preparing” for a named race year

Not flagged:

- a month or season used only as practical travel advice, with no year and no “this”, unless it dates the article to one moment
- examples left unflagged: “Cinque Terre in September”, “Milan in August”, “visit in May”, “July and August”, “Paris in July and August”
- “currently” on its own, when it does not name a dated event or year

**Articles with dated wording: 24**

## Table

| Slug | Current title | Where the dated wording appears | Essential or framing |
| --- | --- | --- | --- |
| `europe-by-train-10-exciting-rail-journeys-to-look-forward-to-in-2027` | Europe by Train: 10 Exciting Rail Journeys to Look Forward to in 2027 | title: “in 2027”; slug: “2027”; excerpt: “in 2027”; body: “As 2026 draws to a close”, “in 2027”, “September 2026”, “summer 2027”, “Updated 20 December 2026”, and many other 2026/2027 launch dates | Essential. The piece is a 2026/2027 launch preview. |
| `europes-most-magical-christmas-markets-to-visit-by-train` | Europe's Most Magical Christmas Markets to Visit by Train | body: “2026 Christmas market dates”, “2026 Christmas market season”, “6 January 2027”, “In 2026, the change takes place on 13 December”, “Christmas 2027”, “in 2027”, “2026–27 festive season”; glance list dates such as “27 November–24 December” and “Late November–6 January” | Mixed. The 2026–27 market dates are this season’s edition. The article itself is a recurring guide. |
| `munich-to-milan-and-rome-by-frecciarossa` | Munich to Milan and Rome by Frecciarossa: Italy's New Direct Alpine Trains for 2027 | title: “for 2027”; excerpt: “From summer 2027”; body: “summer 2027”, “during 2026”, “December 2028” | Essential. The planned 2027 launch is the subject. |
| `brussels-to-milan-by-night-train` | Brussels to Milan by Night Train: Europe's New Sleeper Journey Through the Swiss Alps | body: “Launched in September 2026”, “From December 2026”, “9 September 2026”, “New for December 2026”, “13 December 2026” | Launch months are historical facts. “New for December 2026” is framing. |
| `48-hours-in-florence-this-autumn` | 48 Hours in Florence This Autumn: Renaissance Masterpieces, Hidden Courtyards and the Art of Avoiding the Crowds | title: “This Autumn”; slug: “this-autumn”; body: “20 October 2026 to 4 April 2027”, “this autumn and winter”, “before April 2027” | “This Autumn” is framing. The exhibition dates are an essential edition. |
| `spoleto-by-train` | Spoleto by Train: Umbria's Spectacular Hill Town, Just a Day Trip from Rome | body: “reopened to pedestrians in December 2024”; “The 70th edition is scheduled for 25 June to 11 July 2027” | Essential historical reopening and essential festival edition. |
| `london-to-zurich-by-train-via-strasbourg-and-lake-constance` | London to Zürich by Train: Take the Long Way via Strasbourg and Lake Constance | body: “In 2026, longer daytime opening operates through the main growing season before hours shorten during autumn.” | Framing tied to one year’s opening pattern. |
| `paris-to-venice-by-train-across-switzerland-and-the-alps` | Paris to Venice by Train: Across Switzerland and the Alps | body: “For autumn 2026 there is one important caveat.”; “between 17 August and 29 October”; “particularly important this autumn.” | Framing. The works window has already ended. |
| `madrid-to-sigüenza-by-train-a-medieval-escape-into-the-heart-of-castile` | Madrid to Sigüenza by Train: A Medieval Escape into the Heart of Castile | body: “Michelin stars in the 2026 guide” | Framing around one guide year. The stars themselves need checking. |
| `exploring-lake-geneva-by-train-the-lavaux-vineyards-vevey-montreux-and-chillon` | Exploring Lake Geneva by Train: The Lavaux Vineyards, Vevey, Montreux and Chillon | body: “check the 2026 schedule” | Framing. |
| `mount-pilatus-by-train-lucerne-s-most-spectacular-mountain-day-trip` | Mount Pilatus by Train: Lucerne’s Most Spectacular Mountain Day Trip | body: “In 2026, the cogwheel railway is scheduled to run from 11 May to 29 November, while the full boat-based Golden Round Trip operates until 18 October.” | The 2026 operating season is one year’s edition. |
| `the-palio-dei-rioni-castiglion-fiorentino-s-fiercest-tradition` | The Palio dei Rioni: Castiglion Fiorentino's Fiercest Tradition | body: “victory in the 2026 Palio dei Rioni”; caption and alt: “The Winning Team: Porta Romano wins the Palio dei Rioni 2026” | The 2026 winner is an essential edition result. The rest of the article is a tradition guide. |
| `castello-di-montecchio-vesponi-the-forgotten-fortress-above-tuscany-s-lost-lake` | Castello di Montecchio Vesponi: The Forgotten Fortress Above Tuscany's Lost Lake | body: “Visitors arriving this summer” | Framing. |
| `le-puy-en-velay-by-train-a-wild-spiritual-escape-in-spring` | Le Puy-en-Velay by Train: A Wild, Spiritual Escape this Autumn | title: “this Autumn” | Framing. |
| `nantes-the-atlantic-coast-in-spring-a-perfect-car-free-escape` | Nantes & the Atlantic Coast in Spring: A Perfect Car-Free Escape | body: “The cathedral reopened in September 2025 after the 2020 fire.” | Essential historical fact. |
| `sorrento-weekend-spring-2026-how-to-plan-the-perfect-coastal-escape-by-train` | Sorrento Weekend Spring 2026 – How to Plan the Perfect Coastal Escape by Train | title: “Spring 2026”; slug: “spring-2026”; body: “For summer 2026”; heading: “Book Early for Summer 2026”; alt text repeats the dated title | Framing. Spring 2026 has passed. |
| `best-wineries-to-visit-by-train-and-balloon-in-tuscany-this-autumn` | Best Tuscan Wineries to Visit by Train this autumn | title: “this autumn”; slug: “this-autumn” | Framing. |
| `salerno-the-southern-amalfi-coast-a-local-alternative` | Salerno & the Hidden Amalfi Coast: Vietri, Cetara and Erchie | body: “reopened in July 2024”; “completion in 2026/7” | 2024 reopening is historical. “2026/7” dates the terminal work. |
| `summer-in-rome-hidden-gems-cool-escapes` | Summer in Rome: Hidden Gems & Cool Escapes! | body: “currently showing a landmark exhibition of the legendary Albert Watson” | Close variant. It pins the guide to one exhibition. |
| `secret-corners-of-florence-where-to-escape-the-crowds-this-summer` | Secret Corners of Florence to discover this Autumn! | title: “this Autumn”; slug: “this-summer” | Framing. |
| `discover-the-arezzo-antiques-fair-tuscany-s-best-kept-market-secret` | Discover the Arezzo Antiques Fair: Tuscany’s Best-Kept Market Secret | body: “Upcoming 2025 Dates”; “For 2025, here are some key dates to mark”; August 2–3 through December 6–7 | The 2025 date list is a past edition. The monthly pattern is recurring. |
| `summer-festivals-in-tuscany-umbria-july-august-all-reachable-by-train` | Summer Festivals in Tuscany & Umbria (July–August) — All Reachable by Train! | body: “this summer”; “July 12–21, 2025”; “July 19–August 24, 2025”; “August 24–31, 2025”; “August 16, 2025”; “TBC for 2025”; “July 11–October 3, 2025” | Essential. The article is a 2025 festival-edition list. |
| `5-must-visit-summer-food-markets-in-italy-all-accessible-by-train` | 5 Must-Visit Summer Food Markets in Italy (All Accessible by Train!) | excerpt: “this summer”; body: “this summer” | Framing. |
| `experiencing-the-palio-di-siena-by-train-what-to-know-before-you-go` | Experiencing the Palio di Siena by Train: What to Know Before You Go | body: “now preparing for the second and even more anticipated race on August 16, 2025”; “Next Race Date: Palio dell'Assunta: August 16, 2025”; “Following a dramatic July race, the focus now shifts to the August Palio.” | The 2025 next-race wording is a past edition. The Palio itself is recurring. |

## Articles to retire rather than edit

These dates are essential to the article. No rewrite is drafted.

1. `europe-by-train-10-exciting-rail-journeys-to-look-forward-to-in-2027`  
   The title, slug, excerpt and body are a 2027 preview written as 2026 closes. An evergreen rewrite would replace the article.

2. `munich-to-milan-and-rome-by-frecciarossa`  
   The title and excerpt sell a summer 2027 launch. The body is a pre-launch briefing, including 2026 testing and a 2028 expansion aim.

3. `summer-festivals-in-tuscany-umbria-july-august-all-reachable-by-train`  
   Every listed festival date is a 2025 edition. This is the same kind of dated festival list as the already retired 2025 autumn festivals article.

Leave these live until approval. Do not edit them in this pass.

## Per-article proposals

Slugs stay unchanged in every case.

### 1. `europes-most-magical-christmas-markets-to-visit-by-train`

- New title: leave it. The current title is already evergreen.
- Excerpt: leave it.
- Body edits:
  - Old: `2026 Christmas market dates: 27 November to 24 December.`  
    New: `Christmas market dates: 27 November to 24 December. Confirm the current year's dates before travelling.`
  - Old: `2026 Christmas market dates: 23 November to 29 December.`  
    New: `Christmas market dates: 23 November to 29 December. Confirm the current year's dates before travelling.`
  - Old: `2026 Christmas market dates: 26 November to 23 December for the principal traditional markets.`  
    New: `Christmas market dates: 26 November to 23 December for the principal traditional markets. Confirm the current year's dates before travelling.`
  - Old: `2026 Christmas market dates: Dates vary by market, with traditional markets generally running until around Christmas Eve.`  
    New: `Christmas market dates: Dates vary by market, with traditional markets generally running until around Christmas Eve.`
  - Old: `2026 Christmas market dates: 20 November to 24 December.`  
    New: `Christmas market dates: 20 November to 24 December. Confirm the current year's dates before travelling.`
  - Old: `2026 Christmas market season: Late November to 6 January 2027.` (Bolzano / South Tyrol)  
    New: `Christmas market season: Late November to 6 January. Confirm the current year's dates before travelling.`
  - Old: `2026 Christmas market season: Late November to 6 January 2027.` (Merano)  
    New: `Christmas market season: Late November to 6 January. Confirm the current year's dates before travelling.`
  - Old: `2026 Christmas market dates: 27 November to 6 January 2027.`  
    New: `Christmas market dates: 27 November to 6 January. Confirm the current year's dates before travelling.`
  - Old: `2026 Plaza Mayor Christmas market dates: 27 November to 31 December.`  
    New: `Plaza Mayor Christmas market dates: 27 November to 31 December. Confirm the current year's dates before travelling.`
  - Old: `2026 cathedral Christmas market dates: 16 November to 23 December. Selected other festive markets and attractions continue into January.`  
    New: `Cathedral Christmas market dates: 16 November to 23 December. Selected other festive markets and attractions continue into January. Confirm the current year's dates before travelling.`
  - Old: `2026 Christmas market dates: 20 November to 23 December.`  
    New: `Christmas market dates: 20 November to 23 December. Confirm the current year's dates before travelling.`
  - Old: `2026 Christmas market dates: 27 November to 24 December.`  
    New: `Christmas market dates: 27 November to 24 December. Confirm the current year's dates before travelling.`
  - Old: `2026 market dates: Rathausplatz runs from 13 November to 26 December. The Schönbrunn market is scheduled to continue until 6 January 2027.`  
    New: `Market dates: Rathausplatz runs from 13 November to 26 December. The Schönbrunn market is scheduled to continue until 6 January. Confirm the current year's dates before travelling.`
  - Old: `2026 Christmas market dates: 19 November to 1 January 2027 for the principal historic centre market.`  
    New: `Christmas market dates: 19 November to 1 January for the principal historic centre market. Confirm the current year's dates before travelling.`
  - Old: `European railway timetables undergo their annual major change in mid-December. In 2026, the change takes place on 13 December.`  
    New: `European railway timetables undergo their annual major change in mid-December.`
  - Old: `Whether you're planning a last-minute festive escape, a winter adventure or looking ahead to Christmas 2027, travelling by train allows you to discover more of Europe at your own pace.`  
    New: `Whether you're planning a last-minute festive escape, a winter adventure or looking ahead to Christmas, travelling by train allows you to discover more of Europe at your own pace.`
  - Old: `And if you're looking for a Christmas gift for someone who loves to travel, why not give them the inspiration to plan their own European rail adventure in 2027?`  
    New: `And if you're looking for a Christmas gift for someone who loves to travel, why not give them the inspiration to plan their own European rail adventure?`
  - Old: `Travel information and principal Christmas market dates relate to the 2026–27 festive season. Train journey times are approximate and vary by service. Always check current timetables and seasonal opening hours before travelling.`  
    New: `Travel information and principal Christmas market dates are a guide only. Dates change each year. Train journey times are approximate and vary by service. Always check current timetables and seasonal opening hours before travelling.`
  - The closing glance list repeats the same season’s numbered dates without the year, for example `Strasbourg, France. 27 November–24 December.` Keep those lines only after the dates are verified, and keep the existing note that dates refer to the principal markets.
- Verify: every market opening date above, because the published ranges were written for 2026–27.

### 2. `brussels-to-milan-by-night-train`

- New title: leave it.
- Excerpt: leave it.
- Body edits. Keep the historical launch month. Change only wording that still presents December 2026 as new or forthcoming.
  - Old: `And the service is already evolving. From December 2026, a revised route through Belgium and the Netherlands brings the sleeper within easier reach of even more European travellers.`  
    New: `And the service is already evolving. A revised route through Belgium and the Netherlands brings the sleeper within easier reach of even more European travellers.`
  - Old: `Under the revised timetable introduced in December 2026, the train heads north towards Antwerp before crossing into the Netherlands, stopping at Breda and Eindhoven, then continuing towards Cologne in Germany.`  
    New: `Under the revised timetable, the train heads north towards Antwerp before crossing into the Netherlands, stopping at Breda and Eindhoven, then continuing towards Cologne in Germany.`
  - Old: `New for December 2026: More Ways to Reach Italy by Sleeper`  
    New: `More Ways to Reach Italy by Sleeper`
  - Old: `From 13 December 2026, the train serves Antwerp, Breda and Eindhoven before continuing towards Cologne, opening up direct overnight connections from the southern Netherlands to Switzerland and northern Italy.`  
    New: `The train serves Antwerp, Breda and Eindhoven before continuing towards Cologne, opening up direct overnight connections from the southern Netherlands to Switzerland and northern Italy.`
  - Old: `Check the new timetable. From 13 December 2026, the service follows a revised route through Antwerp, Breda and Eindhoven. Check the operating days and departure times for your particular date.`  
    New: `Check the new timetable. The service follows a revised route through Antwerp, Breda and Eindhoven. Check the operating days and departure times for your particular date.`
- Leave as historical facts: `Launched in September 2026`, `In September 2026`, `Launched on 9 September 2026`, `only launched in September 2026`.
- Verify: current operating nights, route via Antwerp/Breda/Eindhoven, and whether the sleeper still runs.

### 3. `48-hours-in-florence-this-autumn`

- New title: `48 Hours in Florence: Renaissance Masterpieces, Hidden Courtyards and the Art of Avoiding the Crowds`
- Excerpt: leave it.
- Body edits:
  - Old: `If you're visiting before April 2027, make time for the Artemisia Gentileschi exhibition at the Museo degli Innocenti. It's one of the most interesting cultural reasons to visit Florence this autumn and winter.`  
    New: `If you're visiting before April 2027, make time for the Artemisia Gentileschi exhibition at the Museo degli Innocenti. It's one of the most interesting cultural reasons to visit Florence while the exhibition is open.`
- Leave the exhibition dates `20 October 2026 to 4 April 2027`. They are the edition.
- Leave the first-person October visit. That is a travelogue month, not “this October”.
- Verify: the exhibition is still scheduled to close on 4 April 2027, and tickets still include the permanent collection.

### 4. `london-to-zurich-by-train-via-strasbourg-and-lake-constance`

- New title: leave it.
- Excerpt: leave it.
- Body edit:
  - Old: `It is open throughout the year, although the experience changes dramatically with the seasons. In 2026, longer daytime opening operates through the main growing season before hours shorten during autumn.`  
    New: `It is open throughout the year, although the experience changes dramatically with the seasons. Longer daytime opening operates through the main growing season before hours shorten during autumn.`
- Verify: current opening hours for the garden or island this sentence describes.

### 5. `paris-to-venice-by-train-across-switzerland-and-the-alps`

- New title: leave it.
- Excerpt: leave it.
- Body edits:
  - Old: `For autumn 2026 there is one important caveat. Engineering works in France are affecting some TGV Lyria services between Paris and Basel/Zurich between 17 August and 29 October, with some trains cancelled or diverted and certain journeys taking around an hour longer.`  
    New: `Check your exact train before booking. Engineering works can affect some TGV Lyria services between Paris and Basel/Zurich, with some trains cancelled or diverted and certain journeys taking around an hour longer.`
  - Old: `Don't let that put you off. It simply makes checking your exact train before booking particularly important this autumn.`  
    New: `Don't let that put you off. It simply makes checking your exact train before booking particularly important.`
- Verify: whether any current Lyria works still cancel or divert trains. The 17 August to 29 October window is over.

### 6. `madrid-to-sigüenza-by-train-a-medieval-escape-into-the-heart-of-castile`

- New title: leave it.
- Excerpt: leave it.
- Body edit:
  - Old: `El Doncel and nearby Molino de Alcuneza both hold Michelin stars in the 2026 guide, while newer restaurants and gastro-bars have expanded the range of more informal choices.`  
    New: `El Doncel and nearby Molino de Alcuneza both hold Michelin stars, while newer restaurants and gastro-bars have expanded the range of more informal choices.`
- Verify: both restaurants still hold those stars.

### 7. `exploring-lake-geneva-by-train-the-lavaux-vineyards-vevey-montreux-and-chillon`

- New title: leave it.
- Excerpt: leave it.
- Body edit:
  - Old: `Timetables vary considerably by season, so check the 2026 schedule rather than assuming a particular boat will operate.`  
    New: `Timetables vary considerably by season, so check the current schedule rather than assuming a particular boat will operate.`
- Verify: CGN seasonal boat services still need a current timetable check.

### 8. `mount-pilatus-by-train-lucerne-s-most-spectacular-mountain-day-trip`

- New title: leave it.
- Excerpt: leave it.
- Body edit:
  - Old: `The cogwheel railway normally operates from spring to late autumn, while the boat element has a shorter operating season. In 2026, the cogwheel railway is scheduled to run from 11 May to 29 November, while the full boat-based Golden Round Trip operates until 18 October.`  
    New: `The cogwheel railway normally operates from spring to late autumn, while the boat element has a shorter operating season. Check the current year's operating dates for the cogwheel railway and the full boat-based Golden Round Trip before travelling.`
- Verify: current Pilatus cogwheel and Golden Round Trip dates. The 11 May, 29 November and 18 October dates were the 2026 season.

### 9. `the-palio-dei-rioni-castiglion-fiorentino-s-fiercest-tradition`

- New title: leave it.
- Excerpt: leave it. The stored excerpt does not include the year.
- Body, alt and caption edits:
  - Old: `Drums echoed through the streets, church bells rang out across the rooftops, and supporters of Porta Romana celebrated another memorable victory in the 2026 Palio dei Rioni.`  
    New: `Drums echoed through the streets, church bells rang out across the rooftops, and supporters of Porta Romana celebrated another memorable victory in the Palio dei Rioni.`
  - Old: `The Winning Team: Porta Romano wins the Palio dei Rioni 2026`  
    New: `The Winning Team: Porta Romano wins the Palio dei Rioni`
  - Same year-only change in the image alt and caption.
- Verify: Porta Romana did win in 2026. The caption currently says “Porta Romano”; leave that spelling unless a later pass is approved to correct it.
- Also verify the nearby line `The current champions.` It is not a year, but it dates the district note to the latest result.

### 10. `castello-di-montecchio-vesponi-the-forgotten-fortress-above-tuscany-s-lost-lake`

- New title: leave it.
- Excerpt: leave it.
- Body edit:
  - Old: `Visitors arriving this summer will discover far more than a picturesque castle.`  
    New: `Visitors will discover far more than a picturesque castle.`
- Verify: none beyond the existing access and opening arrangements.

### 11. `le-puy-en-velay-by-train-a-wild-spiritual-escape-in-spring`

- New title: `Le Puy-en-Velay by Train: A Wild, Spiritual Escape in Autumn`
- Excerpt: leave it. It describes autumn as a season and does not say “this Autumn”.
- Body: no dated “this Autumn” hit.
- Note: the slug still says `in-spring` while the title now says autumn. Do not change the slug.

### 12. `sorrento-weekend-spring-2026-how-to-plan-the-perfect-coastal-escape-by-train`

- New title: `Sorrento Weekend: How to Plan the Perfect Coastal Escape by Train`
- Excerpt: leave it. It is not dated.
- Body and image edits:
  - Old: `For summer 2026, planning ahead is key — Sorrento remains calmer than many Amalfi towns, but demand for accommodation, ferries and beach clubs is high.`  
    New: `Planning ahead is key — Sorrento remains calmer than many Amalfi towns, but demand for accommodation, ferries and beach clubs is high.`
  - Old: `Where to Stay (Book Early for Summer 2026)`  
    New: `Where to Stay (Book Early for Summer)`
  - Alt text currently repeats `Sorrento Weekend Spring 2026 – How to Plan the Perfect Coastal Escape by Train`, including the `sorrento 2` and `sorrento 5` variants.  
    New alt: `Sorrento Weekend: How to Plan the Perfect Coastal Escape by Train`, keeping any existing `sorrento 2` / `sorrento 5` suffix.
- Verify: none required for the year drop. Ferry and beach-club demand remains seasonal advice.

### 13. `best-wineries-to-visit-by-train-and-balloon-in-tuscany-this-autumn`

- New title: `Best Tuscan Wineries to Visit by Train`
- Excerpt: leave it.
- Body: no “this autumn” hit.
- Slug still contains `this-autumn`. Do not change it.

### 14. `salerno-the-southern-amalfi-coast-a-local-alternative`

- New title: leave it.
- Excerpt: leave it.
- Body edit:
  - Old: `The airport currently offers direct access to Salerno from Ryanair, Easyjet and Volotea, with a new terminal under construction for completion in 2026/7.`  
    New: `The airport currently offers direct access to Salerno from Ryanair, Easyjet and Volotea, with a new terminal under construction.`
- Leave: `reopened in July 2024`. That is a historical fact.
- Verify: whether the new terminal is still under construction, and whether Ryanair, easyJet and Volotea still serve the airport.

### 15. `summer-in-rome-hidden-gems-cool-escapes`

- New title: leave it.
- Excerpt: leave it.
- Body edit:
  - Old: `Palazzo delle Esposizioni: Grand exhibition space currently showing a landmark exhibition of the legendary Albert Watson with over 200 of his photographs taken in and around Rome.`  
    New: `Palazzo delle Esposizioni: Grand exhibition space with rotating photography and art shows.`
- Also note the heading `Missed the Caravaggio Exhibition? See Him for Free in Churches`. That exhibition is unnamed and undated. Leave it unless a later pass wants exhibition-specific headings removed.
- Verify: the Albert Watson show is no longer the current exhibition.

### 16. `secret-corners-of-florence-where-to-escape-the-crowds-this-summer`

- New title: `Secret Corners of Florence to Discover`
- Excerpt: leave it. “Florence in Autumn is magical” is seasonal, not “this Autumn”.
- Body: no “this Autumn” hit.
- Slug still contains `this-summer`. Do not change it.

### 17. `discover-the-arezzo-antiques-fair-tuscany-s-best-kept-market-secret`

- New title: leave it.
- Excerpt: leave it.
- Body edits:
  - Old: `📅 Upcoming 2025 Dates`  
    New: `📅 When the fair takes place`
  - Old: `The fair takes place on the first weekend of every month, including both Saturday and Sunday. For 2025, here are some key dates to mark:`  
    New: `The fair takes place on the first weekend of every month, including both Saturday and Sunday. Check the current year's first-weekend calendar before travelling.`
  - Remove the past edition list: `August 2–3`, `September 6–7`, `October 4–5`, `November 1–2`, `December 6–7`.
- Verify: the fair still runs on the first weekend of every month.

### 18. `5-must-visit-summer-food-markets-in-italy-all-accessible-by-train`

- New title: leave it.
- New excerpt (143 characters): `Italy's summer food markets bring local life to Rome, Tuscany, Florence, Venice and Naples, and many sit a short walk from the railway station.`
- Body edit:
  - Old: `If you’re heading to Italy this summer and want to experience local life beyond the usual tourist sites, don’t miss the country’s vibrant food markets.`  
    New: `If you’re heading to Italy and want to experience local life beyond the usual tourist sites, don’t miss the country’s vibrant food markets.`
- Verify: the five markets still operate in summer and remain reachable from the stations named in the article.

### 19. `experiencing-the-palio-di-siena-by-train-what-to-know-before-you-go`

- New title: leave it.
- Excerpt: leave it.
- Body edits:
  - Old: `The first Palio of the season took place on July 2, and the city is now preparing for the second and even more anticipated race on August 16, 2025.`  
    New: `The Palio is held twice each summer, on 2 July and 16 August.`
  - Old: `🏆 Next Race Date: Palio dell'Assunta: August 16, 2025`  
    New: `🏆 Race dates: Palio di Provenzano on 2 July and Palio dell'Assunta on 16 August`
  - Old: `Following a dramatic July race, the focus now shifts to the August Palio.`  
    New: `After the July race, attention turns to the August Palio.`
- Leave the recurring trial-race window `from August 13–15`. That is the usual prove calendar, not a numbered year.
- Verify: the Palio is still held on 2 July and 16 August, apart from any extraordinary race. Also verify the contrada notes if they were written for the 2025 August field.

### Hits with no edit proposed

- `spoleto-by-train`: leave `December 2024` and `25 June to 11 July 2027`. Both are essential. Verify the 70th Festival dei Due Mondi dates before anyone relies on them.
- `nantes-the-atlantic-coast-in-spring-a-perfect-car-free-escape`: leave `The cathedral reopened in September 2025 after the 2020 fire.` That is a historical fact. Verify the cathedral is still open to visitors.

## Slugs that contain a year

Do not change these slugs.

1. `europe-by-train-10-exciting-rail-journeys-to-look-forward-to-in-2027`  
   A later slug change would mean a new URL, a 308 from this slug to the new one, sitemap and listing updates, and Search Console handling. This plan does not propose that. The article is in the retire list.

2. `sorrento-weekend-spring-2026-how-to-plan-the-perfect-coastal-escape-by-train`  
   Same redirect work would be needed if the slug were ever changed: keep this URL, 308 it to any new slug, and update sitemap, listings and internal links. This plan proposes a new title, body and alt text only. The dated slug stays.

Season-dated slugs, also left unchanged:

- `48-hours-in-florence-this-autumn`
- `best-wineries-to-visit-by-train-and-balloon-in-tuscany-this-autumn`
- `secret-corners-of-florence-where-to-escape-the-crowds-this-summer`
- `le-puy-en-velay-by-train-a-wild-spiritual-escape-in-spring` (slug and title seasons already disagree)

## Facts to verify

- Christmas market dates for each city named in the markets article
- European Sleeper Brussels–Milan operating nights and the Antwerp/Breda/Eindhoven route
- Artemisia Gentileschi exhibition closing date, 4 April 2027
- Seasonal opening hours on the London to Zürich route
- Current TGV Lyria works between Paris and Basel/Zurich
- Michelin stars for El Doncel and Molino de Alcuneza
- CGN Lake Geneva boat timetable
- Pilatus cogwheel and Golden Round Trip operating dates
- Porta Romana as the latest Palio dei Rioni winner, and the “current champions” line
- Salerno airport airlines and whether the new terminal is still unfinished
- Whether the Albert Watson exhibition is still on at Palazzo delle Esposizioni
- Arezzo antiques fair still on the first weekend of each month
- Summer food-market dates and station access
- Palio di Siena still on 2 July and 16 August
- Festival dei Due Mondi 70th edition, 25 June to 11 July 2027
- Nantes cathedral still open after the September 2025 reopening
- For the retire list, if those articles stay live: 2027 Frecciarossa launch, other 2027 rail start dates, and 2026 festival dates already past

## Backup

Path: `reports/evergreen-backup.json`

The file opens. Row count: 19.

It stores the current title, excerpt and body of every article proposed for edit. Retire-only articles are not included. Spoleto and Nantes are not included, because no edit is proposed.

## Confirmation

Nothing was written to Supabase. No live article was edited. No slug was changed. The Bordeaux day-trips article was not touched. Waiting for approval.
