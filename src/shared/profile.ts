export const SITE_URL = "https://damir.top";

export const contacts = {
  Email: "mailto:damirtagilbayev17@gmail.com",
  Telegram: "https://t.me/damirtag",
  GitHub: "https://github.com/damirtag",
  LinkedIn: "https://www.linkedin.com/in/damirtag",
};

export const email = contacts.Email.slice(7);
export const biography = "I’m a software engineer from Almaty, Kazakhstan. I build event-driven services, APIs and data pipelines, and I like owning them past the deploy.";
export const mountains = "When I’m away from the keyboard, you’ll find me hiking and climbing in the mountains around Almaty.";
export const localTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Almaty", hour: "2-digit", minute: "2-digit",
});
