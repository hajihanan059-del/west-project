import { Link } from 'react-router-dom';
import { AREAS } from '../data';
import { Logo } from '../components/ui';

const steps = [
  { n: '01', title: 'Request pickup', body: 'Choose the waste type, tell us where you are in Garissa, and add a photo.' },
  { n: '02', title: 'Pay the fee', body: 'See the price before you confirm. Pay with M-Pesa, or choose cash for the collector.' },
  { n: '03', title: 'Track collection', body: 'Follow the job from pending to assigned, on the way, collected, and completed.' },
];

const roles = [
  { title: 'Residents', body: 'Homes, shops, and businesses request pickup, pay, and rate the service.' },
  { title: 'Collectors', body: 'Workers see the location, call the resident, and update progress until the waste is gone.' },
  { title: 'Administrators', body: 'The county team assigns workers, sets prices, and watches payments and revenue.' },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-sand text-ink">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <Logo />
        <div className="flex items-center gap-2">
          <Link to="/login" className="rounded-xl px-3 py-2 text-sm font-medium text-leaf-900">
            Log in
          </Link>
          <Link to="/register" className="rounded-xl bg-leaf-800 px-4 py-2 text-sm font-medium text-white">
            Create account
          </Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-6 lg:grid-cols-[1.1fr_0.9fr] lg:pt-10">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-clay">Garissa County</p>
          <h1 className="mt-3 font-display text-5xl leading-[1.05] tracking-tight text-leaf-950 sm:text-6xl">
            Waste pickup, paid and tracked until it is collected.
          </h1>
          <p className="mt-4 text-lg text-ink/75">Taka yako, ikusanywe nyumbani.</p>
          <p className="mt-4 max-w-xl text-ink/75">
            Safisha connects residents, collection workers, and administrators. Request a pickup from your home, shop,
            or business, pay the collection fee, and follow the worker until the waste is gone.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/register" className="rounded-xl bg-leaf-800 px-5 py-3 text-sm font-medium text-white">
              Request as a resident
            </Link>
            <a href="#how" className="rounded-xl border border-black/10 bg-white px-5 py-3 text-sm font-medium">
              See how it works
            </a>
          </div>
        </div>

        <div className="rounded-[28px] bg-leaf-950 p-5 text-white shadow-xl">
          <div className="flex items-center justify-between text-sm text-white/70">
            <span>WC-00018</span>
            <span>Bulla Iftin</span>
          </div>
          <p className="mt-4 font-display text-3xl">Household waste</p>
          <p className="text-white/70">2 bags · KES 400</p>
          <ol className="mt-6 space-y-3">
            {['Pending', 'Assigned', 'Worker on the way', 'Waste collected', 'Completed'].map((label, index) => (
              <li key={label} className="flex items-center gap-3">
                <span className={`h-3 w-3 rounded-full ${index < 3 ? 'bg-gold' : 'bg-white/25'}`} />
                <span className={index < 3 ? 'text-white' : 'text-white/45'}>{label}</span>
              </li>
            ))}
          </ol>
          <div className="mt-6 rounded-2xl bg-white/10 px-4 py-3 text-sm">
            Payment <span className="float-right font-medium text-gold">Paid · M-Pesa</span>
          </div>
        </div>
      </section>

      <section className="border-y border-black/5 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap gap-2 px-4 py-5">
          {AREAS.slice(0, 12).map((area) => (
            <span key={area} className="rounded-full bg-sand px-3 py-1 text-xs font-medium text-leaf-900">
              {area}
            </span>
          ))}
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="font-display text-4xl text-leaf-950">How a pickup works</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map((step) => (
            <article key={step.n} className="card p-5">
              <p className="font-display text-2xl text-gold">{step.n}</p>
              <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm text-ink/70">{step.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-leaf-900 text-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-16 md:grid-cols-3">
          {roles.map((role) => (
            <article key={role.title}>
              <h3 className="font-display text-3xl">{role.title}</h3>
              <p className="mt-3 text-white/75">{role.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-4xl text-leaf-950">Built for a real Garissa problem</h2>
            <p className="mt-4 text-ink/75">
              Illegal dumping is easier when pickup is hard to request and harder to pay for. Safisha keeps the
              resident, the collector, and the administrator on the same request.
            </p>
          </div>
          <ul className="space-y-3 text-sm">
            {[
              'Residents request collection instead of leaving waste in open spaces.',
              'Workers get the location, a phone number, and the payment status before they travel.',
              'M-Pesa and cash are both recorded, with a digital receipt after payment.',
              'Administrators set prices, assign jobs, and review daily and monthly revenue.',
            ].map((item) => (
              <li key={item} className="rounded-2xl bg-white px-4 py-3">
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-[28px] bg-clay px-6 py-6 text-white">
          <div>
            <p className="font-display text-3xl">Ready for the next collection round?</p>
            <p className="mt-1 text-white/80">Open an account with your Garissa location and phone number.</p>
          </div>
          <Link to="/register" className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-leaf-950">
            Get started
          </Link>
        </div>
      </section>

      <footer className="border-t border-black/5 px-4 py-6 text-center text-sm text-ink/60">
        Safisha · Waste Collection and Payment Management System · Garissa
      </footer>
    </div>
  );
}
