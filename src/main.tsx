import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home";
import MoodPage from "./pages/MoodPage";
import RandomPage from "./pages/RandomPage";
import { loadEpisodes } from "./lib/recommend";
import "./index.css";

const root = createRoot(document.getElementById("root")!);
root.render(<p className="p-8">Cargando...</p>);

const app = (
  <React.StrictMode>
    <BrowserRouter>
      <div className="mx-auto min-h-screen max-w-3xl px-4 py-8">
        <header className="mb-8">
          <Link to="/" className="font-display text-2xl font-extrabold">Modern Family Moods</Link>
        </header>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/mood/:id" element={<MoodPage />} />
          <Route path="/random" element={<RandomPage />} />
        </Routes>
        <footer className="mt-12 text-xs text-stone-500">
          Datos e imagenes de TMDB. Este producto usa la API de TMDB pero no esta avalado ni certificado por TMDB.
        </footer>
      </div>
    </BrowserRouter>
  </React.StrictMode>
);

loadEpisodes()
  .then(() => root.render(app))
  .catch((e: Error) => root.render(<p className="p-8">No pude cargar los episodios: {e.message}</p>));
