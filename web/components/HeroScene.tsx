import type { ReactNode } from "react";
import { Sticker } from "./stickers";

/**
 * The hero's star: a looping driving-test track, pure SVG stickers + CSS keyframes (no JS, no video).
 * Three agent cars take turns: each waits at the light (red, amber, green), weaves through the cones and
 * reaches the examiner. Car 1 passes (tick + licence pops out), car 2 knocks a cone (cross, examiner shakes
 * his head), car 3 passes. One 12 s loop, 4 s per car; every timed element shares the loop and a per-car delay.
 * prefers-reduced-motion shows one still frame. Colours come from the theme (stickers + CSS vars).
 */
export function HeroScene({ badge, labels }: { badge?: ReactNode; labels: { pass: string; fail: string } }) {
  return (
    <div className="scene" role="img" aria-label="Animated driving test: agent cars wait at a traffic light, weave through cones and reach the examiner. Two pass and get a licence, one knocks a cone and fails.">
      <div className="scene-in" aria-hidden>
        <div className="scene-sky">
          <span className="cloud c1" />
          <span className="cloud c2" />
        </div>
        <div className="scene-track">
          <span className="start-line" />
          <span className="finish-line" />
        </div>
        <div className="scene-light"><Sticker name="trafficLight" size={100} className="tl" /></div>
        <div className="scene-sign"><Sticker name="lplate" size={60} tilt={-8} /></div>

        <div className="cone k1"><Sticker name="cone" size={60} /></div>
        <div className="cone k2"><Sticker name="cone" size={60} /></div>
        <div className="cone k3"><Sticker name="cone" size={60} /></div>

        <div className="examiner"><Sticker name="doctor" size={160} tilt={-3} /></div>

        <div className="pop p1"><Sticker name="check" size={60} /><Sticker name="licence" size={80} tilt={-8} /><b>{labels.pass}</b></div>
        <div className="pop p2 bad"><Sticker name="cross" size={60} /><b>{labels.fail}</b></div>
        <div className="pop p3"><Sticker name="check" size={60} /><Sticker name="licence" size={80} tilt={6} /><b>{labels.pass}</b></div>

        <div className="car v1"><span className="bob-car"><Sticker name="car" size={140} /><span className="bot"><Sticker name="agent" size={46} /></span></span></div>
        <div className="car v2"><span className="bob-car"><Sticker name="car" size={140} /><span className="bot"><Sticker name="agent" size={46} /></span></span></div>
        <div className="car v3"><span className="bob-car"><Sticker name="car" size={140} /><span className="bot"><Sticker name="agent" size={46} /></span></span></div>
      </div>
      {badge}
    </div>
  );
}
