# BMS Data Platform 0.7.45 + Gateway 0.4.17

## English

- [Android Gateway 0.4.17 APK](https://github.com/zayants/bms-data-platform/releases/download/gateway-v0.4.17/BMS-Gateway-0.4.17-Android.apk)
- [Windows Monitor 0.7.45 x64 ZIP](https://github.com/zayants/bms-data-platform/releases/download/gateway-v0.4.17/BMS-Data-Platform-0.7.45-Windows-x64.zip)
- `SHA256SUMS.txt` contains the checksums for both downloads.

**What changed**

- Android app headers no longer sit underneath the system status bar.
- Before switching to follower mode, the app checks the other gateway. Invalid, unreachable and own-device QR addresses leave the current connection in place.
- The dedicated phone-to-phone QR uses a Wi-Fi address. The PC connection over USB is unchanged.
- If Telegram cannot acknowledge a button press, the bot still processes the request instead of discarding it.
- Windows links to the matching Android download. Invalid URLs now receive an error instead of hanging the local request.

**Updating:** Install the APK over the previous version without uninstalling it to keep history and settings. On Windows, close the old monitor, extract the entire new ZIP, and run **BMS Data Platform.exe**.

Automated tests cover the gateway check, reconnection and Telegram acknowledgement failure. Live Telegram text/PNG delivery and the two-phone camera flow still need end-to-end verification on devices.

[Telegram setup](https://github.com/zayants/bms-data-platform/blob/main/docs/TELEGRAM.md) · [Two-phone setup](https://github.com/zayants/bms-data-platform/blob/main/docs/PHONE-VIEWER.md)

## Русский

- [Android Gateway 0.4.17 — APK](https://github.com/zayants/bms-data-platform/releases/download/gateway-v0.4.17/BMS-Gateway-0.4.17-Android.apk)
- [Windows Monitor 0.7.45 x64 — ZIP](https://github.com/zayants/bms-data-platform/releases/download/gateway-v0.4.17/BMS-Data-Platform-0.7.45-Windows-x64.zip)
- Контрольные суммы обоих файлов — в `SHA256SUMS.txt`.

**Что изменилось**

- Заголовок приложения Android больше не перекрывается системной строкой.
- Перед переходом в ведомый режим приложение проверяет шлюз. Неверный, недоступный или собственный QR не прерывает текущее подключение.
- QR для второго телефона показывает Wi-Fi-адрес. Подключение компьютера по USB не затронуто.
- Если Telegram не подтвердил нажатие кнопки, запрос всё равно обрабатывается.
- Windows даёт ссылку на подходящий APK. Некорректный адрес теперь возвращает ошибку, а не зависает.

**Обновление:** Ставьте APK поверх предыдущей версии без удаления приложения — история и настройки сохранятся. На Windows закройте старый монитор, распакуйте новый ZIP целиком и запустите **BMS Data Platform.exe**.

Автотесты проверяют адрес шлюза, переподключение и сбой подтверждения кнопки Telegram. Реальную доставку сообщений и графиков Telegram, а также сканирование QR и связь двух телефонов ещё предстоит проверить на устройствах.

[Настройка Telegram](https://github.com/zayants/bms-data-platform/blob/main/docs/TELEGRAM.md) · [Подключение двух телефонов](https://github.com/zayants/bms-data-platform/blob/main/docs/PHONE-VIEWER.md)
