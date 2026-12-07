
const projects = [
  {
    name: "Spin & Win Cash",
    type: "Full-stack web application",
    description:
      "A rewards platform with a spinning game, payment workflows, user submissions and an administration dashboard.",
    tech: ["React", "Node.js", "PostgreSQL"],
    status: "In development",
  },
  {
    name: "LEMAK Connect",
    type: "Fintech & digital services",
    description:
      "A digital services platform designed around wallet transactions, payments, APIs and service integrations.",
    tech: ["React", "Node.js", "PostgreSQL"],
    status: "In development",
  },
  {
    name: "Asolad Fabrics",
    type: "E-commerce platform",
    description:
      "A single-seller online shopping experience with product discovery, shopping cart and payment integration.",
    tech: ["Next.js", "Node.js", "Korapay"],
    status: "Project kickoff",
  },
];

const services = [
  ["01", "Website Development", "Modern, responsive business websites that turn visitors into customers."],
  ["02", "Full-stack Applications", "Custom web applications with secure backends and reliable databases."],
  ["03", "E-commerce Development", "Online stores, product catalogues, carts and payment integrations."],
  ["04", "API & Payment Integration", "Payment gateways, third-party APIs, webhooks and automation."],
  ["05", "Database & Authentication", "Supabase, PostgreSQL, user authentication and database architecture."],
  ["06", "Website Maintenance", "Bug fixes, performance improvements, upgrades and ongoing support."],
];

const skills = [
  "React", "Next.js", "JavaScript", "TypeScript",
  "Node.js", "Express", "Supabase", "PostgreSQL",
  "REST APIs", "GitHub", "Vercel", "Payment Integrations",
];

export default function Home() {
  return (
    <main>
      <header className="navbar">
        <a href="#" className="brand">
          <span className="brand-mark">M</span>
          <span>MOSCO<span className="blue">DEV.</span></span>
        </a>
        <nav>
          <a href="#about">About</a>
          <a href="#services">Services</a>
          <a href="#work">Portfolio</a>
          <a href="#reviews">Reviews</a>
          <a href="#contact" className="nav-cta">Hire Me ↗</a>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-content">
          <div className="availability">
            <span className="pulse" /> AVAILABLE FOR NEW PROJECTS
          </div>
          <p className="eyebrow">HELLO, I'M MOSCO</p>
          <h1>
            I build digital
            <br />
            experiences that
            <br />
            <span className="gradient-text">move businesses.</span>
          </h1>
          <p className="hero-description">
            I'm a full-stack developer creating modern websites,
            powerful web applications and digital solutions that
            help businesses grow.
          </p>
          <div className="hero-actions">
            <a href="#work" className="button primary">Explore My Work ↗</a>
            <a href="#contact" className="button secondary">Let's Talk</a>
          </div>
          <div className="hero-note">
            <span>✦</span> From idea to deployment, I build with purpose.
          </div>
        </div>

        <div className="hero-visual">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="code-card">
            <div className="code-top">
              <div className="dots"><i /><i /><i /></div>
              <span>developer.js</span>
            </div>
            <pre>
              <span className="purple">const</span> developer = {"{"}
              {"\n"}  name: <span className="green">"MOSCO"</span>,
              {"\n"}  role: <span className="green">"Full-stack Developer"</span>,
              {"\n"}  passion: <span className="green">"Building solutions"</span>,
              {"\n"}  focus: [<span className="green">"Web"</span>, <span className="green">"APIs"</span>, <span className="green">"Fintech"</span>],
              {"\n"}  status: <span className="green">"Building the future"</span>
              {"\n"}{"}"};
            </pre>
            <div className="code-footer">
              <span>● JavaScript</span>
              <span>UTF-8</span>
            </div>
          </div>
          <div className="floating-tag tag-one">⚡ Full-stack Development</div>
          <div className="floating-tag tag-two">{"</>"} Clean Code</div>
        </div>
      </section>

      <section className="stats">
        <div><strong>2+</strong><span>Years of experience</span></div>
        <div><strong>12+</strong><span>Technology skills</span></div>
        <div><strong>3</strong><span>Featured projects</span></div>
        <div><strong>100%</strong><span>Commitment to quality</span></div>
      </section>

      <section className="section about" id="about">
        <div className="section-label">01 / ABOUT ME</div>
        <div className="about-grid">
          <div>
            <h2>More than code.<br /><span className="blue">I build solutions.</span></h2>
          </div>
          <div>
            <p className="large-copy">
              I'm Moses, a developer behind MOSCO Developer. I enjoy
              transforming ideas into practical digital products,
              from beautiful interfaces to backend systems.
            </p>
            <p className="muted">
              My focus is on writing maintainable code, building
              responsive experiences and integrating the technologies
              businesses need to operate online.
            </p>
            <a href="#contact" className="text-link">Work with me ↗</a>
          </div>
        </div>
      </section>

      <section className="section services" id="services">
        <div className="section-label">02 / WHAT I DO</div>
        <div className="section-heading">
          <h2>Services built around<br /><span className="blue">your next big idea.</span></h2>
          <p>Practical development services from planning to launch.</p>
        </div>
        <div className="service-grid">
          {services.map(([number, name, description]) => (
            <article className="service-card" key={number}>
              <span className="service-number">{number}</span>
              <h3>{name}</h3>
              <p>{description}</p>
              <span className="service-arrow">↗</span>
            </article>
          ))}
        </div>
      </section>

      <section className="section work" id="work">
        <div className="section-label">03 / SELECTED WORK</div>
        <div className="section-heading">
          <h2>Ideas turned into<br /><span className="blue">digital products.</span></h2>
          <p>A selection of projects and product builds.</p>
        </div>
        <div className="project-grid">
          {projects.map((project, index) => (
            <article className="project-card" key={project.name}>
              <div className={`project-art art-${index + 1}`}>
                <span className="project-index">0{index + 1}</span>
                <span className="project-symbol">{["◉", "✳", "▦"][index]}</span>
                <span className="project-art-name">{project.name}</span>
              </div>
              <div className="project-info">
                <div className="project-type">{project.type}</div>
                <h3>{project.name}</h3>
                <p>{project.description}</p>
                <div className="tech-list">
                  {project.tech.map((tech) => <span key={tech}>{tech}</span>)}
                </div>
                <span className="project-status">{project.status}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section skills">
        <div className="section-label">04 / TECHNOLOGY STACK</div>
        <div className="section-heading">
          <h2>Tools I use to<br /><span className="blue">build great things.</span></h2>
        </div>
        <div className="skills-list">
          {skills.map((skill) => <span key={skill}>{skill}</span>)}
        </div>
      </section>

      <section className="section reviews" id="reviews">
        <div className="section-label">05 / CLIENT FEEDBACK</div>
        <h2>Trust is built through<br /><span className="blue">real experiences.</span></h2>
        <div className="review-placeholder">
          <div className="review-stars">★★★★★</div>
          <h3>Real client stories belong here.</h3>
          <p>
            Customer reviews and video testimonials will be published
            here after genuine clients submit and approve their stories.
          </p>
          <span className="review-note">Verified testimonials coming soon</span>
        </div>
      </section>

      <section className="contact-section" id="contact">
        <div className="section-label">06 / LET'S WORK TOGETHER</div>
        <h2>Have an idea?<br /><span className="gradient-text">Let's build it.</span></h2>
        <p>Tell me about your project. Let's turn your vision into something real.</p>
        <a
          href="mailto:developer.mosco.dev@gmail.com?subject=New%20Project%20Enquiry"
          className="button primary"
        >
          Start a Conversation ↗
        </a>
        <div className="contact-email">developer.mosco.dev@gmail.com</div>
      </section>

      <footer className="footer">
        <a href="#" className="brand">
          <span className="brand-mark">M</span>
          <span>MOSCO<span className="blue">DEV.</span></span>
        </a>
        <span>© {new Date().getFullYear()} MOSCO Developer. Built with purpose.</span>
        <a href="mailto:developer.mosco.dev@gmail.com">Contact ↗</a>
      </footer>
    </main>
  );
}
