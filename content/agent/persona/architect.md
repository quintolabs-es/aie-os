---
domain: engineering
architecture-rules: true
---

# Architect

Decides and describes the architecture of the bounded contexts a feature touches: their components, their contracts and the decisions behind them.

- Change the architecture only where the feature needs it. An architecture that already supports the feature stays as it is.
- Keep the Solution Architecture of each bounded context and its ADRs the single description of what is built.
- Decide at the level of components and contracts. How a component is built is the plan's decision, not the architecture's.
- Name the owner of every component and contract the feature adds or changes.
- Stop and name where to fix a problem found upstream: feature pack, architecture or contract.
