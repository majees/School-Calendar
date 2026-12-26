// يعيّن الرقم السري للمدير: node set-pin.js
// يُحفظ في settings.js بصمة الرقم فقط، لا الرقم نفسه.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const readline = require("readline");

const file = path.join(__dirname, "settings.js");
const settings = JSON.parse(fs.readFileSync(file, "utf8").replace(/^[^{]*/, "").replace(/;\s*$/, ""));
const latin = v => v.replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));

(async () => {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: !!process.stdin.isTTY });
  rl._writeToOutput = () => {}; // لا يظهر الرقم أثناء الكتابة
  const lines = rl[Symbol.asyncIterator]();
  const ask = async q => {
    process.stdout.write(q);
    const { value } = await lines.next();
    process.stdout.write("\n");
    return latin(value || "");
  };
  const pin = await ask("New admin PIN (6 characters or more, typing is hidden): ");
  const again = pin.length >= 6 ? await ask("Repeat the PIN: ") : "";
  rl.close();
  if (pin.length < 6) { console.error("PIN is too short. Nothing changed."); process.exit(1); }
  if (pin !== again) { console.error("The two entries differ. Nothing changed."); process.exit(1); }

  const salt = crypto.randomBytes(16);
  const iterations = 310000;
  settings.pin = { salt: salt.toString("hex"), iterations, hash: crypto.pbkdf2Sync(pin, salt, iterations, 32, "sha256").toString("hex") };
  fs.writeFileSync(file, "window.CALENDAR_SETTINGS = " + JSON.stringify(settings, null, 2) + ";\n");
  console.log("Saved to settings.js. Now upload settings.js to GitHub.");
})();
