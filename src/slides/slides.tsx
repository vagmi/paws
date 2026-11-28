import type { ComponentType } from "react";
import { QRCodeSVG } from "qrcode.react";
import { PixelSprite } from "../art/PixelSprite";
import { felicette, leica } from "../art/sprites";

export const PRESENTER = "Shreyasee";
const GAME_HOST = "paws.vagmi.ca";
const GAME_URL = `https://${GAME_HOST}`;

export type Slide = {
  Body: ComponentType;
  notes: string; // what the presenter can say (press N)
  className?: string;
};

export const slides: Slide[] = [
  // 1 ─ Title
  {
    className: "s-title",
    Body: () => (
      <>
        <div className="title-heroes">
          <PixelSprite sprite={leica} size="14cqw" className="bob" />
          <PixelSprite sprite={felicette} size="14cqw" className="bob bob-late" />
        </div>
        <h1 className="pixel-title big">IMAGINEER</h1>
        <p className="lead">The job where you imagine it… and then build it!</p>
        <p className="byline">by {PRESENTER} · age 10</p>
      </>
    ),
    notes: `Hi everyone! My name is ${PRESENTER}, and I'm 10. Today I want to tell you about a job of the future. It's called an IMAGINEER.`,
  },

  // 2 ─ What is it?
  {
    Body: () => (
      <>
        <h2 className="h">What's an Imagineer?</h2>
        <div className="equation">
          <div className="eq-box cyan">
            <div className="eq-emoji">💭</div>IMAGINE
          </div>
          <div className="eq-op">+</div>
          <div className="eq-box purple">
            <div className="eq-emoji">🔧</div>ENGINEER
          </div>
          <div className="eq-op">=</div>
          <div className="eq-box gold">
            <div className="eq-emoji">✨</div>IMAGINEER
          </div>
        </div>
        <p className="lead">
          An Imagineer dreams up <em>brand-new</em> things — then builds them for real, with AI as a helper.
        </p>
      </>
    ),
    notes:
      "Imagineer is two words squished together: imagine and engineer. An imagineer thinks of something totally new, and then actually builds it. And in the future, AI will be their helper.",
  },

  // 3 ─ Is this job new?
  {
    Body: () => (
      <>
        <h2 className="h">Is this a new job?</h2>
        <div className="two-col">
          <div className="card">
            <div className="card-tag muted-tag">BEFORE</div>
            <p>🏗️ Building things took <b>years</b>.</p>
            <p>👔 You needed a <b>big team</b> and lots of money to make a video game.</p>
            <p>The hard part was the <b>building</b>.</p>
          </div>
          <div className="card glow">
            <div className="card-tag">NOW</div>
            <p>🤖 AI can write code and help draw — <b>super fast</b>.</p>
            <p>🧒 Even a kid can build a real game in an afternoon!</p>
            <p>The hard part is knowing <b>WHAT</b> to build.</p>
          </div>
        </div>
        <p className="callout">That's the new job: having the best ideas! 💡</p>
      </>
    ),
    notes:
      "Is this job new? Yes! Before, building a game took years and a huge team. Now AI can do a lot of the building really fast. So the hardest part isn't building anymore. The hardest part is coming up with a great idea. That's what an imagineer does.",
  },

  // 4 ─ Superpowers
  {
    Body: () => (
      <>
        <h2 className="h">An Imagineer's 2 superpowers</h2>
        <div className="two-col">
          <div className="card power">
            <div className="power-emoji">🔍</div>
            <h3>CURIOSITY</h3>
            <p>Asking <b>“Why?”</b> and <b>“What if?”</b> all the time.</p>
            <p className="quote">“What if a pug could fly a spaceship?”</p>
          </div>
          <div className="card power">
            <div className="power-emoji">🌈</div>
            <h3>IMAGINATION</h3>
            <p>Seeing things in your head that <b>don't exist yet</b>.</p>
            <p className="quote">“A squid… trapped in a jar… of evil goo!”</p>
          </div>
        </div>
        <p className="callout">AI is great at answers. People are great at <b>questions</b>.</p>
      </>
    ),
    notes:
      "Imagineers have two superpowers. Curiosity, which means always asking why and what if. And imagination, which means picturing things that don't exist yet. AI is really good at answering questions, but people are the ones who come up with the questions.",
  },

  // 5 ─ Future thinking
  {
    Body: () => (
      <>
        <h2 className="h">Why will the future need Imagineers?</h2>
        <div className="grid-4">
          <div className="card mini">
            <div className="mini-emoji">🧭</div>
            <p>Someone has to <b>steer</b> the AI, and make sure it helps people.</p>
          </div>
          <div className="card mini">
            <div className="mini-emoji">🌍</div>
            <p>Big problems, like <b>pollution</b> and <b>space junk</b>, need brand-new ideas.</p>
          </div>
          <div className="card mini">
            <div className="mini-emoji">🎨</div>
            <p>The world needs things that are <b>fun</b>, <b>kind</b> and <b>surprising</b>.</p>
          </div>
          <div className="card mini">
            <div className="mini-emoji">🚀</div>
            <p>When robots do the boring work, people get to do the <b>dreaming</b>.</p>
          </div>
        </div>
      </>
    ),
    notes:
      "Why will the future need imagineers? First, someone has to steer the AI and make sure it's helping people. Second, big problems like pollution and space junk need brand-new ideas. Third, the world needs things that are fun and kind. And when robots do the boring jobs, people get to do the dreaming!",
  },

  // 6 ─ Day in the life
  {
    className: "s-day",
    Body: () => (
      <>
        <h2 className="h">A day in the life of an Imagineer</h2>
        <ol className="timeline">
          <li><span className="t">8:00</span><span className="e">🥣</span>Breakfast + idea notebook: write 3 “what ifs”</li>
          <li><span className="t">9:00</span><span className="e">💬</span>Brainstorm with my AI teammate</li>
          <li><span className="t">10:30</span><span className="e">🎨</span>Draw pixel art for the characters</li>
          <li><span className="t">12:00</span><span className="e">🐕</span>Lunch + walk the dog (best ideas come on walks!)</li>
          <li><span className="t">1:00</span><span className="e">🛠️</span>Build it with AI — then test, test, test</li>
          <li><span className="t">2:30</span><span className="e">🧒</span>Kids play-test: what's fun? what's confusing?</li>
          <li><span className="t">4:00</span><span className="e">🐛</span>Fix the bugs and make it even better</li>
          <li><span className="t">5:00</span><span className="e">🎤</span>Show &amp; tell with the team</li>
        </ol>
      </>
    ),
    notes:
      "Here's what a day looks like. In the morning I write down three what-ifs in my idea notebook. Then I brainstorm with my AI teammate and draw pixel art. At lunch I walk the dog, because that's when the best ideas come. In the afternoon we build it, kids test it, we fix the bugs, and at the end of the day we show everyone what we made.",
  },

  // 7 ─ I tried it
  {
    className: "s-story",
    Body: () => (
      <>
        <p className="kicker">Today, I was an Imagineer! I made…</p>
        <h1 className="pixel-title mid">PAWS N PORTALS</h1>
        <div className="story">
          <p><b className="gold-t">The year is 2634.</b> AI has taken over the world.</p>
          <p>
            But a brave pug named <b className="cyan-t">Leica</b> and her cat friend <b className="purple-t">Félicette</b> sneak into
            the giant AI computer… and accidentally <b>pee on the power grid!</b>
          </p>
          <p className="zap">⚡ ZAP! ⚡</p>
          <p>The AI shuts down — and the shock turns Leica and Félicette into super-smart space heroes!</p>
        </div>
      </>
    ),
    notes:
      "So today I tried being an imagineer myself, and I made a video game called Paws N Portals! It's the year 2634, and AI has taken over. But a pug named Leica and a cat named Félicette sneak into the AI's computer and accidentally pee on the power grid. ZAP! The AI shuts down, and the shock makes Leica and Félicette super smart!",
  },

  // 8 ─ Thank you
  {
    className: "s-title",
    Body: () => (
      <>
        <h2 className="h">You can be an Imagineer too!</h2>
        <div className="steps-3">
          <div><span className="num">1</span>Be curious 🔍</div>
          <div><span className="num">2</span>Imagine wildly 🌈</div>
          <div><span className="num">3</span>Build it! 🛠️</div>
        </div>
        <div className="title-heroes small-gap">
          <PixelSprite sprite={leica} size="9cqw" className="bob" />
          <h1 className="pixel-title mid">THANK YOU!</h1>
          <PixelSprite sprite={felicette} size="9cqw" className="bob bob-late" flip />
        </div>
        <div className="play-row">
          <a className="qr" href={GAME_URL} target="_blank" rel="noreferrer" aria-label={`Play at ${GAME_HOST}`}>
            <QRCodeSVG value={GAME_URL} size={256} marginSize={2} level="M" fgColor="#0b0820" bgColor="#ffffff" />
          </a>
          <div className="play-text">
            <p className="play-kicker">Scan to play Paws N Portals! 🌀</p>
            <a className="play-link" href={GAME_URL} target="_blank" rel="noreferrer">{GAME_HOST}</a>
          </div>
        </div>
      </>
    ),
    notes:
      "You can be an imagineer too! Just be curious, imagine wildly, and build it. Thank you for listening! You can play my game right now: just scan the QR code, or go to paws dot vagmi dot C A!",
  },
];
