<img src="assets/icon128.png" width="80" alt="">

# Cookie Cooker

Cookie Cooker answers supported cookie prompts in Chrome, Microsoft Edge and Firefox. Choose which of six optional categories to allow once, then pause automation on any site or give it a separate set of preferences. All six categories start off. The interface starts in English, regardless of browser language. Select TR to switch to Turkish or EN to switch back. Your choice is saved in this browser.

![Cookie Cooker settings](store/settings-en.png)

## Install a development build

Get the browser-specific ZIP from **Releases** and extract it. In Chrome open `chrome://extensions`, or in Edge open `edge://extensions`. Enable Developer mode, choose **Load unpacked**, and select the folder containing manifest.json. Keep this folder in place. For a temporary Firefox installation, open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on** and select the Firefox manifest. The unsigned build lasts until Firefox restarts. Minimum Firefox version is 142.

## Using the extension

- Open the toolbar button on a website to pause it or customize the site's choices. Exceptions use the exact host, including any non-default port. They override the general choices until removed. The global pause switch takes priority.
- Changes apply on the next page load. Existing consent cookies remain in place. Use a site's own privacy controls to withdraw a previous choice.
- A check mark records interaction with a banner. Providers can change their forms or ignore a request. Check important choices on the site. This extension does not block network traffic, clear cookies or guarantee compliance.
- The 202 bundled rules include site-specific variants and helper rules. This is a rule count. Live compatibility varies with location, timing, page markup and site permissions.

## Türkçe

Arayüz ilk açılışta İngilizcedir. Türkçeye geçmek için TR düğmesine bas. Dil seçimin tarayıcında saklanır. Desteklenen çerez bildirimleri, seçtiğin kategorilere göre yanıtlanır. Başlangıçta isteğe bağlı altı kategori kapalıdır. Araç çubuğundan bir site için farklı seçimler yapabilir veya otomatik yanıtı duraklatabilirsin. Site istisnaları genel kategori ayarlarından önceliklidir. Değişiklikler sayfa yeniden yüklendiğinde uygulanır. Daha önce verilmiş izinleri değiştirmek için sitenin kendi gizlilik ayarlarını kullan.

Chrome veya Edge için sürümler bölümündeki ilgili ZIP dosyasını çıkar. Uzantılar sayfasında geliştirici modunu açıp **Paketlenmemiş öğe yükle** ile manifest.json dosyasının bulunduğu klasörü seç. Firefox'ta imzasız paket yalnızca geçici olarak yüklenebilir.

## Build and test

Tested on Windows x64 with Node.js 24.19.0 and npm 11.17.0. Install Node.js 24 LTS with npm from https://nodejs.org/en/download and extract the source archive. From its root, run the first two commands to build. The Firefox output is dist/Cookie-Cooker-1.0.3-firefox.zip. All subsequent commands are optional checks.

```sh
npm ci --ignore-scripts
npm run build
npm run lint
npx playwright install chromium
npm test
node test/chromium.cjs native
npm run test:edge
npm run test:firefox
```

The build produces unpacked directories and ZIPs in dist. The Chromium and Edge archives use the same Manifest V3 implementation. The native test uses an installed Google Chrome in a fresh temporary profile. Edge needs an installed Microsoft Edge browser. To test Firefox, set FIREFOX_BIN to the absolute path of the Firefox executable. Tests run against synthetic local banners in temporary profiles. The toolbar panel is exercised as a background extension page with a fixture tab active.

## Source and credits

Independent adaptation of the [Consent-O-Matic engine and rules](https://github.com/cavi-au/Consent-O-Matic/tree/8ca8500d26434c586039e126ad091e1bfccd205d) by Janus Bager Kristensen and Rolf Bagge, CAVI, Aarhus University and contributors. See [MIT license](LICENSE). No affiliation or endorsement is implied.

The rules are merged in upstream list order with schema metadata omitted. This edition adjusts Amazon advertising and a hide selector, adds direct rejection shortcuts and guards against explicit all-accept buttons. The toolbar, preferences, local-only storage, counters, artwork and build are specific to Cookie Cooker. Rules ship inside the package and are updated with releases. No remote rule sources or reporting service are used.

[Privacy / Gizlilik](PRIVACY.md) · Use the repository's Issues tab for support. Please leave out private URLs, cookies and account details.
