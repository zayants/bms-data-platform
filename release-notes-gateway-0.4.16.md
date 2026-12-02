# BMS Data Platform 0.7.44 + Android Gateway 0.4.16 — Telegram and native phone viewer

## English

**Both compatible components are included in this release:**

- [BMS-Gateway-0.4.16-Android.apk](https://github.com/zayants/bms-data-platform/releases/download/gateway-v0.4.16/BMS-Gateway-0.4.16-Android.apk) — Android phone gateway with Telegram requests.
- [BMS-Data-Platform-0.7.44-Windows-x64.zip](https://github.com/zayants/bms-data-platform/releases/download/gateway-v0.4.16/BMS-Data-Platform-0.7.44-Windows-x64.zip) — compatible Windows x64 monitor, the same verified 0.7.44 package.
- `SHA256SUMS.txt` — checksums of both application files.

Update the APK without uninstalling the old app to preserve history and settings. Close the previous Windows monitor, extract the entire ZIP and run **BMS Data Platform.exe**. Telegram runs on the phone; the computer can be off.

### Telegram data on request

- Select one or several parameters using inline buttons. Selected buttons show ✅. **Get in chat** sends the chosen current/last received values.
- Available fields include individual cell voltages, SOC, signed current/power, both temperature sensors, imbalance, balancing, charge/discharge permission, remaining/configured capacity, chemistry, runtime estimate, session Ah, alarms/warnings, indirect resistance estimates, BMS protection thresholds and device information. Desktop-only calculations are not available from the phone.
- **Selected graphs** sends a PNG built from the phone's battery-specific recorded history for **1 hour, 24 hours or 7 days**. Each parameter has its own Y scale. Missing values and recorded connection gaps are not joined; unsupported fields remain unavailable.
- Selection and period are saved. Reports show sample/request timestamps and flag disconnected or old data. The bot authorizes only the configured personal Chat ID and has no BMS control commands.

**Setup:** create a dedicated bot using `@BotFather`, press **Start** in its chat, then enter its token and your personal numeric Chat ID in **Phone Settings → Telegram**. Enable and save, then send `/menu` to your bot. Use a dedicated bot if another application already reads your existing bot. Internet and a running gateway service are required on the phone; the computer can be off. Selected data passes through Telegram servers.

### Native second-phone viewer

Connect the leading phone to the BMS and tap **Show QR for another phone**. A dedicated window displays the QR and numeric address. On a second phone on the same Wi-Fi network, scan that QR **inside BMS Gateway**. It automatically becomes a follower and shows the native app dashboard, including up to 32 cells. Bluetooth/location are not needed on the follower. It retries after connection loss and clears stale readings. Current-data viewing runs while the follower app is open; history, Telegram and diagnostic control remain on the leading phone/computer.

### Verification and limits

Android 8.0+. The APK uses the existing release signing certificate. Release assembly and unit tests are checked for publication, including selection, access filtering, missing/stale data, parsing and HTTP reconnection. Telegram delivery and the camera/two-real-phone flow have **not yet been verified end to end on real devices**; feedback is welcome. Normal monitoring and Telegram requests do not change BMS settings. The previously available separately armed experimental active diagnostic remains unchanged.

[Telegram instructions](https://github.com/zayants/bms-data-platform/blob/main/docs/TELEGRAM.md) · [Two-phone instructions](https://github.com/zayants/bms-data-platform/blob/main/docs/PHONE-VIEWER.md)

## Русский

**В этом релизе находятся обе совместимые части:**

- [BMS-Gateway-0.4.16-Android.apk](https://github.com/zayants/bms-data-platform/releases/download/gateway-v0.4.16/BMS-Gateway-0.4.16-Android.apk) — телефон-шлюз с запросами Telegram.
- [BMS-Data-Platform-0.7.44-Windows-x64.zip](https://github.com/zayants/bms-data-platform/releases/download/gateway-v0.4.16/BMS-Data-Platform-0.7.44-Windows-x64.zip) — совместимая компьютерная часть, тот же проверенный Windows-архив 0.7.44.
- `SHA256SUMS.txt` — контрольные суммы обоих файлов приложения.

Устанавливайте APK поверх предыдущего приложения, без удаления: так сохранятся история и настройки. Закройте предыдущую Windows-программу, распакуйте ZIP полностью и запустите **BMS Data Platform.exe**. Telegram работает на телефоне; компьютер может быть выключен.

### Данные Telegram по запросу

- Выбор одного или нескольких параметров кнопками с отметкой ✅. **«Получить в чат»** отправляет выбранные текущие/последние полученные значения.
- Доступны напряжения каждой ячейки, SOC, ток и мощность со знаком, оба датчика температуры, разбаланс, балансировка, разрешения заряда/разряда, ёмкость, химия, оценка времени, заряженные за сессию Ah, аварии и сообщения, косвенная оценка сопротивления, пороги BMS и сведения об устройстве. Расчёты, существующие только на компьютере, в запрос не входят.
- **«Графики выбранного»** отправляет PNG по записанной в телефоне истории выбранного аккумулятора: **час, сутки или 7 дней**. Своя шкала Y для каждого параметра. Пропуски данных и зарегистрированные обрывы не соединяются линиями; отсутствующие показания не заменяются нулями.
- Выбор параметров и периода сохраняется. В сообщении есть время запроса/измерения и предупреждение об устаревших данных. Доступ разрешён только заданному личному Chat ID; команд управления BMS у бота нет.

**Настройка:** создайте отдельного бота через `@BotFather`, нажмите **«Запустить»** в его чате. В телефоне откройте **Настройки → Telegram**, введите токен и личный числовой Chat ID, включите и сохраните. Затем отправьте боту `/menu`. Если существующий бот уже используется другим приложением, нужен отдельный бот. Телефону требуются Интернет и работающая служба шлюза; компьютер может быть выключен. Выбранные данные передаются через серверы Telegram.

### Второй телефон как экран приложения

Подключите ведущий телефон к BMS и нажмите **«Показать QR для другого телефона»**. Откроется отдельное окно с QR и цифровым адресом. На втором телефоне в той же Wi-Fi-сети сканируйте QR **внутри BMS Gateway**. Он автоматически становится ведомым и показывает обычный экран приложения, включая до 32 ячеек. Bluetooth и геолокация на ведомом не нужны. После обрыва связь восстанавливается автоматически, устаревшие показания скрываются. Просмотр идёт, пока ведомое приложение открыто; история, Telegram и управление диагностикой остаются на ведущем/компьютере.

### Проверки и ограничения

Android 8.0+. Использован прежний релизный ключ подписи. Перед публикацией проверяются сборка и тесты: выбор параметров, доступ к боту, отсутствующие/устаревшие данные, разбор телеметрии и восстановление HTTP-связи. Отправка Telegram и камера/связка двух реальных телефонов **ещё не проверены полностью на устройствах**; будем благодарны за отзывы. Обычный мониторинг и запросы Telegram не меняют настройки BMS. Прежняя отдельно разрешаемая экспериментальная активная диагностика сохранена.

[Инструкция Telegram](https://github.com/zayants/bms-data-platform/blob/main/docs/TELEGRAM.md) · [Подключение двух телефонов](https://github.com/zayants/bms-data-platform/blob/main/docs/PHONE-VIEWER.md)
