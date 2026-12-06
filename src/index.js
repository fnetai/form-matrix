import React from "react";
import Layout from "@fnet/react-layout-asya";

/**
 * A question that asks the same thing about several things: how satisfied are you with
 * the delivery, with the price, with the support.
 *
 * It is the frame (@fnet/react-layout-asya) with a few lines in it. Each line has its
 * words and, beside or under them, the same choices. Every choice says what it is, so
 * there is no row of headings to look back at, and on a phone a line is as easy to read
 * as at a desk.
 *
 * What is about the lines is under `input`:
 *
 *   rows      what is asked about. Each is a text, or { value, label, description }
 *   columns   the choices of every line. Each is a text, or { value, label }
 *   multiple  true: several choices can be picked in a line
 *   required  true: every line needs an answer
 *   value     an object with what is picked to start with, by the value of the row
 *   messages  the words to say: required
 *   hint      the words beside the button, or false for none
 *
 * The answer is an object: the value of each row with the value of the choice picked in
 * its line (with `multiple`, a list of them). A line without an answer is not in it.
 */

const MESSAGES = {
  required: 'Please pick one.'
};

// A row or a choice as the form uses it, from a text or an object.
const partOf = (part) => (part !== null && typeof part === 'object'
  ? { value: Object.hasOwn(part, 'value') ? part.value : part.label, label: part.label ?? String(part.value), description: part.description }
  : { value: part, label: String(part) });

const same = (a) => (b) => Object.is(a, b);

export default (props) => {
  const input = props.input || {};
  const multiple = input.multiple === true;
  const say = (name) => input.messages?.[name] || MESSAGES[name];

  const rows = React.useMemo(() => (Array.isArray(input.rows) ? input.rows : []).map(partOf), [input.rows]);
  const columns = React.useMemo(() => (Array.isArray(input.columns) ? input.columns : []).map(partOf), [input.columns]);

  // What is picked: for each row (by its place) the values of the choices picked in its line.
  const [picked, setPicked] = React.useState(() => rows.map(row => {
    const start = input.value?.[row.value];
    const list = start === undefined || start === null ? [] : (Array.isArray(start) ? start : [start]);
    const known = columns.filter(column => list.some(same(column.value))).map(column => column.value);
    return multiple ? known : known.slice(0, 1);
  }));

  // As of the last pick, also before the screen was drawn again.
  const latest = React.useRef(picked);
  latest.current = picked;

  // The answer, from what is picked. A line without an answer is left out.
  const answerOf = (lines) => {
    const answer = {};
    rows.forEach((row, at) => {
      const line = lines[at] || [];
      if (line.length === 0) return;
      answer[row.value] = multiple ? columns.filter(column => line.some(same(column.value))).map(column => column.value) : line[0];
    });
    return answer;
  };

  // The same object until a pick changes it: the frame takes a new value for a new answer,
  // and what it said about the last one would go.
  const answer = React.useMemo(() => answerOf(picked), [picked]);

  const pick = (rowAt, column) => {
    const now = latest.current;
    const line = now[rowAt] || [];
    const has = line.some(same(column.value));
    const next = now.slice();
    next[rowAt] = multiple ? (has ? line.filter(value => !Object.is(value, column.value)) : [...line, column.value]) : [column.value];
    latest.current = next;
    setPicked(next);
    input.onChange?.({ value: answerOf(next) });
  };

  const send = (value) => {
    if (typeof props.actionAnswer === 'function') props.actionAnswer(value);
    else props.actionClick?.();
  };

  // The lines that still need an answer, once the person tried to send.
  const [asked, setAsked] = React.useState(false);
  const missing = (lines) => rows.map((row, at) => at).filter(at => (lines[at] || []).length === 0);

  const validate = () => {
    if (input.required !== true) return true;
    const open = missing(latest.current);
    if (open.length === 0) return true;
    setAsked(true);
    return `${rows[open[0]].label}: ${say('required')}`;
  };

  const group = React.useRef(null);
  const cell = (rowAt, columnAt) => group.current?.querySelector(`[data-cell="${rowAt}:${columnAt}"]`);

  const onKeyDown = (event) => {
    const at = event.target?.dataset?.cell;
    if (!at) return;
    const [rowAt, columnAt] = at.split(':').map(Number);

    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const to = (columnAt + (event.key === 'ArrowRight' ? 1 : -1) + columns.length) % columns.length;
      cell(rowAt, to)?.focus();
      // In a line where one is picked, moving picks, as with any radio buttons.
      if (!multiple) pick(rowAt, columns[to]);
      return;
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const to = rowAt + (event.key === 'ArrowDown' ? 1 : -1);
      if (to >= 0 && to < rows.length) cell(to, columnAt)?.focus();
      return;
    }

    if (event.key === ' ') {
      event.preventDefault();
      pick(rowAt, columns[columnAt]);
      return;
    }

    // Enter on a choice that is not picked picks it; on a picked one it sends.
    if (event.key === 'Enter' && !(picked[rowAt] || []).some(same(columns[columnAt].value))) {
      event.preventDefault();
      pick(rowAt, columns[columnAt]);
    }
  };

  const id = React.useId();

  // The choices of a line stand in one line as long as each keeps a width a finger and a
  // word need (4.5rem); in less room they go on to a second line.
  const fitting = `repeat(auto-fit, minmax(max(4.5rem, calc(100% / ${Math.max(columns.length, 1)} - 0.5rem)), 1fr))`;

  return (
    <Layout
      {...props}
      // An object is always something to send; whether it may go is what validate says.
      answer={{ value: answer, validate, hint: input.hint }}
      actionAnswer={send}
    >
      <div ref={group} onKeyDown={onKeyDown} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {rows.map((row, rowAt) => {
          const line = picked[rowAt] || [];
          const open = asked && input.required === true && line.length === 0;
          // One choice of a line takes Tab: the one that is picked, or else the first.
          const tabStop = Math.max(0, columns.findIndex(column => line.some(same(column.value))));
          return (
            <div
              key={String(row.value)}
              data-row={rowAt}
              role={multiple ? 'group' : 'radiogroup'}
              aria-labelledby={`${id}-${rowAt}`}
              aria-invalid={open || undefined}
              style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem 1.5rem' }}
            >
              <div id={`${id}-${rowAt}`} style={{ flex: '1 1 10rem', minInlineSize: 0 }}>
                <span style={{ fontWeight: 600 }}>{row.label}{open ? ' *' : ''}</span>
                {row.description && <span className="asya-label" style={{ margin: '0.125rem 0 0', fontWeight: 400 }}>{row.description}</span>}
              </div>
              <div style={{ flex: '3 1 18rem', minInlineSize: 0, display: 'grid', gridTemplateColumns: fitting, gap: '0.5rem' }}>
                {columns.map((column, columnAt) => (
                  <div
                    key={String(column.value)}
                    data-cell={`${rowAt}:${columnAt}`}
                    className="asya-option"
                    role={multiple ? 'checkbox' : 'radio'}
                    aria-checked={line.some(same(column.value))}
                    tabIndex={multiple || columnAt === tabStop ? 0 : -1}
                    onClick={() => pick(rowAt, column)}
                    style={{ justifyContent: 'center', textAlign: 'center', padding: '0.5rem 0.75rem' }}
                  >
                    {column.label}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </Layout>
  );
};
