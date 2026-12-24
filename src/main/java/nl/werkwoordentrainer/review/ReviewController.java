package nl.werkwoordentrainer.review;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import nl.werkwoordentrainer.learner.LearnerRepository;
import nl.werkwoordentrainer.verb.Verb;
import nl.werkwoordentrainer.verb.VerbRepository;

@RestController
@RequestMapping("/api/reviews")
class ReviewController {

    private final ReviewRepository reviews;
    private final LearnerRepository learners;
    private final VerbRepository verbs;

    ReviewController(ReviewRepository reviews, LearnerRepository learners, VerbRepository verbs) {
        this.reviews = reviews;
        this.learners = learners;
        this.verbs = verbs;
    }

    /** Stores all entries or none. Entries that are already stored are skipped. */
    @PostMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    void add(@RequestHeader("X-Learner-Id") UUID learnerId,
            @RequestBody @Size(min = 1, max = 100) List<@NotNull @Valid ReviewEntry> entries) {
        if (!learners.existsById(learnerId)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unknown learner");
        }
        Set<UUID> seen = new HashSet<>();
        reviews.findByClientIdIn(entries.stream().map(ReviewEntry::id).toList())
                .forEach(r -> seen.add(r.getClientId()));
        LocalDateTime now = utc(Instant.now());
        List<Review> added = new ArrayList<>();
        for (ReviewEntry e : entries) {
            Verb verb = verbs.findByInfinitive(e.verb())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown verb: " + e.verb()));
            if (seen.add(e.id())) {
                LocalDateTime answered = utc(e.answeredAt());
                added.add(new Review(learnerId, verb.getId(), answered.isAfter(now) ? now : answered,
                        e.form(), e.quality(), e.responseMs(), e.id()));
            }
        }
        reviews.saveAll(added);
    }

    private static LocalDateTime utc(Instant instant) {
        return LocalDateTime.ofInstant(instant, ZoneOffset.UTC);
    }
}
