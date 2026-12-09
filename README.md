# Baby Clothes Size

Enter a baby's length in centimetres or age in months to get one suggested EU clothing size. The calculator uses length when provided. An age-only result is an estimate. Entries stay in the current page and are never saved or sent by the app.

## Sizing

The calculator uses the baby sizes from the [C&A size guide](https://www.c-and-a.com/eu/en/shop/baby-clothes-sizes). Between length cutoffs, it selects the next size up. When age bands meet, it selects the band that starts at the entered age. For age alone below one month, it suggests size 56 because the smallest sizes depend on length.

## Run locally

```sh
python3 -m http.server 5173
```

Open [localhost:5173](http://localhost:5173). To test offline mode, use [growth-track.localhost:5173](http://growth-track.localhost:5173). The app skips service worker registration on plain localhost and 127.0.0.1.

## Checks and publishing

```sh
node .github/check.mjs
node --test .github/sizing.test.mjs
```

GitHub Actions runs both commands on pull requests and pushes to `main`. To publish, configure GitHub Pages to deploy from the root of `main`. The app needs no build or dependencies. Its relative paths also work under the default GitHub Pages repository URL.

Update the cache version in `sw.js` when you change the app shell or its assets. The service worker caches the app files for offline use.
