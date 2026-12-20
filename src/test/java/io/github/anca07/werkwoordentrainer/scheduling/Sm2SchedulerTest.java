package io.github.anca07.werkwoordentrainer.scheduling;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

class Sm2SchedulerTest {

    private final Sm2Scheduler scheduler = new Sm2Scheduler();

    @Test
    void firstSuccessfulReviewIsDueTomorrow() {
        CardState next = scheduler.review(CardState.initial(), 4);
        assertThat(next.repetitions()).isEqualTo(1);
        assertThat(next.intervalDays()).isEqualTo(1);
    }

    @Test
    void secondSuccessfulReviewIsDueInSixDays() {
        CardState next = scheduler.review(scheduler.review(CardState.initial(), 4), 4);
        assertThat(next.intervalDays()).isEqualTo(6);
    }

    @Test
    void laterIntervalsGrowByTheEaseFactor() {
        CardState state = new CardState(2, 2.5, 6);
        assertThat(scheduler.review(state, 4).intervalDays()).isEqualTo(15);
    }

    @Test
    void failedReviewResetsRepetitionsAndKeepsEase() {
        CardState state = new CardState(5, 2.2, 30);
        CardState next = scheduler.review(state, 2);
        assertThat(next).isEqualTo(new CardState(0, 2.2, 1));
    }

    @Test
    void perfectAnswerRaisesEase() {
        assertThat(scheduler.review(CardState.initial(), 5).easeFactor()).isGreaterThan(2.5);
    }

    @Test
    void easeNeverDropsBelowMinimum() {
        CardState state = new CardState(3, 1.3, 10);
        assertThat(scheduler.review(state, 3).easeFactor()).isEqualTo(Sm2Scheduler.MIN_EASE);
    }

    @Test
    void rejectsQualityOutOfRange() {
        assertThatThrownBy(() -> scheduler.review(CardState.initial(), 6))
                .isInstanceOf(IllegalArgumentException.class);
    }
}
