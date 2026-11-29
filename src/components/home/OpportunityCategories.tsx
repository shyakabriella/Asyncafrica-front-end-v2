import { Suspense } from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import { routes } from "@/lib/constants/navigation";
import OpportunityCard from "./OpportunityCard";
import { getTrainingHighlights } from "./TrainingHighlights";

async function TrainingCategories() {
  const catalog = await getTrainingHighlights();
  if (catalog.status !== "ready") return null;
  const categories = [...new Set(catalog.programs.flatMap(({ category }) => category ? [category] : []))].slice(0, 8);
  if (!categories.length) return null;
  return (
    <nav aria-label="Training fields" className="mt-3 flex gap-2 overflow-x-auto pb-2">
      {categories.map((category) => (
        <Link key={category} href={{ pathname: routes.training, query: { category } }}
          className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-line bg-white px-3 text-sm font-semibold text-brand hover:border-accent focus-visible:outline-offset-[-3px]">
          {category}
        </Link>
      ))}
    </nav>
  );
}

export default function OpportunityCategories() {
  return (
    <section aria-labelledby="categories-title" className="home-section home-categories">
      <Container>
        <div id="categories-title"><SectionHeading title="Explore opportunities" /></div>
        <nav aria-label="Marketplace categories" className="category-row mt-3 md:mt-5">
          <OpportunityCard title="Training" description="Find practical courses and build new skills." href={routes.training} icon="training" tone="blue" />
          <OpportunityCard title="Internships" description="Explore opportunities for workplace experience." href={routes.internships} icon="work" tone="peach" />
          <OpportunityCard title="Institutions" description="Find out more about training providers." href={routes.institutions} icon="building" tone="mint" />
        </nav>
        <Suspense fallback={null}><TrainingCategories /></Suspense>
      </Container>
    </section>
  );
}
