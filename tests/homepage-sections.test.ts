import { describe, expect, it, vi } from "vitest";
import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FaqItem } from "@/components/FaqItem";
import { QuoteButton } from "@/components/QuoteButton";
import { TrackedLink } from "@/components/TrackedLink";
import { BeforeAfter } from "@/components/home/BeforeAfter";
import { Closing } from "@/components/home/Closing";
import { Facts } from "@/components/home/Facts";
import { Hero } from "@/components/home/Hero";
import { Price } from "@/components/home/Price";
import { Questions } from "@/components/home/Questions";
import { ServiceDoors } from "@/components/home/ServiceDoors";
import { Team } from "@/components/home/Team";
import { WaterProof } from "@/components/home/WaterProof";
import { googleRating, googleRatingText } from "@/lib/google-rating";
import { homeFaq } from "@/lib/content";
import { guarantee } from "@/lib/guarantee";
import { proofPairs } from "@/lib/proof";
import { offerCtaLabel, offerCtaLongLabel, offerHref, offerHrefFor } from "@/lib/nav";

const track = vi.hoisted(() => vi.fn());
vi.mock("@/lib/analytics", async (original) => ({ ...(await original<object>()), trackEvent: track }));

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, " ");
const hrefs = (html: string) => [...html.matchAll(/<a [^>]*href="([^"]*)"/g)].map((m) => m[1]);

// Any tracked photo will do: these tests check the markup, not the pictures.
const photo = { src: "/images/sifon-pas-pastrimit.jpg", alt: "Foto prove" };

describe("hero", () => {
  const html = renderToStaticMarkup(
    createElement(Hero, {
      phone: { poster: "/images/phone.jpg", video: "/videos/phone.mp4" },
      desktop: { poster: "/images/desktop.jpg", video: "/videos/desktop.mp4" },
    }),
  );

  it("has the approved heading, text, button and rating", () => {
    expect(text(html)).toContain("Shtëpia juaj, e pastër si kurrë më parë.");
    expect(text(html)).toContain(
      "Ekip profesionist pastrimi në Tiranë. Na tregoni për shtëpinë dhe ju dërgojmë ofertën tuaj të personalizuar, pa pagesë.",
    );
    expect(text(html)).toContain(offerCtaLongLabel);
    expect(hrefs(html)).toContain(offerHref);
    expect(text(html)).toContain(googleRatingText(googleRating));
  });

  it("sends one poster per screen size, the phone one first in line for a phone", () => {
    const source = html.match(/<source[^>]*>/)?.[0] ?? "";
    const img = html.match(/<img[^>]*>/)?.[0] ?? "";
    expect(source).toContain('media="(min-width: 820px)"');
    expect(source).toContain("desktop.jpg");
    expect(img).toContain("phone.jpg");
    expect(img).toMatch(/fetchpriority="high"/i);
    expect(html.match(/<img/g)).toHaveLength(1);
  });

  it("loads no video bytes and shows no pause button before the browser allows motion", () => {
    const video = html.match(/<video[^>]*>/)?.[0] ?? "";
    expect(video).not.toMatch(/ src=|autoplay/i);
    expect(video).toContain('preload="none"');
    expect(html).not.toContain(".mp4");
    expect(html).not.toContain("<button");
  });

  it("tells the phone bar that the hero is on screen", () => {
    expect(html).toContain("data-hero");
  });
});

describe("facts", () => {
  it("shows exactly the four confirmed facts", () => {
    const html = renderToStaticMarkup(createElement(Facts));
    expect(html.match(/<li/g)).toHaveLength(4);
    for (const fact of [
      "50+ prona të pastruara",
      "10+ vjet përvojë e ekipit",
      "7 ditë në javë",
      "3 qytete: Tiranë, Kamëz, Durrës",
    ]) {
      expect(text(html)).toContain(fact);
    }
  });
});

describe("water", () => {
  it("reads as two sentences and leads to the services", () => {
    const html = renderToStaticMarkup(createElement(WaterProof));
    expect(html).toContain('id="puna"');
    expect(text(html)).toContain("Hyn ujë i pastër. Del ky.");
    expect(hrefs(html)).toEqual(["#sherbimet"]);
  });
});

describe("services", () => {
  it("opens the offer with the service chosen, and the business page for businesses", () => {
    const html = renderToStaticMarkup(createElement(ServiceDoors, { homePhoto: photo }));
    expect(html).toContain('id="sherbimet"');
    expect(hrefs(html)).toEqual([offerHrefFor("me-themel"), offerHrefFor("divane"), "/per-biznese"]);
    expect(text(html).split(offerCtaLabel)).toHaveLength(4);
    expect(text(html)).toContain("Larje me ekstraktim, në shtëpinë tuaj");
  });

  it("counts a click on a door with its service, like every other offer button", () => {
    track.mockClear();
    // The door is a client component without hooks, so it can be called for its props.
    const door = TrackedLink({ href: "/per-biznese", service: "biznese", placement: "home_doors", children: null });
    door.props.onClick();
    expect(track).toHaveBeenCalledWith("quote_cta_click", { service: "biznese", placement: "home_doors" });
  });
});

describe("team", () => {
  it("shows the photos it is given and names nobody", () => {
    const html = renderToStaticMarkup(createElement(Team, { lead: photo, photos: [photo, photo] }));
    expect(html).toContain('id="ekipi"');
    expect(html.match(/<img/g)).toHaveLength(3);
    expect(text(html)).toContain("Nga një divan te një vilë e tërë.");
    expect(text(html)).not.toMatch(/Arbri|pesë/);
  });
});

describe("quote button on yellow", () => {
  it("is black there, and stays yellow by default", () => {
    const button = (props: object) =>
      renderToStaticMarkup(
        createElement(
          QuoteButton,
          { href: offerHref, placement: "prove", ...props } as ComponentProps<typeof QuoteButton>,
          "Ofertë",
        ),
      );
    expect(button({ variant: "onLemon" })).toMatch(/class="[^"]*bg-ink[^"]*hover:bg-paper/);
    expect(button({})).toMatch(/class="[^"]*bg-lemon/);
  });
});

describe("faq row", () => {
  const row = (props: object) => renderToStaticMarkup(createElement(FaqItem, { question: "Pyetje?", answer: "Po.", ...props }));

  it("is closed unless asked to start open", () => {
    expect(row({})).not.toMatch(/<details[^>]* open/);
    expect(row({ defaultOpen: true })).toMatch(/<details[^>]* open/);
  });

  it("sets no text colour of its own, so it reads on every background", () => {
    expect(row({})).not.toMatch(/text-(ink|paper|muted|primary)|fg-muted/);
  });
});

describe("before and after", () => {
  it("shows every pair it is given, both photos, and links to all the work", () => {
    const pairs = [0, 1, 2, 3].map((n) => ({ ...proofPairs[0], id: `cift-${n}`, title: `Punë ${n}` }));
    const html = renderToStaticMarkup(createElement(BeforeAfter, { pairs }));
    expect(html).toContain('id="para-pas"');
    expect(html.match(/<img/g)).toHaveLength(8);
    for (const pair of pairs) expect(text(html)).toContain(pair.title);
    expect(hrefs(html)).toContain("/puna-jone");
  });

  it("hides only the fourth pair until there are three columns for it", () => {
    const pairs = [0, 1, 2, 3].map((n) => ({ ...proofPairs[0], id: `cift-${n}` }));
    const html = renderToStaticMarkup(createElement(BeforeAfter, { pairs }));
    const hidden = [...html.matchAll(/<figure class="([^"]*)"/g)].map((m) => m[1].includes("max-[1100px]:hidden"));
    expect(hidden).toEqual([false, false, false, true]);
  });
});

describe("price", () => {
  it("holds the calculator and the guarantee as written in lib/guarantee.ts", () => {
    const html = renderToStaticMarkup(createElement(Price));
    expect(html).toContain('id="cmimi"');
    expect(html).toContain('id="garancia"');
    expect(html).toContain('type="range"');
    expect(text(html)).toContain(`${guarantee.headingLight} ${guarantee.headingBold}`);
    expect(text(html)).toContain(guarantee.text);
  });
});

describe("questions", () => {
  it("lists the homepage questions with only the first one open", () => {
    const html = renderToStaticMarkup(createElement(Questions));
    expect(html.match(/<details/g)).toHaveLength(homeFaq.length);
    expect(html.match(/<details[^>]* open/g)).toHaveLength(1);
    expect(html.match(/<details[^>]*>/)?.[0]).toContain(" open");
  });
});

describe("closing", () => {
  it("ends on one action", () => {
    const html = renderToStaticMarkup(createElement(Closing));
    expect(text(html)).toContain("Jeni gati? Merrni ofertën tuaj.");
    expect(hrefs(html)).toEqual([offerHref]);
    expect(text(html)).toContain(offerCtaLongLabel);
  });
});
