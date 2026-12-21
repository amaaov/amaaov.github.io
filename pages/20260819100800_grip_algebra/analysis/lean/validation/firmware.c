#include <stdio.h>
#include "ht_court.c"

/* Read the same per-prop snapshot that the device renderer consumes. */
static void snapshot(const char *source, int holds, int dwell, int tick) {
  HtCourtFrame frame = {.siteswap = source, .time_beat = tick / 4.0f,
                        .dwell_ratio = dwell / 8.0f, .hold_twos = holds};
  HtCourtSnap picture;
  capture_snap(&frame, &picture);
  putchar('[');
  for (int i = 0; i < picture.count; i++) {
    printf("%s%s", i ? "," : "", picture.held[i] ? "true" : "false");
  }
  putchar(']');
}

int main(void) {
  char source[HT_SITESWAP_MAX_STRING + 1];
  int holds, dwell;
  while (scanf("%96s%d%d", source, &holds, &dwell) == 3) {
    if (!ht_siteswap_valid(source)) {
      puts("null");
      continue;
    }
    HtSiteswapSchedule schedule;
    if (ht_siteswap_schedule(source, holds, 0, &schedule) != HT_SS_OK ||
        ht_siteswap_schedule(source, holds, schedule.cycle_length - 1, &schedule) != HT_SS_OK) {
      fprintf(stderr, "Cannot expand %s\n", source);
      return 1;
    }
    printf("{\"period\":%u,\"count\":%u,\"rows\":[", schedule.cycle_length, schedule.ball_count);
    int emitted = 0;
    for (int i = 0; i < schedule.event_count; i++) {
      const HtSiteswapEvent *e = &schedule.events[i];
      if (e->beat < 0 || e->beat >= schedule.cycle_length) continue;
      printf("%s[%u,%d,%u,%u,%u,%u]", emitted++ ? "," : "", e->ball,
             e->beat, e->height, e->from_hand, e->to_hand, e->hold);
    }
    printf("],\"trace\":[");
    for (int tick = 0; tick <= 4 * schedule.cycle_length; tick++) {
      if (tick) putchar(',');
      snapshot(source, holds, dwell, tick);
    }
    puts("]}");
  }
  return ferror(stdin) ? 1 : 0;
}
