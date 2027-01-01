/**
 * Testimonials data for marketing page
 */
export const TESTIMONIALS = [
  {
    city: "Wrocław",
    initials: "MW",
    name: "Marek Wiśniewski",
    quote:
      "Odkąd korzystam z CraftFlow, klienci przestali dzwonić z pytaniem 'kiedy będzie gotowe'. Portal robi to za mnie — klient wchodzi, sprawdza, jest spokojny. Oszczędzam co najmniej godzinę telefonów dziennie.",
    trade: "Stolarz"
  },
  {
    city: "Kraków",
    initials: "PZ",
    name: "Piotr Zając",
    quote:
      "Wygląda to bardzo profesjonalnie — klient dostaje linka do swojego projektu i widzi wszystko na bieżąco. Miałem już kilka sytuacji, gdzie klient polecił mnie dalej właśnie przez ten portal. To najlepszy marketing, jaki mogłem sobie zrobić.",
    trade: "Elektryk"
  },
  {
    city: "Poznań",
    initials: "TN",
    name: "Tomasz Nowak",
    quote:
      "Wcześniej gubiłem zdjęcia po różnych folderach na telefonie. Teraz wszystko jest w jednym miejscu, klient widzi postęp, a ja mam porządek w dokumentacji. CraftFlow to coś, czego szukałem od lat.",
    trade: "Glazurnik"
  }
] as const;

export type Testimonial = (typeof TESTIMONIALS)[number];
