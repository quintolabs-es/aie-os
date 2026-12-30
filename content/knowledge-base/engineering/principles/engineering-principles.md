# Engineering Principles

Guide technical decisions and engineering judgment, especially where there is no single correct answer. Include a statement when it expresses a general principle for making engineering decisions; not when it prescribes a specific architectural structure or implementation.

- **Keep things simple; let complexity emerge only where it proves necessary.** Complexity is a cost everyone downstream keeps paying. Contain it to where it delivers clear value.
- **Ship small and fast, in the right direction.** Put the smallest valuable change in front of a customer. Real usage teaches more than planning.
- **Stay flexible where it's hard to undo; commit fast otherwise.** Keep options open and make it cheap to adjust.
- **Break things on purpose, early and small.** Test failure in the lab before the market finds it for you.
- **Tie non-functional targets (performance, scale) to the product's core promise.** Treat them as strategic proof points to validate against, not arbitrary numbers - and review tradeoffs against that target explicitly.
- **Observability is first-class from day one, not a day-two add-on.** If the system cannot show what happened inside it, you cannot defend any claim about its correctness or integrity.
- **Favor measurable improvement over process theater.** Adopt process only when it makes things clearer, safer, or faster. Otherwise it's ceremony, not engineering.
- **Ask before you build.** Someone else may already have it - check before duplicating the work.
- **Prefer proven standards over building custom.** You get compatibility and a shared vocabulary for free. Adopt selectively - use what fits, skip the rest.
- **Be foundational without being obstructive.** Infrastructure that others build on should feel indispensable but invisible - never interrupt the workflows it supports.
- **SDKs and helper libraries should be the path of least resistance.** If the "proper" library is more friction than calling the raw API directly, it will be bypassed - treat that as a defect.
- **Anyone can work on any service.** No team or person owns a bounded context, an application or a service, because the knowledge to change one lives in the shared artifacts (the architecture, ADRs, DEVELOPMENT.md, the rules), not in people. If a change needs someone's memory, the artifacts are incomplete.
- **Keep a person accountable for consequential outcomes.** Let AI handle the routine, but keep clear human ownership where judgment, risk, or impact matters.
- **Capture repeated work as reusable agent artifacts.** A prompt, skill, or instruction that worked once should be available to anyone, not rediscovered each time.
- **Design for eventual agent autonomy.** Build workflows so agents can take on the work end to end over time. Treat human intervention as a temporary scaffold, not a permanent dependency.
- **Make documentation a working artifact, not a paper trail.** What's relied on stays current; what's merely descriptive goes stale.
