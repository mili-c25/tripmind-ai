const fs = require("fs");

const colors = {
  "183F32": "0B3C5D", "285743": "14577F", "49675B": "2E5E7E", "D4DDD5": "D6E4EE",
  "D7B875": "FF9F7A", "A18A5A": "D9572B", "B18A48": "D9572B", "F8F5ED": "F5F9FC",
  "F1EDE3": "E6F0F8", "E8E0D2": "D8E5EF", "F0ECE3": "E3EDF5", "FCFBF8": "FAFCFE",
  "68766B": "556B7D", "849087": "6E8494", "929B91": "8397A6", "46564B": "3E5568",
  "526257": "3E5568",
};

for (const name of fs.readdirSync("src", { recursive: true })) {
  if (!/\.(tsx|ts|css)$/.test(name)) continue;
  const file = `src/${name}`;
  let text = fs.readFileSync(file, "utf8");
  for (const [from, to] of Object.entries(colors)) {
    text = text.replace(new RegExp(`#${from}`, "gi"), `#${to}`);
  }
  fs.writeFileSync(file, text);
}