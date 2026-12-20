package io.github.anca07.werkwoordentrainer.verb;

public record VerbDto(
        String infinitive,
        String pastSingular,
        String pastPlural,
        String pastParticiple,
        Auxiliary auxiliary,
        String note) {

    static VerbDto from(Verb v) {
        return new VerbDto(v.getInfinitive(), v.getPastSingular(), v.getPastPlural(),
                v.getPastParticiple(), v.getAuxiliary(), v.getNote());
    }
}
