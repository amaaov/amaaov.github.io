import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.List;
import jugglinglab.jml.HandLink;
import jugglinglab.notation.SiteswapPattern;
import jugglinglab.util.JuggleExceptionUser;

public class JugglingLabProbe {
    private static String sample(String source, double dwell, int samplesPerBeat) throws Exception {
        SiteswapPattern notation;
        try {
            notation = new SiteswapPattern().fromString(
                "pattern=" + source + ";bps=2;dwell=" + dwell + ";squeezebeats=0");
        } catch (JuggleExceptionUser invalid) {
            return "null";
        }
        var animation = notation.asJMLPattern().layoutPattern();
        var permutation = animation.getPathPermutation();
        int period = notation.getPeriod();
        int cycles = permutation.getOrder();
        int count = animation.getNumberOfPaths();
        if (animation.getLoopEndTime() != period / 2.0 || notation.getNumberOfPaths() != count)
            throw new IllegalStateException(source);

        List<List<Integer>> rows = new ArrayList<>();
        List<List<Boolean>> trace = new ArrayList<>();
        for (int cycle = 0; cycle < cycles; cycle++) {
            for (var hands : notation.getThrows()) {
                for (var beats : hands) {
                    for (int beat = 0; beat < period; beat++) {
                        for (var event : beats[beat]) {
                            if (event == null || event.isZero()) continue;
                            int prop = permutation.getMapping(event.pathnum, cycle) - 1;
                            rows.add(List.of(prop, cycle * period + beat, event.throwValue(),
                                2 * (event.juggler - 1) + event.hand,
                                2 * (event.targetjuggler - 1) + event.targethand,
                                event.isHold() ? 1 : 0));
                        }
                    }
                }
            }
            // Sample at midpoints, away from closed event endpoints.
            for (int tick = 0; tick < period * samplesPerBeat; tick++) {
                double time = (tick + 0.5) / (2 * samplesPerBeat);
                List<Boolean> flags = new ArrayList<>();
                for (int prop = 1; prop <= count; prop++) {
                    int path = permutation.getMapping(prop, -cycle);
                    boolean held = false;
                    for (int j = 1; j <= notation.getNumberOfJugglers(); j++)
                        held |= animation.isHandHoldingPath(j, HandLink.LEFT_HAND, time, path)
                             || animation.isHandHoldingPath(j, HandLink.RIGHT_HAND, time, path);
                    flags.add(held);
                }
                trace.add(flags);
            }
        }
        return "{\"period\":" + period * cycles + ",\"count\":" + count
            + ",\"rows\":" + rows + ",\"trace\":" + trace + "}";
    }

    public static void main(String[] args) throws Exception {
        double dwell = args.length == 0 ? 0.5 : Double.parseDouble(args[0]);
        int samplesPerBeat = args.length < 2 ? 4 : Integer.parseInt(args[1]);
        var input = new BufferedReader(new InputStreamReader(System.in));
        for (String line; (line = input.readLine()) != null;) {
            try {
                System.out.println(sample(line, dwell, samplesPerBeat));
            } catch (Exception failure) {
                throw new IllegalStateException("Cannot animate " + line, failure);
            }
        }
    }
}
