# Reproduction and measurement method

Firmware preparation belongs in the firmware repositories. Use the new
[Cerebri instructions](https://github.com/pdarlin/cerebri_rdd2/blob/main/docs/vip/reproduce.md)
and [Betaflight instructions](https://github.com/pdarlin/betaflight/blob/master/docs/vip/reproduce.md)
for pinned toolchains, dependencies, board targets, build flags, restoration and
future flash procedures. The repository cleanup performs builds only.

| Configuration | Cerebri | Betaflight |
| --- | --- | --- |
| Experiment source | `dc97bd462498d3cb18b00986079eb6817bdce125` | `86d7cd376e9aa171618bbd77d42201c2257d52d7` |
| Source baseline | `5d8f389afef56e262ecda582efc723ed92728e31` | `f3fb13cb329b5dfdd539c46c1f978af75fd7b8c4` |
| Board | `mr_vmu_tropic/mimxrt1064` | `CONFIG=MR_VMU_TROPIC`, MIMXRT1064 |
| Toolchain | Zephyr SDK 1.0.1 / GCC 14.3.0 | Arm GNU 13.3.Rel1 / GCC 13.3.1 |
| Runtime / board source | Zephyr `bf19ff6eb2cff5aac91242af56b514273cdf9a94` (VERSION 4.4.99); boards `a21d0040d455e3520816e1a64335ae4a9b740cab` | External bf-config `43f9df5ee4adf747603b4ade0daddeab2c4b100c` |
| Marker opt-in | `-S gpio-timing`, `CONFIG_RDD2_GPIO_TIMING=y` | `ENABLE_GPIO_TIMING=1`, two GPIO pin options |
| Native acquisition / control | Nominal 1600 / 1600 Hz | Nominal 6400 / 6400 Hz, divider 1 |
| First proposed matched control test | Unchanged 1600 / 1600 Hz | Unchanged gyro 6400, PID 1600 Hz, divider 4 |

The original Cerebri marker at `9febcd5` ends after output/finalization. V2 ends
after mixing and before output. Betaflight CH1 begins at PID task entry and ends
after mixing; separate gyro filtering and attitude tasks fall outside its width.
The control intervals include different work and interrupt preemption. Neither
is exclusive PID CPU time. Cerebri acquisition uses asynchronous RTIO with
LPSPI DMA disabled in this configuration; Betaflight marks an accepted seven-byte
gyro DMA request. FIFO watermark 0 is not evidence of completed FIFO batching.

## Hardware and scope setup

| Signal | Rev F connection | MCU mapping |
| --- | --- | --- |
| Processing marker | J7 pin 5, AUX_RTS | GPIO_AD_B0_14 / GPIO1_IO14 |
| Acquisition marker | J7 pin 4, AUX_CTS | GPIO_AD_B0_15 / GPIO1_IO15 |
| J7 probe ground | J7 pin 6 | GND |
| Physical Motor 1 DShot | J13 pin 5 | GPIO_EMC_06 / FlexIO1 pin 6 |
| Motor signal reference ground | J13 pin 2, verify actual harness | GND |

Confirm board revision, pin-1 orientation and actual ground continuity. J7 pin 1
is 5 V; nominal timing logic is 3.3 V. Use high impedance x10 probes with matched
scope attenuation, DC coupling and short grounds. Reserve RTS/CTS and avoid an
external device driving either marker. Remove propellers and document motor power.

Label every capture's channels explicitly: the November two-marker setup, the
continuous acquisition/DShot setup and the proposed three-channel setup use
different channel numbers for the same physical signal. Record scope model,
serial/version where available, sample rate, sample spacing, duration, threshold,
bandwidth, timebase, mode, receiver/arm state, tracing, workload and telemetry.

## Capture validity and statistics

1. Save source and dependency pins, all dirty patches, generated `.config`/DTS,
   board header, compiler, build options, ELF/image hashes and flash/readback log.
2. Verify a healthy IMU and fresh input reaches the normal controller/mixer.
   Keep bypass/motor-test/synthetic-RC paths separately labelled.
3. Confirm runtime rates using `tasks`/divider readback and physical cadence.
   For the first matched hardware test use Betaflight divider 4 and read it back
   after reboot. Gyro ODR remains unmatched. No completed result is claimed yet.
4. Check Cerebri's ignored/aborted counters outside the capture window; reject
   changed-counter windows. Reject Betaflight captures after a latched CH2 fault.
5. Save the original waveform, settings, screenshots and full event export.
   Count complete pulse widths, adjacent periods and matched pairs separately.
   Report mean, extrema, sample SD and supported percentiles with exclusions.
6. To reproduce the continuous analysis follow its original threshold, packet
   grouping and distinct-next-packet method. Its raw captures are currently
   unavailable, so independent numeric reanalysis is blocked.
7. For SystemView use the matching patch/snippet and ELF/RTT address; pair ISR
   events with nesting and metric markers by ID. Reject incomplete/duplicate or
   gap-spanning pairs and report trace loss. Preserve the existing analyzer and
   its attribution rather than introducing a second analysis workflow.

Do not add acquisition and control widths to obtain end-to-end latency. A future
end-to-end measurement needs an accepted sample ID propagated through RTIO,
selection, mixer and associated physical frame, plus an explicit sensing/DRDY
start boundary. Next-packet timing alone does not provide that identity.

## Archival and restoration limits

Verify recovered files with `sha256sum -c SHA256SUMS` from the `evidence/` directory.
The existing hardware archive has its own independent checksum file. The new
build records are labelled historical/source-reported; they are not capture IDs.

Keep firmware images and current device configuration before a future flash.
The separate November 12 package used Betaflight `e1d8d27` / GCC 15.2.1 and is
not the instrumentation build. Its original ZIP, binaries and build records are
preserved locally and indexed by hashes, avoiding build-tree uploads. Full-NOR
recovery backups referenced by historical notes have not been recovered. The
[final presentation and short November CSVs](attached-evidence.md) were supplied
after the initial audit; they do not establish a restoration image. Confirm the
recovery route before switching firmware.
