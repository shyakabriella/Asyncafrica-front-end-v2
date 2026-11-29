"use client";

import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { routes } from "@/lib/constants/navigation";

export default function HeroSearch() {
  const [directory, setDirectory] = useState<string>(routes.training);

  return (
    <form action={directory} method="get" role="search" aria-label="Opportunities" className="hero-search">
      <label htmlFor="home-query" className="sr-only">Search by keyword</label>
      <div className="hero-query">
        <Icon name="search" className="size-[18px] shrink-0 text-accent" />
        <input id="home-query" name="q" type="search" placeholder="Search" required maxLength={120}
          pattern={String.raw`.*\S.*`} title="Enter at least one non-space character." />
      </div>
      <label htmlFor="home-directory" className="sr-only">Opportunity type</label>
      <select id="home-directory" value={directory} onChange={(event) => setDirectory(event.currentTarget.value)}>
        <option value={routes.training}>Training</option>
        <option value={routes.internships}>Internships</option>
      </select>
      <button type="submit" aria-label="Search opportunities" className="hero-submit">
        <Icon name="arrow" className="size-[18px] md:hidden" /><span className="hidden md:inline">Search</span>
      </button>
    </form>
  );
}
