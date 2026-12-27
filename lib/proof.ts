import type { PageKey } from "./service-index";

export interface ProofPhoto {
  src: string;
  alt: string;
}

export interface ProofPair {
  id: string;
  title: string;
  /** The service the photos show. */
  service: PageKey;
  before: ProofPhoto;
  after: ProofPhoto;
}

// Before and after pairs, in the order the homepage shows them: the first is large, the next three
// are small. /puna-jone shows all of them. A new pair is one entry here and two files in
// public/images. Both photos must show the same place or object, and the owner must have agreed to
// publish.
export const proofPairs: ProofPair[] = [
  {
    id: "dushi",
    title: "Dushi i një banje",
    service: "me-themel",
    before: {
      src: "/images/dush-para-pastrimit.jpg",
      alt: "Kanali i dushit i mbushur me ndotje dhe fugat e nxira, para pastrimit",
    },
    after: {
      src: "/images/dush-pas-pastrimit.jpg",
      alt: "I njëjti dush pas pastrimit, me kanal, fuga dhe pllaka të pastra",
    },
  },
  {
    id: "zyra",
    title: "Zyrë e re",
    service: "zyra",
    before: {
      src: "/images/zyre-para-pastrimit.jpg",
      alt: "Zyrë me mbeturina ambalazhi në dysheme, para pastrimit",
    },
    after: {
      src: "/images/zyre-pas-pastrimit.jpg",
      alt: "E njëjta zyrë pas pastrimit, me dysheme të pastër",
    },
  },
  {
    id: "vila",
    title: "Vilë pas punimeve",
    service: "pas-ndertimit",
    before: {
      src: "/images/shkalle-vile-para-pastrimit.jpg",
      alt: "Shkallë vile të mbuluara me pluhur punimesh, para pastrimit",
    },
    after: {
      src: "/images/shkalle-vile-pas-pastrimit.jpg",
      alt: "Shkallët e së njëjtës vilë pas pastrimit",
    },
  },
  {
    id: "sifoni",
    title: "Sifoni i banjës",
    service: "me-themel",
    before: {
      src: "/images/sifon-para-pastrimit.jpg",
      alt: "Sifon dyshemeje i zënë me ndotje dhe gëlqere, para pastrimit",
    },
    after: {
      src: "/images/sifon-pas-pastrimit.jpg",
      alt: "I njëjti sifon pas pastrimit",
    },
  },
  {
    id: "divani-gri",
    title: "Shenja stilolapsi në divan",
    service: "divane",
    before: {
      src: "/images/divan-gri-para-pastrimit.jpg",
      alt: "Ulëse divani gri me shenja stilolapsi, para pastrimit",
    },
    after: {
      src: "/images/divan-gri-pas-pastrimit.jpg",
      alt: "I njëjti divan pas pastrimit, pa shenjat e stilolapsit",
    },
  },
];
