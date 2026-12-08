# Tropic GPIO timing experiment

This development option adds two oscilloscope markers. It is disabled by default.
It does not change control calculations, filters, SPI settings, motor settings,
or scheduler periods. The marker instructions add execution time when enabled.

## Pins and initialization

| Channel | Rev F connector | MCU pad | GPIO |
| --- | --- | --- | --- |
| CH1, control processing | J7 pin 5, AUX_RTS | GPIO_AD_B0_14 | GPIO1_IO14 |
| CH2, gyro acquisition | J7 pin 4, AUX_CTS | GPIO_AD_B0_15 | GPIO1_IO15 |

J7 pin 6 is ground. The signal pins use 3.3 V logic. J7 pin 1 is a 5 V output.
The Rev F reference is `NXP-Robotics/MR-VMU-TROPIC`, schematic
`schematics_and_production_files/tropic_rev_F/SPF-94468_F.pdf`, sheets 3 and 4,
and its `pinout.yaml`. GPIO ALT5 is also defined in the pinned NXP SDK's
`RT1064/MIMXRT1064/drivers/fsl_iomuxc.h`.

`initPhase3()` calls `gpioTimingInit()` after peripheral initialization and before
the unused-pin sweep. The NXP debug-pin backend resolves both IO handles once.
It requires both pins to exist, to differ, and to have `OWNER_FREE` ownership.
If either check fails, it leaves both pins untouched. Otherwise, it claims both
as `OWNER_PINDEBUG`, preloads their output latches LOW, and enables push-pull
output through `IOConfigGPIO()`. Edges use the cached handles and the existing
NXP `IOHi()` / `IOLo()` functions. These write GPIO `DR_SET` / `DR_CLEAR`.

The build options supply the two marker pins. No board configuration or existing
peripheral pin assignment changes. An ownership conflict disables both channels;
it does not reassign a peripheral or block arming. Inspect the runtime resources
before collecting data. Ownership checks cannot detect an external device wired
to the same connector.

## CH1: PID processing through mixing

HIGH is the first marker operation in `taskMainPidLoop()`, after its simulator
early-return check. LOW follows the return from `mixTable()` in
`subTaskMotorUpdate()`, before servo or motor output. Placing LOW in the caller
also handles the mixer's early-return paths.

The width includes RC command processing, PID processing, associated checks,
motor mixing, and interrupt interference during that interval. It excludes:

- SPI acquisition and the scheduled gyro sample task.
- The separate gyro filtering and attitude-estimation tasks.
- Servo output, motor output, and later PID subprocesses such as Blackbox work.

The rising-edge interval measures PID task dispatch period. It is not the gyro
sample period or a measurement of sensor-to-ESC latency. Work outside the pulse
can still affect the next rising-edge time.

## CH2: accepted gyro request through completion notification

`gpioTimingInit()` binds to the active gyro only if it detects `ICM_45686_SPI`.
It records the exact device pointer and that gyro's recurring segment-list
pointer. Accelerometer register reads and other transfers on the same device
do not match that pair.

`spiSequence()` raises CH2 only after accepting the recurring gyro list. For an
idle bus, the hook follows assignment to `curSegment`. For a busy bus, it follows
the queue-link assignments. Both hooks run in the existing bus atomic block.
Duplicate-list rejection occurs before the hook. Repeated data-ready requests
therefore do not restart the pulse or produce another edge.

`mpuIntCallback()` lowers CH2 after it sets `dataReady`. The marker closes only
if an accepted request is pending and the current bus segment is that exact
gyro list. Completion of an earlier register read or an unrelated device does
not close a queued gyro pulse.

The width includes queue delay, transfer setup, SPI transfer, completion interrupt
latency, and callback work through the marker. It excludes sensor conversion,
internal sensor-filter delay, and DRDY-to-request-acceptance latency. The SPI
burst contains one address byte and six gyro-data bytes. It does not contain
accelerometer data. Completion does not prove freshness or validate the sensor
contents; the driver does not provide a sample CRC or sequence check here.

Normal CH2 operation requires `GYRO_EXTI_INT_DMA`. In the interrupt-only or
no-interrupt gyro modes, the driver uses different register-read lists and CH2
does not pulse. Confirm the mode on the actual board. The configured gyro ODR is
6.4 kHz. PID rate also depends on the active PID divider and runtime validation.
Do not assume a 1600 Hz control loop.

## Failures and recovery

A monitored failure latches CH2 HIGH until reboot. No later callback or accepted
request can produce a successful falling edge. Reject that acquisition and the
rest of the capture. CH1 continues to operate. A pulse still HIGH at the end of
a record is incomplete and must not be counted as a successful acquisition.

The notification covers explicit `spiAbortTransfer()`, including gyro stall
recovery, NXP TX/RX DMA errors, DMA descriptor/ring setup failures, and a failed
polled segment. An unrelated transaction's failure does not invalidate a gyro
request waiting behind it. The existing queue advancement and recovery behavior
is unchanged. A successful polled segment can complete a pulse if no failure
was reported; a DMA setup error remains latched even if its polled fallback
finishes successfully.

Marker acceptance and explicit abort use the existing bus serialization.
The normal acquisition, completion, and DMA-error paths use the gyro/SPI
interrupt context. On this NXP port those interrupts have the same priority.
The implementation adds no interrupt masking, waits, timestamps, or logging.
This serialization assumption must be reviewed if the IRQ priorities or gyro
submission context change.

## Build and source identity

Use firmware base `f3fb13cb329b5dfdd539c46c1f978af75fd7b8c4` and board config
`43f9df5ee4adf747603b4ade0daddeab2c4b100c` from
`https://github.com/PetervdPerk/bf-config.git`. The board selector is
`CONFIG=MR_VMU_TROPIC`. Use Arm GNU 13.3.Rel1, GCC 13.3.1.

From the checkout that contains these working-tree changes:

```sh
export LC_ALL=C TZ=UTC SOURCE_DATE_EPOCH=1794527223
make -j8 CONFIG=MR_VMU_TROPIC CONFIG_DIR=/path/to/bf-config \
  OPTIONS="ENABLE_GPIO_TIMING=1 GPIO_TIMING_CONTROL_PIN=GPIO_AD_B0_14 GPIO_TIMING_ACQUISITION_PIN=GPIO_AD_B0_15"
make -j8 CONFIG=MR_VMU_TROPIC CONFIG_DIR=/path/to/bf-config \
  OPTIONS="ENABLE_GPIO_TIMING=1 GPIO_TIMING_CONTROL_PIN=GPIO_AD_B0_14 GPIO_TIMING_ACQUISITION_PIN=GPIO_AD_B0_15" binary
```

Omit `OPTIONS` for the default-disabled build. The marker calls and state are
excluded at preprocessing time. The pin options are unnecessary when disabled.
Do not enable the legacy `USE_DEBUG_PIN` option for this experiment.

The current experiment keeps the Windows working repository as the source of
truth and uses a separate WSL build checkout. The build records include a source
snapshot and per-file SHA-256 values. Verify those values after synchronization.
Keep the unmodified baseline checkout and artifacts separate. Betaflight labels
uncommitted firmware as `norevision`; identify the instrumented firmware by its
artifact hash and source snapshot, not only its base Git commit.

## Validation before hardware use

Run the focused SPI/marker tests, the NXP debug-pin tests, the full default unit
suite, static checks, and enabled and disabled board builds. Inspect the enabled
ELF for marker symbols and ITCM placement. Inspect the PID and completion
disassembly for the intended call boundaries. Unit tests exercise queueing,
pairing, duplicate rejection, fault latching, polling failures, initialization,
ownership conflicts, and cached handles. They do not inject faults into real
eDMA registers or measure pad timing.

Before collecting comparison data, verify Rev F sensor identity and alignment,
GPIO ownership, DMA mode, motor mapping, actual task rates, and marker polarity.
The pinned board header references Rev D, so build success alone does not prove
all Rev F hardware paths. Measure marker overhead on hardware; instruction
inspection does not establish cycle cost. Keep interrupts enabled for normal
operation. Keep armed state, filters, receiver traffic, motor protocol, telemetry,
USB connection, logging, and scope settings consistent between captures.

For a CogniPilot comparison, state whether its control interval includes
filtering or estimation and whether its acquisition includes accelerometer or
FIFO data. Do not add CH1 and CH2 widths to infer end-to-end latency: acquisition
and foreground processing can overlap, and PID can use downsampled sample history.
