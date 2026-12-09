# BMS Data Platform

Read-only monitoring for JK/Jikong BMS. An Android phone works as the Bluetooth gateway and local logger; the Windows dashboard provides a large-screen view, history and diagnostics over the local Wi-Fi network.

**Android Gateway 0.4.17 · Windows Monitor 0.7.45** · [Download Android APK](https://github.com/zayants/bms-data-platform/releases/download/gateway-v0.4.17/BMS-Gateway-0.4.17-Android.apk) · [Download Windows](https://github.com/zayants/bms-data-platform/releases/download/gateway-v0.4.17/BMS-Data-Platform-0.7.45-Windows-x64.zip) · [Gateway release notes](https://github.com/zayants/bms-data-platform/releases/tag/gateway-v0.4.17) · [English user manual (PDF)](docs/manuals/BMS_Data_Platform_User_Manual_EN_v0.7.35.pdf) · [Русское руководство (PDF)](docs/manuals/BMS_Data_Platform_User_Manual_RU_v0.7.35.pdf)

![Desktop overview](screenshots/desktop-overview.png)

## What it is for

The phone stays near the battery, maintains the BLE connection, and records telemetry locally. A computer, tablet or TV on the same Wi-Fi network can open the dashboard in a browser or use the Windows monitor. No cloud account is required.

## New: Telegram requests and a native second-phone viewer

- **Telegram on request:** choose one or several parameters with inline buttons, see the selection marked with ✅, then tap **Get in chat**. Available data includes cell voltages, SOC, current, power, both temperature channels, MOS permissions, alarms, capacity and BMS thresholds.
- **Graphs in Telegram:** request PNG charts for 1 hour, 24 hours or 7 days. Each parameter has its own scale; missing intervals are left disconnected. Requires recorded history on the gateway phone.
- **Native phone-to-phone monitoring:** connect the leading phone to the BMS, tap **Show QR for another phone**, then scan it inside BMS Gateway on the second phone. The second phone verifies the gateway before becoming a Wi-Fi viewer with the normal app dashboard.
- Optional Telegram sends selected telemetry through Telegram servers. It needs a dedicated bot, a personal Chat ID and Internet on the gateway phone; a running computer is not required. The new Telegram delivery and camera/phone-pair flow still need field testing on real devices.

[Telegram setup and limitations](docs/TELEGRAM.md) · [Two-phone setup](docs/PHONE-VIEWER.md)

## Included

- **BMS Gateway 0.4.17 (Android 8.0+)** — BMS scanning and manual selection, live telemetry, automatic reconnect, up to 32 cells, local history, CSV export, local Wi-Fi API, Telegram requests, a native following-phone viewer and separately armed active-test records.
- **BMS Data Platform 0.7.45 (Windows x64)** — overview, energy flow, configurable history charts, incremental phone-to-PC history synchronisation, separate local battery profiles and long-term cell diagnostics.
- Complete English, Ukrainian and Russian interfaces.

## Screenshots

| Android gateway | Windows overview |
|---|---|
| ![Android gateway](screenshots/android-gateway-status.png) | ![Windows overview](screenshots/desktop-overview.png) |

| Phone Wi-Fi gateway | History and diagnostics |
|---|---|
| ![Phone Wi-Fi gateway](screenshots/android-wifi-gateway.png) | ![History charts](screenshots/desktop-history.png) |

![Desktop connection](screenshots/desktop-connection.png)

## Compatibility and safety

The gateway supports JK/Jikong telemetry variants based on JK02 and JK04 protocols, including many 8S–32S models. Firmware and Bluetooth naming vary, so reports from untested BMS models are welcome.

Normal monitoring is read-only and never changes BMS protection parameters. A separately armed experimental diagnostic can briefly switch Charge MOS off and restore it to estimate cell resistance from two current edges; it requires physical permission on the phone, positive stable charge current and user confirmation. Bluetooth discovery may require Android system Location to be enabled, although the app does not read or store location. Close the official JK app before connecting because a BMS normally accepts one active Bluetooth client at a time.

## Quick start

1. Install the Android APK on a phone placed near the battery.
2. Enable Bluetooth and, if Android requests it, system Location. Scan and select the required BMS.
3. Connect the phone and computer to the same Wi-Fi network.
4. Enable the phone Wi-Fi gateway and copy its local address.
5. Enter that address on the Windows monitor connection page.

## Downloads

New in 0.7.44 / Gateway 0.4.13: a built-in guide covering 38 features in English, Ukrainian and Russian; period summaries/comparisons; limiting-cell, MOS-shutdown, balancing-session, cell-trend and idle-drift analysis; diagnostic data quality; clearer compatibility warnings. See the [bilingual release notes](release-notes-0.7.44.md). The [read-only external monitoring API](docs/MONITORING-API.md) remains available.

The current guide is available inside Settings or from the book button, and as text in [English](docs/FEATURES_AND_USAGE_EN_v0.7.44.md), [Українська](docs/FEATURES_AND_USAGE_UK_v0.7.44.md) and [Русский](docs/FEATURES_AND_USAGE_RU_v0.7.44.md). The illustrated PDF manuals below cover 0.7.35, not all newly added features.

- [Android Gateway 0.4.17 APK](https://github.com/zayants/bms-data-platform/releases/download/gateway-v0.4.17/BMS-Gateway-0.4.17-Android.apk)
- [Windows Monitor 0.7.45 x64](https://github.com/zayants/bms-data-platform/releases/download/gateway-v0.4.17/BMS-Data-Platform-0.7.45-Windows-x64.zip)
- [English user manual (PDF)](docs/manuals/BMS_Data_Platform_User_Manual_EN_v0.7.35.pdf)
- [Russian user manual (PDF)](docs/manuals/BMS_Data_Platform_User_Manual_RU_v0.7.35.pdf)
- [Latest Android release and instructions](https://github.com/zayants/bms-data-platform/releases/tag/gateway-v0.4.17)

---

## Русская версия

**BMS Data Platform** — система мониторинга JK/Jikong BMS только для чтения. Телефон находится рядом с аккумулятором, поддерживает Bluetooth-связь и записывает историю. Компьютер, планшет или телевизор в той же Wi-Fi-сети отображает данные через браузер или Windows-монитор.

**Телефон-шлюз 0.4.17 · Windows-монитор 0.7.45** · [Скачать APK](https://github.com/zayants/bms-data-platform/releases/download/gateway-v0.4.17/BMS-Gateway-0.4.17-Android.apk) · [Скачать Windows](https://github.com/zayants/bms-data-platform/releases/download/gateway-v0.4.17/BMS-Data-Platform-0.7.45-Windows-x64.zip) · [Новый релиз шлюза](https://github.com/zayants/bms-data-platform/releases/tag/gateway-v0.4.17) · [Полное руководство на русском (PDF)](docs/manuals/BMS_Data_Platform_User_Manual_RU_v0.7.35.pdf) · [English manual (PDF)](docs/manuals/BMS_Data_Platform_User_Manual_EN_v0.7.35.pdf)

### Новое: запросы Telegram и ведомый телефон

- **Выбор параметров в Telegram:** кнопки с отметкой ✅ позволяют выбрать один или несколько параметров. Кнопка **«Получить в чат»** отправляет выбранные значения: напряжения ячеек, SOC, ток, мощность, оба датчика температуры, разрешения MOS, аварии, ёмкость и пороги BMS.
- **Графики картинкой:** за час, сутки или неделю, с отдельными шкалами параметров и разрывами при отсутствии данных. Нужна записанная история на телефоне-шлюзе.
- **Второй телефон как экран приложения:** ведущий подключается к BMS, показывает QR, а второй сканирует его внутри BMS Gateway и становится ведомым по Wi-Fi после проверки шлюза.
- Для Telegram нужен отдельный бот, личный Chat ID и Интернет на телефоне. Компьютер может быть выключен. Функция включается пользователем и передаёт выбранные данные через серверы Telegram. Доставку Telegram и работу камеры/пары телефонов ещё нужно проверить на реальных устройствах.

[Настройка Telegram](docs/TELEGRAM.md) · [Подключение второго телефона](docs/PHONE-VIEWER.md)

### Возможности

Новое в 0.7.44 / Gateway 0.4.13: встроенное руководство по 38 функциям на трёх языках; сводка и сравнение периодов; анализ предельных ячеек, отключений MOS, результатов балансировки, трендов и дрейфа при простое; качество диагностических данных и понятные предупреждения о несовместимости. [Подробное описание изменений](release-notes-0.7.44.md). [API внешнего мониторинга только для чтения](docs/MONITORING-API.md) сохранён.

Актуальное руководство открывается в настройках или кнопкой с книгой. Текстовые версии: [Русский](docs/FEATURES_AND_USAGE_RU_v0.7.44.md), [Українська](docs/FEATURES_AND_USAGE_UK_v0.7.44.md), [English](docs/FEATURES_AND_USAGE_EN_v0.7.44.md). PDF ниже подготовлены для 0.7.35 и не описывают все новые функции.

- **BMS Gateway 0.4.17 для Android 8.0+** — поиск и ручной выбор BMS, текущие параметры, автопереподключение, до 32 ячеек, локальная история, экспорт CSV, локальный Wi-Fi API, запросы Telegram, ведомый телефон и отдельно разрешаемые активные тесты.
- **BMS Data Platform 0.7.45 для Windows x64** — обзор батареи, поток энергии, графики истории, дозагрузка данных с телефона, отдельные профили аккумуляторов и долговременная диагностика ячеек.
- Полностью переведённые интерфейсы: русский, английский и украинский.

### Подключение

1. Установите APK на телефон и разместите его рядом с аккумулятором.
2. Включите Bluetooth и, если требует Android, системную геолокацию. Выполните сканирование и выберите нужную BMS.
3. Подключите телефон и компьютер к одной Wi-Fi-сети.
4. Включите Wi-Fi-шлюз на телефоне и скопируйте показанный локальный адрес.
5. Введите адрес на странице подключения Windows-монитора.

### Важно

Обычный мониторинг работает только в режиме чтения и не изменяет защитные параметры BMS. Отдельно разрешаемая экспериментальная диагностика может кратковременно отключить и восстановить Charge MOS для оценки сопротивления по двум фронтам тока. Для неё нужны физическое разрешение на телефоне, положительный стабильный ток заряда и подтверждение пользователя. Геолокация нужна некоторым версиям Android для обнаружения BLE, но приложение не читает и не сохраняет координаты. Перед подключением закройте официальное приложение JK: одна BMS обычно принимает только одного Bluetooth-клиента.

### Скачать

- [APK для телефона 0.4.17](https://github.com/zayants/bms-data-platform/releases/download/gateway-v0.4.17/BMS-Gateway-0.4.17-Android.apk)
- [Windows-монитор 0.7.45 x64](https://github.com/zayants/bms-data-platform/releases/download/gateway-v0.4.17/BMS-Data-Platform-0.7.45-Windows-x64.zip)
- [Полное руководство на русском (PDF)](docs/manuals/BMS_Data_Platform_User_Manual_RU_v0.7.35.pdf)
- [Полное руководство на английском (PDF)](docs/manuals/BMS_Data_Platform_User_Manual_EN_v0.7.35.pdf)
- [Новый релиз Android с Telegram](https://github.com/zayants/bms-data-platform/releases/tag/gateway-v0.4.17)

Проект находится в публичном тестировании. Если ваша BMS не подключается, сообщите модель, прошивку, имя Bluetooth-устройства и версию Android.
