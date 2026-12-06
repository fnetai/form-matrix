---
tags:
  - form-matrix
  - flownet
  - index
  - form
  - ux

summary: |
  The index for `@fnet/form-matrix` (repo `fnetai/form-matrix`): the Flownet form for a
  question that asks the same thing about several things, each on a line with the same
  choices. It names the reference document, the tests and the demo page.

queries:
  # Questions
  - "What is the fnetai/form-matrix repo?"
  - "Where is the documentation of @fnet/form-matrix?"
  - "Which version of @fnet/form-matrix do these documents describe?"

  # Noun/keyword phrases
  - "Index of @fnet/form-matrix documents"
  - "fnetai/form-matrix documents"

  # Imperative/task forms
  - "Find the document for a matrix question"
---

# `@fnet/form-matrix`

The Flownet form for a question that asks the same thing about several things: how
satisfied are you with the delivery, with the price, with the support. Each thing has a
line, every line has the same choices, and the answer is an object: each line with the
choice picked in it. It is the frame of a screen (`@fnet/react-layout-asya`) with those
lines in it.

The documents describe `@fnet/form-matrix` 0.1.1, the first release, on
`@fnet/react-layout-asya` 0.2.5, built with the Flownet CLI after 1.28.0.

## Documents

| Document | Holds |
| --- | --- |
| `expert/reference/form-matrix.md` | the reference: why there is no table, the step in a flow and its result, every key of `input`, one or several choices in a line, what is said when a line has no answer, how the lines are placed on a phone and a desk, the keyboard, what a screen reader hears, limits, symptoms |

## Sources

| Folder | Holds |
| --- | --- |
| `src/` | `index.js`: the form |
| `tests/` | `matrix.test.mjs`: choices picked in the lines in a DOM, and sent |
| `app/` | a demo page with three forms |
