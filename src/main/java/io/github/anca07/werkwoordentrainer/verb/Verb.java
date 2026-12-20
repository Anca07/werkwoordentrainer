package io.github.anca07.werkwoordentrainer.verb;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Verb {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String infinitive;

    private String pastSingular;
    private String pastPlural;
    private String pastParticiple;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Auxiliary auxiliary;

    private String note;

    protected Verb() {
    }

    public Long getId() { return id; }
    public String getInfinitive() { return infinitive; }
    public String getPastSingular() { return pastSingular; }
    public String getPastPlural() { return pastPlural; }
    public String getPastParticiple() { return pastParticiple; }
    public Auxiliary getAuxiliary() { return auxiliary; }
    public String getNote() { return note; }
}
