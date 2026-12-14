import { Link } from "react-router-dom";
import { MOODS } from "../data/moods";
import { MoodShape, SurpriseLink, TopBar } from "../components";

export default function Home() {
  return (
    <>
      <TopBar />
      <h1 className="title mt-3 md:mt-14 md:text-center">How are you feeling today?</h1>
      <p className="mt-1.5 text-[15px] leading-5 text-muted md:mt-3 md:text-center md:text-lg md:leading-6">
        Tap a shape. I&apos;ll pick the episode.
      </p>
      <ul className="mood-grid mt-[18px] md:mt-12">
        {MOODS.map((m, i) => (
          <li key={m.id}>
            <Link to={`/mood/${m.id}`} className="mood-link">
              <MoodShape shape={m.id} label={m.label} index={i} size={112} lgSize={152} />
            </Link>
          </li>
        ))}
      </ul>
      <SurpriseLink className="mt-10 h-14 w-full text-[17px] md:hidden" />
    </>
  );
}
