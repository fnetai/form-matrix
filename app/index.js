import React from "react";

import Form from '../src';

// A page to look at the lines with: open it with ?show=<name>.
const shows = {
  likert: { title: "How satisfied are you?", input: { rows: ["Delivery", "Price", "Support"], columns: ["Not at all", "A little", "Mostly", "Very"], required: true } },
  several: { title: "When can you come?", description: "Pick every time that suits you.", input: { rows: ["Monday", "Tuesday", "Wednesday"], columns: ["Morning", "Afternoon", "Evening"], multiple: true } },
  start: { title: "Do you agree?", input: { rows: [{ value: "easy", label: "It was easy to order", description: "From the first page to the last" }, { value: "again", label: "I would order again" }], columns: [{ value: 1, label: "No" }, { value: 2, label: "Not sure" }, { value: 3, label: "Yes" }], value: { easy: 3 } } }
};

export default function App() {
  const name = new URLSearchParams(window.location.search).get("show") || "likert";
  const [answer, setAnswer] = React.useState();

  if (answer !== undefined) {
    return <Form key="sent" title="Thank you" description={JSON.stringify(answer)} input={{ rows: [], columns: [] }} controls={[{ title: "Again", action: () => setAnswer(undefined) }]} />;
  }

  return <Form key={name} {...(shows[name] || shows.likert)} actionAnswer={setAnswer} />;
}
