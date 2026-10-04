# BMS Data Platform: features and user guide

This guide describes the current local desktop build and its compatible Android gateway. Some functions may not yet be included in the public release. See the version displayed in the application.

## Purpose

An Android phone near the battery receives JK/Jikong BMS telemetry over Bluetooth and acts as a local logger and Wi-Fi gateway. The computer provides live monitoring, history and diagnostic comparisons. No separate cloud account is needed for local operation.

Normal monitoring does not change BMS protection settings. The experimental active resistance test is a separate, explicitly authorised exception: it briefly switches Charge MOS off and back on.

## Getting started

1. Install compatible phone and computer components from the same release package.
2. Enable Bluetooth and grant the required permissions. Some Android devices also require the system Location switch for BLE scanning; this is not battery-location tracking.
3. Close the official JK app if it holds the BMS connection.
4. Scan on the phone, choose your BMS and wait for fresh readings.
5. Put phone and computer on the same trusted network and enable the phone's local server.
6. Enter the phone gateway address in the computer's Connection page.
7. Allow history synchronisation to finish before analysing historical behaviour.

Support depends on BMS model and firmware. The interface accommodates 4–32 cells; a JK label alone does not guarantee compatibility. Separate battery archives do not mean simultaneous Bluetooth connections to multiple batteries.

### 1. Android phone gateway

**Purpose:** replace a custom hardware gateway with an ordinary phone.

**Use:** connect the phone to the BMS and enable its local server. The phone can keep recording while the computer is off, provided Android allows the app to continue running.

**Limits:** maintain Bluetooth range, power and suitable battery-optimisation settings. Measurements never recorded cannot be recovered later.

### 2. Bluetooth discovery and BMS selection

**Purpose:** select the intended battery when several devices are nearby.

**Use:** scan in the phone's Connection page; check the device name and identifier before connecting. Move closer and repeat if reception is weak.

**Limits:** being discovered does not imply protocol compatibility. Devices may have identical names.

### 3. Reconnection and data freshness

**Purpose:** resume monitoring after temporary interruptions without presenting old readings as current.

**Use:** watch connection status and data age. The app attempts reconnection; treat stale-data warnings as authoritative even if earlier values remain visible.

**Limits:** BMS-to-phone Bluetooth loss differs from phone-to-computer Wi-Fi loss. The phone may still record during the latter.

### 4. Battery overview

**Purpose:** see essential battery information at a glance.

**Use:** open Overview for SOC, voltage, current, power, capacities, chemistry, temperatures, imbalance and BMS states. Use remaining-time estimates as guidance under the present operating conditions.

**Limits:** BMS SOC can drift. Smoothing reduces fluctuations but cannot predict arbitrary future loads. A missing value is not zero.

### 5. Energy flow

**Purpose:** distinguish charging from discharging visually.

**Use:** follow the highlighted path: charger → BMS → battery during charging; battery → BMS → load during discharge.

**Limits:** the display uses net battery telemetry, not separate measurements of all external devices. Concurrent charger and load operation can leave only their net current visible.

### 6. Individual cells

**Purpose:** spot high/low voltages and cells deviating from the pack.

**Use:** inspect cell numbers, voltages, textual status, minimum, maximum, average and imbalance. Open Details for the colour explanation.

**Limits:** green means no detected display warning; amber/orange indicates a warning and red a critical deviation. Recognised chemistry affects the profile. Colours are not individual-cell SOC or hardware protection settings. Curve colours distinguish series, not health.

### 7. Balancing and MOS permissions

**Purpose:** monitor BMS balancing and charge/discharge permission.

**Use:** inspect state cards and cell highlighting; compare Charge MOS permission with actual positive current.

**Limits:** permission does not prove current is flowing. Where exact balancing participants are unavailable, highlighted extreme cells and transfer roles are inferred rather than confirmed.

### 8. Alarms and event log

**Purpose:** separate active BMS alarms from past events.

**Use:** inspect the active alarm card, descriptions and timestamps, then compare events with charts. Acknowledging or clearing a local log affects the interface records only.

**Limits:** clearing a record does not remove a physical fault or reset BMS protection. A password-change reminder is not a battery failure.

### 9. Browser access, address and QR code

**Purpose:** view the computer dashboard on another phone, tablet or computer.

**Use:** open the computer address shown in Connection, or scan its QR code from a device on the same network. The numeric address is available for manual entry.

**Limits:** the computer server must remain running and the firewall must allow local access. This is not a cloud URL. IP changes can invalidate an address; another browser has its own local storage.

### 10. Version compatibility

**Purpose:** prevent incompatible data exchange and commands.

**Use:** if a compatibility warning appears, install both components from one compatible published package. The message identifies versions and required filenames.

**Limits:** phone and desktop version numbers need not be identical; protocol compatibility matters. A local test build may not yet have downloadable public assets.

### 11. Local history and incremental synchronisation

**Purpose:** preserve observations and avoid downloading the full archive on every connection.

**Use:** open History and wait for synchronisation. The computer reuses its cache and requests missing ranges. A fresh computer/storage needs an initial download.

**Limits:** first synchronisation can take time. A one-year viewing period does not guarantee a year of recorded data. Display downsampling is distinct from the source archive.

### 12. Separate battery archives

**Purpose:** avoid mixing different batteries tested sequentially.

**Use:** select a battery profile and give it a recognisable alias. Previously downloaded history remains usable offline.

**Limits:** identity relies on the device identifier, not just its alias. Replacing a BMS may create a different profile. Deleting a local archive is not renaming it.

### 13. Individual parameter charts

**Purpose:** analyse one measurement without unnecessary curves.

**Use:** enable voltage, current, charge current, discharge current, power, SOC, temperature or imbalance charts in history settings. Select available temperature sensor curves and colours.

**Limits:** the second temperature sensor requires corresponding BMS/history data. An absent sensor must not be displayed as 0 °C. Hiding a chart does not delete its source data.

### 14. Cell voltage history

**Purpose:** identify cells rising first during charge or sagging most under load.

**Use:** enable/disable C1…Cn, choose colours and a period. Keep only relevant cells visible for detailed comparisons. The voltage axis adapts to the plotted data.

**Limits:** compare cells at the same instant. Changing the axis affects visual separation, not the measurements themselves.

### 15. Combined charts

**Purpose:** correlate cell/pack voltage, current, SOC and other measurements in time.

**Use:** add parameters to the common field. Lanes share time but have separate Y axes. Add current and SOC alongside cell voltage to investigate load-related sag.

**Limits:** equal screen heights do not imply equal physical values. Thresholds are provided on appropriate individual charts, not universally across combined lanes.

### 16. Signed current and power

**Purpose:** distinguish charging from increasing discharge magnitude.

**Use:** positive current/power means charge; negative means discharge. Choose separate colours for each direction, individual charge/discharge charts and an optional symmetric axis.

**Limits:** power is voltage × current, so current and power naturally look similar when pack voltage changes little.

### 17. Periods, full-window view and zoom

**Purpose:** move from an overview to a short transition.

**Use:** choose 1 hour, 24 hours, 7 days, 30 days or a year. Expand the chart, move/resize the time navigator or select an interval. Use the supported wheel/right-button gesture in expanded view; double-click resets zoom.

**Limits:** a period change may require loading. Zoom does not create measurements between recorded points.

### 18. User time markers

**Purpose:** pin moments such as manual load changes or experiments.

**Use:** add a marker to a chart, drag it to the desired time, then hide or delete it as needed. Markers are independent per chart.

**Limits:** these are user annotations, not automatically confirmed BMS events. They are not used in the balancing bar chart.

### 19. Event markers and gaps

**Purpose:** understand missing measurements, SOC boundary events and MOS transitions.

**Use:** enable relevant markers; hover or focus a symbol/coloured dot for details. Use compact dots instead of large icons on long periods.

**Limits:** trends break where measurements are unavailable rather than inventing continuity. No marker can also mean that an event was not recorded.

### 20. Threshold lines

**Purpose:** compare measurements against reference limits visually.

**Use:** open the chart's threshold settings, enable suitable BMS/custom references and choose colours. Set custom values numerically or with their draggable line handle; inspect the tooltip.

**Limits:** editing a custom reference never changes BMS protection. BMS thresholds are read-only and may represent present rather than historical settings. Not every threshold applies to every chart.

### 21. Period summary and comparison

**Purpose:** compare battery usage and behaviour across time ranges.

**Use:** inspect charged/discharged Ah and kWh, recorded peaks, temperatures, balancing and outages. Select a previous equal-length period or custom dates and press Compare. Available cell observations and pulse tests can also be compared.

**Limits:** totals cover observed data, not necessarily the complete calendar period. Respect approximate-result labels. Operating-condition changes can explain differences.

### 22. Charged per session

**Purpose:** see how much charge entered during recorded charging sessions.

**Use:** inspect the active session and saved start/end timestamps, delivered Ah and peak current. Locally hide older records if needed.

**Limits:** Ah is charge quantity, not current A or energy kWh. Missing beginnings/gaps limit completeness. Hiding the local list does not necessarily erase the phone archive.

### 23. Typical discharge current

**Purpose:** choose a commonly occurring load for repeatable comparisons.

**Use:** set system maximum current and history period. X-axis bins are 1 A wide; Y shows the share of accounted discharge time. Taller bars identify frequent loads.

**Limits:** percentages are not shares of all calendar time or energy. No artificial test load is created. Check out-of-range and excluded intervals.

### 24. Cells under comparable load

**Purpose:** reduce load, SOC and temperature differences when comparing days.

**Use:** specify discharge current and tolerance, SOC and tolerance, preferably temperature and tolerance. The closest suitable observation is selected per date; compare relative cell deviations.

**Limits:** no matching conditions means no observation. Users choose a suitable SOC; 50% is not universally mandatory. A single observation cannot establish degradation.

### 25. Passive resistance estimate

**Purpose:** detect repeatable differences in response to natural current changes.

**Use:** inspect estimated resistance and its cell history, median values and repeatability. Read Details before interpreting the results.

**Limits:** ΔV/ΔI is an indirect indicator, not laboratory DCR/ACIR. Contacts, busbars, polarisation and telemetry timing contribute. Small or unsuitable current steps may yield no result.

### 26. Active pulse test and test archive

**Purpose:** compare each cell's response to charge interruption and resumption under controlled conditions.

**Use:** in Functions, read Details, choose SOC/tolerance and minimum positive charge current. Authorise the test on the phone for 30 minutes, enter its code and confirm the intervention. Start only when ready and supervise it.

**Algorithm:** validate fresh, stable positive charge and safe conditions → collect a 15-second median baseline → briefly disable Charge MOS → confirm MOS state and actual current interruption → estimate ΔV/ΔI → restore Charge MOS → confirm charge returns → calculate the return-edge estimate. Consistent edges can be averaged; unsuitable estimates are flagged/rejected. Repeat tests at similar SOC, temperature and current; compare with the first and previous suitable test months later.

**Limits:** this experimental feature sends a real BMS command. Thirty minutes is the permission lifetime, not interruption duration or a promise of automatic deferred start. Restoration is attempted but hardware/communication can fail: supervise the test and assess system consequences. Agreement between edges does not certify laboratory accuracy or diagnose a defective cell.

### 27. SOC boundary diagnostics

**Purpose:** explain sudden SOC changes to 0% or 100%.

**Use:** enable SOC events and inspect their marker and recorded snapshot: cells, current, voltage, temperature and previous SOC.

**Limits:** the event records a BMS indication change, not independent proof that every cell is empty/full. Exact circumstances require an actual recorded event.

### 28. Estimated cell filling and capacity

**Purpose:** visualise relative differences and accumulated cycle-based estimates.

**Use:** enable the section, inspect filling gradients, observations and learning status. Capacity estimates require sufficient qualifying charge/discharge history and boundary crossings.

**Limits:** filling combines BMS SOC with limited voltage correction, not independent per-cell coulomb meters. Capacity uses pack current and boundary observations. Partial cycles, SOC error and gaps limit results. Confidence labels indicate accumulated observations, not certified accuracy. Do not force protection trips just to populate this section.

### 29. Long-term balancing behaviour

**Purpose:** see whether balancing becomes more frequent or the same cells repeatedly become extremes.

**Use:** inspect actual recorded months, activity duration/frequency and relative burden; compare periods with operating conditions in mind.

**Limits:** increased activity can reflect settings or charging behaviour rather than faults. Participant roles may be inferred if not reported directly.

### 30. Cells at battery limits

**Purpose:** identify cells repeatedly reaching high/low boundaries first.

**Use:** enable the section and inspect cell ranking, timestamp, current, SOC, temperature and observed Ah to the boundary. An incomplete-session mark warns that its start is missing.

**Limits:** currently available BMS references are used, not guaranteed historical settings or confirmed MOS shutdown causes. Sparse history can miss brief crossings; reaching a boundary does not itself prove a defective cell.

### 31. Charge/discharge shutdown circumstances

**Purpose:** investigate changes from permitted to disabled MOS states.

**Use:** select a recorded transition; compare preceding and first disabled snapshots, all cells, current, SOC, temperatures, balancing and alarm mask. Open the associated cell-history interval.

**Limits:** zero current alone is not a MOS shutdown. Timing lies between adjacent recorded samples. Alarm masks and thresholds are evidence, not always a unique explanation.

### 32. Balancing-session results

**Purpose:** see whether imbalance decreased after a session under comparable conditions.

**Use:** inspect before/after median imbalance, change and available follow-up. Respect incomplete or non-comparable-session labels.

**Limits:** suitable stable current, voltage and temperature are required. This is observed change, not measured balancer efficiency or proof that balancing alone caused it.

### 33. Cell deviation trend

**Purpose:** detect sustained relative changes across days/weeks.

**Use:** configure comparable discharge conditions and temperature filtering. Collect at least six suitable days spanning at least a week; compare early and late observations relative to the pack median.

**Limits:** unstable/balancing intervals are excluded. Higher is not always better and lower is not necessarily capacity loss. Insufficient days or disabled temperature filtering limits interpretation.

### 34. Idle voltage drift

**Purpose:** notice unusual cell voltage decline relative to the pack during rest.

**Use:** choose allowed absolute current, settling time and observation time. Defaults are about 0.1 A, 60 minutes settling and 60 minutes observation, with balancing off. Inspect absolute change and relative mV/h.

**Limits:** this does not measure self-discharge in Ah or prove all consumers were disconnected. Temperature, relaxation, BMS consumption and measurement error matter; significant temperature change prevents reliable rate interpretation.

### 35. Diagnostic data quality

**Purpose:** assess whether history supports the intended analysis.

**Use:** check selected-period coverage, plotted sampling intervals, BMS outages, missing fields, balancing and method input availability before interpreting results.

**Limits:** one week in a yearly window legitimately gives low coverage. Display downsampling need not mean lost source data. Available inputs do not guarantee enough cycles, appropriate conditions or battery health.

### 36. SQL and Excel export

**Purpose:** process available data outside the application.

**Use:** in Settings, select one/all battery archives and download SQL or export Excel. Existing cached data can be exported without the phone.

**SQL:** `.sql` is a SQLite-compatible text dump, not a binary `.sqlite` database. Create a database and import the SQL. Only available local records are included.

**Excel:** telemetry and event sheets provide convenient analysis; batteries are exported separately. Point counts may be reduced, so a workbook is not a byte-for-byte source backup.

**Limits:** unavailable, unsynchronised phone records cannot be exported offline. Export does not imply implemented in-app restore/import.

### 37. External JSON monitoring API

**Purpose:** use scripts or monitoring systems such as Zabbix without scraping the interface.

**Use:** enable the phone server and request:

```text
http://PHONE_IP:8765/api/monitoring/v1/snapshot
```

The response includes availability/freshness, cell voltages, SOC, pack voltage/current/power, temperature, imbalance, balancing, MOS permissions and alarms. Zabbix can use an HTTP agent with JSONPath dependent items.

**Limits:** this is a preview read-only API, not a guaranteed universal Zabbix template. Stale responses contain `data: null`; never substitute zero. Local HTTP has no authentication/HTTPS. Use a trusted LAN and do not expose the port directly to the Internet.

### 38. Themes, languages and visible functions

**Purpose:** keep monitoring simple while allowing experienced users to enable diagnostics.

**Use:** choose light/dark theme and English, Ukrainian or Russian in Settings. Enable individual history sections/charts; the crossed-eye button hides a card and Settings restores it. Choose curve colours in chart controls.

**Limits:** hiding affects presentation, not BMS hardware or source recording. Some analyses are computed from requested history when opened, not independent continuously operating instruments. Settings/storage may differ across computers and browsers.

## Recommended diagnostic workflow

1. Confirm the correct battery and fresh readings.
2. Check BMS alarms, chemistry, nominal capacity and references.
3. Inspect data quality and coverage.
4. Compare cell voltage with current before attributing a change to a fault.
5. Choose typical loads and comparable SOC/temperature conditions.
6. Look for repeated trends, boundary crossings, MOS events and balancing outcomes.
7. Repeat suspicious observations and check the physical system safely.

## What this program does not promise

- It does not replace BMS hardware protection or cell-manufacturer requirements.
- It does not provide exact individual-cell SOC/capacity from voltage alone.
- Resistance estimates are not certified laboratory measurements.
- Missing, unrecorded telemetry cannot be reconstructed.
- A colour or a single estimate does not establish failure or the need for replacement.
- Compatibility with every JK model or every parameter is not guaranteed.
- Telegram/SMS, cloud operation and concurrent multiple-BLE-battery monitoring must not be inferred from another application or future plans.

The aim is to collect observations, reveal relationships and help identify repeatable anomalies for further checking.
