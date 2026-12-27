import fs from "node:fs";

const username = process.env.GITHUB_USERNAME || "Anubhav-30";
const token = process.env.GITHUB_TOKEN;

const query = `
  query($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              contributionCount
              date
            }
          }
        }
      }
    }
  }
`;

const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  },
  body: JSON.stringify({ query, variables: { login: username } }),
});

const json = await res.json();
const cal = json?.data?.user?.contributionsCollection?.contributionCalendar;
const weeks = cal?.weeks ?? [];
const total = cal?.totalContributions ?? 0;

const days = weeks.flatMap((w) => w.contributionDays);
const litNights = days.filter((d) => d.contributionCount > 0).length;

const cols = weeks.slice(-44);
const tileW = 14;
const tileH = 7;
const originX = 95;
const originY = 235;

let buildings = "";
for (let x = 0; x < cols.length; x++) {
  const weekDays = cols[x].contributionDays;
  for (let y = 0; y < weekDays.length; y++) {
    const c = weekDays[y].contributionCount;
    const px = originX + (x - y) * (tileW * 0.65);
    const py = originY + (x + y) * (tileH * 0.65);

    buildings += `<polygon points="${px},${py} ${px + 9},${py + 4.5} ${px},${py + 9} ${px - 9},${py + 4.5}" fill="#1a1033" stroke="#2d1b54" stroke-width="0.6"/>`;

    if (c > 0) {
      const h = Math.min(115, 10 + c * 9 + ((x * 7 + y * 13) % 24));
      const topColor = c >= 8 ? "#38bdf8" : c >= 4 ? "#a855f7" : "#7e22ce";
      const leftColor = "#2e1065";
      const rightColor = "#1e1b4b";
      const winColor = c >= 5 ? "#fef08a" : "#c084fc";

      buildings += `<polygon points="${px - 9},${py + 4.5} ${px},${py + 9} ${px},${py + 9 - h} ${px - 9},${py + 4.5 - h}" fill="${leftColor}"/>`;
      buildings += `<polygon points="${px},${py + 9} ${px + 9},${py + 4.5} ${px + 9},${py + 4.5 - h} ${px},${py + 9 - h}" fill="${rightColor}"/>`;
      buildings += `<polygon points="${px},${py - h} ${px + 9},${py + 4.5 - h} ${px},${py + 9 - h} ${px - 9},${py + 4.5 - h}" fill="${topColor}"/>`;

      for (let wy = 14; wy < h - 6; wy += 12) {
        if ((x + y + wy) % 3 !== 0) {
          buildings += `<rect x="${px - 6}" y="${py + 4 - wy}" width="2.2" height="3.2" fill="${winColor}" opacity="0.9"/>`;
        }
        if ((x * 2 + wy) % 4 === 0) {
          buildings += `<rect x="${px + 3}" y="${py + 4 - wy}" width="2.2" height="3.2" fill="#fde047" opacity="0.85"/>`;
        }
      }
    }
  }
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 420" width="920" height="420">
  <defs>
    <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fef9c3" stop-opacity="0.95"/>
      <stop offset="45%" stop-color="#fde047" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#140926" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#130a24"/>
      <stop offset="60%" stop-color="#1b0d33"/>
      <stop offset="100%" stop-color="#0d0718"/>
    </linearGradient>
    <path id="roadPath" d="M 60 278 L 860 392"/>
  </defs>

  <rect x="6" y="6" width="908" height="408" rx="18" fill="url(#bgGrad)" stroke="#311959" stroke-width="1.5"/>

  <g fill="#e9d5ff" opacity="0.7">
    <circle cx="90" cy="48" r="1.2"/><circle cx="190" cy="82" r="1"/><circle cx="310" cy="40" r="1.4"/>
    <circle cx="430" cy="70" r="1"/><circle cx="540" cy="36" r="1.2"/><circle cx="640" cy="95" r="1"/>
    <circle cx="250" cy="125" r="1.1"/><circle cx="490" cy="118" r="1.2"/><circle cx="140" cy="155" r="1"/>
  </g>

  <circle cx="755" cy="96" r="78" fill="url(#moonGlow)"/>
  <circle cx="755" cy="96" r="26" fill="#fef9c3"/>

  <g>${buildings}</g>

  <use href="#roadPath" stroke="#3b1d6e" stroke-width="5" fill="none"/>
  <circle r="3.5" fill="#fde047">
    <animateMotion dur="6s" repeatCount="indefinite" path="M 480 338 L 60 278"/>
  </circle>
  <circle r="3.5" fill="#fb7185">
    <animateMotion dur="7.5s" repeatCount="indefinite" path="M 60 278 L 860 392"/>
  </circle>
  <circle r="3" fill="#38bdf8">
    <animateMotion dur="5s" repeatCount="indefinite" begin="-2s" path="M 860 392 L 60 278"/>
  </circle>

  <text x="44" y="314" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="13" letter-spacing="3" fill="#c4b5fd">NIGHT CITY</text>
  <text x="44" y="362" font-family="system-ui, -apple-system, sans-serif" font-size="44" font-weight="800" fill="#f8fafc">${total}</text>
  <text x="44" y="390" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="14" fill="#a78bfa">contributions · ${litNights} nights lit</text>
  <text x="876" y="394" text-anchor="end" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12" fill="#7c69a8">@${username.toLowerCase()}</text>
</svg>`;

fs.writeFileSync("assets/night-city.svg", svg, "utf8");
