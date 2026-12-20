package io.github.anca07.werkwoordentrainer.scheduling;

/** Decides when a card is due again. Kept behind an interface so SM-2 can later be swapped for FSRS (ADR 0003). */
public interface Scheduler {

    /**
     * @param current the state before this review
     * @param quality answer quality, 0 (blackout) to 5 (perfect)
     * @return the state after this review
     */
    CardState review(CardState current, int quality);
}
