import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { LocationSceneArt } from './components/sceneArt/LocationSceneArt';
import type { ArtId } from './types/game';
import type { NightBleedId } from './game/nightBleed';
import './index.css';
import './visualReview.css';

interface ReviewScene {
  id: ArtId;
  title: string;
  brief: string;
}

const SCENES: ReviewScene[] = [
  { id: 'mistral_orchard', title: 'Mistral Orchard', brief: 'Flooded tree rows · high-water marks · route to the drains' },
  { id: 'saltline_underdrains', title: 'Saltline Underdrains', brief: 'Culvert · sluice · waterline · rescue stairs · three residents' },
  { id: 'nacre_clinic', title: 'Nacre Civic Health Clinic', brief: 'Examination area · chart · water glass · private corner' },
  { id: 'serein_cinema', title: 'Serein Cinema', brief: 'Dead screen · seat rows · speakers · hot bulbs · Lodgers' },
  { id: 'nacre_sluice_archive', title: 'Nacre Sluice Archive', brief: 'Flooded filing aisles · submerged shelves · signed gate order' },
  { id: 'koru_bell_tower', title: 'Koru Bell Tower', brief: 'Vertical route · landings · bell · rope · city openings' },
];

const BLEEDS: { value: NightBleedId; label: string }[] = [
  { value: 'none', label: 'Normal black / white / red' },
  { value: 'mushrooms', label: 'Moss green (Chapter 2)' },
  { value: 'mdma', label: 'Rose (Chapter 3)' },
  { value: 'lsd', label: 'Electric blue (Chapter 4)' },
  { value: 'dmt', label: 'All colours (Chapter 5)' },
];

function ArtworkReview() {
  const [bleed, setBleed] = useState<NightBleedId>('none');
  const [intensity, setIntensity] = useState(0.75);

  return (
    <main className="review-page">
      <header className="review-header">
        <p className="eyebrow">WET-PAINT / IMPLEMENTATION REVIEW</p>
        <h1>Phase 2 — Six location artworks</h1>
        <p className="intro">Review the authored locations at native aspect ratio. These compositions are fixed; procedural systems may not rearrange the architecture or hide mandatory clues.</p>
        <div className="review-controls">
          <label>
            Night bleed
            <select aria-label="Night bleed" value={bleed} onChange={(event) => setBleed(event.target.value as NightBleedId)}>
              {BLEEDS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </label>
          <label>
            Bleed intensity
            <select aria-label="Bleed intensity" value={intensity} onChange={(event) => setIntensity(Number(event.target.value))}>
              <option value={0.25}>Low · 25%</option>
              <option value={0.6}>Medium · 60%</option>
              <option value={1}>Maximum · 100%</option>
            </select>
          </label>
        </div>
      </header>
      <section className="review-grid" aria-label="Six location artwork panels">
        {SCENES.map((scene, index) => (
          <article className="art-card" data-art-id={scene.id} key={scene.id}>
            <div className="art-card-heading">
              <span className="art-index">0{index + 1}</span>
              <h2>{scene.title}</h2>
            </div>
            <LocationSceneArt
              art={scene.id}
              bleed={bleed}
              bleedIntensity={intensity}
              className="location-art-frame"
              label={scene.title}
            />
            <p>{scene.brief}</p>
          </article>
        ))}
      </section>
      <footer className="review-footer">Authored SVG · 1-bit composition · red accent · no runtime image generation</footer>
    </main>
  );
}

createRoot(document.getElementById('artwork-review-root')!).render(<ArtworkReview />);
