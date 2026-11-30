# M97 apps site

Static site. No build step, no framework, no server code.

    index.html      the list of apps (Cards / List toggle, theme switch)
    app.html        one app page, opened as app.html?id=<app id>
    apps.json       the only file you edit to publish a release
    assets/style.css
    assets/site.js
    assets/logo.png     hexagon logo (header, homepage hero, favicon)
    assets/favicon.png
    assets/icon-m-browser-97.png   M Browser 97 app icon (card, list row, app page)

## Publish a new version

1. Upload the new APK somewhere it can be downloaded (GitHub Releases is free).
2. Open `apps.json` and change `version`, `size`, `updated` and `apk` for that app.
   Add a line to `changelog` for what changed.
3. Save. That is the whole release.

Every field the site shows comes from `apps.json`:

    id          short slug, also the ?id= in the app page URL
    name        shown on the card and the app page
    version     "1.0.0"
    size        "98 MB"
    updated     "2026-11-30"
    requires    "Android 8.0 or newer"
    package     "com.m97.browser"
    price       "Free"
    icon        path to the app icon (a square PNG, rounded corners transparent)
    short       one or two lines, used in List view
    description full paragraph, used on the app page
    changelog   array of lines, newest first
    apk         direct download URL
    comingSoon  true hides the download button and greys the row

To add a second app, copy the M Browser 97 object and change the values.
Delete the `comingSoon` object when you no longer want the grey placeholder.

## Put it online for free

GitHub Pages:

1. Create a repository (public is fine, private needs Pages on a paid plan).
2. Upload these files to the root of the repository.
3. Settings -> Pages -> Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
4. Wait a minute. The site is at https://<user>.github.io/<repo>/.

The APK itself can live in the same repository's Releases tab, or anywhere
that serves a direct file link.

## Themes

Four themes: purple (default), burgundy, black, navy. The choice is saved in
the browser. Add `?theme=navy` to the URL to test one, `?view=list` for the
list layout.
