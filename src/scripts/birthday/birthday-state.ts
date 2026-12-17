export type BirthdayPhase = "countdown" | "birthday";
export type ActiveGift = null | "letter" | "memories" | "cake";

export const BIRTHDAY_DATE = new Date("2026-11-22T00:00:00+07:00").getTime();

export function getBirthdayPhase(): BirthdayPhase {
  return Date.now() >= BIRTHDAY_DATE ? "birthday" : "countdown";
}

export function isBirthday(): boolean {
  return getBirthdayPhase() === "birthday";
}
