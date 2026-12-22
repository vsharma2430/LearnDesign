# System Design Learning Repository

[![GitHub Pages](https://img.shields.io/badge/GitHub-Pages-blue)](https://vsharma2430.github.io/LearnDesign/)

A structured learning repository for software engineers preparing for system design interviews or strengthening their architecture fundamentals.

**[Open the interactive learning site](https://vsharma2430.github.io/LearnDesign/)**

The landing page lists only the available topics; selecting one transitions into its responsive lesson reader. Reader settings include system/light/dark/daylight appearance, font size and type, and paragraph indentation. Preferences and lesson progress are saved in the browser. Google Fonts and the Markdown, DOMPurify, and Mermaid readers are loaded from their CDNs. The lesson catalog is generated from `topics/*.md` and the matching lesson directories.

## Learning tracks

| Track | What you will learn | Start here |
| --- | --- | --- |
| Networking | Network foundations, routing, transport protocols, DNS, HTTP/HTTPS, and request flow | [Roadmap](./topics/network.md) · [Lessons](./network/) |
| Operating systems | Processes, threads, scheduling, synchronization, memory, I/O, file systems, and Linux | [Roadmap](./topics/os.md) · [Lessons](./os/) |
| SQL and databases | Relational modeling, transactions, indexing, query plans, joins, scaling, and SQL practice | [Roadmap](./topics/sql.md) · [Lessons](./sql/) |
| High-Level Design | Scalability, availability, caching, storage, messaging, distributed systems, and architecture trade-offs | [Roadmap](./topics/hld.md) · [Modules](./hld/) |
| Low-Level Design | OOP, relationships, SOLID principles, UML, design patterns, concurrency, and clean code | [Roadmap](./topics/lld.md) · [Modules](./lld/) |

## How to use this repository

1. **Build your foundation.** Study networking, operating systems, and databases alongside one another.
2. **Move to high-level design.** Learn how requirements become architecture, and compare alternatives for scalability and reliability.
3. **Practice low-level design.** Model responsibilities and class interactions, then implement or test a small solution.
4. **Use active recall.** Close the notes and explain the concept, draw the flow, and defend each design decision.
5. **Repeat and revise.** Revisit weak areas through the roadmaps and interview-style prompts.

### 12-week study plan

| Phase | Weeks | Focus |
| --- | --- | --- |
| Foundations | 1–3 | Networking, operating systems, relational design, transactions, and SQL |
| Core architecture | 4–6 | APIs, load balancing, caching, storage, messaging, and traffic management |
| Distributed systems | 7–9 | Consistency, failure handling, availability, consensus, observability, and architecture patterns |
| Interview practice | 10–12 | HLD scenarios, LLD implementation, diagrams, mock prompts, and timed explanations |

Adjust the pace to your background. The same topic can be revisited in several study loops:

- **Fundamentals:** concept → example → edge cases → explanation
- **HLD:** requirements → constraints → architecture → trade-offs → validation
- **LLD:** requirements → entities → responsibilities → interactions → edge cases → tests
- **SQL:** model the data → write the query → verify correctness → inspect performance

## Repository layout

```text
network/         Numbered networking lessons
os/              Numbered operating-systems lessons
sql/             Numbered database and SQL lessons
hld/             High-level design modules, lessons, mocks, and practice
lld/             Low-level design modules, lessons, and practice
topics/          Roadmaps and topic checklists used to build the site catalog
site/            Static learning-site source and generated content
scripts/         Node.js script that builds the lesson catalog
books/           Supplemental PDF study material
```

## Run the learning site locally

The site build has no third-party dependencies. Node.js 18 or newer is recommended.

```bash
# From the repository root
node scripts/build-site.mjs

# Start a static server in another terminal
cd site
python3 -m http.server 4173
```

Open `http://localhost:4173/`. Run `node scripts/build-site.mjs` again whenever repository Markdown or module directories change.

Run the site tests with `node --test tests/*.test.mjs`.

GitHub Pages deployment is handled by [`.github/workflows/pages.yml`](./.github/workflows/pages.yml). Pushing changes to `main` rebuilds and deploys the `site/` directory.

## Contributing

Contributions should make the material easier to understand and practice.

- Add or update content in the appropriate `network/`, `os/`, `sql/`, `hld/`, or `lld/` module.
- Keep lesson titles and numbering consistent with the surrounding track.
- Include learning objectives, examples, trade-offs, and practice prompts where relevant.
- Update the matching file in `topics/` when a roadmap or topic checklist changes.
- Build the local site and check the changed pages before opening a pull request.
