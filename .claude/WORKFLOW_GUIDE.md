# Claude Code Workflow Guide

## Plan & Review Protocol

### Before Starting Work
- Always start in plan mode to create a detailed plan
- After creating the plan, write it to `.claude/tasks/TASK_NAME.md`
- The plan should include:
  - Detailed implementation steps with reasoning
  - Task breakdown into manageable chunks
  - External dependencies or research needed
  - MVP approach and iterative enhancement strategy
- Once you write the plan, ask for review and approval
- Do not continue until the plan is approved

### While Implementing
- Update the plan as you work with detailed progress notes
- After completing tasks, append implementation details
- Document any architectural decisions and their rationale
- Track problems encountered and solutions applied

### Task Structure Template

```markdown
# Task: [TASK_NAME]

## Objective
Clear, concise description of what needs to be accomplished.

## Context
- Why this task is needed
- Dependencies and prerequisites
- Integration points with existing system

## Implementation Plan
1. **Phase 1**: [Description]
   - Step 1.1: [Details]
   - Step 1.2: [Details]
2. **Phase 2**: [Description]
   - Step 2.1: [Details]
   - Step 2.2: [Details]

## Technical Approach
- Architecture decisions and rationale
- Technology choices and alternatives considered
- Integration patterns to follow

## Success Criteria
- [ ] Criterion 1
- [ ] Criterion 2
- [ ] Criterion 3

## Implementation Log
### [Date] - [Phase/Step]
- **What was done**: [Description]
- **Decisions made**: [Details]
- **Problems encountered**: [Issues and solutions]
- **Next steps**: [What's next]

## Post-Implementation Review
- What worked well
- What could be improved
- Lessons learned for future tasks
```

## Dependency Management Protocol

### Always Use Latest Stable Versions (2025)
- Next.js: 15.x (not 14.x)
- React: 19.x (not 18.x)
- TypeScript: 5.7.x (not 5.0.x)
- Tailwind CSS: 4.x (not 3.x)
- Framer Motion: 12.x (not 10.x)
- Node.js: >=20.0.0 (not 18.x)

### Research Process
1. Check npm registry for latest versions
2. Review breaking changes in changelogs
3. Assess compatibility between major updates
4. Create upgrade path for existing projects
5. Use exact versions (no ^ or ~) for reproducible builds

## Collaboration Best Practices

### Communication Patterns
- **Concise Updates**: Keep progress reports focused and actionable
- **Decision Documentation**: Record architectural choices with rationale
- **Problem Escalation**: Share blockers early with proposed solutions
- **Knowledge Transfer**: Document complex implementations for team handover

### Code Quality Standards
- Follow existing code conventions in the project
- Use established libraries and utilities
- Implement proper error handling and edge cases
- Write code that's maintainable and well-documented

### Version Control Guidelines
- Commit frequently with descriptive messages
- Use conventional commit format for consistency
- Create meaningful pull request descriptions
- Tag releases with proper versioning

## Project-Specific Notes

### MEV Arbitrage Project
- **Primary Goal**: $500-2000/month profit through cross-DEX arbitrage
- **Networks**: Polygon (primary), Arbitrum, Base for low fees
- **Architecture**: Smart contracts + opportunity scanner + monitoring bot
- **Security**: Owner-only execution, separate trading wallet, position limits

### UI Development
- **Design System**: Tailwind CSS with professional color palette
- **Animations**: Framer Motion for micro-interactions
- **Charts**: Recharts for TradingView-style analytics
- **State Management**: React hooks with synchronized real-time updates
- **Component Structure**: Reusable Card/Button base + specialized components

## Success Metrics

### Workflow Efficiency
- Reduced planning-to-implementation time
- Clearer task handovers between sessions
- Better architectural decision tracking
- Improved code quality and maintainability

### Project Outcomes
- Faster feature development cycles
- More reliable dependency management
- Enhanced collaboration between human and AI
- Better documentation for future reference