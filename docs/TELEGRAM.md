# Telegram requests — Gateway 0.4.16 (introduced in 0.4.14)

## Русский

В телефоне: **Настройки → TELEGRAM · ДАННЫЕ ПО ЗАПРОСУ**.

1. Создайте отдельного бота через `@BotFather` → `/newbot`. Сохраните токен; в чате созданного бота нажмите **Запустить**.
2. Узнайте свой личный числовой Chat ID, например у `@userinfobot`. В этой версии поддерживается личный чат с ботом.
3. На телефоне введите токен и Chat ID, включите запросы Telegram и нажмите **СОХРАНИТЬ / ПЕРЕЗАПУСТИТЬ TELEGRAM**.
4. Откройте созданного бота в Telegram и отправьте `/menu` или `/start`.
5. Выбирайте параметры кнопками. `✅` означает выбранный пункт; повторное нажатие снимает выбор. Есть кнопки **Выбрать всё** и **Снять выбор**. Настройки выбора сохраняются.
6. Нажмите **Получить в чат**. Бот отправит только выбранные значения. Большой ответ делится на сообщения из-за ограничений Telegram.
7. Для картинки выберите **1 h / 24 h / 7 d**, затем **Графики выбранного**. Получите PNG с отдельными шкалами параметров и общей временной осью. Все напряжения ячеек помещаются на один график с обозначениями C1–C32.

### Что можно запросить

- Напряжение, ток со знаком, мощность, SOC.
- Общая температура, датчики 1 и 2 отдельно (если доступны).
- Все напряжения ячеек, минимум, максимум, среднее, разбаланс.
- Балансировка и предполагаемые крайние ячейки; участники балансировки определяются косвенно по напряжениям, а не подтверждаются BMS.
- Разрешение заряда и разряда от BMS (MOS), остаток и заданная ёмкость, химия и конфигурация.
- Сглаженная оценка оставшегося времени, фактически заряженные Ah текущей/последней сессии.
- Активные аварии, информационные сообщения и неизвестные биты маски.
- Косвенная оценка сопротивления ячеек (не измеренный DCIR).
- Полученные от BMS пороги: UVP/OVP и восстановление, SOC 0/100%, балансировка, полное отключение, температурные и токовые защиты.
- Имя, адрес и полученные аппаратная/программная версии BMS, состояние связи.

Это данные телефона-шлюза. Диагностика и ручные измерения, которые существуют только на компьютере, в запрос не включаются.

### Как работает история

График строится из уже записанной SQLite-истории выбранной BMS; максимум 1200 отображаемых точек на запрос. Исходная база не меняется. Интервалы без данных и зарегистрированные обрывы BMS не соединяются линией. У каждого графика своя шкала Y; состояния MOS и балансировки показаны ступенями. Ёмкость, пороги, сведения об устройстве и другие поля без исторического ряда доступны текстом. Если истории выбранного параметра нет, бот сообщает об этом; отсутствующие датчики не заменяются нулём.

В ответе указаны время запроса и время последней телеметрии. При потере Bluetooth или возрасте данных более 15 секунд появляется красное предупреждение об устаревших данных. При выключенном телефоне или отсутствии Интернета бот ответить не сможет. Запросы старше двух минут не исполняются после восстановления связи. Компьютер для работы не нужен.

### Доступ и неполадки

Доступ разрешён только заданному личному Chat ID. Через бота нельзя менять настройки BMS или запускать активный тест. Выбранная телеметрия передаётся через серверы Telegram. Токен хранится в закрытых настройках Android, не публикуется в локальном API и не входит в экспорт.

Для бота должен работать один получатель `getUpdates`. Если этот же бот используется первым приложением или другой программой, создайте отдельного бота для этого шлюза. Настроенный webhook автоматически не удаляется; используйте отдельного бота без webhook. Ошибки токена, конфликт получателей и сетевые проблемы видны в настройках. После сетевых ошибок подключение повторяется с задержкой.

Активно последнее меню; для старых сообщений откройте `/menu` заново. Кнопка получения ограничена одним запросом примерно в четыре секунды. Реальная доставка зависит от сети и ограничений Telegram.

## English

On the phone, open **Settings → TELEGRAM · DATA ON REQUEST**.

1. Create a dedicated bot using `@BotFather` → `/newbot`, keep its token, and press **Start** in the new bot chat.
2. Obtain your personal numeric Chat ID, for example from `@userinfobot`. This version supports private chats.
3. Enter the token and Chat ID on the gateway phone, enable Telegram requests, and save.
4. Send `/menu` or `/start` to the bot. Toggle parameter buttons; `✅` marks selected items. Selection and period survive restarts.
5. Tap **Get in chat** for the selected current/last received values. Long reports are split into messages.
6. Select **1 h / 24 h / 7 d**, then **Selected graphs** for a PNG generated from the phone’s recorded history. Each parameter has its own Y scale; cell curves share a panel with C1–C32 legends.

Available fields include voltage, signed current, power, SOC, temperature and channels 1/2, all cell voltages, min/max/mean, imbalance, balancing and inferred extreme cells, charge/discharge MOS permission, remaining/configured capacity, chemistry/configuration, smoothed runtime estimate, session Ah, alarm and warning masks, indirect resistance estimates, BMS protection thresholds, identity and connection information. Unsupported fields remain unavailable instead of becoming zero. Desktop-only diagnostics and manual contact readings are not available from the phone.

Charts query up to 1200 display points from the existing battery-specific SQLite history. They do not alter source logging. Missing intervals and recorded BMS losses break the curves. State series use steps. Fields without historical series remain available as text. Reports show request/sample timestamps and mark disconnected or over-15-second-old data as stale. Requests older than two minutes are discarded after an outage. The phone needs Internet and a running gateway service; the computer may be off.

Only the configured personal chat is authorized. The bot has no BMS control commands. Selected data passes through Telegram servers. The token is kept in private Android preferences and excluded from the local API and exports. One polling client must own the bot; use a dedicated bot if another application already polls it. Existing webhooks are not deleted automatically. Settings show connection/token/conflict errors and the client retries network failures with backoff. Only the newest menu is active; open `/menu` again if needed.

Reference: [Telegram Bot API](https://core.telegram.org/bots/api) — `getUpdates`, inline keyboards, `answerCallbackQuery`, `editMessageReplyMarkup`, `sendMessage`, and `sendPhoto`.
