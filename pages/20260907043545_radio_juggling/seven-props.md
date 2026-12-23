# Seven balls on one receiver

Radio Juggling · Informational draft for comment · 23 December 2026 · amaaov

[Return to The Space Between Catches](../20260907043545_radio_juggling.html#seven-balls-on-one-receiver) · [Read as HTML](seven-props.html)

---

## Question and scope

Can seven balls play seven independent voices for less than €1,000? A self-build could fit at €805.44 if an existing computer makes the sound. The first purchase to investigate is one sensor board and one receiver. The timing calculation below rules out one way of using them. There is no assembled prototype, manufacturing quote or measured radio result.

The musical requirement is that a player can sustain a note, release it and change its colour. The proposed receiver keeps a separate record for each ball. A player who needs the six physical outputs per voice should use the [analogue design](../20260907043545_radio_juggling.html#linking-tuning-and-patching) as the starting point. Its €1,099.98 estimate covers three channels with existing props. Pricing seven independent analogue links remains open.

## Cost boundary

The [editable worksheet](seven-props.xlsx) starts with Finnish purchasing assumptions on 23 December 2026. Change the yellow cells to try other quantities, delivered prices or labour. Multiplication by seven assumes all seven units pass inspection. One shared reserve covers revisions.

| Per assembly | Price basis | Extended cost |
| --- | --- | --- |
| Seven balls | 7 × (€15 body + €17.18 board + €12 cell + €12 sensing and wiring + €25 insert) | €568.26 |
| Receiver | €17.18 board + €30 case and USB | €47.18 |
| Shared costs | €40 charging + €50 delivery + €100 revisions | €190.00 |
| Self-build | €568.26 + €47.18 + €190.00 | €805.44 |

[Partco’s S3 listing](https://partco.fi/tuote/seeed-studio-xiao-esp32s3-307) gives €17.18 including VAT for Seeed part 113991114. All other entries are estimates. [PLAY’s 90 mm ball](https://playjuggling.com/collections/poi-components) starts at €10. The €15 allowance assumes a body that can take a balanced insert. [Partco’s protected 400 mAh cell](https://partco.fi/tuote/li-po-akku-3-7v-400mah-35-30-4-mm-14449) was €6.90 with four listed. The €12 allowance leaves the cell choice open. Neither listing establishes fit, safe charging, impact resistance or availability for seven units.

At the base prices, a maker can add €27.79 to each ball and spend €999.97. Another cent per ball reaches €1,000.04. A €10 rise in each insert brings the set to €875.44. The €194.56 margin has to cover all extra expenses together. At an illustrative €50 per hour, four hours alone would cost €200.

To compare a manufacturing offer, request separate figures for design and firmware, tooling, seven assembled and balanced units, receiver, charging, calibration, rejects, safety and radio assessment, tax and delivery. Replace overlapping allowances before adding the rest. The model assumes existing tools, computer and synthesis software, unpaid development and assembly, and no separate budget for certification, body tags, wake circuitry or modular outputs.

## Alternatives

Keeping seven compatible bodies saves €105, leaving €700.44. Retain the mounting allowance until the mass, centre of gravity and service access have been checked. Clubs and poi need their own balance and retention trials. Their costs cannot be inferred from these balls.

[BerryBase](https://www.berrybase.de/seeed-studio-xiao-esp32-s3-wifi-ble-5.0-240mhz-dual-core-8mb-ram-smd-design-14-a-deep-sleep) listed the headerless 113991114 at €10.90 including displayed VAT, plus shipping. Substituting that price for all eight boards gives €755.20 with every other allowance unchanged. Compare the €50.24 difference with the change in Finnish checkout tax, freight and fittings before switching suppliers.

Combining those boards with seven reusable bodies gives €650.20. That leaves room for six hours at €50 and €49.80 for other costs. A seventh paid hour would take the total to €1,000.20. This is a useful limit to put beside a workshop quote.

[Partco’s €10.74 XIAO ESP32C3](https://partco.fi/tuote/seeed-studio-xiao-esp32c3-357) could bring the total to €799.00 as the receiver alone, subject to a USB and radio trial. [Espressif’s peripheral comparison](https://docs.espressif.com/projects/arduino-esp32/en/latest/libraries.html) lists touch support on the S3 and none on the C3. On a ball, an external sensor and its extra assembly must together cost less than €6.44 to beat the local S3 price. Against the other S3 listing the difference falls to €0.16 before checkout adjustments.

For a simple gate, [Microchip’s single-key comparison](https://ww1.microchip.com/downloads/en/DeviceDoc/doc8287.pdf#page=2) gives the AT42QT1010 a maximum on-time around 60 seconds. The AT42QT1011 removes that timer. Both give a binary decision and the quoted fast-mode maximum response time is 12.2 ms. Neither guarantees a complete 10 ms path or supplies a continuous contact value. A wired analogue electrode circuit feeding an ADC is a useful comparison when the player wants continuous control. Restoring physical outputs would also require converters, output buffers and jacks at the receiver.

A single wired voice can settle the electrode question before buying radios. For a computer-free system, price one matched analogue pair next. Sharing a case and power supply may reduce duplication but leaves seven signal paths to design and test.

## Proposed behaviour

Try the insulated electrode on [XIAO pin D1, TOUCH2](https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/). Keep the [sensor readings](https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/api-reference/peripherals/cap_touch_sens.html) alongside the threshold decision during calibration. [Espressif’s design checklist](https://docs.espressif.com/projects/esp-hardware-design-guidelines/en/latest/esp32s3/schematic-checklist.html#touch-sensor) describes sensitivity to approach and reports that the S3 touch sensor has yet to pass its conducted susceptibility test. Compare an approaching hand, a brush, a sustained grip and a release, with dry and damp hands and with the radio off and on. Stop expanding the set if the signal cannot separate these cases well enough for the score.

Use encrypted unicast from seven paired senders to one receiver on the same channel. [Espressif’s ESP-NOW guide](https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/api-reference/network/esp_now.html) gives a default allowance of seven encrypted peers. That count says how many devices can be paired. It says little about simultaneous delivery.

For the calculation, each message begins with a version and ball number of one byte each, then a session identifier, packet sequence and first local sample tick of four bytes each. Each two-byte sample carries a validity bit, a HOLD bit and a 14-bit scaled reading. This is a proposed encoding. The field width says nothing about sensor precision. Record raw calibration data separately. Infer sample count from length and reject malformed packets.

Bind each ball number to its paired sender. Accept only the active session and discard duplicate or late packets. On a sequence gap, restart, invalid sample or expired freshness interval, mark the affected interval unknown. The first valid state after a gap establishes a baseline. It must not create a catch or release. A timeout may silence a voice while leaving the movement record unknown. Keep local ticks and receiver times separately until clock offsets and drift are bounded.

## One channel

Take a 2 ms sampling interval on each ball, a single 1 Mbit/s channel at the [documented default rate](https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/api-reference/network/esp_now.html), and a 10 ms contact-to-gate deadline. These are test conditions. The sensor’s sampling performance still needs measurement.

A short ESP-NOW frame with one vendor element costs at least 24 + 1 + 3 + 4 + 7 + 4 = 43 bytes before application data. Add the proposed 14-byte header and two bytes per sample. For the protected case, charge another 16 bytes according to [IEEE 802.11-2012, §11.4.3.2](https://mrncciew.com/wp-content/uploads/2014/10/ieee-802-11-2012.pdf#page=1304), eight for the CCMP header and eight for the integrity field. Confirm the actual lengths and rate in a capture on the selected boards.

Let n be the number of consecutive samples per packet. At one bit per microsecond, sending one block from each ball takes at least B = 7 × 8 × (57 + 2n + e) microseconds, where e is 0 or 16. Blocks arrive every 2,000n microseconds. The minimum channel load is B divided by that interval.

Now align the sample clocks and change all seven grips just after the previous block closes. The changes wait almost 2,000n microseconds before the next blocks close. The last of the seven deliveries then needs at least B more. The table gives the limiting delay for that adverse phase with ideal serialization. It omits preambles, contention, acknowledgements, retries, sensor processing, USB and synthesis. The plain columns isolate the cost of framing for comparison.

| Samples | Plain load | Plain last | Protected load | Protected last |
| --- | --- | --- | --- | --- |
| 1 | 165.2% | 5.304 ms | 210.0% | 6.200 ms |
| 2 | 85.4% | 7.416 ms | 107.8% | 8.312 ms |
| 3 | 58.8% | 9.528 ms | 73.7% | 10.424 ms |
| 4 | 45.5% | 11.640 ms | 56.7% | 12.536 ms |

The delay column describes a single burst into an empty queue. Above 100% load the queue cannot drain under sustained traffic. With protection, blocks of one or two samples fail the load test. Three already exceed the deadline and every extra sample adds 2.112 ms to the last delivery. This rules out every positive fixed block size under these assumptions. It leaves open different framing, sampling phases, rates and event schedules.

## Next experiment

Keep sampling locally every 2 ms. Send each change immediately, with a periodic state report every 20 ms per ball for continuity and tone colour. At 75 protected bytes per report, seven senders at 50 Hz consume at least 21% of the channel before changes. A simultaneous round of seven changes needs at least 4.2 ms on an empty channel, plus up to 2 ms waiting for a sample. If a whole round of reports is already ahead of the changes, the same calculation reaches 10.4 ms. Stagger the reports and replace queued old state with a fresh change where possible. Measure the longest gap under load.

A periodic report cannot recover every gesture. Compare a ball held throughout with one released at 6 ms and caught at 14 ms. Both reports at 0 and 20 ms say held. If both changes disappear, sequence gaps can expose uncertainty but the reports alone cannot recover the eight missing milliseconds. Compare the [recording trial](field-trial.html#practice-manual) before using these data to infer how many balls were held together.

## Trial and open questions

First compare a wired reference with one stationary sender. Then drive three and seven inputs from a common test signal. Sweep the change through a complete reporting interval, including simultaneous changes and the article’s [six-millisecond overlap](../20260907043545_radio_juggling.html#six-milliseconds-with-both-hands-full). Compare aligned and staggered reports. Inject losses, duplicates, delayed packets and restarts. A gap must never invent a transition.

Record the reference edge, local decision, receiver arrival, USB delivery, software gate and audible onset against a common time reference. Report per-ball and last-of-seven delays, median, 95th percentile, maximum, peak-to-peak variation, missed changes and false events with trial counts. A missed change fails the trial even when every delivered packet was fast. Compare the gate with the article’s 10 ms delay and 2 ms variation targets. Report audio delay separately.

Repeat across the intended ten metres with rotation and body shadowing. Establish safe cell loading, charge behaviour, enclosure retention and impact performance before any throwing trial. Outstanding decisions include the freshness limit, acceptable touch errors, runtime, playable balance, and the delivered price of a tested set. If the event trial fails, compare a higher supported radio rate and fewer voices against the same reference.

## Reproduction

The [reproduction tests](seven-props.test.mjs) use integer cents and microseconds. From the site checkout run node --test pages/20260907043545_radio_juggling/seven-props.test.mjs to check the price scenarios and the timing table. These calculations cannot establish a playable range or a production cost.
