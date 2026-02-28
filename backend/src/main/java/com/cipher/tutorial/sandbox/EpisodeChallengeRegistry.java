package com.cipher.tutorial.sandbox;

import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;

/**
 * Registry of test cases for each episode challenge.
 * Loaded at startup — test cases mirror what the frontend shows.
 *
 * Java 21 Records used for the TestCaseSpec inner type.
 */
@Component
public class EpisodeChallengeRegistry {

    /** Immutable record for a test specification. */
    public record TestCaseSpec(String id, String description, String expectedOutput, boolean hidden) {}

    /** Map of episodeId → challengeId → test cases */
    private final Map<Integer, Map<String, List<TestCaseSpec>>> registry = buildRegistry();

    public List<TestCaseSpec> getTestCases(int episodeId, String challengeId) {
        return registry
                .getOrDefault(episodeId, Map.of())
                .getOrDefault(challengeId, List.of());
    }

    private Map<Integer, Map<String, List<TestCaseSpec>>> buildRegistry() {
        return Map.ofEntries(
            // Episode 1 — Signal Decoder
            Map.entry(1, Map.of("ep1-signal-decoder", List.of(
                new TestCaseSpec("tc1", "Decodes the A1Z26 signal correctly",
                        "HELLO AXIOM", false),
                new TestCaseSpec("tc2", "Prints SIGNAL VALID status",
                        "STATUS: SIGNAL VALID", false)
            ))),
            // Episode 2 — Agent Profile
            Map.entry(2, Map.of("ep2-agent-profile", List.of(
                new TestCaseSpec("tc1", "Agent constructor sets fields correctly",
                        "Agent: Alex Chen | Codename: AXIOM | Clearance: 3 | Active: true", false),
                new TestCaseSpec("tc2", "Encapsulation prevents direct field access",
                        "Clearance upgraded to: 4", false)
            ))),
            // Episode 3 — Operative Hierarchy
            Map.entry(3, Map.of("ep3-operative-hierarchy", List.of(
                new TestCaseSpec("tc1", "Polymorphism: each operative type executes differently",
                        "HACKER deploys exploit: SQL injection", false),
                new TestCaseSpec("tc2", "Abstract method enforced by all subclasses",
                        "SPY infiltrates: CIPHER HQ", false)
            ))),
            // Episode 4 — Sealed Archives
            Map.entry(4, Map.of("ep4-sealed-archives", List.of(
                new TestCaseSpec("tc1", "Sealed class exhaustive switch works",
                        "BLACK FILE — EYES ONLY: Project ZERO — AI awakening", false),
                new TestCaseSpec("tc2", "Pattern matching identifies document types",
                        "Document type: BlackFile", false)
            ))),
            // Episode 5 — Records
            Map.entry(5, Map.of("ep5-mission-records", List.of(
                new TestCaseSpec("tc1", "Record creates immutable mission data",
                        "Mission[id=M-001, codename=ZERO ORIGIN, year=2019]", false),
                new TestCaseSpec("tc2", "Record equality by value",
                        "Records match: true", false)
            ))),
            // Episode 6 — Virtual Threads
            Map.entry(6, Map.of("ep6-virtual-threads", List.of(
                new TestCaseSpec("tc1", "Virtual threads monitor multiple threats",
                        "Monitoring 37 threat vectors with virtual threads", false),
                new TestCaseSpec("tc2", "All threats processed concurrently",
                        "All threats processed", false)
            ))),
            // Episode 7 — Pattern Matching
            Map.entry(7, Map.of("ep7-pattern-matching", List.of(
                new TestCaseSpec("tc1", "Type pattern switch handles all threat types",
                        "CRITICAL: Deploy countermeasures immediately", false),
                new TestCaseSpec("tc2", "Guarded patterns refine classification",
                        "ELEVATED: Monitor closely — severity 8", false)
            ))),
            // Episode 8 — Text Blocks
            Map.entry(8, Map.of("ep8-text-blocks", List.of(
                new TestCaseSpec("tc1", "Text block preserves multiline format",
                        "TRANSMISSION DECODED", false),
                new TestCaseSpec("tc2", "Hidden message extracted from log",
                        "HIDDEN MESSAGE: VOSS IS CARDINAL", false)
            ))),
            // Episode 9 — Streams
            Map.entry(9, Map.of("ep9-data-streams", List.of(
                new TestCaseSpec("tc1", "Stream filters high-priority signals",
                        "Found 3 launch code fragments", false),
                new TestCaseSpec("tc2", "Collectors group by threat level",
                        "CRITICAL: 2 signals", false)
            ))),
            // Episode 10 — Sequenced Collections
            Map.entry(10, Map.of("ep10-final-firewall", List.of(
                new TestCaseSpec("tc1", "SequencedCollection maintains insertion order",
                        "First layer: BIOMETRIC", false),
                new TestCaseSpec("tc2", "reversed() provides reverse traversal",
                        "Last defense breached: CIPHER-CORE", false)
            ))),
            // Episode 11 — Finale (all concepts)
            Map.entry(11, Map.of("ep11-zero-day", List.of(
                new TestCaseSpec("tc1", "Records used for threat data",
                        "ThreatRecord created successfully", false),
                new TestCaseSpec("tc2", "Sealed class switch exhaustive",
                        "Threat classified: SYSTEM_TAKEOVER", false),
                new TestCaseSpec("tc3", "Virtual threads run parallel defense",
                        "Parallel defense activated", false),
                new TestCaseSpec("tc4", "Streams process intercepted data",
                        "Operation Zero Day: COMPLETE", false)
            )))
        );
    }
}
