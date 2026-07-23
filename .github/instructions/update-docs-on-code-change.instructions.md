---
description: 'Automatically update README.md and documentation files when application code changes require documentation updates'
applyTo: '**/*.{md,js,mjs,cjs,ts,tsx,jsx,astro,css}'
---

# Update Documentation on Code Change

## Overview

Ensure documentation stays synchronized with code changes by detecting when README.md and instruction files need updates based on modifications.

## When to Update Documentation

### Trigger Conditions

Automatically check if documentation updates are needed when:

- New features or functionality are added
- Public interfaces or behavior change
- Breaking changes are introduced
- Dependencies or requirements change
- Configuration options or environment variables are modified
- Installation or setup procedures change
- Command-line interfaces or scripts are updated
- Code examples in documentation become outdated

## Documentation Update Rules

### README.md Updates

**Always update README.md when:**

- Adding new features or capabilities
  - Add feature description to relevant sections
  - Include usage examples when applicable
- Modifying installation or setup process
  - Update setup/getting started sections
  - Revise dependency requirements and prerequisites
- Adding or changing npm scripts
  - Document command syntax and intended usage
- Changing configuration options
  - Update configuration examples and related references

### Instruction File Updates

**Sync `.github/instructions/*.md` when:**

- Coding standards or conventions change
- Testing strategy changes
- Tooling expectations change
- Architecture constraints change

### Code Example Synchronization

**Verify and update code examples when:**

- Function signatures change
- API/interfaces change
- Best practices evolve

## Documentation Quality Standards

- Use clear, concise language
- Include working examples where needed
- Use consistent terminology
- Document edge cases and limitations when relevant
- Keep documentation DRY (link instead of duplicating)

## Best Practices

### Do

- Update documentation in the same commit as code changes
- Keep README and instruction files aligned
- Remove or revise stale examples and obsolete guidance

### Do Not

- Commit behavior changes without corresponding docs updates
- Leave outdated examples in documentation
- Document features that do not exist yet
- Use vague or ambiguous language

## Review Checklist

Before considering documentation complete:

- [ ] README reflects current project behavior and scripts
- [ ] Relevant `.github/instructions/*.md` files are updated
- [ ] Examples match current implementation
- [ ] No stale or contradictory guidance remains
