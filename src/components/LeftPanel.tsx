import React from "react";
import { Github, Linkedin, Mail, FileText } from "lucide-react";
import { motion } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";

const SECTION_IDS = ["about", "experience", "projects", "leadership", "skills"];

export default function LeftPanel() {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = React.useState("about");

  const handleNavClick = (
    e: React.MouseEvent<HTMLButtonElement>,
    id: string,
  ) => {
    e.preventDefault();

    if (id === "notes") {
      navigate("/notes");
      return;
    }

    if (location.pathname !== "/") {
      navigate("/", { state: { scrollTo: id } });
    } else {
      setActiveSection(id);
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  // Track active section on scroll when on the home page
  React.useEffect(() => {
    if (location.pathname !== "/") return;

    const elements = SECTION_IDS.map((id) =>
      document.getElementById(id),
    ).filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [location.pathname]);

  // Handle scroll on mount if coming from another page
  React.useEffect(() => {
    if (
      location.state &&
      typeof location.state === "object" &&
      "scrollTo" in location.state
    ) {
      const id = location.state.scrollTo as string;
      const element = document.getElementById(id);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: "smooth" });
        }, 100);
      }
      // Clear state
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate]);

  const navItems = [
    { name: "About", id: "about" },
    { name: "Experience", id: "experience" },
    { name: "Projects", id: "projects" },
    { name: "Leadership", id: "leadership" },
    { name: "Skills", id: "skills" },
    { name: "Notes & Interests", id: "notes" },
  ];

  return (
    <header className="lg:sticky lg:top-0 lg:flex lg:max-h-dvh lg:w-1/2 lg:flex-col lg:justify-between lg:py-24">
      <div>
        <motion.h1
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="pr-16 text-4xl font-bold tracking-tight text-[rgb(var(--text-primary))] sm:text-5xl lg:pr-0"
        >
          <a href="/">Bhabishya Shrestha</a>
        </motion.h1>
        <motion.h2
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-3 text-lg font-medium tracking-tight text-[rgb(var(--text-primary))] sm:text-xl"
        >
          Site Reliability &amp; AI Engineer
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-4 max-w-xs leading-normal text-[rgb(var(--text-secondary))]"
        >
          I build reliable systems and agentic tools, and I like finding out why
          they break.
        </motion.p>

        <motion.ul
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="mt-5 space-y-1.5 text-xs text-[rgb(var(--text-secondary))]"
          aria-label="Current focus"
        >
          <li>SRE &amp; GenAI Lead at Visa</li>
          <li>MS in AI at UT Austin</li>
          <li>
            <button
              type="button"
              onClick={(e) => handleNavClick(e, "projects")}
              className="text-left transition-colors hover:text-[rgb(var(--accent))]"
            >
              Building: Homelab &amp; MCP Control Plane
            </button>
          </li>
        </motion.ul>

        <nav className="nav hidden lg:block" aria-label="In-page jump links">
          <ul className="mt-10 w-max">
            {navItems.map((item, index) => {
              const isActive =
                (location.pathname === "/notes" && item.id === "notes") ||
                (location.pathname === "/" && activeSection === item.id);

              return (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
                >
                  <button
                    onClick={(e) => handleNavClick(e, item.id)}
                    aria-current={isActive ? "true" : undefined}
                    className={`group flex items-center py-3 ${
                      isActive ? "text-[rgb(var(--text-primary))]" : ""
                    }`}
                  >
                    <span
                      className={`nav-indicator mr-4 h-px transition-all group-hover:w-16 group-hover:bg-[rgb(var(--text-primary))] group-focus-visible:w-16 group-focus-visible:bg-[rgb(var(--text-primary))] motion-reduce:transition-none ${
                        isActive
                          ? "w-16 bg-[rgb(var(--text-primary))]"
                          : "w-8 bg-[rgb(var(--text-secondary))]"
                      }`}
                    ></span>
                    <span
                      className={`nav-text text-xs font-bold uppercase tracking-widest transition-colors group-hover:text-[rgb(var(--text-primary))] group-focus-visible:text-[rgb(var(--text-primary))] ${
                        isActive
                          ? "text-[rgb(var(--text-primary))]"
                          : "text-[rgb(var(--text-secondary))]"
                      }`}
                    >
                      {item.name}
                    </span>
                  </button>
                </motion.li>
              );
            })}
          </ul>
        </nav>

        {/* Mobile Navigation */}
        <nav className="mt-8 block lg:hidden">
          <ul className="flex flex-wrap gap-3">
            {navItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={(e) => handleNavClick(e, item.id)}
                  className="rounded-full border border-[rgb(var(--border))] bg-[rgb(var(--bg-secondary))]/50 px-4 py-2 text-sm font-medium text-[rgb(var(--text-secondary))] transition-colors hover:bg-[rgb(var(--bg-secondary))] hover:text-[rgb(var(--text-primary))]"
                >
                  {item.name}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <motion.ul
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.8 }}
        className="ml-1 mt-8 flex items-center gap-5 lg:mt-0"
        aria-label="Social media"
      >
        <li className="mr-5 text-xs">
          <a
            className="block hover:text-[rgb(var(--text-primary))] text-[rgb(var(--text-secondary))]"
            href="https://github.com/bhabishya-shrestha"
            target="_blank"
            rel="noreferrer"
          >
            <span className="sr-only">GitHub</span>
            <Github className="h-6 w-6" />
          </a>
        </li>
        <li className="mr-5 text-xs">
          <a
            className="block hover:text-[rgb(var(--text-primary))] text-[rgb(var(--text-secondary))]"
            href="https://linkedin.com/in/shrestha-bhabishya"
            target="_blank"
            rel="noreferrer"
          >
            <span className="sr-only">LinkedIn</span>
            <Linkedin className="h-6 w-6" />
          </a>
        </li>
        <li className="mr-5 text-xs">
          <a
            className="block hover:text-[rgb(var(--text-primary))] text-[rgb(var(--text-secondary))]"
            href="mailto:bhabishya.k.shrestha@gmail.com"
            target="_blank"
            rel="noreferrer"
          >
            <span className="sr-only">Email</span>
            <Mail className="h-6 w-6" />
          </a>
        </li>
        <li className="mr-5 text-xs">
          <a
            className="block hover:text-[rgb(var(--text-primary))] text-[rgb(var(--text-secondary))]"
            href="/assets/Bhabishya_Shrestha_Resume.pdf"
            target="_blank"
            rel="noreferrer"
          >
            <span className="sr-only">Resume</span>
            <FileText className="h-6 w-6" />
          </a>
        </li>
      </motion.ul>
    </header>
  );
}
