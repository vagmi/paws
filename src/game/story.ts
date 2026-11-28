import { CUT } from "./assets";

export type Panel = { image?: string; text: string; big?: string };

export const INTRO: Panel[] = [
  { image: CUT.cut1, text: "The year is 2634. Giant AI robots have taken over the Earth… and all the people are gone." },
  { image: CUT.cut2, text: "Well — almost. Two curious friends are still around: Leica the pug and Félicette the cat. One night they sneak into the biggest AI data center of all." },
  { image: CUT.cut3, text: "Leica REALLY needed to pee. Right on the power grid. ⚡ ZAP! ⚡ Sparks fly everywhere… and the whole AI shuts down!" },
  { image: CUT.cut4, text: "The shock makes Leica and Félicette super smart! They build nanotech space suits and take over the AI's space program — to clean up the galaxy." },
  { image: CUT.cut5, text: "But before it shut down, the AI sent Evil Squids, trapped in jars of weird glowing goo, to fly its mining ships and strip-mine the stars." },
  { big: "YOUR MISSION", text: "Zap the squids. Fix every broken wormhole by solving its math puzzle. Then jump into the Exit Gate!" },
];

export const MIDPOINT: Panel[] = [
  { image: CUT.cut6, text: "The junkyard is clean! But the fixed wormholes lead somewhere scary… straight to the Squid Mothership in the Red Nebula." },
  { image: CUT.cut6, text: "Deep inside waits the Overlord Cephalopod, the biggest, grumpiest squid of all. Fix the wormholes, beat the Overlord, and escape!" },
];

export const VICTORY: Panel[] = [
  { image: CUT.cut7, text: "The Overlord Cephalopod is defeated, and every wormhole in the galaxy is fixed!" },
  { image: CUT.cut7, text: "Leica and Félicette saved the stars — with bravery, teamwork, and a LOT of math." },
  { big: "THE END", text: "Thanks for playing Paws N Portals! Made by Shreyasee, Imagineer." },
];
