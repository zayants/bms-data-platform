# BMS Data Platform 0.7.44 / Android Gateway 0.4.13

## English

Install **both components from this release**:

- `BMS-Data-Platform-0.7.44-Windows-x64.zip`
- `BMS-Gateway-0.4.13-Android.apk`

Update the phone app **without uninstalling it** to preserve its recorded history and settings. Close the previous Windows monitor, unpack the entire ZIP and run `BMS Data Platform.exe`. The Windows server uses port **4174**; another copy or a development server on this port must be closed first.

### New since public 0.7.38

- **Built-in user guide in English, Ukrainian and Russian:** 38 feature descriptions, benefits, instructions and limitations. Open it from Settings or the book button in the header. Includes search, a clickable catalogue and expandable sections; available without the phone or Internet.
- **Period summary:** recorded charged/discharged Ah and kWh, peak current, temperatures, balancing duration and BMS connection interruptions. Observed duration and approximate-result labels explain incomplete coverage.
- **Period comparison:** compare the selected battery with a previous equal-length period or custom dates, including comparable cell observations and available pulse-test results.
- **Cells at battery limits:** identify repeatedly limiting cells and inspect the recorded current, SOC, temperature and accumulated pack Ah.
- **Charge/discharge shutdown circumstances:** preceding and disabled-MOS snapshots, cell voltages, current, temperatures and alarm mask, with a shortcut to the relevant chart interval.
- **Balancing-session results:** compare median imbalance before/after suitable sessions; incomplete and non-comparable sessions are identified.
- **Cell deviation trend:** compare stable observations over multiple days under similar load, SOC and temperature.
- **Idle cell-voltage drift:** observe absolute and pack-relative voltage changes after a configurable settling period, with balancing off and sufficiently low current.
- **Diagnostic data quality:** coverage, displayed sampling intervals, BMS outages, missing inputs and limitations caused by downsampling.
- **Clearer component compatibility warnings:** show the detected phone/desktop versions and the filenames of the compatible update package. The phone also receives the desktop version during exchange.
- Refined history calculations, validation and responsive layouts; the new diagnostic sections can be hidden individually in Settings or directly from History.

### Important limits

Ordinary monitoring does not change BMS protection settings. The previously available active resistance test remains **experimental** and requires separate authorisation on the phone. Its 30-minute permission window is not the interruption duration; Charge MOS is interrupted only briefly. Supervise tests and consider their effect on your system.

SOC comes from the BMS and may drift. Cell capacity, filling, resistance and drift are estimates/observations, not certified measurements or automatic fault diagnoses. Retrospective threshold analysis can use currently available BMS settings rather than the historical settings at the time of recording. Sparse or missing history limits conclusions. Balancing comparisons do not prove causation or measure balancer efficiency.

Android **8.0+**, Windows **x64**. Compatibility depends on JK/Jikong model and firmware. Existing illustrated PDF manuals describe 0.7.35; use the new built-in guide for current features.

Verification: **134 desktop tests passed**, TypeScript/production build and Windows packaging succeeded. Android release assembly and debug unit tests passed; the APK version and release certificate were checked. These checks do not constitute validation on every supported BMS model.

## Русский

Установите **обе части из этого релиза**:

- `BMS-Data-Platform-0.7.44-Windows-x64.zip`
- `BMS-Gateway-0.4.13-Android.apk`

Обновляйте телефон **без удаления приложения**, чтобы сохранить историю и настройки. Закройте прежнюю компьютерную программу, распакуйте ZIP полностью и запустите `BMS Data Platform.exe`. Сервер Windows использует порт **4174**: другая копия или локальная тестовая программа на этом порту должны быть закрыты.

### Новое после публичной версии 0.7.38

- **Руководство внутри программы на русском, украинском и английском:** 38 функций с преимуществами, назначением, порядком использования и ограничениями. Открывается из настроек или кнопкой с книгой сверху. Есть поиск, список возможностей и раскрывающиеся разделы; телефон и интернет для чтения не нужны.
- **Сводка за период:** записанные Ah/kWh заряда и разряда, максимальные токи, температуры, время балансировки и обрывов BMS. Учитываемая длительность и пометки приблизительных результатов поясняют неполноту истории.
- **Сравнение периодов:** предыдущий отрезок той же длины или собственные даты, сопоставимые наблюдения ячеек и доступные результаты импульсных тестов.
- **Ячейки у границ батареи:** повторяемость достижения пределов, ток, SOC, температура и учтённые Ah пакета.
- **Обстоятельства отключения заряда/разряда:** снимки до и после изменения MOS, напряжения ячеек, ток, температуры, маска аварий и переход на соответствующий участок графика.
- **Результаты сеансов балансировки:** медианный разбаланс до/после при подходящих условиях, обозначение неполных и несопоставимых сеансов.
- **Тренд отклонения ячеек:** сравнение стабильных наблюдений за несколько дней при близких нагрузке, SOC и температуре.
- **Дрейф напряжения при простое:** абсолютные и относительные изменения после заданного времени успокоения, при малом токе и выключенной балансировке.
- **Качество диагностических данных:** покрытие периода, интервал отображаемых точек, обрывы BMS, отсутствующие параметры и ограничения разреженной истории.
- **Понятнее предупреждения о несовместимости:** фактические версии телефона/компьютера и названия файлов нужного комплекта. Телефон также получает версию компьютерной программы.
- Уточнены расчёты истории, проверки входных данных и адаптивная вёрстка. Новые диагностические блоки можно скрывать отдельно в настройках или непосредственно из истории.

### Важные ограничения

Обычный мониторинг не меняет защитные настройки BMS. Ранее добавленный активный тест сопротивления остаётся **экспериментальным** и отдельно разрешается на телефоне. Окно разрешения 30 минут — не длительность отключения: Charge MOS переключается кратковременно. Пользователь должен контролировать тест и учитывать его влияние на систему.

SOC берётся из BMS и может иметь дрейф. Ёмкость, наполнение, сопротивление и дрейф ячеек — оценки/наблюдения, не сертифицированные измерения и не автоматический диагноз. Для старой истории могут использоваться доступные сейчас пороги BMS, а не настройки в момент записи. Пробелы и разреженные данные ограничивают выводы. Сравнение балансировки не доказывает причину изменения и не измеряет эффективность балансировщика.

Android **8.0+**, Windows **x64**. Совместимость зависит от модели и прошивки JK/Jikong. Иллюстрированные PDF относятся к 0.7.35; актуальные функции описаны в новом встроенном руководстве.

Проверки: **134 теста компьютерной части прошли**, TypeScript/production-сборка и упаковка Windows успешны. Release-сборка Android и debug unit-тесты прошли; версия и релизная подпись APK проверены. Это не означает проверку на каждой модели BMS.
