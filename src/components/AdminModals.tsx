import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { Trash2, Upload, X } from 'lucide-react';
import {
  BLUEPRINT_LIMITS,
  type AchievementItem,
  type CertificateItem,
  type ContactMessageItem,
  type ExperienceItem,
  type ProjectItem,
  type SiteProfile,
  type SkillGroupItem,
} from '../types/portfolio';
import { isValidRelativeOrHttpsUrl } from '../utils/portfolioLogic';

interface ModalShellProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

function ModalShell({ title, onClose, children }: ModalShellProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#111111]/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FAFAF7] border border-[#E5E3DA] rounded-2xl shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-[#FAFAF7]/95 backdrop-blur-sm border-b border-[#E5E3DA]">
          <h2
            id="admin-modal-title"
            className="font-display text-2xl font-normal tracking-tight text-[#111111]"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E5E3DA] bg-white text-[#111111] hover:border-[#111111]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 text-sm bg-white border border-[#CFCCC0] rounded-lg text-[#111111] placeholder:text-[#6B6B65] focus:border-[#1D4ED8] transition-colors';

interface ImageUploadFieldProps {
  label: string;
  imageUrl: string;
  onChangeUrl: (url: string) => void;
  onUploadFile: (file: File) => Promise<string>;
}

function ImageUploadField({
  label,
  imageUrl,
  onChangeUrl,
  onUploadFile,
}: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const downloadUrl = await onUploadFile(file);
      onChangeUrl(downloadUrl);
    } catch (error) {
      setUploadError(
        error instanceof Error
          ? error.message
          : 'Upload failed. Ensure Firebase Storage is enabled, or paste an image URL below.'
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-[#111111]">{label}</label>
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={imageUrl}
          onChange={(e) => onChangeUrl(e.target.value)}
          maxLength={BLUEPRINT_LIMITS.project.imageUrl}
          placeholder="https://... or /src/assets/images/..."
          className={`${INPUT_CLASS} flex-1`}
        />
        <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#111111] bg-white border border-[#CFCCC0] hover:border-[#111111] rounded-lg cursor-pointer transition-colors whitespace-nowrap shrink-0">
          <Upload className="w-4 h-4" aria-hidden="true" />
          <span>{uploading ? 'Uploading...' : 'Upload image'}</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={uploading}
            className="sr-only"
          />
        </label>
      </div>
      {uploadError && (
        <p role="alert" className="text-xs text-[#991B1B]">
          {uploadError}
        </p>
      )}
    </div>
  );
}

/* 1. Profile (Hero & About) Editor */
interface ProfileEditorModalProps {
  profile: SiteProfile;
  onSave: (data: Omit<SiteProfile, 'id'>) => Promise<void>;
  onUploadPhoto: (file: File) => Promise<string>;
  onClose: () => void;
}

export function ProfileEditorModal({
  profile,
  onSave,
  onUploadPhoto,
  onClose,
}: ProfileEditorModalProps) {
  const [form, setForm] = useState<Omit<SiteProfile, 'id'>>({
    name: profile.name,
    role: profile.role,
    heroIntro: profile.heroIntro,
    aboutBio: profile.aboutBio,
    location: profile.location,
    university: profile.university,
    focus: profile.focus,
    longTermInterest: profile.longTermInterest,
    languages: profile.languages,
    contactHeadline: profile.contactHeadline,
    photoUrl: profile.photoUrl,
    cvUrl: profile.cvUrl,
    email: profile.email,
    githubUrl: profile.githubUrl,
    githubUsername: profile.githubUsername,
    featuredRepoNames: profile.featuredRepoNames,
    linkedinUrl: profile.linkedinUrl,
  });
  const [featuredReposText, setFeaturedReposText] = useState(
    (profile.featuredRepoNames ?? []).join(', ')
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.role.trim() || !form.heroIntro.trim() || !form.aboutBio.trim()) {
      setError('Name, role, hero intro, and biography are required.');
      return;
    }
    if (!isValidRelativeOrHttpsUrl(form.photoUrl)) {
      setError('Portrait photo URL must start with "/" or "https://" (or be left blank).');
      return;
    }
    if (!isValidRelativeOrHttpsUrl(form.cvUrl)) {
      setError('CV URL must start with "/" or "https://" (or be left blank).');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const featuredRepoNames = featuredReposText
        .split(/[,\n]/)
        .map((s) => s.trim())
        .filter(Boolean);
      await onSave({
        ...form,
        featuredRepoNames,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalShell title="Edit hero, about & links" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-name" className="block text-sm font-medium mb-1">
              Name
            </label>
            <input
              id="prof-name"
              type="text"
              required
              maxLength={BLUEPRINT_LIMITS.profile.name}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="prof-email" className="block text-sm font-medium mb-1">
              Public contact email
            </label>
            <input
              id="prof-email"
              type="email"
              required
              maxLength={BLUEPRINT_LIMITS.profile.email}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label htmlFor="prof-role" className="block text-sm font-medium mb-1">
            One-line role
          </label>
          <input
            id="prof-role"
            type="text"
            required
            maxLength={BLUEPRINT_LIMITS.profile.role}
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="prof-intro" className="block text-sm font-medium mb-1">
            Hero introduction
          </label>
          <textarea
            id="prof-intro"
            rows={3}
            required
            maxLength={BLUEPRINT_LIMITS.profile.heroIntro}
            value={form.heroIntro}
            onChange={(e) => setForm({ ...form, heroIntro: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>

        <ImageUploadField
          label="Portrait photo URL (/images/... or https://...)"
          imageUrl={form.photoUrl}
          onChangeUrl={(url) => setForm({ ...form, photoUrl: url })}
          onUploadFile={onUploadPhoto}
        />

        <div>
          <label htmlFor="prof-cv-url" className="block text-sm font-medium mb-1">
            CV / Resume file path or HTTPS URL
          </label>
          <input
            id="prof-cv-url"
            type="text"
            maxLength={BLUEPRINT_LIMITS.profile.cvUrl}
            placeholder="/Rasul_Annaghi_CV.pdf or https://..."
            value={form.cvUrl}
            onChange={(e) => setForm({ ...form, cvUrl: e.target.value })}
            className={INPUT_CLASS}
          />
          <p className="mt-1 text-xs text-[#6B6B65]">
            Must start with &quot;/&quot; or &quot;https://&quot;. Leave blank while CV upload is pending.
          </p>
        </div>

        <div>
          <label htmlFor="prof-bio" className="block text-sm font-medium mb-1">
            About biography (blank line creates a new paragraph)
          </label>
          <textarea
            id="prof-bio"
            rows={5}
            required
            maxLength={BLUEPRINT_LIMITS.profile.aboutBio}
            value={form.aboutBio}
            onChange={(e) => setForm({ ...form, aboutBio: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-university" className="block text-sm font-medium mb-1">
              Education / University
            </label>
            <input
              id="prof-university"
              type="text"
              required
              maxLength={BLUEPRINT_LIMITS.profile.university}
              value={form.university}
              onChange={(e) => setForm({ ...form, university: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="prof-location" className="block text-sm font-medium mb-1">
              Location
            </label>
            <input
              id="prof-location"
              type="text"
              required
              maxLength={BLUEPRINT_LIMITS.profile.location}
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="prof-languages" className="block text-sm font-medium mb-1">
              Languages
            </label>
            <input
              id="prof-languages"
              type="text"
              maxLength={BLUEPRINT_LIMITS.profile.languages}
              placeholder="Azerbaijani, English, Turkish"
              value={form.languages}
              onChange={(e) => setForm({ ...form, languages: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="prof-focus" className="block text-sm font-medium mb-1">
              Focus
            </label>
            <input
              id="prof-focus"
              type="text"
              required
              maxLength={BLUEPRINT_LIMITS.profile.focus}
              value={form.focus}
              onChange={(e) => setForm({ ...form, focus: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="prof-longterm" className="block text-sm font-medium mb-1">
              Long-term direction
            </label>
            <input
              id="prof-longterm"
              type="text"
              required
              maxLength={BLUEPRINT_LIMITS.profile.longTermInterest}
              value={form.longTermInterest}
              onChange={(e) => setForm({ ...form, longTermInterest: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="prof-contact-headline" className="block text-sm font-medium mb-1">
              Contact section headline
            </label>
            <input
              id="prof-contact-headline"
              type="text"
              maxLength={BLUEPRINT_LIMITS.profile.contactHeadline}
              placeholder="Let’s build something together."
              value={form.contactHeadline}
              onChange={(e) => setForm({ ...form, contactHeadline: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-github" className="block text-sm font-medium mb-1">
              GitHub URL
            </label>
            <input
              id="prof-github"
              type="url"
              maxLength={BLUEPRINT_LIMITS.profile.url}
              placeholder="https://github.com/username"
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="prof-linkedin" className="block text-sm font-medium mb-1">
              LinkedIn URL
            </label>
            <input
              id="prof-linkedin"
              type="url"
              maxLength={BLUEPRINT_LIMITS.profile.url}
              placeholder="https://linkedin.com/in/username"
              value={form.linkedinUrl}
              onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#E5E3DA] space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-github-username" className="block text-sm font-medium mb-1">
                GitHub username (Live Activity)
              </label>
              <input
                id="prof-github-username"
                type="text"
                maxLength={BLUEPRINT_LIMITS.profile.githubUsername}
                placeholder="Rasul-annaghi"
                value={form.githubUsername}
                onChange={(e) => setForm({ ...form, githubUsername: e.target.value })}
                className={INPUT_CLASS}
              />
              <p className="mt-1 text-xs text-[#6B6B65]">
                Drives the contribution heatmap, recent commits, and repo cards.
              </p>
            </div>
            <div>
              <label htmlFor="prof-featured-repos" className="block text-sm font-medium mb-1">
                Featured repo names (optional)
              </label>
              <input
                id="prof-featured-repos"
                type="text"
                placeholder="repo-one, repo-two, repo-three"
                value={featuredReposText}
                onChange={(e) => setFeaturedReposText(e.target.value)}
                className={INPUT_CLASS}
              />
              <p className="mt-1 text-xs text-[#6B6B65]">
                Comma-separated repo names (up to 3 shown). Leave blank for latest updated repos.
              </p>
            </div>
          </div>
        </div>

        {error && (
          <p role="alert" className="text-sm text-[#991B1B]">
            {error}
          </p>
        )}

        <div className="pt-4 border-t border-[#E5E3DA] flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-[#111111] bg-white border border-[#CFCCC0] rounded-lg hover:border-[#111111]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* 2. Project Editor */
interface ProjectEditorModalProps {
  initial: ProjectItem | null;
  nextOrder: number;
  onSave: (data: Omit<ProjectItem, 'id'>, id?: string) => Promise<void>;
  onUploadImage: (file: File) => Promise<string>;
  onClose: () => void;
}

export function ProjectEditorModal({
  initial,
  nextOrder,
  onSave,
  onUploadImage,
  onClose,
}: ProjectEditorModalProps) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [role, setRole] = useState(initial?.role ?? '');
  const [year, setYear] = useState(initial?.year ?? String(new Date().getFullYear()));
  const [summary, setSummary] = useState(initial?.summary ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? '');
  const [tagsText, setTagsText] = useState((initial?.tags ?? []).join(', '));
  const [highlightsText, setHighlightsText] = useState((initial?.highlights ?? []).join('\n'));
  const [liveUrl, setLiveUrl] = useState(initial?.liveUrl ?? '');
  const [githubUrl, setGithubUrl] = useState(initial?.githubUrl ?? '');
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !summary.trim() || !description.trim() || !role.trim() || !year.trim()) {
      setError('Title, role, year, summary, and full description are required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave(
        {
          title,
          role,
          year,
          summary,
          description,
          imageUrl,
          tags: tagsText
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
          highlights: highlightsText
            .split('\n')
            .map((h) => h.trim())
            .filter(Boolean),
          liveUrl,
          githubUrl,
          featured,
          order: initial?.order ?? nextOrder,
        },
        initial?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalShell title={initial ? 'Edit project' : 'Add project'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="proj-title" className="block text-sm font-medium mb-1">
            Project title
          </label>
          <input
            id="proj-title"
            type="text"
            required
            maxLength={BLUEPRINT_LIMITS.project.title}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="proj-role" className="block text-sm font-medium mb-1">
              Role
            </label>
            <input
              id="proj-role"
              type="text"
              required
              maxLength={BLUEPRINT_LIMITS.project.role}
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="proj-year" className="block text-sm font-medium mb-1">
              Year
            </label>
            <input
              id="proj-year"
              type="text"
              required
              maxLength={BLUEPRINT_LIMITS.project.year}
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <ImageUploadField
          label="Cover image"
          imageUrl={imageUrl}
          onChangeUrl={setImageUrl}
          onUploadFile={onUploadImage}
        />

        <div>
          <label htmlFor="proj-summary" className="block text-sm font-medium mb-1">
            Card summary
          </label>
          <textarea
            id="proj-summary"
            rows={2}
            required
            maxLength={BLUEPRINT_LIMITS.project.summary}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="proj-description" className="block text-sm font-medium mb-1">
            Detailed overview (shown when card opens)
          </label>
          <textarea
            id="proj-description"
            rows={4}
            required
            maxLength={BLUEPRINT_LIMITS.project.description}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="proj-tags" className="block text-sm font-medium mb-1">
            Tags (comma separated, up to 10)
          </label>
          <input
            id="proj-tags"
            type="text"
            placeholder="React, PostgreSQL, Supabase"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="proj-highlights" className="block text-sm font-medium mb-1">
            Key highlights (one per line, up to 8)
          </label>
          <textarea
            id="proj-highlights"
            rows={3}
            value={highlightsText}
            onChange={(e) => setHighlightsText(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="proj-live" className="block text-sm font-medium mb-1">
              Live URL
            </label>
            <input
              id="proj-live"
              type="url"
              maxLength={BLUEPRINT_LIMITS.project.url}
              placeholder="https://..."
              value={liveUrl}
              onChange={(e) => setLiveUrl(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="proj-github" className="block text-sm font-medium mb-1">
              GitHub URL
            </label>
            <input
              id="proj-github"
              type="url"
              maxLength={BLUEPRINT_LIMITS.project.url}
              placeholder="https://github.com/..."
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-sm text-[#4B4B47] cursor-pointer">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="w-4 h-4 rounded border-[#CFCCC0] text-[#1D4ED8]"
          />
          Featured project (spans full width at the top of Projects)
        </label>

        {error && (
          <p role="alert" className="text-sm text-[#991B1B]">
            {error}
          </p>
        )}

        <div className="pt-4 border-t border-[#E5E3DA] flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-[#111111] bg-white border border-[#CFCCC0] rounded-lg hover:border-[#111111]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save project'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* 3. Certificate Editor */
interface CertificateEditorModalProps {
  initial: CertificateItem | null;
  nextOrder: number;
  onSave: (data: Omit<CertificateItem, 'id'>, id?: string) => Promise<void>;
  onUploadImage: (file: File) => Promise<string>;
  onClose: () => void;
}

export function CertificateEditorModal({
  initial,
  nextOrder,
  onSave,
  onUploadImage,
  onClose,
}: CertificateEditorModalProps) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [issuer, setIssuer] = useState(initial?.issuer ?? '');
  const [category, setCategory] = useState(initial?.category ?? 'Backend');
  const [date, setDate] = useState(initial?.date ?? '');
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? '');
  const [credentialUrl, setCredentialUrl] = useState(initial?.credentialUrl ?? '');
  const [isPlaceholder, setIsPlaceholder] = useState(initial?.isPlaceholder ?? false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !issuer.trim() || !category.trim() || !date.trim()) {
      setError('Title, issuer, category, and date are required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave(
        {
          title,
          issuer,
          category,
          date,
          imageUrl,
          credentialUrl,
          isPlaceholder,
          order: initial?.order ?? nextOrder,
        },
        initial?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save certificate.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalShell title={initial ? 'Edit certificate' : 'Add certificate'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="cert-title" className="block text-sm font-medium mb-1">
            Certificate title
          </label>
          <input
            id="cert-title"
            type="text"
            required
            maxLength={BLUEPRINT_LIMITS.certificate.title}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="cert-issuer" className="block text-sm font-medium mb-1">
              Issuer
            </label>
            <input
              id="cert-issuer"
              type="text"
              required
              maxLength={BLUEPRINT_LIMITS.certificate.issuer}
              value={issuer}
              onChange={(e) => setIssuer(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="cert-category" className="block text-sm font-medium mb-1">
              Category
            </label>
            <input
              id="cert-category"
              type="text"
              required
              maxLength={BLUEPRINT_LIMITS.certificate.category}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="cert-date" className="block text-sm font-medium mb-1">
              Date
            </label>
            <input
              id="cert-date"
              type="text"
              required
              maxLength={BLUEPRINT_LIMITS.certificate.date}
              placeholder="e.g. Oct 2026"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <ImageUploadField
          label="Certificate image"
          imageUrl={imageUrl}
          onChangeUrl={setImageUrl}
          onUploadFile={onUploadImage}
        />

        <div>
          <label htmlFor="cert-url" className="block text-sm font-medium mb-1">
            Credential verification URL
          </label>
          <input
            id="cert-url"
            type="url"
            maxLength={BLUEPRINT_LIMITS.certificate.url}
            placeholder="https://..."
            value={credentialUrl}
            onChange={(e) => setCredentialUrl(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <label className="flex items-center gap-2.5 text-sm text-[#4B4B47] cursor-pointer">
          <input
            type="checkbox"
            checked={isPlaceholder}
            onChange={(e) => setIsPlaceholder(e.target.checked)}
            className="w-4 h-4 rounded border-[#CFCCC0] text-[#1D4ED8]"
          />
          Mark as placeholder entry
        </label>

        {error && (
          <p role="alert" className="text-sm text-[#991B1B]">
            {error}
          </p>
        )}

        <div className="pt-4 border-t border-[#E5E3DA] flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-[#111111] bg-white border border-[#CFCCC0] rounded-lg hover:border-[#111111]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save certificate'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* 4. Achievement Editor */
interface AchievementEditorModalProps {
  initial: AchievementItem | null;
  nextOrder: number;
  onSave: (data: Omit<AchievementItem, 'id'>, id?: string) => Promise<void>;
  onClose: () => void;
}

export function AchievementEditorModal({
  initial,
  nextOrder,
  onSave,
  onClose,
}: AchievementEditorModalProps) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [organization, setOrganization] = useState(initial?.organization ?? '');
  const [date, setDate] = useState(initial?.date ?? '');
  const [result, setResult] = useState(initial?.result ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [isPlaceholder, setIsPlaceholder] = useState(initial?.isPlaceholder ?? false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !organization.trim() || !date.trim() || !description.trim()) {
      setError('Title, organization, date, and description are required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave(
        {
          title,
          organization,
          date,
          result,
          description,
          isPlaceholder,
          order: initial?.order ?? nextOrder,
        },
        initial?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save achievement.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalShell title={initial ? 'Edit achievement' : 'Add achievement'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="ach-title" className="block text-sm font-medium mb-1">
            Title
          </label>
          <input
            id="ach-title"
            type="text"
            required
            maxLength={BLUEPRINT_LIMITS.achievement.title}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="ach-org" className="block text-sm font-medium mb-1">
              Event or organization
            </label>
            <input
              id="ach-org"
              type="text"
              required
              maxLength={BLUEPRINT_LIMITS.achievement.organization}
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="ach-date" className="block text-sm font-medium mb-1">
              Date
            </label>
            <input
              id="ach-date"
              type="text"
              required
              maxLength={BLUEPRINT_LIMITS.achievement.date}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="ach-result" className="block text-sm font-medium mb-1">
              Result badge (optional)
            </label>
            <input
              id="ach-result"
              type="text"
              maxLength={BLUEPRINT_LIMITS.achievement.result}
              placeholder="e.g. 5th Place"
              value={result}
              onChange={(e) => setResult(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label htmlFor="ach-desc" className="block text-sm font-medium mb-1">
            Description
          </label>
          <textarea
            id="ach-desc"
            rows={4}
            required
            maxLength={BLUEPRINT_LIMITS.achievement.description}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <label className="flex items-center gap-2.5 text-sm text-[#4B4B47] cursor-pointer">
          <input
            type="checkbox"
            checked={isPlaceholder}
            onChange={(e) => setIsPlaceholder(e.target.checked)}
            className="w-4 h-4 rounded border-[#CFCCC0] text-[#1D4ED8]"
          />
          Mark as placeholder entry
        </label>

        {error && (
          <p role="alert" className="text-sm text-[#991B1B]">
            {error}
          </p>
        )}

        <div className="pt-4 border-t border-[#E5E3DA] flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-[#111111] bg-white border border-[#CFCCC0] rounded-lg hover:border-[#111111]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save achievement'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* 5. Experience Editor */
interface ExperienceEditorModalProps {
  initial: ExperienceItem | null;
  nextOrder: number;
  onSave: (data: Omit<ExperienceItem, 'id'>, id?: string) => Promise<void>;
  onClose: () => void;
}

export function ExperienceEditorModal({
  initial,
  nextOrder,
  onSave,
  onClose,
}: ExperienceEditorModalProps) {
  const [role, setRole] = useState(initial?.role ?? '');
  const [organization, setOrganization] = useState(initial?.organization ?? '');
  const [period, setPeriod] = useState(initial?.period ?? '');
  const [location, setLocation] = useState(initial?.location ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [bulletsText, setBulletsText] = useState((initial?.bullets ?? []).join('\n'));
  const [isPlaceholder, setIsPlaceholder] = useState(initial?.isPlaceholder ?? false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const bullets = bulletsText
      .split('\n')
      .map((b) => b.trim())
      .filter(Boolean);
    if (!role.trim() || !organization.trim() || !period.trim() || (!description.trim() && bullets.length === 0)) {
      setError('Role, organization, dates, and either a description or at least one bullet point are required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave(
        {
          role,
          organization,
          period,
          location,
          description,
          bullets,
          isPlaceholder,
          order: initial?.order ?? nextOrder,
        },
        initial?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save experience.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalShell title={initial ? 'Edit experience' : 'Add experience'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="exp-role" className="block text-sm font-medium mb-1">
              Role
            </label>
            <input
              id="exp-role"
              type="text"
              required
              maxLength={BLUEPRINT_LIMITS.experience.role}
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="exp-org" className="block text-sm font-medium mb-1">
              Organization
            </label>
            <input
              id="exp-org"
              type="text"
              required
              maxLength={BLUEPRINT_LIMITS.experience.organization}
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="exp-period" className="block text-sm font-medium mb-1">
              Period
            </label>
            <input
              id="exp-period"
              type="text"
              required
              maxLength={BLUEPRINT_LIMITS.experience.period}
              placeholder="e.g. Jun 2026"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="exp-loc" className="block text-sm font-medium mb-1">
              Location
            </label>
            <input
              id="exp-loc"
              type="text"
              maxLength={BLUEPRINT_LIMITS.experience.location}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label htmlFor="exp-bullets" className="block text-sm font-medium mb-1">
            Bullet points (one per line, up to 8)
          </label>
          <textarea
            id="exp-bullets"
            rows={4}
            placeholder="Describe key responsibilities or outcomes, one per line."
            value={bulletsText}
            onChange={(e) => setBulletsText(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="exp-desc" className="block text-sm font-medium mb-1">
            Summary paragraph (optional if bullets are provided)
          </label>
          <textarea
            id="exp-desc"
            rows={3}
            maxLength={BLUEPRINT_LIMITS.experience.description}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <label className="flex items-center gap-2.5 text-sm text-[#4B4B47] cursor-pointer">
          <input
            type="checkbox"
            checked={isPlaceholder}
            onChange={(e) => setIsPlaceholder(e.target.checked)}
            className="w-4 h-4 rounded border-[#CFCCC0] text-[#1D4ED8]"
          />
          Mark as placeholder entry
        </label>

        {error && (
          <p role="alert" className="text-sm text-[#991B1B]">
            {error}
          </p>
        )}

        <div className="pt-4 border-t border-[#E5E3DA] flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-[#111111] bg-white border border-[#CFCCC0] rounded-lg hover:border-[#111111]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save experience'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* 6. Skill Group Editor */
interface SkillGroupEditorModalProps {
  initial: SkillGroupItem | null;
  nextOrder: number;
  onSave: (data: Omit<SkillGroupItem, 'id'>, id?: string) => Promise<void>;
  onClose: () => void;
}

export function SkillGroupEditorModal({
  initial,
  nextOrder,
  onSave,
  onClose,
}: SkillGroupEditorModalProps) {
  const [category, setCategory] = useState<string>(initial?.category ?? '');
  const [itemsText, setItemsText] = useState((initial?.items ?? []).join('\n'));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const items = itemsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!category.trim()) {
      setError('Category name is required.');
      return;
    }
    if (items.length === 0) {
      setError('Add at least one skill item.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave(
        {
          category: category.trim(),
          items,
          order: initial?.order ?? nextOrder,
        },
        initial?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save skill group.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalShell title={initial ? `Edit ${initial.category} skills` : 'Add skill group'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="skill-category" className="block text-sm font-medium mb-1">
            Category name
          </label>
          <input
            id="skill-category"
            type="text"
            required
            maxLength={BLUEPRINT_LIMITS.skillGroup.category}
            placeholder="e.g. Languages, Frontend, Backend & Data, Tools"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="skill-items" className="block text-sm font-medium mb-1">
            Skills (one per line, up to 20)
          </label>
          <textarea
            id="skill-items"
            rows={7}
            required
            value={itemsText}
            onChange={(e) => setItemsText(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        {error && (
          <p role="alert" className="text-sm text-[#991B1B]">
            {error}
          </p>
        )}

        <div className="pt-4 border-t border-[#E5E3DA] flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-[#111111] bg-white border border-[#CFCCC0] rounded-lg hover:border-[#111111]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save skills'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* 7. Contact Messages Inbox */
interface ContactInboxModalProps {
  messages: ContactMessageItem[];
  onToggleRead: (msg: ContactMessageItem) => Promise<void>;
  onDelete: (msg: ContactMessageItem) => Promise<void>;
  onClose: () => void;
}

export function ContactInboxModal({
  messages,
  onToggleRead,
  onDelete,
  onClose,
}: ContactInboxModalProps) {
  return (
    <ModalShell title="Contact messages" onClose={onClose}>
      {messages.length === 0 ? (
        <p className="text-sm text-[#6B6B65] py-8 text-center">
          No messages received yet.
        </p>
      ) : (
        <ul className="divide-y divide-[#E5E3DA]">
          {messages.map((msg) => (
            <li key={msg.id} className="py-5 first:pt-1 last:pb-1">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="text-sm">
                  <span className="font-medium text-[#111111]">{msg.name}</span>
                  <span className="mx-2 text-[#6B6B65]" aria-hidden="true">·</span>
                  <a
                    href={`mailto:${msg.email}`}
                    className="text-[#1D4ED8] hover:underline"
                  >
                    {msg.email}
                  </a>
                </div>
                <span className="text-xs text-[#6B6B65] tabular-nums">
                  {new Date(msg.createdAtMs).toLocaleDateString()} ·{' '}
                  {msg.status === 'unread' ? 'Unread' : 'Read'}
                </span>
              </div>

              <p className="text-sm text-[#4B4B47] leading-relaxed whitespace-pre-wrap">
                {msg.message}
              </p>

              <div className="mt-3 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => void onToggleRead(msg)}
                  className="text-xs font-medium text-[#1D4ED8] hover:underline"
                >
                  {msg.status === 'unread' ? 'Mark as read' : 'Mark as unread'}
                </button>
                <button
                  type="button"
                  onClick={() => void onDelete(msg)}
                  aria-label={`Delete message from ${msg.name}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#991B1B] hover:underline"
                >
                  <Trash2 className="w-3 h-3" aria-hidden="true" />
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </ModalShell>
  );
}
