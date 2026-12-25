import Image from "next/image";
import Link from "next/link";

interface ResponsiveBannerProps {
  id?: string;
  href: string;
  mobileSrc: string;
  desktopSrc: string;
  alt: string;
  /** Set for a banner that is on screen as the page opens. */
  eager?: boolean;
}

/** Full-width responsive banner rendering vertical art on mobile and horizontal art on desktop. */
export default function ResponsiveBanner({
  id,
  href,
  mobileSrc,
  desktopSrc,
  alt,
  eager = false,
}: ResponsiveBannerProps) {
  return (
    <section id={id} className="w-full py-4">
      <Link href={href} aria-label={alt} className="block w-full overflow-hidden">
        <Image
          src={mobileSrc}
          alt={alt}
          width={571}
          height={1024}
          sizes="100vw"
          loading={eager ? 'eager' : 'lazy'}
          className="block md:hidden w-full h-auto"
        />
        <Image
          src={desktopSrc}
          alt={alt}
          width={1024}
          height={571}
          sizes="100vw"
          loading={eager ? 'eager' : 'lazy'}
          className="hidden md:block w-full h-auto"
        />
      </Link>
    </section>
  );
}
