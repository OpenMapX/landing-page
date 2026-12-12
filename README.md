# OpenMapX website

[openmapx.org](https://openmapx.org) is a static Astro site. The map runs at
[openmapx.com](https://openmapx.com). The application and its documentation
live in [OpenMapX/openmapx](https://github.com/OpenMapX/openmapx).

## Work locally

Use Node 24 and the pnpm version pinned in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm check` checks Astro and TypeScript. `pnpm build` writes static files to
`dist/`. Use `pnpm preview` to inspect that build locally.

`pnpm test` rebuilds and runs Node tests on the generated pages, assets,
internal links, feeds, metadata, theme and comparison. The capture tests use
the built HTML and CSS in jsdom at 390, 640, 641 and 1280 CSS pixels to check
the picture sources, dimensions, destinations and visible credit links.
Two temporary builds under `.astro/` exercise the legal defaults and synthetic
overrides. The tests leave the regular build and any local operator file in place.

`pnpm test:container` needs Docker with Compose and curl. It checks the
Compose configuration, builds the image and runs nginx on a disposable
loopback port. It verifies clean URLs, feed types, redirects, asset caching,
the health check and missing pages without joining the proxy network.

## Content and design

- [DESIGN.md](DESIGN.md) describes the opening spread, source images and credits.
  Keep the original framing and linked attribution when replacing a capture.
  [NOTICE.md](NOTICE.md) records licences and project history.
- [Site settings](src/site.ts) hold the brand, destinations, navigation and
  feeds. Update the shared Open Graph and Twitter alt text when replacing
  the 1200 × 630 social preview. Browser tabs use the 16 and 32 px images
  in `favicon.ico`. The 512 px PNG remains available at its original URL.
  [Global CSS](src/styles/global.css) defines the palette, typography,
  spacing and controls. The local Latin variable font loads once.
- [Hamburg content](src/content/hamburg.ts) supplies the examples to the
  [comparison](src/components/Comparison.astro). Link to the public map
  with the camera coordinates. Route parameter names can vary by version.
- [Pages](src/pages) are static. The sitemap discovers Astro pages and
  excludes the error page. Keep published slugs and the offline anchor stable.
  The original [article](src/content/hello-openmapx.md) supplies the UUID,
  author and dates to the [feed builder](src/lib/blog.ts). New articles need
  a route, an index entry, a feed entry and corresponding test coverage.
- Product copy was checked against [bb4800e30](https://github.com/OpenMapX/openmapx/tree/bb4800e309f18f438e27eaca1fdaf11bfc6638c8).
  Check current product source and docs before changing claims. Availability
  on a particular instance depends on its version, configuration and providers.

### Hamburg captures and credits

The home and Features pages share [CityView](src/components/CityView.astro).
Its picture and label open the [tilted canal view](https://openmapx.com/?map=53.54294,9.9926,16.3,-28,55).
Set the intrinsic image dimensions in [Capture](src/components/Capture.astro).
Keep its 40rem breakpoint aligned with [MapCredits](src/components/MapCredits.astro).
Every capture credits OpenMapTiles and OpenStreetMap contributors.
Routes also credit BRouter, Valhalla or Transitous and its data sources.

| Capture | Up to 40rem | Above 40rem |
| --- | --- | --- |
| Canal | 560 × 540, base credits only | 1440 × 900, add DWD via Bright Sky (modified data) |
| Home routes | 450 × 780, add Mapterhorn | 1440 × 900, add DWD via Bright Sky (modified data) |
| Features transit | 450 × 780, add Mapterhorn | 450 × 780, add Mapterhorn |

## Interaction and performance checks

Only the comparison imports the [UI SDK](https://github.com/vercel-labs/ui).
Read the installed `@ui-sdk/web/docs/llms.txt` and `docs/components/tabs.md`
when updating the paired core and web packages. Native buttons inside
`ui-tabs` receive keyboard behaviour and ARIA relationships from the SDK.
The first picture renders immediately in HTML. Other pictures stay in
templates until selection. With scripts disabled, all three are in the document.
The SDK test bridge runs only in the Node tests.

The [Modern Web Guidance source](https://github.com/GoogleChrome/modern-web-guidance-src)
documents the CLI. The redesign used focused searches including the following.

```sh
npx -y modern-web-guidance@1.0.4 search "serve responsive images"
npx -y modern-web-guidance@1.0.4 search "switch dark mode"
npx -y modern-web-guidance@1.0.4 search "implement accessible tabs"
npx -y modern-web-guidance@1.0.4 retrieve "responsive-design,optimize-image-priority,typography"
npx -y modern-web-guidance@1.0.4 retrieve "navbar,tabs,accessibility,dark-mode-toggle"
npx -y modern-web-guidance@1.0.4 legacy-scan src
```

The initial scan flagged the class-based theme override. The new head script
sets the colour scheme before paint, and CSS follows the system by default.
The repeat scan reported zero findings across 38 qualified guides. The scan
covers a subset of the guidance. Check these behaviours in a browser too.

1. At 320, 390, 768, 1024, 1280 and 1440 CSS pixels, inspect both themes,
   reflow at 200% zoom and check that all map corners and source lines fit.
   On home and Features, check both sides of 40rem against the table above.
   Throttle image loading and confirm the canal picture reserves its space.
   Check that the picture and label form one focusable link to the tilted map.
2. Check the skip link, visible focus, native menu dismissal with Escape,
   system preference changes and a persisted override after reload. Repeat
   with storage blocked, reduced motion and scripting disabled.
3. Tab to the mode group. Check arrow keys, Home, End and touch. Confirm
   the selected state, label, panel and caption with a screen reader.
4. With an empty cache, confirm the hero has high priority and only the
   active journey picture loads until another mode is selected. Check that
   only the matching canal image loads and the tab icon uses `favicon.ico`.
   All resources come from the website. No map provider requests are needed.

## Operator details and packaging

Copy [.env.example](.env.example) to `.env` and fill in the public
`PUBLIC_LEGAL_*` values on the build host. The site deliberately renders
visible placeholders for missing operator details. Keep real details out of
source control. Check the legal pages before publishing. The retention value
only changes the notice. Verify log deletion, hosting arrangements and the
applicable disclosures separately.

```sh
docker build -t openmapx-landing .
```

The build stage reads `.env` and the final image receives only the generated
site and [nginx configuration](nginx.conf). Rebuild after changing any value.
The [Compose configuration](docker-compose.yml) expects the existing external
`docker_openmapx` network and Traefik. Static hosts need equivalent rules for
`/milestones` and a custom 404 response. See [the redirects file](public/_redirects).
