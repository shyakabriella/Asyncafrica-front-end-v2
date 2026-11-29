import Container from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import { routes } from "@/lib/constants/navigation";
import HeroSearch from "./HeroSearch";
import HeroPhotoCollage from "./HeroPhotoCollage";

export default function HeroSection() {
  return (
    <section className="hero-section">
      <Container className="hero-container">
        <div className="hero-copy min-w-0">
          <h1 className="hero-title" data-hero-enter>Build skills.<br /><span>Discover opportunities.</span></h1>
          <p className="hero-description" data-hero-enter>Explore practical training programs and internship opportunities across Rwanda.</p>
        </div>
        <HeroPhotoCollage />
        <div className="hero-actions min-w-0" data-hero-enter>
          <HeroSearch />
          <nav aria-label="Browse opportunities" className="hero-shortcuts flex flex-wrap gap-2.5 md:gap-3">
            <ButtonLink href={routes.training} className="gap-2">Browse training <Icon name="arrow" className="size-4" /></ButtonLink>
            <ButtonLink href={routes.internships} variant="secondary">Explore internships</ButtonLink>
          </nav>
        </div>
      </Container>
    </section>
  );
}
