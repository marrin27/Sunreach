# Silent Fallback Remediation Strategic Plan

## 1. Detection Methodology

### 1.1 Static Analysis Patterns
Search for these code signatures across the codebase:

| Pattern | Indicator | Tooling |
|---------|-----------|---------|
| `try/catch` with empty `catch` or only logging | Swallowed failures | ESLint rule `no-empty-catch`, custom AST queries |
| `||` / `??` coalescing to hardcoded defaults | Implicit fallback values | grep `/\\|\\|.*['\"][^'\"]*['\"]/` |
| Feature flags with `enabled: false` defaults | Dead code paths | Flag registry audit |
| `process.env.NODE_ENV !== 'production'` guards | Dev-only fallbacks | Static analysis |
| Deprecated API imports with shims | Compatibility layers | Dependency graph analysis |

### 1.2 Runtime Telemetry
Instrument to detect fallbacks in production:
- **Counter metrics**: `fallback.triggered.{category}.{feature}`
- **Latency budgets**: Primary path vs fallback path duration
- **Error rates**: Failures that silently resolve vs surface to user
- **Adoption tracking**: % of requests hitting fallback vs primary

### 1.3 Behavioral Analysis
- Session replay / funnel analysis: users succeeding via fallback path only
- Support ticket correlation: "it works but..." complaints
- A/B test shadow traffic: route 1% through primary, 99% through fallback, compare outcomes

---

## 2. Categorization Framework

### Category A: Legacy/Obsolete Support
**Definition**: Fallback exists solely for backward compatibility with deprecated technology.

**Detection Criteria**:
- Fallback code path references removed/deprecated APIs
- No active users on legacy path (telemetry shows 0% or <0.1% usage)
- Documentation marks feature as deprecated
- Fallback adds maintenance burden (tests, dependencies, complexity)

**Examples**:
- Polyfills for removed browser APIs
- v1 API shim translating to v2
- Database migration dual-write during cutover (post-cutover)

### Category B: De Facto Primary Paths
**Definition**: Fallback has become the primary way users experience the feature.

**Detection Criteria**:
- >90% of traffic routes through fallback
- Primary path has known unfixed bugs blocking adoption
- Teams afraid to remove fallback ("it works")
- On-call runbooks reference fallback as standard procedure
- New features built *on top of* fallback instead of primary

**Examples**:
- Feature flag "temporarily" disabled for 18+ months
- Cache-as-primary because origin is unreliable
- Fallback UI rendered because main component crashes

### Category C: Feedback-Driven Transitions
**Definition**: Fallback is instrumented to gather data for primary path improvement.

**Detection Criteria**:
- Fallback emits structured telemetry (not just logs)
- Explicit experiment/rollout configuration exists
- Product/eng agreement on success criteria for cutover
- Time-bounded: has target deprecation date

**Sub-categories**:
- **C1 → Formalize**: Fallback proves more reliable; promote to primary
- **C2 → Fix Primary**: Fallback exposes gaps; invest in primary path

---

## 3. Prioritization Framework

### Scoring Matrix (1-5 each dimension)

| Dimension | Weight | Scoring Guide |
|-----------|--------|---------------|
| **Technical Debt** | 0.35 | 1=clean, 3=moderate coupling, 5=blocks refactors, requires obsolete deps |
| **UX Impact** | 0.35 | 1=imperceptible, 3=degraded latency/feature gaps, 5=silent data loss/corruption |
| **Blast Radius** | 0.15 | 1=single feature, 3=multiple teams, 5=platform-wide |
| **Remediation Effort** | 0.15 | 1=<1 sprint, 3=1-3 sprints, 5=>quarter (inverse: lower = higher priority) |

**Priority Tiers**:
- **P0 (Score ≥4.0)**: Immediate remediation sprint
- **P1 (3.0-3.9)**: Next quarter planning
- **P2 (2.0-2.9)**: Tech debt backlog
- **P3 (<2.0)**: Monitor only

### Special Adjustments
- **+1.0** if fallback masks security/reliability incident
- **+0.5** if fallback blocks strategic initiative (migration, compliance)
- **-0.5** if fallback has documented owner and sunset date <90 days

---

## 4. Remediation Protocols by Category

### Category A: Legacy/Obsolete Support → **Remove**

**Protocol**:
1. Verify zero active usage via telemetry (30-day window)
2. Remove fallback code + associated tests
3. Remove deprecated dependencies
4. Update documentation/runbooks
5. Add regression test asserting primary path handles legacy inputs

**Exit Criteria**: Build passes, zero fallback metrics firing, no user-facing regressions

### Category B: De Facto Primary Paths → **Invert or Eliminate**

**Decision Tree**:
```
Is primary path fixable in <2 sprints?
├── YES → Fix primary, then remove fallback (Protocol B1)
└── NO  → Is fallback acceptable as long-term primary?
    ├── YES → Formalize: rename, document, add SLOs, delete primary (Protocol B2)
    └── NO  → Escalate: architectural review required
```

**Protocol B1: Fix Primary**
1. Root-cause why primary failed (reliability, perf, API gaps)
2. Implement fixes with feature flag guarding rollout
3. Shadow traffic validation (100% primary, compare metrics)
4. Gradual rollout with instant rollback
5. Remove fallback code

**Protocol B2: Formalize Fallback**
1. Rename fallback → primary in code/docs
2. Define SLOs (latency, availability, correctness)
3. Add alerting on SLO breach
4. Delete old primary code path
5. Update architecture diagrams

### Category C: Feedback-Driven Transitions → **Decide at Gate**

**Gate Review (at predefined checkpoint)**:
| Metric | Threshold for C1 (Formalize) | Threshold for C2 (Fix Primary) |
|--------|------------------------------|--------------------------------|
| Fallback success rate | ≥99.9% | <99.9% |
| Primary path gap count | 0 critical, ≤2 minor | ≥1 critical or >5 minor |
| Team confidence (survey) | ≥4/5 | <4/5 |
| Migration cost estimate | >$500k | <$500k |

**Protocol C1: Formalize**
→ Same as B2, plus: archive experiment config, update runbooks

**Protocol C2: Fix Primary**
1. Prioritize primary path gaps by user impact
2. Sprint plan with explicit "fallback parity" Definition of Done
3. Weekly parity reviews until gate re-evaluation
4. If parity achieved → remove fallback
5. If not achievable in 2 quarters → escalate to C1 or architectural review

---

## 5. Remediation Roadmap

### Phase 1: Discovery (Weeks 1-2)
- [ ] Run static detection scans across repos
- [ ] Deploy runtime fallback counters to staging
- [ ] Inventory all feature flags with `default: false` >6 months
- [ ] Catalog findings in tracker with category tags

### Phase 2: Triage & Scoring (Week 3)
- [ ] Score each finding using prioritization matrix
- [ ] Assign owners (team + tech lead)
- [ ] P0 items → immediate sprint planning
- [ ] P1/P2 → quarterly planning intake

### Phase 3: P0 Execution (Sprint 1-2)
- [ ] Category A removals (typically quick wins)
- [ ] Category B inversions with clear primary path fixes
- [ ] Category C gate reviews for experiments at checkpoint

### Phase 4: Systematic Cleanup (Quarterly)
- [ ] Recurring "Silent Fallback Review" in sprint planning
- [ ] Update detection rules based on new patterns found
- [ ] Report: fallback count, trend, MTTR for remediation

---

## 6. Validation & Monitoring

### Leading Indicators
- **Fallback trigger rate** (target: 0 for A, decreasing for B/C)
- **Primary path adoption %** (target: 100% for B/C2)
- **Mean time to detect fallback regression** (target: <1 hour)

### Lagging Indicators
- **Incidents caused by fallback masking** (target: 0)
- **Tech debt items resolved** (quarterly)
- **Developer satisfaction** (survey: "I understand the primary path")

### Guardrails
- **Canary alerts**: Any new fallback pattern detected → auto-create ticket
- **Deprecation budget**: Max 5% of codebase in fallback state at any time
- **Architecture review gate**: New fallbacks require explicit approval + sunset date

---

## 7. Open Questions for Implementation Team

1. **Scope**: Single repo or cross-service? (Affects telemetry standardization)
2. **Ownership**: Who owns the detection tooling — platform team or each squad?
3. **Legacy definition**: What's the cutoff for "obsolete"? (e.g., no active users 90 days)
4. **Category C gate cadence**: Monthly? Per sprint? Tied to release train?
5. **Rollback protocol**: If formalized fallback (C1/B2) regresses, what's the reversion SLA?

---

## 8. Appendix: Example Detection Queries

```bash
# Empty catch blocks
grep -rn "catch\s*(\s*[a-zA-Z_]*\s*\)\s*{\s*}" --include="*.ts" --include="*.js"

# Coalescing to hardcoded defaults
grep -rnE '\|\|.*["'"'"'][^"'"'"']*["'"'"']' --include="*.ts" --include="*.js"

# Feature flags default false
grep -rn "enabled.*:.*false" --include="*.ts" --include="*.json" config/flags/
```

---

*Plan version: 1.0 | Created: 2026-10-09 | Review cadence: Quarterly*