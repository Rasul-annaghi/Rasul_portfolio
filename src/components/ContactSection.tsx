import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, CheckCircle2, Github, Linkedin, Mail } from 'lucide-react';
import type { ContactFormInput, SiteProfile } from '../types/portfolio';
import { isSafeExternalUrl, validateContactForm } from '../utils/portfolioLogic';
import { MagneticButton } from './MagneticButton';
import { SectionHeader } from './SectionHeader';

interface ContactSectionProps {
  profile: SiteProfile;
  allowFinePointerEffects: boolean;
  reducedMotion: boolean;
  onSubmitMessage: (input: ContactFormInput) => Promise<void>;
}

export function ContactSection({
  profile,
  allowFinePointerEffects,
  reducedMotion,
  onSubmitMessage,
}: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const headline = profile.contactHeadline.trim() || 'Let’s build something together.';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    setSubmitted(false);

    const validation = validateContactForm({ name, email, message });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await onSubmitMessage({ name, email, message });
      setName('');
      setEmail('');
      setMessage('');
      setSubmitted(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? 'Could not deliver your message right now. Please email directly.'
          : 'Could not deliver your message right now.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="py-20 sm:py-28 bg-[#F3F2EC]/60 bg-pattern-diagonal"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <SectionHeader
              sectionNumber="08"
              eyebrow="Contact"
              title={headline}
              headingId="contact-heading"
              layout="stacked"
              surface="subtle"
              reducedMotion={reducedMotion}
            />

            <div className="mt-8 pt-8 border-t border-[#E5E3DA] space-y-5">
              {profile.email.trim() && (
                <div>
                  <span className="section-eyebrow block mb-2">Direct email</span>
                  <a
                    href={`mailto:${profile.email.trim()}`}
                    className="inline-flex items-center gap-2 text-base sm:text-lg font-medium text-[#111111] hover:text-[#1D4ED8] border-b-2 border-[#1D4ED8]/40 hover:border-[#1D4ED8] pb-0.5 transition-colors break-all"
                  >
                    <span>{profile.email.trim()}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0 text-[#1D4ED8]" aria-hidden="true" />
                  </a>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-5 pt-2">
                {isSafeExternalUrl(profile.githubUrl) && (
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#111111] hover:text-[#1D4ED8] transition-colors"
                  >
                    <Github className="w-4 h-4" aria-hidden="true" />
                    <span>GitHub</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}

                {isSafeExternalUrl(profile.linkedinUrl) && (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#111111] hover:text-[#1D4ED8] transition-colors"
                  >
                    <Linkedin className="w-4 h-4" aria-hidden="true" />
                    <span>LinkedIn</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}

                {profile.email.trim() && (
                  <a
                    href={`mailto:${profile.email.trim()}`}
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#111111] hover:text-[#1D4ED8] transition-colors"
                  >
                    <Mail className="w-4 h-4" aria-hidden="true" />
                    <span>Email</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <form
              onSubmit={handleSubmit}
              noValidate
              className="bg-white border border-[#E5E3DA] rounded-xl p-6 sm:p-8 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-sm font-medium text-[#111111] mb-1.5"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF7] border border-[#CFCCC0] rounded-lg text-[#111111] placeholder:text-[#6B6B65] focus:bg-white focus:border-[#1D4ED8] transition-colors"
                  />
                  {errors.name && (
                    <p id="contact-name-error" role="alert" className="mt-1.5 text-xs text-[#991B1B]">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-medium text-[#111111] mb-1.5"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF7] border border-[#CFCCC0] rounded-lg text-[#111111] placeholder:text-[#6B6B65] focus:bg-white focus:border-[#1D4ED8] transition-colors"
                  />
                  {errors.email && (
                    <p id="contact-email-error" role="alert" className="mt-1.5 text-xs text-[#991B1B]">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-medium text-[#111111] mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                  }}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  placeholder="Share a brief note about your project, role, or question."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF7] border border-[#CFCCC0] rounded-lg text-[#111111] placeholder:text-[#6B6B65] focus:bg-white focus:border-[#1D4ED8] transition-colors resize-y"
                />
                {errors.message && (
                  <p id="contact-message-error" role="alert" className="mt-1.5 text-xs text-[#991B1B]">
                    {errors.message}
                  </p>
                )}
              </div>

              {submitError && (
                <p role="alert" className="text-sm text-[#991B1B]">
                  {submitError}
                </p>
              )}

              {submitted && (
                <div
                  role="status"
                  className="flex items-center gap-2 text-sm text-[#14532D] bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg px-4 py-3"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Message sent. Thank you for reaching out.</span>
                </div>
              )}

              <div className="pt-1">
                <MagneticButton enabled={allowFinePointerEffects} maxOffset={7}>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center px-6 py-3 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    {submitting ? 'Sending...' : 'Send message'}
                  </button>
                </MagneticButton>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
