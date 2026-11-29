import Image from "next/image";

export default function HeroPhotoCollage() {
  return (
    <div className="hero-collage">
      <div className="hero-photo hero-photo-main" data-hero-enter>
        <Image src="/images/student-laptop.jpg" alt="Student working on a laptop outdoors" fill
          sizes="(max-width: 767px) 33vw, (max-width: 1023px) 29vw, 300px" loading="eager" fetchPriority="high" className="object-cover object-right" />
      </div>
      <div className="hero-photo hero-photo-group" data-hero-enter>
        <Image src="/images/students-together.jpg" alt="Two students working together outdoors" fill
          sizes="(max-width: 767px) 1px, (max-width: 1023px) 17vw, 215px" className="object-cover" />
      </div>
      <div className="hero-photo hero-photo-work" data-hero-enter>
        <Image src="/images/workshop.jpg" alt="Carpenter working at a workshop bench" fill
          sizes="(max-width: 767px) 1px, (max-width: 1023px) 17vw, 215px" className="object-cover object-[center_29%]" />
      </div>
    </div>
  );
}
