export const arrows = ["ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown"];
const codes = { 4: "Back", 13: "Select", 23: "Select", 66: "Select", 461: "Back", 10009: "Back" };

export function remoteKey({ key, keyCode }) {
  if (["Back", "BrowserBack", "GoBack", "Escape", "Backspace"].includes(key)) return "Back";
  if (["Select", "OK", "Enter"].includes(key)) return "Select";
  // Prefer named keys so legacy codes such as Android Enter don't intercept typing B.
  if (key && key !== "Unidentified") return key;
  return codes[keyCode] || arrows[keyCode - 37];
}
