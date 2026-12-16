import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import Home from "./pages/Home";
import { loadEpisodes } from "./lib/recommend";
import "./index.css";

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js");
}

const root = createRoot(document.getElementById("root")!);
// Shown before episodes load, in the same visual style as the app.
const status = (body: React.ReactNode) => (
  <BrowserRouter>
    <main className="flex min-h-screen items-center justify-center p-5">
      <div className="paper flex w-full max-w-sm -rotate-1 flex-col items-center gap-4 p-8 text-center">{body}</div>
    </main>
  </BrowserRouter>
);

root.render(status(
  <>
    <p role="status" className="hand animate-pulse text-2xl">Picking episodes...</p>
  </>
));

const app = (
  <React.StrictMode>
    <BrowserRouter>
      <div className="site-shell">
        <main className="flex flex-col">
          <Home />
        </main>
        <footer className="site-footer">
          <span>A little comfort. A lot of family.</span>
          <p>Data and episode images from <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">TMDB</a>. This product uses the TMDB API but is not endorsed or certified by TMDB. Streaming availability from JustWatch.</p>
        </footer>
      </div>
    </BrowserRouter>
  </React.StrictMode>
);

loadEpisodes()
  .then(() => root.render(app))
  .catch((e: Error) => root.render(status(
    <>
      <h1 className="text-[22px] font-bold leading-7">Couldn&apos;t load episodes</h1>
      <p role="alert" className="text-[15px] leading-[22px] text-muted">{e.message}</p>
      <button type="button" onClick={() => location.reload()} className="btn btn-dark">Try again</button>
    </>
  )));
