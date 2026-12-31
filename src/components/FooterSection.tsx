"use client";

export function FooterSection() {
  return (
    <footer className="w-full py-8 px-5 md:px-20 flex flex-col md:flex-row justify-between items-start gap-6 bg-surface-container-lowest border-t border-outline-variant">
      <div className="max-w-sm">
        <span className="font-display text-2xl font-bold text-primary block mb-2">
          Kos Buwatik
        </span>
        <p className="font-inter text-on-surface-variant mb-4">
          © 2024 Kos Buwatik. Modern Hospitality.
        </p>
        <div className="flex gap-4">
          <a
            href="https://wa.me/6285172252910"
            className="w-10 h-10 rounded-full bg-surface flex items-center justify-center hover:text-primary transition-all hover:bg-primary/10"
          >
            <span className="material-symbols-outlined">chat</span>
          </a>
          <a
            href="#"
            className="w-10 h-10 rounded-full bg-surface flex items-center justify-center hover:text-primary transition-all hover:bg-primary/10"
          >
            <span className="material-symbols-outlined">explore</span>
          </a>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-8">
        <div>
          <h4 className="font-display text-lg font-semibold text-primary mb-4">
            Links
          </h4>
          <ul className="space-y-2">
            <li>
              <a
                href="#facilities"
                className="font-inter text-on-surface-variant hover:text-primary transition-colors hover:underline underline-offset-4"
              >
                Location Map
              </a>
            </li>
            <li>
              <a
                href="https://wa.me/6285172252910"
                className="font-inter text-on-surface-variant hover:text-primary transition-colors hover:underline underline-offset-4"
              >
                Contact Us
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="font-display text-lg font-semibold text-primary mb-4">
            Socials
          </h4>
          <ul className="space-y-2">
            <li>
              <a
                href="#"
                className="font-inter text-on-surface-variant hover:text-primary transition-colors hover:underline underline-offset-4"
              >
                Instagram
              </a>
            </li>
            <li>
              <a
                href="#"
                className="font-inter text-on-surface-variant hover:text-primary transition-colors hover:underline underline-offset-4"
              >
                LinkedIn
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
