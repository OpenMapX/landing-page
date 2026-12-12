# The Hamburg map

A visitor should know what OpenMapX does before deciding whether to run it. Give people an immediate path to the public map, a clear way to assess self-hosting and a reason to remember the project. Make a real journey the link between the two halves of the site. Keep documentation, release status and regional coverage in their own authoritative homes.

## Why this design

The earlier Immich-derived site repeated the logo before the first action and never showed a working map on the homepage. Its search opened a short menu of links. Its feature catalogue, roadmap and install page each carried details that had to be synchronised with the app.

I considered a developer-first installation page, a live interactive map and a short illustrated introduction with a real route comparison. The first would miss map users. The second would duplicate the application, add a renderer and trigger network requests before a visitor chose a provider. The third lets people recognise the product, compare real results and use the website without third-party scripts or data requests.

The single visual idea is a folded paper map with the city rising off it. The next section shows how the actual web app sees that city. Keep these two things visibly distinct. Do not animate the page on scroll, cycle a headline, add switches that imitate working map controls or use a wall of uniform feature cards.

## Opening spread

    mark OpenMapX            Features   Self-hosting   Community   Docs ↗         GitHub ↗   theme

    Open-source maps                    [ unfolded Hamburg map, tilted slightly ]
    for everyday trips.
    Find places, compare routes and catch
    the next train. Use OpenMapX in your
    browser or run it on your own server.
    [ Open the map ↗ ]  [ Self-host OpenMapX ]

    From the station to the harbour                [ By bike | On foot | Transit ]
    Hamburg Hauptbahnhof to the Elbphilharmonie
    [ full, current example for the selected mode ]
    [ brief observation, visible credits and link to explore Hamburg ]

Use an airy near-white canvas (#fcfdf9), dark green ink (#10271c), muted copy (#45574f), brand leaf (#207e23), mist (#e8f2eb) and a deep forest hosting section (#103526). Keep the reds and blues in the artwork. Use a dark forest alternative with pale text and lighter green actions. Local Google Sans Flex variable type, close-set display, less weight than the previous page. Body text about 17–20 px. Limit prose to readable lines. Use one clear button style with generous hit areas, an outline for secondary actions and understated links.

At 1280 px, a roughly 1120 px centred content area starts around x=80. Header about 80 px. The hero is a 47/53 split, with the type and illustration centred vertically. Aim for two balanced headline lines on wide screens, about 58–72 px depending on font metrics, weight 620–680, line height around 1.03 and optical tracking. Leave the artwork unframed. A light directional shadow and a slight counterclockwise tilt suit the paper. Keep every corner inside the viewport. The second section should start within the first desktop screen. On phones keep the wordmark, menu and theme easy to find, lead with the title and actions, show the full illustration and stack the route comparison. Keep the buttons legible at 320 px. Never shrink a desktop map to phone size.

## Story and destinations

- Show real captures of one Hamburg trip in three travel modes. Start with cycling. Let people change the selected example by keyboard or touch without auto-play. Show a short, concrete observation for each mode and make clear these are examples, not current travel times. Preserve direct access to the examples without JavaScript. Link to [Hamburg in OpenMapX](https://openmapx.com/?map=53.5473,9.995,14) using the common camera format. The public deployment used wp while the source used waypoint at review time. Do not publish a version-dependent route link.
- Follow with a compact invitation to discover places, save a list and change layers. Use a considered illustration or real city view alongside concise text. Give hosting its own strong section. Explain the choice between local and hosted data sources and link to requirements and setup. Close with the experimental status, a useful invitation to contribute and a navigable footer.
- Features is an illustrated guide organised around tasks, including search, lists, routing, public transport, layers, offline limits and a link to the web app instructions. Self-hosting helps an operator choose services and understand the setup, cost and privacy trade-offs. Community points to code, discussions, reporting, translations, documentation and extensions. The docs are the reference for commands and detailed setup.
- Retain /download and its #offline anchor for using the web app, /roadmap for project status without speculative promises, the blog and its existing article, feeds, legal pages, and /milestones redirect. Preserve website versus instance disclosures. Do not imply store availability, anonymous saved lists, universal coverage, offline route creation, or that all providers stay local.
- Keep shared layout, project name, navigation, links, palette, and the example switcher separate from Hamburg-specific content. Another project such as OpenConditions could use road-condition examples and a different action in the same frame. Do not create a second site or a multi-tenant framework.

## Artwork and credits

The original folded-map artwork (harbour.webp and harbour-small.webp) was created for this design with the built-in OpenAI image generator. It is an illustration, not geographic data. The station, canals and concert hall connect the cover to the actual route below.

The other WebP images are Chrome captures of [OpenMapX](https://openmapx.com) on 12 December 2026 in Hamburg, Germany. They are static examples at 1440 × 900 and 450 × 780. The trip starts at Hamburg Hbf (53.5528, 10.0067) and ends at the Elbphilharmonie (53.54135, 9.9843). The city view looks over the canal district (53.54294, 9.9926). Its phone version is a dedicated 560 × 540 capture. Preserve visible source lines inside the captures and provide legible linked credits adjacent to each displayed map.

- All captures include [© OpenMapTiles](https://openmaptiles.org/) and [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
- Cycling uses BRouter. Walking uses Valhalla. Public transport is via [Transitous and its data sources](https://transitous.org/sources/).
- The desktop captures include weather from [DWD](https://www.dwd.de/) via [Bright Sky](https://brightsky.dev/) with modified data. The phone route credits also include [Mapterhorn](https://mapterhorn.com/attribution/).

The small canal view credits OpenMapTiles and OpenStreetMap contributors. The social preview pairs the original artwork with the project mark, type and headline.

## Delivery

Generate static HTML, serve assets locally, optimise responsive sources and load only the active screenshot on enhancement. No client router, map runtime, trackers, speculative connections or external fonts. Use the [Vercel UI SDK](https://github.com/vercel-labs/ui) for the mode control and apply [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance-src) to responsive layout, progressive enhancement, performance and accessibility. Verify headings, landmarks, theme, reduced motion, keyboard navigation, focus, no-script access, links, feeds, 404 behaviour, build-time legal inputs and the static hosting image. Review both desktop and phone layouts in a real browser.
