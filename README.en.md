# Avito DOM Dumper & Analytics 📦

*Read in other languages: [Русский](README.md)*

![Chrome Extension](https://img.shields.io/badge/Chrome-Manifest_V3-4285F4?logo=googlechrome&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-yellow)

A toolkit for developing an Avito scraper: a **Chrome extension** that saves the DOM structure and HTML of Avito pages (profile, listings, statistics), and a **Python script** to parse the exported dumps.

## What's inside

### 1. `dumper/` — Chrome extension (Manifest V3)

"Avito DOM Dumper" saves the structure of Avito pages for later scraper development and debugging. It works on profile, listing and statistics pages (`avito.ru`).

- `manifest.json` — manifest (permissions: `activeTab`, `scripting`, `downloads`);
- `popup.html` / `popup.js` — UI and logic: buttons for DOM dump, full dump and network requests, plus an operation log;
- `background.js` — service worker;
- `icon.png` — icon.

Files are saved with meaningful names like `avito_<type>_<page>_<date>_<time>` (e.g. `avito_full-html_profile_...`).

### 2. `analyze_dumps.py` — dump analysis

A Python script that parses a saved orders/listings HTML dump: it finds `order-row` blocks and extracts key fields (status, title, links, images, price).

## Installing the extension

1. Open `chrome://extensions/`.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select the `dumper/` folder.
4. Open an Avito page and click the extension icon — the dump buttons are available.

## Using the script

```bash
python analyze_dumps.py
```

> The script expects an HTML dump saved by the extension. The file path is set inside the script — adjust it to your dump. The dumps themselves (`avito_*.json`, `avito_*.html`, `*.xlsx`) are not part of the repository: they are exported data and are excluded via `.gitignore`.

## License

[MIT](LICENSE)

> This project is for educational purposes (scraper development and debugging). Respect Avito's terms of use and data-protection laws.
