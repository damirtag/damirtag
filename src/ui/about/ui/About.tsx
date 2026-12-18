import { Location } from "@/shared/Location";
import { biography, mountains } from "@/shared/profile";
import { PixelHero } from "./PixelHero";
import "./about.css";

export default function About() {
  const today = new Date();
  const birthday = new Date(today.getFullYear(), 5, 19);
  const age = today.getFullYear() - 2006 - Number(today < birthday);
  return (
    <section id="about" className="wrap stage">
      <div className="intro">
        <p className="section-label">01 // about</p>
        <h2>WHO AM I</h2>
        <p>{biography}</p>
        <p>I’m happiest when a slow query gets fast, a tangle of synchronous calls turns into clean events, or a server just quietly stays up.</p>
        <details>
          <summary>Off-screen <span>hiking &amp; mountaineering</span></summary>
          <p>{mountains}</p>
        </details>
      </div>
      <div className="profile">
        <PixelHero />
        <dl>
          <div><dt>age</dt><dd>{age}</dd></div>
          <div><dt>experience</dt><dd>since 2023</dd></div>
          <div><dt>base</dt><dd><Location /></dd></div>
        </dl>
      </div>
    </section>
  );
}
