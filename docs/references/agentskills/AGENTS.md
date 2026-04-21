# Agent Skills Documentation Navigation Index

> **Human steers, Agent executes** - 这是 Agent Skills 文档的信息架构地图，所有 Agent 应首先阅读此文档。

---

## Project Overview

**Project Name**: Agent Skills
**Description**: A simple, open format for extending AI agent capabilities with specialized knowledge and workflows
**Documentation Type**: Mintlify-based documentation site
**Key Concept**: Progressive disclosure - skills load metadata first, full instructions on activation, resources on demand

---

## Documentation Navigation Map

### 📚 Core Documentation

| File | Description | Key Information |
|------|-------------|----------------|
| **home.mdx** | Project overview and introduction | Why Agent Skills, what they enable, adoption status |
| **what-are-skills.mdx** | Core concept explanation | How skills work (discovery → activation → execution), SKILL.md format |
| **specification.mdx** | Complete format specification | Directory structure, frontmatter fields, progressive disclosure guidelines |
| **clients.mdx** | Client showcase | Products supporting Agent Skills format |

---

### 🛠️ Skill Creation Guides

**Directory**: `skill-creation/`

| File | Description | Key Topics |
|------|-------------|------------|
| **quickstart.mdx** | First skill tutorial | Create roll-dice skill, VS Code integration, progressive disclosure walkthrough |
| **best-practices.mdx** | Skill authoring best practices | Real expertise extraction, context spending, calibrating control, instruction patterns |
| **optimizing-descriptions.mdx** | Description trigger optimization | Eval-driven iteration, train/validation splits, trigger rate testing |
| **evaluating-skills.mdx** | Output quality evaluation | Test cases, assertions, grading, benchmarking, iteration loop |
| **using-scripts.mdx** | Script bundling guide | One-off commands, self-contained scripts, agentic script design |

---

### 🔧 Client Implementation

**Directory**: `client-implementation/`

| File | Description | Key Topics |
|------|-------------|------------|
| **adding-skills-support.mdx** | Integration guide for agent developers | Discovery, parsing, progressive disclosure, activation, context management |

---

### 🎨 Supporting Files

| File/Directory | Purpose |
|---------------|---------|
| **snippets/** | React components for documentation (LogoCarousel, ClientShowcase) |
| **docs.json** | Mintlify configuration and navigation structure |
| **CLAUDE.md** | Claude Code specific guidance |
| **README.md** | Documentation site development guide |
| **style.css** | Custom CSS styles |
| **favicon.svg** | Site favicon |
| **LICENSE** | License information |

---

## Quick Finding Guide

### By Scenario

| Scenario | Recommended File |
|----------|-----------------|
| **Understanding Agent Skills concept** | home.mdx → what-are-skills.mdx |
| **Learning SKILL.md format** | specification.mdx |
| **Creating first skill** | skill-creation/quickstart.mdx |
| **Improving skill descriptions** | skill-creation/optimizing-descriptions.mdx |
| **Evaluating skill quality** | skill-creation/evaluating-skills.mdx |
| **Bundling scripts** | skill-creation/using-scripts.mdx |
| **Best practices for skills** | skill-creation/best-practices.mdx |
| **Adding skills support to agent** | client-implementation/adding-skills-support.mdx |
| **Running local dev server** | README.md (npx mint dev) |

---

## Key Concepts Quick Reference

### Progressive Disclosure Three Tiers

| Tier | What's Loaded | When | Token Cost |
|------|--------------|------|------------|
| 1. Catalog | Name + description | Session start | ~50-100 tokens per skill |
| 2. Instructions | Full SKILL.md body | When skill is activated | <5000 tokens (recommended) |
| 3. Resources | Scripts, references, assets | When instructions reference them | Varies |

### SKILL.md Structure

```
skill-name/
├── SKILL.md          # Required: metadata + instructions
├── scripts/          # Optional: executable code
├── references/       # Optional: documentation
├── assets/           # Optional: templates, resources
```

### Required Frontmatter Fields

- `name` (required): Max 64 chars, lowercase letters, numbers, hyphens only
- `description` (required): Max 1024 chars, describes when to use skill

### Optional Frontmatter Fields

- `license`: License name or reference
- `compatibility`: Max 500 chars, environment requirements
- `metadata`: Arbitrary key-value mapping
- `allowed-tools`: Space-separated pre-approved tools (experimental)

---

## Skill Creation Workflow

### Phase 1: Concept & Draft
1. Extract from real expertise or synthesize from project artifacts
2. Create SKILL.md with frontmatter and instructions
3. Keep instructions under 500 lines, <5000 tokens

### Phase 2: Description Optimization
1. Design trigger eval queries (~20 queries: should-trigger and should-not-trigger)
2. Split into train/validation sets (60%/40%)
3. Run trigger rate tests (3 runs per query)
4. Iterate on description based on train set failures
5. Select best iteration by validation pass rate

### Phase 3: Output Quality Evaluation
1. Design test cases with prompts, expected outputs, input files
2. Run with skill and without skill (baseline comparison)
3. Write assertions after seeing first outputs
4. Grade outputs (PASS/FAIL with evidence)
5. Aggregate results into benchmark.json
6. Iterate based on failed assertions + human feedback + execution transcripts

---

## Common Patterns for Instructions

### Gotchas Sections
Non-obvious environment-specific facts that defy assumptions:
```markdown
## Gotchas
- The users table uses soft deletes
- User ID naming varies across services
```

### Output Format Templates
Concrete structures for predictable outputs:
```markdown
## Report structure
[Template with sections and examples]
```

### Checklists for Multi-step Workflows
Explicit progress tracking:
```markdown
Progress:
- [ ] Step 1: Analyze
- [ ] Step 2: Create mapping
- [ ] Step 3: Validate
```

### Validation Loops
Do → validate → fix → repeat:
```markdown
1. Make edits
2. Run validation script
3. Fix if validation fails
4. Only proceed when validation passes
```

---

## Script Integration Strategies

### One-off Commands (No scripts/ directory needed)
Use runtime package managers:
- **Python**: `uvx`, `pipx` (auto-resolve dependencies)
- **Node.js**: `npx` (ships with Node.js)
- **Bun**: `bunx` (ships with Bun)
- **Deno**: `deno run` (built-in)
- **Go**: `go run` (built-in)

### Self-contained Scripts
Inline dependency declarations:
- **Python**: PEP 723 with `# ///` TOML blocks → `uv run`
- **Deno**: `npm:` and `jsr:` import specifiers
- **Bun**: Auto-install with version pinning
- **Ruby**: `bundler/inline` gemfile blocks

### Script Design for Agents
- Avoid interactive prompts (non-interactive shells)
- Document usage with `--help`
- Write helpful error messages
- Use structured output (JSON, CSV)
- Separate data (stdout) from diagnostics (stderr)

---

## Client Integration Steps

### Step 1: Discover Skills
Scan directories:
- Project-level: `<project>/.agents/skills/`
- User-level: `~/.agents/skills/`
- Client-specific: `.<your-client>/skills/`

### Step 2: Parse SKILL.md
Extract YAML frontmatter + markdown body
Handle malformed YAML gracefully

### Step 3: Disclose to Model
Build skill catalog (XML/JSON/list):
```xml
<available_skills>
  <skill>
    <name>skill-name</name>
    <description>...</description>
    <location>...</location>
  </skill>
</available_skills>
```

### Step 4: Activate Skills
- **File-read activation**: Model reads SKILL.md directly
- **Dedicated tool activation**: Register `activate_skill` tool
- **User-explicit activation**: Slash commands `/skill-name`

### Step 5: Manage Context
- Protect skill content from context compaction
- Deduplicate activations
- Optionally use subagent delegation

---

## Development Commands

```bash
# Run local development server
npx mint dev

# Preview at http://localhost:3000
```

**Deployment**: Automatic on push to main branch

---

## File Count Summary

- **Total files**: 18
- **Core documentation**: 5 files (home.mdx, what-are-skills.mdx, specification.mdx, clients.mdx, README.md)
- **Skill creation guides**: 5 files (quickstart.mdx, best-practices.mdx, optimizing-descriptions.mdx, evaluating-skills.mdx, using-scripts.mdx)
- **Client implementation**: 1 file (adding-skills-support.mdx)
- **Configuration**: 1 file (docs.json)
- **Snippets**: 3 files (LogoCarousel.jsx, ClientShowcase.jsx, clients.jsx)
- **Other**: 3 files (CLAUDE.md, style.css, favicon.svg, LICENSE)

---

**Last Updated**: 2026-04-21
**Maintainer**: Claude Agent System