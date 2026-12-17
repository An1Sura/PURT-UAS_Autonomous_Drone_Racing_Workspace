# Spring 2027 work

Start with the personal forks' branch indexes. Use Cerebri `gpio-timing-v2` and
Betaflight `tropic-gpio-timing` for GPIO work; use Cerebri's preserved SystemView
history for trace work. Keep pre-instrumentation baseline pins for each stack.
Create a new branch per changed driver or measurement boundary.

| Priority | Work still needed | Completion evidence |
| --- | --- | --- |
| 1 | Recover the still-missing continuous DShot/SystemView files, settings, flashed image/configuration records and full-NOR backups. Resolve scope/model and marker labels and the presentation's matched-interval selection. Final/draft decks and short November voltage CSVs are now archived. | Checksummed originals; exact source/image-to-capture manifest and interval selection. |
| 2 | Collect a verified normal valid-RC controller/mixer path at native rates, then Betaflight divider 4 alongside unchanged Cerebri. | Divider/tasks readback, no bypass/fault intervals, repeated scope captures and original configs. Label this matched control rate only. |
| 3 | Reduce trace loss and carry accepted acquisition identity through completion, RTIO publication, main ready/run, decode, mixing, submission and physical frame. | Complete paired boundaries, overflow/drop counts, sample-linked latency distribution. |
| 4 | Localize downstream DShot jitter with staged timestamps and physical probing. | Separation of acquisition, scheduling, processing and submission variation under equivalent workloads. |
| 5 | Investigate SPI status/data transaction count, FIFO policy, DMA feasibility and timestamp placement individually. | Separate opt-in branches, correctness/error tests, enabled/disabled builds, before/after timing and observer-cost measurements. |
| 6 | Explore a separate matched-ODR configuration and more equivalent controller/mixer markers. | Both acquisition and control rates measured, exact included work and error paths recorded. |
| 7 | Feed verified latency distributions into the modeling team's existing workflow with their review. | Calibrated mass/drag/motor/noise assumptions and requalified comparisons in the existing simulation infrastructure. |

FIFO batching may change sample age and semantics; DMA changes must preserve
cache coherency, buffer lifetimes, transfer error handling and interrupt behavior.
Proposed improvements are not completed optimizations. Choose them after resolving
the measured bottleneck, and retain failed runs and historical configurations.

No present dataset establishes intrinsic PID speed, true sensing-to-wire latency,
a qualified matched-rate hardware ranking or faster autonomous physical flights.
