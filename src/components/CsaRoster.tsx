import { CSA_DEPARTMENTS } from "@/lib/journey/csaParty";

export default function CsaRoster() {
  return (
    <div className="journey-csa-roster">
      {CSA_DEPARTMENTS.map(({ name, guests }) => (
        <section key={name}>
          <h3>{name}</h3>
          <ul>{guests.map(guest => <li key={guest.name}>{guest.name}</li>)}</ul>
        </section>
      ))}
    </div>
  );
}
