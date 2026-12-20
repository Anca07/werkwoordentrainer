package io.github.anca07.werkwoordentrainer.verb;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/verbs")
class VerbController {

    private final VerbRepository verbs;

    VerbController(VerbRepository verbs) {
        this.verbs = verbs;
    }

    @GetMapping
    List<VerbDto> list() {
        return verbs.findAllByOrderByInfinitiveAsc().stream().map(VerbDto::from).toList();
    }

    @GetMapping("/{infinitive}")
    VerbDto get(@PathVariable String infinitive) {
        return verbs.findByInfinitive(infinitive)
                .map(VerbDto::from)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Unknown verb: " + infinitive));
    }
}
