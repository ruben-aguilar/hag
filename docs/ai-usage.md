# How I Used AI

I used Claude Code as a coding assistant throughout this exercise. Here's how the process worked and where AI helped at each stage.

## Process

1. **Understand the problem**: I started by reading the exercise description, studying the designs, and mapping out the screen decomposition and data flow on a Miro board. This was done entirely by me, as I wanted to have a clear mental model before writing any code.

![Miro board](./miro-board.png)

2. **Write the implementation plan**: I drafted a plan with some AI assistance to structure my thoughts into a concrete plan: component tree, data contracts, fetching strategy, error handling. The architecture and decisions are mine; AI helped articulate and organize them.
3. **Implement in small steps**: I broke the work into incremental steps (scaffold → stepper → data fetching → jobs estimate → new client variants → submit → polish → dev tools) and implemented them one by one. Each step went through a couple of iterations with AI: I'd review the output, request adjustments, and course-correct to keep everything aligned with my plan.
4. **Full audit**: Once everything was working, I did a manual review of all the code to make sure I understood every piece and that nothing had drifted from my intended architecture.

## AI involvement by area


| Area                       | AI involvement                                                                                                                                                                                                                                                                                                      | My role                                           |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| **UI components**          | Highly assisted. The exercise description explicitly deprioritized pixel-perfect UI, so I focused on designing the component structure and interfaces, and let AI handle the styling and layout details. I reviewed all component props and contracts carefully.                                                    | Component decomposition, interface design, review |
| **Business logic**         | Assisted. AI wrote initial implementations, but I reviewed all of it and made changes where I saw fit, particularly around state management, stepper bounds, and the submit flow.                                                                                                                                 | Architecture, review, corrections                 |
| **Data fetching**          | Assisted. I designed the strategy (one hook per data layer, loading waterfall, debounced reactive fetch for jobs estimate) and let AI implement the hooks and mock API.                                                                                                                                             | Strategy design, review                           |
| **Dev tools**              | Mostly AI-generated. I saw this as a quick extra to make the exercise easier to evaluate, so the panel UI was largely "vibe coded" since it's not production code, just a debugging tool. I reviewed carefully the small integration points that touched the real app (refetch registration, config reads in`api.ts`). | Idea, integration review                          |
| **Cross-cutting concerns** | If implemented (analytics, error reporting, observability, accessibility), I would outline the approach and let AI scaffold the mock structures, since the goal would be to illustrate the pattern rather than build production infrastructure.                                                                     | Strategy, review                                  |
| **Testing**                | Highly assisted. I defined the testing strategy (what to test, what not to test, priorities) and let AI implement the tests and check for coverage. I then reviewed all tests and adjusted where necessary, mostly refactors to keep the code simpler.                                                            | Strategy, review, refactors                       |
| **Documentation**          | Assisted. AI helped draft the README sections and generate the Mermaid diagrams (user flow, architecture). I reviewed everything carefully, simplified where needed, and verified that all information was correct and accurately reflected the implementation.                                                     | Content direction, review, corrections            |
