// Confirmed by Arbri: 50+ properties and the team's 10+ years of experience (never the company's
// age). CLAUDE.md holds the wording.
const facts = [
  { value: "50+", label: "prona të pastruara" },
  { value: "10+", label: "vjet përvojë e ekipit" },
  { value: "7", label: "ditë në javë" },
  { value: "3", label: "qytete: Tiranë, Kamëz, Durrës" },
];

export function Facts() {
  return (
    <section aria-label="Limoni me pak fjalë" className="on-dark bg-ink text-paper">
      <ul className="mx-auto grid max-w-[1352px] grid-cols-2 gap-x-6 gap-y-8 px-[clamp(20px,4vw,56px)] pt-12 pb-[72px] min-[720px]:grid-cols-4">
        {facts.map((fact) => (
          <li key={fact.value}>
            <span className="block font-serif text-[60px] leading-none font-light tracking-[-0.03em]">{fact.value}</span>{" "}
            <span className="mt-2.5 block text-xl">{fact.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
