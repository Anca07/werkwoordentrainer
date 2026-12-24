package nl.werkwoordentrainer.learner;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/learners")
class LearnerController {

    record LearnerDto(UUID id) {
    }

    private final LearnerRepository learners;

    LearnerController(LearnerRepository learners) {
        this.learners = learners;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    LearnerDto create() {
        return new LearnerDto(learners.save(Learner.create()).getId());
    }
}
