import { useState } from "react";
import { randomEpisode } from "../lib/recommend";
import { Meta, PageHeader, Still, TopBar, WhereToWatch } from "../components";

export default function RandomPage() {
  const [ep, setEp] = useState(() => randomEpisode());
  const another = (className: string) => (
    <button type="button" onClick={() => setEp(randomEpisode(ep?.id))} className={`glass glass-btn h-14 text-[17px] ${className}`}>
      Another one
    </button>
  );

  return (
    <>
      <TopBar back surprise={false} />
      <PageHeader title="Surprise!" subtitle="The dice chose for you." shape="surprise" />

      {!ep ? (
        <div className="glass mt-2 rounded-[26px] p-6 text-muted">No episodes yet. Load data/seed.sql into Supabase.</div>
      ) : (
        <>
          <article className="glass mt-2 flex flex-col rounded-[30px] p-2 md:mt-0 md:flex-row md:gap-6 md:rounded-[36px] md:p-3">
            <Still ep={ep} sizes="(min-width: 768px) 50vw, 100vw" className="h-[232px] w-full rounded-[22px] md:h-[380px] md:w-1/2 md:rounded-[26px]" />
            <div className="flex min-w-0 flex-1 flex-col gap-2 px-2 pb-2 pt-3 md:justify-center md:gap-4 md:p-6 md:pl-2">
              <Meta ep={ep} />
              <h2 className="text-2xl font-bold leading-[30px] tracking-[-0.015em] md:text-[34px] md:leading-10">{ep.title}</h2>
              <p className="text-[15px] leading-[22px] text-muted md:text-[17px] md:leading-[26px]">{ep.overview}</p>
              <WhereToWatch season={ep.season} />
              {another("hidden self-start px-8 md:inline-flex")}
            </div>
          </article>
          {another("mt-6 w-full md:hidden")}
        </>
      )}
    </>
  );
}
