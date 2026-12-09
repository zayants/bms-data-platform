# Два телефона: ведущий и ведомый — Gateway 0.4.17

Установите APK BMS Gateway 0.4.17 на оба телефона.

## Подключение

1. Ведущий телефон подключите к JK/Jikong BMS по Bluetooth обычным способом. Подключённый к BMS телефон работает ведущим.
2. В разделе **Подключение → Показать QR для другого телефона** сразу открывается отдельное окно с QR и адресом вида `http://192.168.0.188:8765`, а Wi-Fi-шлюз включается автоматически. Если сети нет, окно показывает предупреждение и кнопку настроек Wi-Fi. После подключения адрес и QR обновятся сами. QR также есть в настройках Wi-Fi-шлюза.
3. На втором телефоне подключитесь к той же Wi-Fi-сети и в приложении откройте **Подключение → Сканировать QR ведущего**. При первом сканировании разрешите камеру.
4. Наведите камеру на QR ведущего. После распознавания приложение проверяет шлюз. Если адрес неверный или недоступен, текущее подключение сохраняется. После успешной проверки приложение запоминает адрес, становится ведомым и открывает обычный экран показателей с данными ведущего. Браузер не используется. Ручной выбор режима не нужен.
5. Если камера недоступна, введите цифровой адрес вручную и нажмите **Подключиться к ведущему**.

QR сканируется кнопкой **внутри BMS Gateway**. Системная камера телефона может открыть обычную веб-страницу — это другое действие.

В ведомом режиме Bluetooth и геолокация не требуются. Если этот телефон раньше подключался к другой BMS, переход в ведомый режим останавливает его собственное подключение. Сохранённый адрес BMS при этом не удаляется. Для возвращения к Bluetooth выберите **Подключить BMS напрямую · стать ведущим**.

## Что отображается

SOC, напряжение батареи, ток и мощность со знаком, расчётное время, общая температура и два отдельных датчика, разбаланс, балансировка, разрешения заряда/разряда, количество аварий и напряжения 4–32 ячеек. Отсутствующие дополнительные датчики и состояния MOS показаны как `—`. Ведомый использует полученную телеметрию и не отправляет команды управления BMS.

## Связь и история

Данные запрашиваются примерно раз в две секунды, пока ведомое приложение открыто. Адрес и режим сохраняются. После возвращения в приложение загрузка возобновляется автоматически. При потере Wi-Fi/ведущего показания скрываются и появляется предупреждение; если ведущий доступен, но его BMS отключена, это показывается отдельным сообщением. Повторное подключение автоматическое.

История, Telegram и активная диагностика остаются на ведущем телефоне и компьютере. Ведомый не создаёт вторую копию журнала и не переводит чужие данные в свою локальную историю. На первом этапе ведомый предназначен для просмотра текущих параметров; компьютер и Интернет для связи двух телефонов не нужны.

Нужна сеть с доступом устройств друг к другу. Гостевая Wi-Fi-сеть с изоляцией клиентов может блокировать подключение. Если IP ведущего изменился, повторно отсканируйте QR или закрепите его адрес в роутере.

## English

Install Gateway 0.4.17 on both phones. Connect the leading phone to the BMS by Bluetooth, then tap **Connection → Show QR for another phone**. A dedicated dialog displays the QR and address immediately, or shows a Wi-Fi warning until an address becomes available. On the second phone, join the same Wi-Fi network and tap **Scan leading phone QR inside the app**. The app checks the gateway before saving the address and opening the native following-phone dashboard. An invalid or unreachable address leaves the current connection in place. Bluetooth/location are not needed on the follower. You can enter the address manually if a camera is unavailable.

The follower displays current telemetry, up to 32 cells, two temperature channels, balancing and MOS permissions. It polls the read-only monitoring API while visible, clears unavailable/stale readings, distinguishes gateway loss from BMS loss, and retries automatically. Use **Connect BMS directly · become leader** to return to Bluetooth. History, Telegram and diagnostic control remain on the leading phone/computer. Wi-Fi client isolation can prevent connections.
