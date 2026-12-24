package nl.werkwoordentrainer.learner;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;

/** An anonymous, device-bound learner (ADR 0005). */
@Entity
public class Learner {

    @Id
    private UUID id;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    protected Learner() {
    }

    static Learner create() {
        Learner learner = new Learner();
        learner.id = UUID.randomUUID();
        learner.createdAt = LocalDateTime.now(ZoneOffset.UTC);
        return learner;
    }

    public UUID getId() { return id; }
}
