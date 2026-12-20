package io.github.anca07.werkwoordentrainer.scheduling;

/**
 * Scheduling state of one card (one verb for one learner).
 *
 * @param repetitions   consecutive successful reviews
 * @param easeFactor    SM-2 ease factor (never below 1.3)
 * @param intervalDays  days until the next review
 */
public record CardState(int repetitions, double easeFactor, int intervalDays) {

    public static final double INITIAL_EASE = 2.5;

    public static CardState initial() {
        return new CardState(0, INITIAL_EASE, 0);
    }
}
