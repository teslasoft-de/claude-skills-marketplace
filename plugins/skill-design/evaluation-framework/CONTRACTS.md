# Evaluation Contracts (TypeScript Types)

Source of truth for type definitions shared across generation, evaluation, and revision systems.

---

## Rubric Types

```typescript
interface RubricGate {
  id: string;                    // Stable identifier, e.g., "gate-1-topic-alignment"
  name: string;                  // Human-readable name
  evaluationType: "binary" | "score" | "checklist";
  threshold: number | boolean;   // Pass condition
  mandatory: boolean;            // If true, failure stops all evaluation
  criteria: RubricCriterion[];
}

interface RubricCriterion {
  id: string;
  description: string;
  weight: number;                // 0-1, sum to 1 within gate
  mandatory: boolean;            // Must pass regardless of total score
  evaluator: "deterministic" | "model-graded" | "human";
  check?: DeterministicCheck;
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

---

## Evaluation Result Types

```typescript
interface EvaluationResult {
  documentId: string;
  rubricId: string;
  status: "APPROVED" | "NEEDS_REVISION" | "REJECTED";
  gates: Record<string, GateResult>;
  feedback: PrioritizedFeedback;
  metrics: EvaluationMetrics;
}

interface GateResult {
  status: "PASS" | "FAIL" | "NEEDS_REFINEMENT" | "NOT_EVALUATED";
  score?: number;
  criteriaResults: Record<string, boolean | number>;
  issues: Issue[];
  reason?: string;               // Why not evaluated (e.g., "blocked by gate-2")
}

interface Issue {
  criterionId: string;
  description: string;
  location?: DocumentLocation;
  suggestedFix?: string;
}

interface DocumentLocation {
  section?: string;
  paragraph?: number;
  sentence?: number;
  charRange?: [number, number];
}

interface PrioritizedFeedback {
  priority_1_blocking: Issue[];
  priority_2_quality: Issue[];
  priority_3_polish: Issue[];
}

interface EvaluationMetrics {
  iteration: number;
  tokensConsumed: number;
  durationMs: number;
  gatesEvaluated: number;
}
```

---

## Document Artifact Types

```typescript
interface GeneratedDocumentArtifact {
  artifactType: "GENERATED_DOCUMENT_V1";
  id: string;
  specId: string;
  templateId: string;
  iteration: number;
  content: DocumentContent;
  generator: GeneratorMetadata;
  evaluationHistory: EvaluationResult[];
}

interface DocumentContent {
  rawText?: string;
  sections?: DocumentSection[];
  metadata?: Record<string, unknown>;
}

interface DocumentSection {
  id: string;
  content: string;
  evidence?: EvidenceRef[];
}

interface EvidenceRef {
  sourceId: string;
  selector: EvidenceSelector;
  quote: string;
}

type EvidenceSelector =
  | { type: "headingPath"; path: string[] }
  | { type: "charRange"; start: number; end: number }
  | { type: "lineRange"; startLine: number; endLine: number }
  | { type: "xpath"; expression: string };

interface GeneratorMetadata {
  model: string;
  timestamp: string;
  promptVersion?: string;
  parameters?: Record<string, unknown>;
}
```

---

## Generation Spec Types

```typescript
interface GenerationSpec {
  id: string;
  documentType: string;
  intent: string;
  audience: AudienceSpec;
  qualityPriorities: QualityDimension[];
  sources: SourceSpec[];
  iterationBudget: IterationBudget;
  constraints: Constraint[];
}

interface AudienceSpec {
  primary: string;
  decisionContext?: string;
  technicalLevel: "novice" | "intermediate" | "expert";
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
  id: string;
  type: "document" | "database" | "api" | "knowledge-base";
  accessor: string;
  requiresEvidence: boolean;
}

interface IterationBudget {
  maxAutoIterations: number;
  requiresHumanBetweenIterations: boolean;
  approvalBias: "strict" | "balanced" | "lenient";
}

interface Constraint {
  type: "length" | "format" | "forbidden-pattern" | "required-element" | "custom";
  description: string;
  value: unknown;
}
```

---

## Revision Types

```typescript
interface RevisionRequest {
  documentId: string;
  iteration: number;
  issues: Issue[];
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

---

## L0-L4 Evaluation Enum

```typescript
enum PluginQualityLevel {
  L0_DOES_NOT_WORK = 0,
  L1_MAKES_SENSE = 1,
  L2_WORKS = 2,
  L3_WORKS_GREAT = 3,
  L4_BUSINESS_VALUE = 4
}

interface PluginEvaluationResult {
  pluginId: string;
  level: PluginQualityLevel;
  evidence: string[];            // File paths, test results, metrics
  recommendations: string[];
  timestamp: string;
}
```

---

## Pipeline Metrics Types

```typescript
interface PipelineMetrics {
  period: { start: string; end: string };
  totalDocuments: number;
  firstPassApprovalRate: number;
  meanIterationsToApproval: number;
  escalationRate: number;
  tokensPerApprovedDoc: number;
  gateFailureRates: Record<string, number>;
  topIssues: Array<{ description: string; count: number }>;
}
```
