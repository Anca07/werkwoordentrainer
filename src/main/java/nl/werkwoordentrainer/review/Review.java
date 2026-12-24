package nl.werkwoordentrainer.review;

import java.time.LocalDateTime;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

/** One answer in the append-only log; there are deliberately no setters. */
@Entity
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private UUID learnerId;

    @Column(nullable = false)
    private Long verbId;

    @Column(nullable = false)
    private LocalDateTime reviewedAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private FormTested formTested;

    @Column(nullable = false)
    private short quality;

    private Integer responseMs;

    private UUID clientId;

    protected Review() {
    }

    Review(UUID learnerId, Long verbId, LocalDateTime reviewedAt, FormTested formTested, int quality,
            Integer responseMs, UUID clientId) {
        this.learnerId = learnerId;
        this.verbId = verbId;
        this.reviewedAt = reviewedAt;
        this.formTested = formTested;
        this.quality = (short) quality;
        this.responseMs = responseMs;
        this.clientId = clientId;
    }

    public UUID getLearnerId() { return learnerId; }
    public Long getVerbId() { return verbId; }
    public LocalDateTime getReviewedAt() { return reviewedAt; }
    public FormTested getFormTested() { return formTested; }
    public int getQuality() { return quality; }
    public Integer getResponseMs() { return responseMs; }
    public UUID getClientId() { return clientId; }
}
