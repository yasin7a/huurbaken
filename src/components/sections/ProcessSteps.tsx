import { getTranslations } from "next-intl/server";
import { pad } from "@/lib/utils";

type Step = { title: string; time: string; body: string };

// home
export async function ProcessTimeline() {
  const t = await getTranslations("process");
  const steps = t.raw("steps") as Step[];

  return (
    <ol className="relative grid gap-10 md:grid-cols-5 md:gap-6">
      <span aria-hidden="true" className="absolute top-[0.4rem] right-0 left-0 hidden h-px bg-line-light md:block" />
      {steps.map((s, i) => (
        <li key={s.title} className="reveal relative grid grid-cols-[2.5rem_1fr] gap-x-4 md:block">
          <span aria-hidden="true" className="relative mt-1.5 block size-3 rotate-45 bg-ember md:mt-0" />
          <div className="md:mt-8">
            <p className="eyebrow text-ember">
              {pad(i + 1)} · {s.time}
            </p>
            <h3 className="mt-3 text-2xl leading-tight hyphens-auto text-paper md:text-[1.375rem] xl:text-2xl">{s.title}</h3>
            <p className="mt-3 text-[0.9375rem] leading-relaxed text-paper/70">{s.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

// how-it-works page
export async function ProcessDetailed() {
  const t = await getTranslations("process");
  const steps = t.raw("steps") as Step[];

  return (
    <ol className="border-t border-line">
      {steps.map((s, i) => (
        <li key={s.title} className="reveal grid gap-4 border-b border-line py-10 md:grid-cols-12 md:gap-8 lg:py-14">
          <span className="font-display text-[4rem] leading-none text-beacon-ink italic md:col-span-2 lg:text-[5.5rem]">{pad(i + 1)}</span>
          <div className="md:col-span-6">
            <h3 className="text-[2rem] leading-tight lg:text-[2.5rem]">{s.title}</h3>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink/80">{s.body}</p>
          </div>
          <p className="md:col-span-3 md:col-start-10 md:pt-3 md:text-right">
            <span className="eyebrow inline-block rounded-full border border-ink/25 px-4 py-2 text-ink">{s.time}</span>
          </p>
        </li>
      ))}
    </ol>
  );
}
