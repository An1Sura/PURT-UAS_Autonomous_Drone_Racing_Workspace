# Experiments, measurements and limitations

Status labels: **recovered** means the artifact was inspected during this audit;
**source-reported** means the original team's report is available but raw samples
were not recovered; **planned** means no completed hardware result was found.
All timing values below use microseconds unless stated otherwise.

## November GPIO baseline and Expo poster

The [Expo poster PDF](evidence/expo-poster-2026.pdf) reports 10,000 oscilloscope
observations per statistic. Its table rounds the values visible in the recovered
November 16 screenshots:

| Scope statistic | CogniPilot | Betaflight |
| --- | ---: | ---: |
| CH1 processing width mean | 20.620 | 5.4386 |
| CH1 width SD (screen label: Std Dev) | 21.739 | 0.12027 |
| CH2 acquisition width mean | 103.46 | 4.2352 |
| CH2 width SD | 18.874 | 0.010772 |
| CH1 period mean | 627.19 | 156.33 |
| CH1 period SD | 33.787 | 0.58665 |
| Mean frequency displayed, kHz | 1.5994 | 6.3970 |

The [transcription CSV](evidence/november-scope-statistics.csv) preserves counts,
minima, maxima and units. Frequency means and reciprocal mean periods need not
be identical. Scope algorithms and segmentation settings are not recovered; the
CSV does not reconstruct independent samples or quantiles.

The [subsequently supplied CSVs and presentations](attached-evidence.md) include
the original CogniPilot statistics exports and short voltage records for both
stacks. Their available pulses support waveform checks; they do not reproduce
the accumulated 10,000-observation statistics. Both original decks are now archived.

![CogniPilot November 16 scope statistics](evidence/cognipilot_gpio_stat.png)

![Betaflight November 16 scope statistics](evidence/betaflight_stats.png)

The screenshots themselves identify **Keysight MSO-X 3014T**, with 100 us/div for
the statistics views and 20 us/div for the saved waveform closeups. The December
8 handoff called the November scope a Rigol DS1054Z. Retain that discrepancy as
an audit finding; the recovered image headers support Keysight for these four
files. They do not establish the instrument used for every other session.

Both screenshots label CH1 processing and CH2 acquisition consistently with the
poster, but the exact flashed-image-to-capture link is missing. Candidate source
revisions are [Cerebri v2 `dc97bd4`](https://github.com/pdarlin/cerebri_rdd2/tree/dc97bd462498d3cb18b00986079eb6817bdce125)
and [Betaflight `86d7cd376`](https://github.com/pdarlin/betaflight/tree/86d7cd376e9aa171618bbd77d42201c2257d52d7).
Do not promote these candidates into verified November image identities.

## Continuous DShot600 comparison

The [existing final report](../../research/hardware-timing/reported-evidence/sources/cg-final.md)
records continuous Keysight MSO-X 3014A captures, with a different channel mapping:
CH1 acquisition at J7-4; CH2 physical Motor 1 DShot at J13-5.

| Quantity | CogniPilot | Betaflight |
| --- | ---: | ---: |
| Capture duration / sampling | 100 ms / 20 MSa/s | 200 ms / 10 MSa/s |
| Complete packets / adjacent intervals | 160 / 159 | 1,279 / 1,278 |
| Packet period mean | 625.43 | 156.37 |
| Packet-period sample SD | 36.11 | 0.60 |
| Packet-period min–max | 530.20–755.05 | 154.3–158.9 |
| Acquisition-marker period mean / SD | 625.47 / 1.814 | 156.37 / 0.053 |
| Acquisition-marker mean HIGH width | 100.98 | 4.236 |
| Marker rise to next packet mean / SD | 206.33 / 40.01 | 19.66 / 0.44 |

These are **source-reported** results. Original
[period graphs](../../research/hardware-timing/reported-evidence/sources/period-variation.png)
and [marker/DShot waveform plots](../../research/hardware-timing/reported-evidence/sources/marker-and-dshot.png)
remain in their existing location. The report identifies Betaflight source
`86d7cd376`, divider 1, disarmed without a receiver; it identifies the CogniPilot
bench build as `dc97bd4` but explicitly leaves the `scope_5.bin` capture-to-build
link unconfirmed.

Analysis used 165 mV first-sample threshold crossings, grouped packet edges with
a 10 us gap rule, retained 16 complete pulses, and paired each marker rise to the
next distinct packet. It checked pulse counts, not payload/checksum validity.
This does not establish a causal link from a particular IMU sample to a command.
The two ODR/control rates and acquisition windows differ. CogniPilot's report
describes broader acquisition work than the v2 hook documentation; confirm the
actual flashed source before assigning the reported width to a driver boundary.

DShot600 is 600 kbit/s (nominal 1.667 us/bit, 26.667 us/16-bit frame), not a
600 kHz packet update rate. The earlier segmented `scope_1.bin` result (40.49 us
SD over 999 trigger intervals) remains a distinct experiment with possible dead
time. Do not pool it with continuous-run intervals.

## December 7 three-channel screen readings

The handoff separately reports CH1 control at J7-5, CH2 acquisition at J7-4 and
CH3 DShot at J13-5. It lists CogniPilot CH1 width 102.18 us, mean period 624.22 us,
and automatic start-to-DShot mean 194.71 us with a **negative -295.26 us minimum**.
The negative delay indicates invalid automatic edge association for some pairs.
The reported Betaflight CH1 period was 156.36 us, still about 6.4 kHz.

Those readings have no recovered raw export or final screenshot in this audit.
Keep them **historical/unverified**, separate from the continuous report and
November poster table. Their means do not validate total sensor-to-motor
latency, and they do not demonstrate the divider-4 matched hardware test.

## SystemView: Zhi Lin's baseline and custom-marker work

The [existing baseline guide](../../rdd2-systemview-benchmark.md) reports
618,351 events over 14.643442507 s at 600 MHz trace clock; firmware `9febcd5`
plus a local Zephyr ICM45686 request-validation fix, GPIO snippet disabled.

| Interval | Valid pairs | Mean | P95 | P99 |
| --- | ---: | ---: | ---: | ---: |
| Main ready-to-run | 23,405 | 30.283 | 55.619 | 73.194 |
| ISR 101, mapped IMU GPIO | 23,412 | 43.679 | 61.517 | 71.027 |
| ISR 50, mapped LPSPI3 | 46,824 | 29.065 | 47.832 | 69.418 |
| ISR 106, mapped FlexIO1 | 56,993 | 9.850 | 25.250 | 26.757 |

Interrupt times include nesting and identify peripheral
contexts rather than particular samples. The analysis excluded 64 main runs
without ready events and one unmatched ISR exit. No explicit overflow was reported
in that baseline.

The [later custom-marker report](../../research/hardware-timing/reported-evidence/sources/cg-imu.md)
by Zhi Lin records 535 IMU acquisition pairs (median 84.973 us, P95 117.100 us),
537 software DShot-launch pairs (median 17.978 us, P95 39.331 us), **21 overflows**,
538 unmatched control starts and **zero valid control-processing pairs**. Zero
pairs means unavailable statistics. The capture did not establish the bypass
condition. The synthetic-RC snippet is implemented in the later firmware history,
but it does not turn the earlier failed control-pair capture into a valid result.
Metric-local sequence IDs do not yet identify one sample across every stage.

## Simulation evidence and missing raw data

The [five recovered baseline summaries](evidence/rdd2-baseline-results/) each
report a passing 20 s virtual run, 32,000 expected controller ticks, 1,000 plant
steps and no failures. No source pin or run date is embedded. Preserve their
reported wall times and two different speedup definitions; do not assign them to
a particular physical capture or use them as hardware SPI/DMA measurements.

The poster's matched 1600 Hz response/flight claims belong to simulation. Their
team-owned original plots and later qualification remain in the existing project
documentation; this cleanup does not rescore or overwrite modeling results.

Not found: `scope_1.bin`, `scope_5.bin`, `scope_7.bin`, their settings exports,
`cognipilot1.SVDat`, `cognipilot_measurement1.csv`, the custom RTT export,
continuous per-cycle selection records and verified full-NOR recovery backups.
The original
[missing-data list](../../research/hardware-timing/README.md#raw-captures-still-needed)
still applies to those distinct continuous/trace datasets. The final presentation,
hardware draft and two short November waveform CSVs are now available; reported
numeric summaries still cannot substitute for missing raw recordings.
