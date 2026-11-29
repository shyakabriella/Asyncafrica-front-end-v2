"use client";

import { useState } from "react";
import FaqList from "@/components/faq/FaqList";
import { faq } from "@/data/faq";

export default function SupportSearch() {
  const [query, setQuery] = useState("");
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matching = terms.length ? faq.flatMap((group) => {
    const items = group.items.filter(({ question, answer }) =>
      terms.every((term) => (group.title + " " + question + " " + answer).toLowerCase().includes(term)));
    return items.length ? [{ ...group, items }] : [];
  }) : faq;
  return <section className="grid min-w-0 gap-4" aria-labelledby="help-topics">
    <h2 id="help-topics" className="text-xl font-semibold text-brand">Help topics</h2>
    <label className="grid gap-2 text-sm font-semibold text-brand">
      Search help topics
      <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} maxLength={100}
        placeholder="Try training applications or account help" className="ui-control w-full min-w-0" />
    </label>
    <p role="status" className="sr-only">{terms.length > 0 ? matching.reduce((total, group) => total + group.items.length, 0) + " matching answers" : ""}</p>
    {matching.length ? <FaqList groups={matching} /> : <p className="ui-card p-4 text-sm text-muted">No matching help topics. Try fewer or different words.</p>}
  </section>;
}
