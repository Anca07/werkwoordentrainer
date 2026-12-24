package nl.werkwoordentrainer.review;

import java.time.Instant;
import java.util.UUID;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

/** One answer as sent by the browser. */
record ReviewEntry(
        @NotNull UUID id,
        @NotNull String verb,
        @NotNull FormTested form,
        @NotNull @Min(0) @Max(5) Integer quality,
        @PositiveOrZero Integer responseMs,
        @NotNull Instant answeredAt) {
}
