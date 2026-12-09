# Baby Clothes Size

Enter a baby's length in centimetres, weight in kilograms, or age in months to get one suggested EU clothing size. Entries stay in the current page and are never saved or sent by the app.

## Language

The page chooses English or Spanish from the browser’s language preferences. English is the fallback. The language picker saves a manual choice on the device. It does not save measurements.

## Sizing

The [Little Labels EU size guide](https://www.thelittlelabels.com/pages/size-guide) covers sizes 56 to 92. The calculator selects the smallest size whose upper limits cover the available measurements. If length and weight point to different sizes, it picks the larger size. With age alone, the result is an estimate based on the retailer's age bands.

The optional percentile fields use WHO [length-for-age](https://www.who.int/tools/child-growth-standards/standards/length-height-for-age) and [weight-for-age](https://www.who.int/tools/child-growth-standards/standards/weight-for-age) tables for ages 0 to 24 months. Select the same chart as the original percentile. The calculator interpolates between published monthly values and uses estimates only for missing measurements. Age bands are used only when there are no measured or estimated dimensions.

## Run locally

```sh
python3 -m http.server 5173
```

Open [localhost:5173](http://localhost:5173). To test offline mode, use [growth-track.localhost:5173](http://growth-track.localhost:5173). The app skips service worker registration on plain localhost and 127.0.0.1.

## Checks and publishing

```sh
node .github/check.mjs
node --test .github/*.test.mjs
```

GitHub Actions runs both commands on pull requests and pushes to `main`. To publish, configure GitHub Pages to deploy from the root of `main`. The app needs no build or dependencies. Its relative paths also work under the default GitHub Pages repository URL.

Update the cache version in `sw.js` when you change the app shell or its assets. The service worker caches the app files for offline use.
