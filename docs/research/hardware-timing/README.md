# Collected hardware timing evidence

Collected 8 December 2026 from `pdarlin/cerebri_rdd2` and `pdarlin/betaflight`. This evidence collection supports the website’s Hardware timing page. It remains separate from the recorded simulation flights. The downloadable ZIP preserves the original local collection made before website integration.

## What is included

- **Continuous oscilloscope comparison:** acquisition-marker timing, physical DShot600 packet timing, jitter, observed marker-to-packet delays, capture metadata and the two original figures.
- **CogniPilot SystemView baseline:** scheduler ready-to-run delay and three interrupt-duration distributions, including counts, minimum, mean, median, standard deviation, P95, P99 and maximum.
- **Custom acquisition instrumentation:** IMU acquisition and DShot software-launch measurements, plus the reported trace-loss and missing-control-pair counts.
- **Earlier results:** the segmented DShot baseline as reported in the final comparison, the earlier SystemView guide, and both GPIO instrumentation descriptions. Separate experiments remain separate.
- **Provenance and analysis:** original source documents, the upstream SystemView analyzer (copied, not executed), repository/branch/commit inventories, links, Git blob identities and SHA-256 checksums.

The 13 downloaded upstream files are under [reported-evidence/sources](reported-evidence/sources/). Their bytes were verified against GitHub's Git blob hashes. [reported-tables.json](reported-tables.json) copies Markdown tables with their original cell text and source line numbers; it does not infer missing data or recalculate measurements. Some tables are configurations or procedures, not results. Read each table with its source document.

## Main reported results

These are transcriptions of the repository reports, not measurements recomputed from raw captures.

| Continuous scope measurement | CogniPilot | Betaflight |
| --- | ---: | ---: |
| Observed DShot update frequency | approximately 1,599 Hz | approximately 6,395 Hz |
| Mean DShot packet period | 625.43 µs | 156.37 µs |
| DShot packet-period sample standard deviation | 36.11 µs | 0.60 µs |
| DShot packet-period range | 530.20–755.05 µs | 154.3–158.9 µs |
| Mean acquisition-marker rise to next DShot start | 206.33 µs | 19.66 µs |
| Marker-to-packet delay sample standard deviation | 40.01 µs | 0.44 µs |
| Complete DShot bursts / adjacent packet intervals | 160 / 159 | 1,279 / 1,278 |

Source: [continuous scope report](reported-evidence/sources/cg-final.md). Both captures used an MR-VMU-Tropic / NXP i.MX RT1064 and a Keysight MSO-X 3014A. The observed rates and marker boundaries differ. These results do not establish matched-rate controller performance or sample-linked end-to-end sensor-to-motor latency. The source also notes that the specific CogniPilot capture-to-firmware link remains to be confirmed. DShot payloads and checksums were not validated by this timing analysis.

The [SystemView baseline](reported-evidence/sources/cg-systemview.md) reports **618,351 events over 14.643442507 seconds**. Mean main-thread ready-to-run delay was **30.283 µs**, with **55.619 µs P95**. This baseline predates the custom acquisition/control markers.

The [custom instrumentation report](reported-evidence/sources/cg-imu.md) reports **535 valid IMU acquisition pairs**, median **84.973 µs**, P95 **117.100 µs**, and **537 DShot software-launch pairs**, median **17.978 µs**, P95 **39.331 µs**. It also reports **21 trace overflows**, **538 control starts without corresponding completion markers**, and **zero valid control-processing pairs**. Missing control statistics are unavailable, not zero latency.

## Original figures

- [Packet and acquisition-marker period variation](reported-evidence/sources/period-variation.png)
- [Acquisition-marker and physical DShot waveform examples](reported-evidence/sources/marker-and-dshot.png)

These are the original upstream figures. Their panels use different scales; do not compare visual amplitudes without reading the axes.

## Raw captures still needed

The reports reference these files, but they were not present in the six inspected branch trees, either repository's releases, or either repository's available Actions artifacts:

- `scope_5.bin` — continuous CogniPilot voltage waveforms; source-reported SHA-256 `7a6920b06818466fa9ed09668e477967bc3f59601b5a0e5c7e6b42edad8690a0`.
- `scope_7.bin` — continuous Betaflight voltage waveforms; source-reported SHA-256 `b1ab5168ec1064ee06980f2c5d98e6803dbf8f761ec34e4575bd607f52bebece`.
- Accompanying oscilloscope settings exports (filenames not given in the report).
- `scope_1.bin` — historical segmented CogniPilot capture; reported 40.49 µs packet-period standard deviation over 999 trigger intervals.
- `cognipilot1.SVDat` and `cognipilot_measurement1.csv` — baseline SystemView recording and event export.
- The later two-second custom-marker RTT/SystemView capture and full event export (filenames not given in the report).
- Matching capture-to-build records and any local firmware patches needed to establish exact measurement provenance.

There are therefore **no raw waveform samples or raw event streams in this package**. The numerical summaries and figures can be inspected now, but independent reanalysis of the recorded measurements requires those missing files. Repository firmware images such as `flash.bin` are not oscilloscope captures and were not substituted for them.

## Revisions and integrity

[inventory/discovery.json](inventory/discovery.json) records all six inspected branch heads, release responses and Actions artifact responses. Individual inventory files preserve the complete recursive file trees; none was truncated. The collection covers these branch snapshots, not every historical commit or unshared local file.

[reported-evidence/source-catalog.json](reported-evidence/source-catalog.json) links every downloaded upstream file to an immutable commit URL and its verified Git blob/SHA-256. The analyzer is retained for future use with real event exports; it was not run on invented or reconstructed events.

Verify the package from its directory with `shasum -a 256 -c SHA256SUMS`. The website displays these as source-reported hardware measurements; the simulation results retain their original provenance and scores.
