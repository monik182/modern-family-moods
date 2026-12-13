import { readFileSync, writeFileSync } from "node:fs";

const rows = JSON.parse(readFileSync("data/episodes.json", "utf8"));
if (!rows.length) throw new Error("data/episodes.json is empty, run npm run tag first");

const json = JSON.stringify(rows).replaceAll("'", "''");
writeFileSync(
  "data/seed.sql",
  `insert into public.episodes
select * from jsonb_populate_recordset(null::public.episodes, '${json}'::jsonb)
on conflict (id) do update set
  title = excluded.title, overview = excluded.overview, rating = excluded.rating, votes = excluded.votes,
  still = excluded.still, match = excluded.match, lift = excluded.lift, reason = excluded.reason;
`
);
console.log(`data/seed.sql: ${rows.length} episodes`);
