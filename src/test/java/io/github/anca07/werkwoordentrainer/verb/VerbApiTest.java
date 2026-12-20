package io.github.anca07.werkwoordentrainer.verb;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class VerbApiTest {

    @Autowired
    VerbRepository verbs;

    @Test
    void seedContainsAllIrregularVerbs() {
        assertThat(verbs.count()).isEqualTo(144);
    }

    @Test
    void verbsWithoutAForm_storeNull() {
        Verb zullen = verbs.findByInfinitive("zullen").orElseThrow();
        assertThat(zullen.getPastParticiple()).isNull();
        assertThat(zullen.getAuxiliary()).isEqualTo(Auxiliary.NONE);
    }
}
