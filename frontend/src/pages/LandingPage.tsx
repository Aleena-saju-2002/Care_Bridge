import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import './LandingPage.css';

const STEPS = [
  { number: '01', title: 'Create a fundraiser', text: 'Create your medical fundraiser with the required information.' },
  { number: '02', title: 'Get verified', text: 'Hospital and medical information is verified by our team.' },
  { number: '03', title: 'Receive support', text: 'Donors can support verified medical campaigns.' },
];

function LandingPage() {
  return (
    <div>
      <nav className="lp-nav">
        <Link to={ROUTES.HOME} className="lp-logo">CareBridge</Link>

        <div className="lp-links">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#how-it-works">How it works</a>
          <a href="#contact">Contact</a>
        </div>

        <div className="lp-actions">
          <Link to={ROUTES.LOGIN} className="cb-btn cb-btn-secondary cb-btn-sm">Login</Link>
          <Link to={ROUTES.SIGNUP} className="cb-btn cb-btn-primary cb-btn-sm">Sign up</Link>
        </div>
      </nav>

      <section className="lp-hero" id="home">
        <div>
          <span className="lp-eyebrow">TRUSTED MEDICAL CROWDFUNDING</span>
          <h1>
            Hope starts with <span>CareBridge</span>
          </h1>
          <p>A trusted medical crowdfunding platform connecting patients, donors, and hospitals.</p>
          <div className="lp-hero-buttons">
            <Link to={ROUTES.SIGNUP} className="cb-btn cb-btn-primary">Start a fundraiser</Link>
            <Link to={ROUTES.LOGIN} className="cb-btn cb-btn-secondary">Donate now</Link>
          </div>
        </div>

        <div className="lp-visual" aria-hidden="true">
          <div className="lp-visual-card">
            <span className="lp-heart">💙</span>
            <strong>Supporting healthcare together</strong>
            <span>Verified hospitals · Secure donations</span>
          </div>
        </div>
      </section>

      <section className="lp-section lp-section--white" id="about">
        <h2>About CareBridge</h2>
        <p>
          CareBridge helps people raise funds for medical treatments by connecting patients,
          donors, and hospitals.
        </p>
      </section>

      <section className="lp-section" id="how-it-works">
        <h2>How it works</h2>
        <div className="lp-steps">
          {STEPS.map((step) => (
            <div className="lp-step" key={step.number}>
              <div className="lp-step-number">{step.number}</div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="lp-cta">
        <h2>Together, we can make a difference</h2>
        <p>Help someone get the medical treatment they need.</p>
        <Link to={ROUTES.SIGNUP} className="cb-btn">Get started</Link>
      </section>

      <footer className="lp-footer" id="contact">
        <p>© 2026 CareBridge. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default LandingPage;