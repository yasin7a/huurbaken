import Image from "next/image";
import { Eyebrow } from "@/components/ui/Eyebrow";

type Props = {
  eyebrow: string;
  title: string;
  lead: string;
  image?: { src: string; alt: string };
};

export function PageHero({ eyebrow, title, lead, image }: Props) {
  return (
    <section className="shell pt-10 pb-14 lg:pt-16 lg:pb-20">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="display-lg mt-6">{title}</h1>
        </div>
        <p className="max-w-xl text-lg leading-relaxed text-ink/80 lg:col-span-4 lg:self-end">{lead}</p>
      </div>
      {image && (
        <div className="relative mt-12 aspect-[16/10] overflow-hidden sm:aspect-[21/9] lg:mt-16">
          <Image src={image.src} alt={image.alt} fill priority sizes="100vw" className="settle object-cover" />
        </div>
      )}
    </section>
  );
}
