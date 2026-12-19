"use client";

import { useRef } from "react";
import { ImagePlus } from "lucide-react";
import { resizeImage } from "@/lib/profile";
import { LogoMark } from "@/components/ui/LogoMark";

// The private chat with the support account ("Dəstək xidməti", @robot2_d68b) inside the game: no greeting; it opens with topic
// buttons, the picked topic goes to the admin as the player's message and an automatic "we will answer soon" line follows.
// Photos can be sent to the admin here (other private chats in the game stay text only). Chosen 19.12.2026.
const CHOICES: Record<string, string[]> = {
  az: ["🎁 Bonus almaq istəyirəm", "🔓 Hesab qaldırmaq istəyirəm", "⚠️ Qayda pozuntusu ilə bağlı bildirmək istəyirəm", "💳 Ödənişlə bağlı problemim var", "🛠 Texniki problem var", "❓ Başqa sualım var"],
  tr: ["🎁 Bonus almak istiyorum", "🔓 Hesap kaldırmak istiyorum", "⚠️ Kural ihlali bildirmek istiyorum", "💳 Ödemeyle ilgili sorunum var", "🛠 Teknik sorun var", "❓ Başka bir sorum var"],
  ru: ["🎁 Хочу получить бонус", "🔓 Хочу восстановить аккаунт", "⚠️ Хочу сообщить о нарушении правил", "💳 Проблема с оплатой", "🛠 Техническая проблема", "❓ Другой вопрос"],
  ka: ["🎁 ბონუსის მიღება მინდა", "🔓 ანგარიშის აღდგენა მინდა", "⚠️ წესების დარღვევის შესახებ შეტყობინება მინდა", "💳 გადახდის პრობლემა მაქვს", "🛠 ტექნიკური პრობლემაა", "❓ სხვა კითხვა მაქვს"],
  en: ["🎁 I want to get a bonus", "🔓 I want my account restored", "⚠️ I want to report a rule violation", "💳 I have a payment problem", "🛠 Technical problem", "❓ Another question"],
};
const AUTO: Record<string, string> = {
  az: "Müraciətiniz qəbul edildi. Tezliklə sizə cavab veriləcək.",
  tr: "Başvurunuz alındı. Size en kısa sürede cevap verilecek.",
  ru: "Ваше обращение принято. Скоро вам ответят.",
  ka: "თქვენი მიმართვა მიღებულია. მალე გიპასუხებთ.",
  en: "Your request has been received. You will get an answer soon.",
};
const AUTO_LABEL: Record<string, string> = { az: "Sistem", tr: "Sistem", ru: "Система", ka: "სისტემა", en: "System" };
const PICK_TITLE: Record<string, string> = { az: "Mövzunu seçin:", tr: "Konuyu seçin:", ru: "Выберите тему:", ka: "აირჩიეთ თემა:", en: "Choose a topic:" };

export const supportAutoText = (locale: string) => AUTO[locale] ?? AUTO.en;

export function SupportChoices({ locale, onPick }: { locale: string; onPick: (text: string) => void }) {
  return (
    <div className="flex flex-col items-end gap-1 pt-1">
      <p className="self-start text-[11px] font-semibold text-muted">{PICK_TITLE[locale] ?? PICK_TITLE.en}</p>
      {(CHOICES[locale] ?? CHOICES.en).map((text) => (
        <button key={text} type="button" onClick={() => onPick(text)} className="max-w-[90%] rounded-2xl border border-[#3B9EDD] bg-white px-3 py-1.5 text-left text-[13px] font-semibold text-[#1D6FA8] hover:bg-[#EAF4FB] active:brightness-95">{text}</button>
      ))}
    </div>
  );
}

export function SupportAutoLine({ locale }: { locale: string }) {
  return (
    <div className="max-w-[85%] self-start rounded-2xl border border-dashed border-[#9CA3AF] bg-surface-2 px-3 py-1.5 text-sm text-text">
      <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-muted"><LogoMark className="h-3.5 w-3.5 shrink-0" />{AUTO_LABEL[locale] ?? AUTO_LABEL.en}</p>
      {supportAutoText(locale)}
    </div>
  );
}

export function SupportPhotoButton({ locale, demo, onPhoto }: { locale: string; demo: boolean; onPhoto: (dataUrl: string) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const label = locale === "ka" ? "ფოტო" : locale === "ru" ? "Фото" : locale === "en" ? "Photo" : "Foto";
  return (
    <>
      <button type="button" onClick={() => fileRef.current?.click()} aria-label={label} title={label} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-2 text-muted hover:text-text"><ImagePlus size={17} /></button>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; if (file && file.type.startsWith("image/")) void resizeImage(file, demo ? 720 : 1280).then(onPhoto); }} />
    </>
  );
}

// The admin closes a support request with this exact message (stored like any message, so both sides see it on every device):
// after it the player gets the topic buttons again. Only the support account closes; the player can only change the topic.
export const SUPPORT_CLOSED = "🔒 Müzakirə bağlıdır";
const CLOSED_TEXT: Record<string, string> = { az: "Müzakirə bağlıdır", tr: "Tartışma kapalı", ru: "Обсуждение закрыто", ka: "განხილვა დახურულია", en: "Discussion closed" };
const CLOSE_BUTTON: Record<string, string> = { az: "Söhbəti bağla", tr: "Sohbeti kapat", ru: "Закрыть разговор", ka: "საუბრის დახურვა", en: "Close conversation" };
const CHANGE_BUTTON: Record<string, string> = { az: "Seçimi dəyiş", tr: "Seçimi değiştir", ru: "Изменить тему", ka: "არჩევანის შეცვლა", en: "Change topic" };
export const supportCloseLabel = (locale: string) => CLOSE_BUTTON[locale] ?? CLOSE_BUTTON.en;
export function SupportClosedLine({ locale }: { locale: string }) {
  return <p className="self-center rounded-full bg-black/10 px-3 py-1 text-[11px] font-semibold text-muted">🔒 {CLOSED_TEXT[locale] ?? CLOSED_TEXT.en}</p>;
}
export function SupportChangeButton({ locale, onClick }: { locale: string; onClick: () => void }) {
  return <button type="button" onClick={onClick} className="self-end rounded-full border border-[#3B9EDD] bg-white px-3 py-1 text-[12px] font-semibold text-[#1D6FA8] hover:bg-[#EAF4FB]">🔄 {CHANGE_BUTTON[locale] ?? CHANGE_BUTTON.en}</button>;
}
// Where the request stands in a list of messages (oldest first): open = the player wrote after the last close;
// unread = some of the player's messages of the open request are not read by the admin yet (the "Sistem" line stays at the bottom).
export function supportState(lines: { mine: boolean; text: string; read?: boolean }[], playerIsMine: boolean): { open: boolean; unread: boolean } {
  let start = 0;
  lines.forEach((line, index) => { if (line.text === SUPPORT_CLOSED) start = index + 1; });
  const asked = lines.filter((line, index) => index >= start && line.mine === playerIsMine && line.text !== SUPPORT_CLOSED);
  return { open: asked.length > 0, unread: asked.some((line) => line.read !== true) };
}
