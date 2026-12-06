// Run with: frun test   (after fnode build)
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { React, lib, draw, act } from './env.mjs';

const Form = lib.default;
const h = React.createElement;

const q = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const click = (element) => act(async () => { element.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); });
const key = (element, name) => act(async () => { element.dispatchEvent(new window.KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true })); });

const cell = (row, column) => q(`[data-cell="${row}:${column}"]`);
const line = (row) => all(`[data-row="${row}"] [data-cell]`).map(one => one.getAttribute('aria-checked') === 'true' ? `[${one.textContent}]` : one.textContent);
const ok = () => click(q('.asya-button'));
const message = () => q('.asya-message')?.textContent;

async function show(input, more = {}) {
  const answers = [];
  const screen = await draw(h(Form, { title: 'Q', input, actionAnswer: (value) => answers.push(value), ...more }));
  return { answers, screen };
}

const ROWS = ['Delivery', 'Price', 'Support'];
const COLUMNS = ['Bad', 'Fine', 'Good'];

test('each line has its words and the same choices; one is picked in a line', async () => {
  const { answers, screen } = await show({ rows: ROWS, columns: COLUMNS });

  const groups = all('[role="radiogroup"]');
  assert.equal(groups.length, 3);
  assert.deepEqual(groups.map(group => document.getElementById(group.getAttribute('aria-labelledby')).textContent), ROWS, 'a line is named by its words');
  assert.deepEqual(line(0), COLUMNS, 'every choice says what it is');
  assert.equal(all('[role="radio"]').length, 9);

  await click(cell(0, 2));
  await click(cell(1, 0));
  await click(cell(1, 1));
  assert.deepEqual([line(0), line(1), line(2)], [['Bad', 'Fine', '[Good]'], ['Bad', '[Fine]', 'Good'], COLUMNS], 'a second pick in a line takes the place of the first');

  await ok();
  assert.deepEqual(answers, [{ Delivery: 'Good', Price: 'Fine' }], 'a line without an answer is not in the answer');
  await screen.remove();
});

test('required: every line needs an answer, and the first one without is said and marked', async () => {
  const { answers, screen } = await show({ rows: ROWS, columns: COLUMNS, required: true });
  await click(cell(0, 1));
  await ok();

  assert.equal(message(), 'Price: Please pick one.');
  assert.deepEqual(all('[role="radiogroup"]').map(group => group.getAttribute('aria-invalid')), [null, 'true', 'true']);
  assert.deepEqual(answers, []);

  await click(cell(1, 1));
  assert.deepEqual(all('[role="radiogroup"]').map(group => group.getAttribute('aria-invalid')), [null, null, 'true'], 'a line that got its answer is no longer marked');
  await click(cell(2, 0));
  await ok();
  assert.deepEqual(answers, [{ Delivery: 'Fine', Price: 'Fine', Support: 'Bad' }]);
  await screen.remove();
});

test('multiple: several choices in a line, as a list in the order of the choices', async () => {
  const changes = [];
  const { answers, screen } = await show({ rows: ['Mon', 'Tue'], columns: ['Morning', 'Afternoon', 'Evening'], multiple: true, onChange: (change) => changes.push(change.value) });

  assert.equal(all('[role="checkbox"]').length, 6);
  assert.equal(all('[role="group"]').length, 2);
  await click(cell(0, 2));
  await click(cell(0, 0));
  await click(cell(1, 1));
  await click(cell(1, 1));
  assert.deepEqual(changes.at(-1), { Mon: ['Morning', 'Evening'] }, 'picked again, a choice is given back');

  await ok();
  assert.deepEqual(answers, [{ Mon: ['Morning', 'Evening'] }]);
  await screen.remove();
});

test('rows and choices with a value, a label and a second line; what is picked to start with', async () => {
  const { answers, screen } = await show({
    rows: [{ value: 'easy', label: 'It was easy', description: 'From start to end' }, { value: 'again', label: 'I would order again' }],
    columns: [{ value: 1, label: 'No' }, { value: 2, label: 'Yes' }],
    value: { easy: 2, again: 7 }
  });

  assert.deepEqual([line(0), line(1)], [['No', '[Yes]'], ['No', 'Yes']], 'a value that is not a choice is left out');
  assert.equal(q('[data-row="0"] .asya-label').textContent, 'From start to end');
  await click(cell(1, 0));
  await ok();
  assert.deepEqual(answers, [{ easy: 2, again: 1 }], 'the answer has the values, not the labels');
  await screen.remove();
});

test('the keyboard: left and right pick in a line, up and down go to the line above or below, Enter sends', async () => {
  const { answers, screen } = await show({ rows: ROWS, columns: COLUMNS });

  assert.deepEqual(all('[data-row="0"] [data-cell]').map(one => one.tabIndex), [0, -1, -1], 'one choice of a line takes Tab');
  cell(0, 0).focus();
  await key(document.activeElement, 'ArrowRight');
  assert.equal(document.activeElement, cell(0, 1));
  assert.deepEqual(line(0), ['Bad', '[Fine]', 'Good']);
  assert.deepEqual(all('[data-row="0"] [data-cell]').map(one => one.tabIndex), [-1, 0, -1], 'the picked one takes Tab');

  await key(document.activeElement, 'ArrowDown');
  assert.equal(document.activeElement, cell(1, 1));
  assert.deepEqual(line(1), COLUMNS, 'going to another line picks nothing');
  await key(document.activeElement, ' ');
  assert.deepEqual(line(1), ['Bad', '[Fine]', 'Good']);

  await key(document.activeElement, 'ArrowDown');
  await key(document.activeElement, 'ArrowLeft');
  assert.deepEqual(line(2), ['[Bad]', 'Fine', 'Good']);
  await key(document.activeElement, 'ArrowLeft');
  assert.deepEqual(line(2), ['Bad', 'Fine', '[Good]'], 'from the first to the left is the last');

  await key(document.activeElement, 'Enter');
  assert.deepEqual(answers, [{ Delivery: 'Fine', Price: 'Fine', Support: 'Good' }]);
  await screen.remove();
});

test('multiple and the keyboard: arrows go without picking, Space picks, every choice takes Tab', async () => {
  const { screen } = await show({ rows: ['Mon'], columns: ['Morning', 'Afternoon'], multiple: true });
  assert.deepEqual(all('[data-cell]').map(one => one.tabIndex), [0, 0]);
  cell(0, 0).focus();
  await key(document.activeElement, 'ArrowRight');
  assert.equal(document.activeElement, cell(0, 1));
  assert.deepEqual(line(0), ['Morning', 'Afternoon']);
  await key(document.activeElement, ' ');
  assert.deepEqual(line(0), ['Morning', '[Afternoon]']);
  await key(document.activeElement, ' ');
  assert.deepEqual(line(0), ['Morning', 'Afternoon']);
  await screen.remove();
});

test('other words for what is said, and nothing asked for sends an empty answer', async () => {
  let { answers, screen } = await show({ rows: ['A'], columns: ['x', 'y'], required: true, messages: { required: 'Birini seçin.' } });
  await ok();
  assert.equal(message(), 'A: Birini seçin.');
  await screen.remove();

  ({ answers, screen } = await show({ rows: ['A'], columns: ['x', 'y'] }));
  await ok();
  assert.deepEqual(answers, [{}]);
  await screen.remove();
});
