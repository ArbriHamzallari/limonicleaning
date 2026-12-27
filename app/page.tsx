import { BeforeAfter } from "@/components/home/BeforeAfter";
import { Closing } from "@/components/home/Closing";
import { Facts } from "@/components/home/Facts";
import { Hero } from "@/components/home/Hero";
import { ListSignup } from "@/components/home/ListSignup";
import { Price } from "@/components/home/Price";
import { Questions } from "@/components/home/Questions";
import { Reviews } from "@/components/home/Reviews";
import { ServiceDoors } from "@/components/home/ServiceDoors";
import { Team } from "@/components/home/Team";
import { WaterProof } from "@/components/home/WaterProof";
import { proofPairs } from "@/lib/proof";
import { homeReviews } from "@/lib/reviews";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Kompani pastrimi në Tiranë | Limoni Cleaning",
  absoluteTitle: true,
  description:
    "Pastrim për shtëpi, zyra dhe pallate në Tiranë dhe zonat përreth: pastrim me themel, pas ndërtimit, larje divanesh dhe pastrim i rregullt me kontratë. Kërkoni ofertë online ose në WhatsApp.",
  path: "/",
});

export default function Home() {
  return (
    <>
      <Hero
        phone={{ poster: "/images/ekipi-ne-pune-telefon.jpg", video: "/videos/ekipi-ne-pune-telefon.mp4" }}
        desktop={{ poster: "/images/ekipi-ne-pune-desktop.jpg", video: "/videos/ekipi-ne-pune-desktop.mp4" }}
      />
      <Facts />
      <WaterProof />
      <BeforeAfter pairs={proofPairs.slice(0, 4)} />
      <Price />
      <ServiceDoors
        homePhoto={{
          src: "/images/ekipi-pastrim-muri-dhe-ndricuesish.jpg",
          alt: "Punonjëse e Limoni Cleaning duke pastruar me aspirator murin dhe ndriçuesit e një salloni",
        }}
      />
      <Reviews reviews={homeReviews()} />
      <Team
        lead={{
          src: "/images/ekipi-larje-oborri-vile-naten.jpg",
          alt: "Ekipi duke larë oborrin e një vile natën, para fasadës së ndriçuar",
        }}
        photos={[
          {
            src: "/images/ekipi-pastrim-banjo-pllaka-te-zeza.jpg",
            alt: "Punonjëse e Limoni Cleaning duke pastruar një banjë me pllaka të zeza",
          },
          {
            src: "/images/ekipi-pastrim-panelesh.jpg",
            alt: "Punonjëse e Limoni Cleaning duke pastruar panelet e një dhome",
          },
          {
            src: "/images/ekipi-pastrim-muri-me-shkalle.jpg",
            alt: "Punonjëse e Limoni Cleaning mbi shkallë duke pastruar murin",
          },
          {
            src: "/images/ekipi-pastrim-xhamash-apartamenti.jpg",
            alt: "Punonjës i Limoni Cleaning duke pastruar xhamat e një apartamenti",
          },
        ]}
      />
      <Questions />
      <Closing />
      <ListSignup />
    </>
  );
}
