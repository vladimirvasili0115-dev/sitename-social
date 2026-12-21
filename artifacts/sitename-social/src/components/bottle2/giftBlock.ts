// Accounts that take no in-game heart gifts (paket-IM, owner 18.12.2026): sending one shows a red "!" note instead,
// and their card shows "?" for kisses, songs, smileys and the admirer. Used by V1 and V2.
// Crystal (premium video) gifts, the site's money gifts, the chat and song dedications are NOT affected.
export const NO_GIFT_IDS = new Set(["d68bc84b-22b5-4bf3-a4e7-60b984e7855e"]); // @robot2_d68b

export const noGiftText = (locale: string) =>
  locale === "ka" ? "ეს მოთამაშე საჩუქრებს არ იღებს" : locale === "ru" ? "Этот игрок не принимает подарки" : locale === "en" ? "This player does not accept gifts" : "Bu oyunçu hədiyyə qəbul etmir";
