package io.github.anca07.werkwoordentrainer.scheduling;

import org.springframework.stereotype.Component;

/** The SM-2 algorithm (Wozniak, 1987). */
@Component
public class Sm2Scheduler implements Scheduler {

    static final double MIN_EASE = 1.3;

    @Override
    public CardState review(CardState current, int quality) {
        if (quality < 0 || quality > 5) {
            throw new IllegalArgumentException("quality must be between 0 and 5, was " + quality);
        }
        if (quality < 3) {
            // Failed: start the card over, but keep its ease factor.
            return new CardState(0, current.easeFactor(), 1);
        }
        int repetitions = current.repetitions() + 1;
        int interval = switch (repetitions) {
            case 1 -> 1;
            case 2 -> 6;
            default -> (int) Math.round(current.intervalDays() * current.easeFactor());
        };
        double ease = current.easeFactor() + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
        return new CardState(repetitions, Math.max(MIN_EASE, ease), interval);
    }
}
