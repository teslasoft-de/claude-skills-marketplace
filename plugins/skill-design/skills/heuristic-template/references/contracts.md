# Contracts (TypeScript Types)

These types define the contract between generation, evaluation, and downstream systems.

## Rubric Types

```typescript
/**
 * A gate is a checkpoint in the evaluation pipeline.
 * Gates are evaluated sequentially; failure stops progression.
 */
interface RubricGate {
  /** Stable identifier, e.g., "gate-1-topic-alignment" */
  id: string;

  /** Human-readable name */
  name: string;

  /** How criteria are aggregated */
  evaluationType: "binary" | "score" | "checklist";

  /** Pass condition: boolean for binary, number for score (e.g., 7 means >=7) */
  threshold: number | boolean;

  /** If true, failure here stops all evaluation */
  mandatory: boolean;

  /** Ordered list of criteria within this gate */
  criteria: RubricCriterion[];
}

/**
 * A single evaluable aspect within a gate.
 */
interface RubricCriterion {
  /** Stable identifier within gate */
  id: string;

  /** What this criterion measures */
  description: string;

  /** Relative importance within gate (0-1, sum to 1) */
  weight: number;

  /** Must pass regardless of total score */
  mandatory: boolean;

  /** How this criterion is evaluated */
  evaluator: "deterministic" | "model-graded" | "human";

  /** For deterministic: the check to run */
  check?: DeterministicCheck;

  /** For model-graded: the prompt/rubric */
  gradingPrompt?: string;
}

interface DeterministicCheck {
  type: "regex" | "length" | "presence" | "absence" | "custom";
  pattern?: string;
  min?: number;
  max?: number;
  script?: string;
}
```

## Evaluation Result Types

```typescript
/**
 * Result of evaluating a document against the full rubric.
 */
interface EvaluationResult {
  /** Reference to the evaluated document */
  documentId: string;

  /** Reference to the rubric version used */
  rubricId: string;

  /** Overall status */
  status: "APPROVED" | "NEEDS_REVISION" | "REJECTED";

  /** Per-gate results */
  gates: Record<string, GateResult>;

  /** Prioritized feedback for revision */
  feedback: PrioritizedFeedback;

  /** Metrics for this evaluation run */
  metrics: EvaluationMetrics;
}

interface GateResult {
  status: "PASS" | "FAIL" | "NEEDS_REFINEMENT" | "NOT_EVALUATED";

  /** For score-based gates */
  score?: number;

  /** Per-criterion results */
  criteriaResults: Record<string, boolean | number>;

  /** Issues found in this gate */
  issues: Issue[];

  /** Why not evaluated (e.g., "blocked by gate-2") */
  reason?: string;
}

interface Issue {
  /** Which criterion failed */
  criterionId: string;

  /** Human-readable description */
  description: string;

  /** Where in the document */
  location?: DocumentLocation;

  /** Suggested fix (actionable) */
  suggestedFix?: string;
}

interface DocumentLocation {
  section?: string;
  paragraph?: number;
  sentence?: number;
  charRange?: [number, number];
}

interface PrioritizedFeedback {
  /** Blocking issues that must be fixed */
  priority_1_blocking: Issue[];

  /** Quality issues that should be fixed */
  priority_2_quality: Issue[];

  /** Polish issues that can be deferred */
  priority_3_polish: Issue[];
}

interface EvaluationMetrics {
  /** Which iteration this evaluation is for */
  iteration: number;

  /** Tokens consumed by evaluation */
  tokensConsumed: number;

  /** Time taken in milliseconds */
  durationMs: number;

  /** Number of gates evaluated */
  gatesEvaluated: number;
}
```

## Document Artifact Types

```typescript
/**
 * A generated document with full provenance.
 */
interface GeneratedDocumentArtifact {
  artifactType: "GENERATED_DOCUMENT_V1";

  /** Unique identifier */
  id: string;

  /** Reference to the generation spec */
  specId: string;

  /** Reference to the template used */
  templateId: string;

  /** Which iteration produced this version */
  iteration: number;

  /** The actual content */
  content: DocumentContent;

  /** Generation metadata */
  generator: GeneratorMetadata;

  /** Full evaluation history */
  evaluationHistory: EvaluationResult[];
}

interface DocumentContent {
  /** Raw text (for simple documents) */
  rawText?: string;

  /** Structured sections (for complex documents) */
  sections?: DocumentSection[];

  /** Document-level metadata */
  metadata?: Record<string, unknown>;
}

interface DocumentSection {
  /** Section identifier matching template */
  id: string;

  /** Section content */
  content: string;

  /** Evidence backing claims in this section */
  evidence?: EvidenceRef[];
}

interface EvidenceRef {
  /** Source document/artifact ID */
  sourceId: string;

  /** How to locate the evidence */
  selector: EvidenceSelector;

  /** The quoted/referenced text */
  quote: string;
}

type EvidenceSelector =
  | { type: "headingPath"; path: string[] }
  | { type: "charRange"; start: number; end: number }
  | { type: "lineRange"; startLine: number; endLine: number }
  | { type: "xpath"; expression: string };

interface GeneratorMetadata {
  /** Model used for generation */
  model: string;

  /** When generated */
  timestamp: string;

  /** Prompt version/hash */
  promptVersion?: string;

  /** Any parameters that affected generation */
  parameters?: Record<string, unknown>;
}
```

## Generation Spec Types

```typescript
/**
 * Specification for what to generate.
 * Created during clarification, consumed by generator.
 */
interface GenerationSpec {
  /** Unique identifier */
  id: string;

  /** What type of document */
  documentType: string;

  /** Primary purpose/use case */
  intent: string;

  /** Who will read this */
  audience: AudienceSpec;

  /** Quality dimensions ranked by importance */
  qualityPriorities: QualityDimension[];

  /** Source material to draw from */
  sources: SourceSpec[];

  /** Iteration constraints */
  iterationBudget: IterationBudget;

  /** Additional constraints */
  constraints: Constraint[];
}

interface AudienceSpec {
  /** Primary audience */
  primary: string;

  /** What decision they make after reading */
  decisionContext?: string;

  /** Technical level */
  technicalLevel: "novice" | "intermediate" | "expert";

  /** Language/locale */
  language: string;
}

type QualityDimension =
  | "accuracy"
  | "completeness"
  | "tone"
  | "structure"
  | "brevity"
  | "evidence-backing"
  | "originality";

interface SourceSpec {
  /** Source identifier */
  id: string;

  /** Type of source */
  type: "document" | "database" | "api" | "knowledge-base";

  /** How to access */
  accessor: string;

  /** Whether claims must be traced here */
  requiresEvidence: boolean;
}

interface IterationBudget {
  /** Max auto-iterations before human */
  maxAutoIterations: number;

  /** Whether human-in-the-loop between iterations */
  requiresHumanBetweenIterations: boolean;

  /** Cost weighting: false-positive vs false-negative */
  approvalBias: "strict" | "balanced" | "lenient";
}

interface Constraint {
  type: "length" | "format" | "forbidden-pattern" | "required-element" | "custom";
  description: string;
  value: unknown;
}
```

## Revision Types

```typescript
/**
 * Feedback packaged for revision.
 */
interface RevisionRequest {
  /** The document to revise */
  documentId: string;

  /** Current iteration */
  iteration: number;

  /** What to fix (in priority order) */
  issues: Issue[];

  /** Strategy hint */
  strategy: RevisionStrategy;
}

type RevisionStrategy =
  | { type: "targeted"; sections: string[] }
  | { type: "rewrite"; scope: "full" | "section" }
  | { type: "patch"; changes: PatchSpec[] };

interface PatchSpec {
  location: DocumentLocation;
  action: "replace" | "insert" | "delete";
  content?: string;
}
```

## Metrics Types

```typescript
/**
 * Aggregate metrics for pipeline health.
 */
interface PipelineMetrics {
  /** Time window for these metrics */
  period: { start: string; end: string };

  /** Total documents processed */
  totalDocuments: number;

  /** Approval rate on first pass */
  firstPassApprovalRate: number;

  /** Mean iterations to approval */
  meanIterationsToApproval: number;

  /** Rate of escalation to human */
  escalationRate: number;

  /** Tokens consumed per approved document */
  tokensPerApprovedDoc: number;

  /** Per-gate failure rates */
  gateFailureRates: Record<string, number>;

  /** Most common issues */
  topIssues: Array<{ description: string; count: number }>;
}
```
