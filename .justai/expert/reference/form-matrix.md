---
tags:
  - form-matrix
  - form
  - question
  - matrix
  - likert
  - grid
  - ux
  - typeform
  - flownet
  - reference

summary: |
  The reference for `@fnet/form-matrix`: the Flownet form for a question that asks the same
  thing about several things, each on a line with the same choices (a matrix, a Likert
  scale). The answer is an object: each line with the choice picked in it. The document
  covers why there is no table, the step in a flow and its result, every key of `input`, one
  or several choices in a line, what is said when a line has no answer, how the lines are
  placed on a phone and a desk, the keyboard, what a screen reader hears, the limits and the
  symptoms.

queries:
  # Questions
  - "How do I ask the same question about several things in a flow?"
  - "What is @fnet/form-matrix?"
  - "How do I build a matrix question in a form?"
  - "How do I build a Likert scale in a flow?"
  - "What does a matrix question give back to the flow?"
  - "How does a matrix question look on a phone?"
  - "Can several choices be picked in one row of a matrix?"
  - "How do I make every row of a matrix required?"
  - "Which Typeform question type does form-matrix cover?"

  # Noun/keyword phrases
  - "@fnet/form-matrix"
  - "form: npm:@fnet/form-matrix"
  - "matrix question"
  - "likert scale"
  - "input rows columns multiple required value"
  - "answer object by row"

  # Imperative/task forms
  - "Ask how satisfied someone is with several things"
  - "Ask which times suit on which days"
  - "Read the answer of one row of a matrix in a later step"
  - "Start a matrix with answers that are already known"

  # Symptoms
  - "Price: Please pick one."
  - "a row is missing from the answer of the matrix"
  - "the choices of a line wrap to a second line"
  - "the message of the form disappears at once"
---

# `@fnet/form-matrix`

The reference for `@fnet/form-matrix` 0.1.1, the first release, on `@fnet/react-layout-asya`
0.2.5, built with the Flownet CLI after 1.28.0. Each statement about what the form does is a
test in `tests/matrix.test.mjs`, which picks choices in the lines in a DOM. How it is placed
was looked at in Chrome in three sizes, and one form was gone through by hand (see "Looking
at it").

## What it is for

Some questions ask the same thing about several things: how satisfied are you with the
delivery, with the price, with the support. Asking them on three screens repeats the
choices three times and hides that they belong together. This form asks them together: a
line for each thing, and the same choices in every line.

## Why there is no table

The usual drawing of such a question is a table: the things down the side, the choices as
headings across the top, and a small circle in each cell. On a phone the table does not
fit, so it is shrunk or scrolled sideways, and a circle in the fourth column no longer says
what it stands for.

Here every choice says what it is: each line has its own choices, written out, as large as
any other thing to touch (at least 44 points high).

- **At a desk** the words of a line stand at the left and its choices beside them. The
  choices of all lines stand under each other, so the screen still reads as a table.
- **On a phone** the words stand above their choices.
- **The choices of a line stand in one line** as long as each keeps the width a finger and
  a word need (4.5rem). In less room they go on to a second line.

## In a flow

```yaml
main:
  steps:
    - satisfied:
        form: npm:@fnet/form-matrix
        props:
          title: How satisfied are you?
          input:
            rows: [Delivery, Price, Support]
            columns: [Not at all, A little, Mostly, Very]
            required: true
        result: satisfied              # { Delivery: 'Very', Price: 'Mostly', Support: 'Very' }

    - finish:
        return:
          delivery: e::v::satisfied.Delivery
          all: v::satisfied
```

The person picks in each line, then sends with the button (`OK` unless `controls` says
otherwise) or with Enter. The answer is the result of the step (`result:`, from the Flownet
CLI after 1.28.0).

## `input`

| Key | Is |
| --- | --- |
| `rows` | what is asked about. Each is a text, or `{ value, label, description }` |
| `columns` | the choices of every line. Each is a text, or `{ value, label }` |
| `multiple` | `true`: several choices can be picked in a line |
| `required` | `true`: every line needs an answer |
| `value` | an object with what is picked to start with, by the value of the row |
| `messages` | the words to say: `required` |
| `hint` | the words beside the button, or `false` for none |
| `onChange` | called with `{ value }`, the answer, at each pick |

A row or a choice written as a text is its own value. As an object, `value` is what the
flow gets and `label` what the person reads; a row can have a `description`, a second,
smaller line.

The other props are those of the frame: `title`, `description`, `controls`, `progress` and
so on.

## The answer

An object: the value of each row with the value of the choice picked in its line.

- **A line without an answer is not in it.** Without `required`, an answer with no lines
  (`{}`) can be sent.
- **With `multiple`** each line has a list, in the order of the choices, not of the picks.
  Picking a choice again gives it back.
- **Rows with short values** make the answer easy to read in a later step:
  `rows: [{ value: easy, label: It was easy to order }]` gives `v.answer.easy`.
- A value in `value` that is not one of the choices is left out.

## When a line has no answer

With `required: true`, sending while a line has no answer does not send. The form says
which line, with its words before the message:

```
Price: Please pick one.
```

Every line that still has no answer is marked: a `*` after its words, and `aria-invalid` on
the line. A line loses its mark when it gets its answer. `messages.required` gives other
words for `Please pick one.`

## The keyboard

| Key | Does |
| --- | --- |
| ← → | go to the choice before or after in the line, and pick it (with `multiple`: go only). From the first to the left is the last |
| ↑ ↓ | go to the same choice in the line above or below, without picking |
| Space | pick the choice (with `multiple`: pick it or give it back) |
| Enter | on a choice that is not picked: pick it. On a picked one: send |
| Tab | to the next line: one choice of a line takes Tab, the picked one or else the first (with `multiple`: every choice) |

## What a screen reader hears

- Each line is a group of radio buttons (`radiogroup`), named by the words of the line.
  With `multiple` it is a group of checkboxes.
- Each choice is a radio button or a checkbox with its words, checked when it is picked.

This is read from the accessibility tree of the page in Chrome. A screen reader was not
run.

## Limits

- **The same choices in every line.** A line with choices of its own is another question.
- **No kinds of cells** other than a choice: no text, no number, no dropdown in a line.
- **Many choices with long words** take several lines on a phone. Five short ones
  (`1` to `5`, or one or two words) are what the form is made for.
- Not measured: a screen reader, a real phone, dark mode on a device.

## Symptoms

| Symptom | Cause | Do |
| --- | --- | --- |
| `<line>: Please pick one.` | `required: true` and that line has no answer | pick in the marked lines |
| a row is missing from the answer | nothing was picked in its line | `required: true` |
| the answer has long keys | the rows are texts, and a text is its own value | write the rows as `{ value, label }` |
| the choices of a line take two lines | each would be narrower than 4.5rem in one | fewer or shorter choices; it is not wrong |
| (writing a form of one's own on the frame) the message goes away at once | the form gives the frame a new answer object at every draw, and the frame takes a new value for a new answer | keep the answer the same object until it changes (`useMemo`) |

## Looking at it

`frun look` builds the demo page and serves it: `?show=likert` asks three lines with four
choices, `?show=several` lets several be picked, `?show=start` has rows with values and a
second line and starts with an answer. Looked at in Chrome at 390×844, 320×568 and
1280×800; the first was sent with a line missing and then with all three, by hand.

## Tests

`fnode build`, then `frun test`: `tests/matrix.test.mjs` runs on the built package with
React and a DOM (jsdom) from the workspace of the project, where `frun test` runs them.
