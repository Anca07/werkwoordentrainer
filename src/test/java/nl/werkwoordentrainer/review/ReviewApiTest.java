package nl.werkwoordentrainer.review;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Collections;
import java.util.UUID;

import com.jayway.jsonpath.JsonPath;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

@SpringBootTest
@AutoConfigureMockMvc
class ReviewApiTest {

    @Autowired
    MockMvc mvc;

    @Autowired
    ReviewRepository reviews;

    UUID learner;

    @BeforeEach
    void newLearner() throws Exception {
        String body = mvc.perform(post("/api/learners")).andReturn().getResponse().getContentAsString();
        learner = UUID.fromString(JsonPath.read(body, "$.id"));
    }

    private static String entry(UUID id, String verb, String form, int quality, String answeredAt) {
        return """
                {"id":"%s","verb":"%s","form":"%s","quality":%d,"responseMs":8000,"answeredAt":"%s"}"""
                .formatted(id, verb, form, quality, answeredAt);
    }

    private static String valid(UUID id) {
        return entry(id, "bakken", "PAST_SINGULAR", 4, "2026-01-02T03:04:05Z");
    }

    private ResultActions send(Object learnerId, String... entries) throws Exception {
        return mvc.perform(post("/api/reviews")
                .header("X-Learner-Id", learnerId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("[" + String.join(",", entries) + "]"));
    }

    @Test
    void storesWhatWasAnsweredAndWhen() throws Exception {
        UUID id = UUID.randomUUID();
        send(learner, valid(id)).andExpect(status().isNoContent());

        assertThat(reviews.findByLearnerId(learner)).singleElement().satisfies(r -> {
            assertThat(r.getClientId()).isEqualTo(id);
            assertThat(r.getVerbId()).isNotNull();
            assertThat(r.getFormTested()).isEqualTo(FormTested.PAST_SINGULAR);
            assertThat(r.getQuality()).isEqualTo(4);
            assertThat(r.getResponseMs()).isEqualTo(8000);
            assertThat(r.getReviewedAt()).isEqualTo(LocalDateTime.of(2026, 1, 2, 3, 4, 5));
        });
    }

    @Test
    void capsATimeInTheFuture() throws Exception {
        send(learner, entry(UUID.randomUUID(), "bakken", "CARD", 2, Instant.now().plusSeconds(86_400).toString()))
                .andExpect(status().isNoContent());

        assertThat(reviews.findByLearnerId(learner).get(0).getReviewedAt())
                .isBeforeOrEqualTo(LocalDateTime.now(ZoneOffset.UTC));
    }

    @Test
    void storesAResentAnswerOnce() throws Exception {
        String first = valid(UUID.randomUUID());
        send(learner, first, first).andExpect(status().isNoContent());
        send(learner, first, valid(UUID.randomUUID())).andExpect(status().isNoContent());

        assertThat(reviews.findByLearnerId(learner)).hasSize(2);
    }

    @Test
    void rejectsTheWholeRequestForOneBadEntry() throws Exception {
        String good = valid(UUID.randomUUID());
        String time = "2026-01-02T03:04:05Z";
        for (String bad : new String[] {
                entry(UUID.randomUUID(), "bakken", "CARD", 9, time),
                entry(UUID.randomUUID(), "nietbestaand", "CARD", 4, time),
                entry(UUID.randomUUID(), "bakken", "FUTURE", 4, time),
                "null" }) {
            send(learner, good, bad).andExpect(status().isBadRequest());
        }
        assertThat(reviews.findByLearnerId(learner)).isEmpty();
    }

    @Test
    void rejectsABadListSizeOrHeader() throws Exception {
        send(learner).andExpect(status().isBadRequest());
        send(learner, Collections.nCopies(101, valid(UUID.randomUUID())).toArray(String[]::new))
                .andExpect(status().isBadRequest());
        send("not-a-uuid", valid(UUID.randomUUID())).andExpect(status().isBadRequest());
        mvc.perform(post("/api/reviews").contentType(MediaType.APPLICATION_JSON)
                .content("[" + valid(UUID.randomUUID()) + "]"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void rejectsAnUnknownLearner() throws Exception {
        send(UUID.randomUUID(), valid(UUID.randomUUID())).andExpect(status().isUnauthorized());
    }
}
