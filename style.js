const fs = require("fs");

const colors = {
  "3D1F47": /#(183F32|0B3C5D)/gi,
  "5A2F66": /#(285743|14577F)/gi,
  "6E4A78": /#(49675B|2E5E7E)/gi,
  "FFB36B": /#(D7B875|FF9F7A)/gi,
  "C2410C": /#(A18A5A|D9572B|B18A48)/gi,
  "F6D5C3": /#(E8E0D2|D8E5EF|F0ECE3|E3EDF5)/gi,
  "FFF8F1": /#(F8F5ED|F5F9FC|FCFBF8|FAFCFE)/gi,
  "FFEBDD": /#(F1EDE3|E6F0F8)/gi,
  "6B5570": /#(68766B|849087|929B91|526257|556B7D|6E8494|8397A6|3E5568)/gi,
};

const files = [
  "plan/page.tsx", "results/page.tsx", "components/DayRoutine.tsx",
  "components/BudgetCheck.tsx",
];

for (const name of files) {
  const file = `src/app/${name}`;
  let text = fs.readFileSync(file, "utf8");
  for (const [to, from] of Object.entries(colors)) text = text.replace(from, `#${to}`);
  text = text
    .replace(/<main className="min-h-screen[^"]*"/g,
      '<main className="min-h-screen bg-gradient-to-b from-[#FFE7C2] via-[#FFF8F1] to-[#FFE3D3]"')
    .replace('const card = "', 'const card = "rise ')
    .replace('"bg-white rounded-3xl shadow-sm', '"rise bg-white rounded-3xl shadow-xl');
  fs.writeFileSync(file, text);
}

// Cards slide up while scrolling
fs.appendFileSync("src/app/globals.css", `
@keyframes rise { from { opacity: 0; transform: translateY(40px); } }
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .rise { animation: rise linear both; animation-timeline: view(); animation-range: entry 0px entry 200px; }
  }
}
`);