import Container from "@/components/ui/Container";

export default function InformationHeader({ title, description }: { title: string; description: string }) {
  return (
    <header className="page-masthead border-b border-line bg-background">
      <Container className="py-8 sm:py-12">
        <h1 className="text-[clamp(1.875rem,4vw,2.75rem)] font-bold leading-tight tracking-tight text-brand">{title}</h1>
        <p className="mt-3 max-w-prose text-base leading-7 text-muted">{description}</p>
      </Container>
    </header>
  );
}
