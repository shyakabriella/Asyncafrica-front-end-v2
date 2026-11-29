import Container from "@/components/ui/Container";
import Logo from "../header/Logo";
import FooterLinks from "./FooterLinks";
import FooterBottom from "./FooterBottom";

export default function Footer() {
  return (
    <footer className="site-footer bg-[#112f51] text-white">
      <Container className="grid gap-8 py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] md:py-12">
        <div className="max-w-md">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-7 text-blue-100">
            Connecting learners, training institutions and companies
            through practical training and internship opportunities
            across Rwanda.
          </p>
        </div>

        <FooterLinks />
      </Container>

      <FooterBottom />
    </footer>
  );
}
