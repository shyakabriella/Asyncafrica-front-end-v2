export default function SectionHeading({
  title, as: Heading = "h2",
}: { title: string; as?: "h1" | "h2" | "h3" }) {
  return <Heading className="text-2xl font-bold tracking-tight text-brand sm:text-3xl">{title}</Heading>;
}
