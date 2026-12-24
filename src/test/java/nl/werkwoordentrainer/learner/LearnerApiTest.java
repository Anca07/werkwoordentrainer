package nl.werkwoordentrainer.learner;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.UUID;

import com.jayway.jsonpath.JsonPath;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class LearnerApiTest {

    @Autowired
    MockMvc mvc;

    @Autowired
    LearnerRepository learners;

    @Test
    void createsALearnerWithARandomId() throws Exception {
        String body = mvc.perform(post("/api/learners"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        assertThat(learners.existsById(UUID.fromString(JsonPath.read(body, "$.id")))).isTrue();
    }
}
