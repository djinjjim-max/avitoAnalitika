# Avito DOM Dumper & Analytics 📦

*Читать на других языках: [English](README.en.md)*

![Chrome Extension](https://img.shields.io/badge/Chrome-Manifest_V3-4285F4?logo=googlechrome&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-yellow)

Инструментарий для разработки парсера Avito: **расширение Chrome**, которое сохраняет DOM-структуру и HTML страниц Avito (профиль, объявления, статистика), и **Python-скрипт** для разбора выгруженных дампов.

## Из чего состоит

### 1. `dumper/` — расширение Chrome (Manifest V3)

«Авито DOM Дампер» — сохраняет структуру страниц Avito для последующей разработки и отладки парсера. Работает на страницах профиля, объявлений и статистики (`avito.ru`).

- `manifest.json` — манифест (permissions: `activeTab`, `scripting`, `downloads`);
- `popup.html` / `popup.js` — интерфейс и логика: кнопки дампа DOM, полного дампа и сетевых запросов, лог операций;
- `background.js` — service worker;
- `icon.png` — иконка.

Файлы сохраняются с осмысленными именами вида `avito_<тип>_<страница>_<дата>_<время>` (например, `avito_full-html_profile_...`).

### 2. `analyze_dumps.py` — анализ дампов

Python-скрипт, который разбирает сохранённый HTML списка заказов/объявлений: находит блоки `order-row` и извлекает ключевые поля (статус, заголовок, ссылки, изображения, цену).

## Установка расширения

1. Откройте `chrome://extensions/`.
2. Включите **Режим разработчика** (Developer mode).
3. Нажмите **Загрузить распакованное расширение** и выберите папку `dumper/`.
4. Откройте страницу Avito и нажмите на иконку расширения — доступны кнопки дампа.

## Использование скрипта

```bash
python analyze_dumps.py
```

> Скрипт ожидает HTML-дамп, сохранённый расширением. Путь к файлу указывается внутри скрипта — поправьте его под свой дамп. Сами дампы (`avito_*.json`, `avito_*.html`, `*.xlsx`) в репозиторий не входят: это выгружаемые данные, они исключены через `.gitignore`.

## Лицензия

[MIT](LICENSE)

> Проект создан в образовательных целях (разработка и отладка парсера). Соблюдайте условия использования Avito и законодательство о защите данных.
