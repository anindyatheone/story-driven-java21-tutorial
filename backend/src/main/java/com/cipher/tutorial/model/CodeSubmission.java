package com.cipher.tutorial.model;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Java 21 Record — immutable, compact, zero-boilerplate request model.
 *
 * A record automatically generates: constructor, getters (episodeId(), challengeId(), code()),
 * equals(), hashCode(), and toString(). No Lombok needed.
 */
public record CodeSubmission(
        @NotNull Integer episodeId,
        @NotBlank String challengeId,
        @NotBlank @Size(max = 50_000) String code
) {
    /**
     * Compact constructor — validation logic runs before the record is created.
     * This is a Java 21 Records feature: the compact constructor omits the parameter list.
     */
    public CodeSubmission {
        if (code != null && code.isBlank()) {
            throw new IllegalArgumentException("Code cannot be blank");
        }
    }
}
