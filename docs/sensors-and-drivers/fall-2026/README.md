# Fall 2026 Sensors and Drivers

This is the semester handoff for the PURT Autonomous Drone Racing hardware timing
work. Read [experiments and evidence](experiments.md), [reproduction](reproduce.md),
and the [Spring 2027 plan](spring-2027.md). The
[repository inventory](repository-inventory.json) records branch tips before
cleanup. Firmware documentation lives in the two personal forks:

- [Cerebri branch guide](https://github.com/pdarlin/cerebri_rdd2/blob/main/docs/vip/branches.md)
  and [build/capture/restore](https://github.com/pdarlin/cerebri_rdd2/blob/main/docs/vip/reproduce.md).
- [Betaflight branch guide](https://github.com/pdarlin/betaflight/blob/master/docs/vip/branches.md)
  and [build/configure/restore](https://github.com/pdarlin/betaflight/blob/master/docs/vip/reproduce.md).

See [cleanup verification](verification.md) for current build results,
preservation checks and reproducibility limits.
The [newly supplied presentations and CSVs](attached-evidence.md) recover the
final team deck, a hardware draft, two statistics exports and two short voltage
records. They remain separate from the later continuous DShot datasets.

## How this fits the existing team repository

The existing [hardware timing collection](../../research/hardware-timing/README.md)
contains the continuous scope comparison, original graphs, SystemView reports,
source catalog and checksums. It remains the primary archive for those reports.
This directory adds November screenshots and CSVs, the Expo poster PDF, both
presentation decks and five local baseline simulation summaries. It does not
replace the website, modeling team's material, simulation configurations,
workflow files or older documentation.

| Existing location | Use it for |
| --- | --- |
| [Hardware evidence archive](../../research/hardware-timing/README.md) | Reported scope/SystemView numbers, immutable source links, original plots and missing raw-data list. |
| [SystemView baseline guide](../../rdd2-systemview-benchmark.md) | Zhi Lin's original scheduler/ISR analysis and capture procedure. The later firmware source guide adds custom markers. |
| [Matched simulation record](../../research/data/raw/docs/results/rate-matched-steps-20261113/README.md) | Existing rate-matched response experiments; separate from physical hardware timing. |
| [Root project overview](../../../README.md) | Team goals, shared physics, qualification and simulation comparisons. |
| [New evidence manifest](evidence/manifest.json) | SHA-256, provenance, scope channel meanings and availability of recovered artifacts. |

## Attribution

Pierson Alexander S Darling developed the GPIO timing instrumentation and worked
on the scope comparison and Sensors and Drivers documentation. Git records Zhi
Lin Shao Lu (`ZhiJames`) as author of the Cerebri SystemView instrumentation and
benchmark commits; Ari Grein authored and verified the final continuous scope
comparison. Preserve that attribution when reusing their tables or graphs.
Scope operator and flashed image identities are unknown for unlabelled local
screenshots; Git authorship does not establish either.

The Expo poster credits **Anirudh Sura, Alvin Zhang, Pierson Alexander S Darling,
Zhi Lin Shao Lu, Ari Grein and Lohen Chen**, with mentors **James Michael Goppert
and Yahor Lechanka**. Its modeling and simulation results remain the team's work.
NXP platform and upstream firmware/driver contributions retain their Git authors,
including Peter van der Perk's Betaflight port.

## Status at semester close

Completed/reported: GPIO instrumentation, November native-rate scope statistics,
continuous physical DShot timing, baseline SystemView analysis, limited custom
trace capture, and shared rate-matched simulation tests.

Planned or incomplete: matched **hardware** PID-rate measurements with divider 4,
matched acquisition ODR, verified normal valid-RC control-path comparison,
loss-free sample-linked end-to-end latency, and measured driver optimizations.
No physical hardware was flashed during the December repository cleanup.
