import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import MoodPage from "./pages/MoodPage";
import RandomPage from "./pages/RandomPage";
import { loadEpisodes } from "./lib/recommend";
import { Backdrop, MoodShape } from "./components";
import "./index.css";

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js");
}

const root = createRoot(document.getElementById("root")!);
// Shown before episodes load, in the same visual style as the app.
const status = (body: React.ReactNode) => (
  <BrowserRouter>
    <Backdrop />
    <main className="flex min-h-screen items-center justify-center p-5">
      <div className="glass flex w-full max-w-sm flex-col items-center gap-4 rounded-[30px] p-8 text-center">{body}</div>
    </main>
  </BrowserRouter>
);

root.render(status(
  <>
    <span className="animate-pulse"><MoodShape shape="surprise" size={64} /></span>
    <p role="status" className="font-semibold">Picking episodes...</p>
  </>
));

const app = (
  <React.StrictMode>
    <BrowserRouter>
      <Backdrop />
      <div className="mx-auto flex min-h-screen max-w-[1184px] flex-col overflow-x-clip px-5 pb-6 pt-5 md:px-8 md:pt-7">
        <main className="flex flex-col">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/mood/:id" element={<MoodPage />} />
            <Route path="/random" element={<RandomPage />} />
          </Routes>
        </main>
        <footer className="mt-auto pt-10 text-center text-[11px] leading-4 text-muted">
          Data and images from TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB. Streaming availability from JustWatch.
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
      <button type="button" onClick={() => location.reload()} className="glass glass-btn h-12 px-8">Try again</button>
    </>
  )));
