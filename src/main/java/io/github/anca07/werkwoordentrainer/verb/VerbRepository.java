package io.github.anca07.werkwoordentrainer.verb;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface VerbRepository extends JpaRepository<Verb, Long> {

    Optional<Verb> findByInfinitive(String infinitive);

    List<Verb> findAllByOrderByInfinitiveAsc();
}
