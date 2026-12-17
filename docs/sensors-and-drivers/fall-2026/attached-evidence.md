# Newly recovered presentations and November CSVs

Supplied by Pierson on 17 December 2026 after the initial audit. All six original
files are preserved byte for byte with SHA-256 records in the
[evidence manifest](evidence/manifest.json) and [checksum list](evidence/SHA256SUMS).
These files add presentation provenance and short November voltage records; they
do not replace the separate continuous DShot or SystemView source datasets.

## Presentations and comparison with the research page

| Original file | Contents and status |
| --- | --- |
| [ADR_Fall_2026_Final_presenation.pptx](evidence/ADR_Fall_2026_Final_presenation.pptx) | 22-slide final team presentation. Slides 3–11 cover the simulation team's work; 13–22 cover firmware goals, RTIO, GPIO, SystemView, DShot, accomplishments and proposed improvements. The original filename spelling is retained. |
| [PURT_UAS_Hardware_Fall_2026_7min_Skeleton.pptx](evidence/PURT_UAS_Hardware_Fall_2026_7min_Skeleton.pptx) | 12-slide hardware draft, including four appendix slides and speaker notes. It still contains speaker/image placeholders; it is preserved as a draft, not asserted to be the delivered presentation. |

The [research page](https://an1sura.github.io/PURT-UAS_Autonomous_Drone_Racing_Workspace/research/#overview)
separates matched ARM simulation from physical-board timing. Its existing hardware
collection reports 36.11 us / 0.60 us DShot packet-period SD at approximately
1,599 / 6,395 Hz. Final slide 19 agrees with those aggregate values and retains
the different-rate, disarmed/no-receiver limitation. The new files are added to
the documentation review branch; the live website and modeling material are
unchanged by this evidence update.

Keep these presentation-specific claims distinct:

- **Final slide 18:** 35.52 us DShot period SD on "matched intervals", compared
  with 1.82 us acquisition-marker period SD. The same deck's slide 19 and the
  [existing report](../../research/hardware-timing/reported-evidence/sources/cg-final.md)
  use 36.11 us for the complete packet-interval analysis. The per-cycle CSV and
  interval-selection record referenced by the slide image are still missing.
  Do not silently replace one statistic with the other, or interpret "matched
  intervals" as matched firmware control rates.
- **Final slide 17:** Ready/Run period correlation r = 0.895. Its embedded graph
  reports 15,942 matched cycles, Ready-period SD 26.15 us, Run-period SD 31.01 us,
  and separately reported IMU-GPIO cadence SD 2.34 us. The draft's speaker notes
  supply the same figures. These are presentation-reported period statistics,
  separate from the older ready-to-run delay and ISR-duration tables. Without
  the event export and pairing record they cannot be independently recomputed.
- **Final slide 15:** 535 acquisition pairs, median 84.97 us, P95 117.10 us and
  21 overflows agree with the existing custom-marker bench report. Trace loss
  still limits interpretation.
- **Final slide 10:** approximately 19% Betaflight overshoot refers to the
  November 20–21 +/-5-degree simulation attitude tests. The poster's approximately
  25% value belongs to its earlier roll-command scenario. Preserve both contexts;
  neither is a new physical hardware result.
- **Final slide 22:** triggering DShot before telemetry publication, tuning rate
  then attitude gains, and investigating acquisition/scheduling are proposals.
  This attachment update does not implement them or change firmware settings.

![Original SystemView period figure embedded in final slide 17](evidence/final-slide17-systemview-periods.png)

Original team figure, extracted without alteration from
`ppt/media/image18.png` in the final presentation. The figure itself warns that
the trace includes loss and that the IMU cadence is separately reported. Retain
Zhi Lin's SystemView contribution and the team's presentation authorship; the
graph does not establish a unique jitter cause or sample-linked end-to-end latency.

## Statistics exports

[cognipilot_gpio_stat.csv](evidence/cognipilot_gpio_stat.csv) is dated
16 November 2026, 15:17:13; [cognipilot_gpio_sta1.csv](evidence/cognipilot_gpio_sta1.csv)
is dated 15:17:24. Their measurement rows match exactly; only the timestamp line
differs. Preserve both files, but do not count them as two independent experiments.

Their means are 20.62 us CH1 positive width, 103.46 us CH2 positive width,
627.19 us CH1 period and 1.5994 kHz frequency, each with a displayed count of
10.00k. They support the November screenshot/poster transcription. The exports
round Std Dev to 21.74, 18.87 and 33.79 us, while the screenshot shows more digits.
These aggregate tables are not the 10,000 individual measurement records.

## Voltage waveform exports

Both raw CSVs begin with `x-axis,1,2` and `second,Volt,Volt`. Channel numbers are
embedded, but physical pin meanings, image hashes, probe attenuation and full
acquisition settings are not. Their shapes and widths are consistent with the
November control/acquisition marker captures. That consistency does not prove
the exact flashed source or establish a DShot channel.

| File | Time-grid rows | Grid spacing | Last-minus-first timestamp | Valid voltage rows per channel | Blank rows per channel |
| --- | ---: | ---: | ---: | ---: | ---: |
| [cognipilot_gpio_sta2.csv](evidence/cognipilot_gpio_sta2.csv) | 62,500 | 16 ns | 999.984 us | 62,461 | 39 trailing |
| [betaflight_raw.csv](evidence/betaflight_raw.csv) | 31,250 | 1.6 ns | 49.9984 us | 31,232 | 18 leading |

These are exported time-grid spacings, not a verified record of the scope's
internal sampling configuration. Blank cells are unavailable data, not zero volts.
Voltages are retained on the exported scale (HIGH values around 0.3 V); no
unverified x10 scaling is applied.

The [derived inspection record](evidence/attachment-waveform-inspection.json)
uses a 0.165 V threshold on that original scale. For adjacent valid rows, a rise
occurs at the first timestamp with previous voltage below the threshold and
current voltage at or above it; a fall uses the opposite transition. Pair each
rise with its following fall within the same uninterrupted valid span. Do not
interpolate crossings, bridge blank cells or include a pulse clipped by a record
boundary. Subtract consecutive rising timestamps for periods.

| Waveform / channel | Complete positive widths | Adjacent rise periods |
| --- | --- | --- |
| CogniPilot CH1 | 10.128 and 8.592 us | One interval: 644.672 us |
| CogniPilot CH2 | 102.720 and 81.600 us | One interval: 627.280 us |
| Betaflight CH1 | One pulse: 5.4352 us | None |
| Betaflight CH2 | One pulse: 4.2336 us | None |

These few pulses are useful waveform checks. They cannot reproduce the long-run
10,000-observation statistics or estimate a useful period-jitter distribution.
The CogniPilot CH1 period and one pulse pair agree closely with the statistics
export's current readouts, while the other pulse has a different width. Keep
single-record observations separate from accumulated scope means.

The supplied waveform files are not identified as `scope_1.bin`, `scope_5.bin` or
`scope_7.bin`. They do not recover the later 100/200 ms physical DShot datasets,
the SystemView event streams, missing capture-to-image records or recovery backups.
