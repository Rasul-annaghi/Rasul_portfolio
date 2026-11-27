import type { SiteProfile } from '../types/portfolio';
import { isSafeExternalUrl } from '../utils/portfolioLogic';

interface FooterProps {
  profile: SiteProfile;
}

export function Footer({ profile }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#E5E3DA] bg-[#FAFAF7]">
      <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[#6B6B65]">
        <p>
          © {year} {profile.name} · {profile.location}
        </p>

        <div className="flex flex-wrap items-center gap-6">
          <a
            href={`mailto:${profile.email}`}
            className="hover:text-[#111111] transition-colors"
          >
            Email
          </a>
          {isSafeExternalUrl(profile.githubUrl) && (
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#111111] transition-colors"
            >
              GitHub
            </a>
          )}
          {isSafeExternalUrl(profile.linkedinUrl) && (
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#111111] transition-colors"
            >
              LinkedIn
            </a>
          )}
          <a href="#top" className="hover:text-[#111111] transition-colors">
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
