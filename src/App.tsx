import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LayoutGroup, MotionConfig } from 'motion/react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider } from './lib/firebase';
import {
  SEED_ACHIEVEMENTS,
  SEED_CERTIFICATES,
  SEED_EXPERIENCES,
  SEED_PROFILE,
  SEED_PROJECTS,
  SEED_SKILL_GROUPS,
} from './data/seedData';
import { portfolioRepository } from './services/portfolioRepository';
import type {
  AchievementItem,
  CertificateItem,
  ContactMessageItem,
  ExperienceItem,
  ProjectItem,
  SiteProfile,
  SkillGroupItem,
} from './types/portfolio';
import { isAdminEmail, reorderItems } from './utils/portfolioLogic';
import { useMotionCapabilities } from './hooks/useMotionCapabilities';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { CursorProvider } from './context/CursorContext';
import { Preloader } from './components/Preloader';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { CustomCursor } from './components/CustomCursor';
import { Navbar } from './components/Navbar';
import { AdminBar } from './components/AdminBar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ProjectsSection } from './components/ProjectsSection';
import { GitHubActivitySection } from './components/GitHubActivitySection';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { CertificatesSection } from './components/CertificatesSection';
import { CertificateLightbox } from './components/CertificateLightbox';
import { AchievementsSection, ExperienceSection } from './components/TimelineSections';
import { SkillsSection } from './components/SkillsSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ConfirmModal } from './components/ConfirmModal';
import {
  AchievementEditorModal,
  CertificateEditorModal,
  ContactInboxModal,
  ExperienceEditorModal,
  ProfileEditorModal,
  ProjectEditorModal,
  SkillGroupEditorModal,
} from './components/AdminModals';

type DeleteTarget =
  | { kind: 'project'; item: ProjectItem }
  | { kind: 'certificate'; item: CertificateItem }
  | { kind: 'achievement'; item: AchievementItem }
  | { kind: 'experience'; item: ExperienceItem }
  | { kind: 'skillGroup'; item: SkillGroupItem };

export default function App() {
  const { reducedMotion, allowFinePointerEffects } = useMotionCapabilities();
  const [introReady, setIntroReady] = useState(reducedMotion);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Live Firestore states
  const [dbProfile, setDbProfile] = useState<SiteProfile | null | undefined>(undefined);
  const [dbProjects, setDbProjects] = useState<ProjectItem[] | undefined>(undefined);
  const [dbCertificates, setDbCertificates] = useState<CertificateItem[] | undefined>(undefined);
  const [dbAchievements, setDbAchievements] = useState<AchievementItem[] | undefined>(undefined);
  const [dbExperiences, setDbExperiences] = useState<ExperienceItem[] | undefined>(undefined);
  const [dbSkillGroups, setDbSkillGroups] = useState<SkillGroupItem[] | undefined>(undefined);
  const [contactMessages, setContactMessages] = useState<ContactMessageItem[]>([]);

  // Admin state (only active when verified admin is signed in)
  const [editMode, setEditMode] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const hasAutoSeededRef = useRef(false);

  // Modals & lightboxes
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [selectedCertificate, setSelectedCertificate] = useState<CertificateItem | null>(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [editingProject, setEditingProject] = useState<{ open: boolean; item: ProjectItem | null }>({
    open: false,
    item: null,
  });
  const [editingCertificate, setEditingCertificate] = useState<{
    open: boolean;
    item: CertificateItem | null;
  }>({ open: false, item: null });
  const [editingAchievement, setEditingAchievement] = useState<{
    open: boolean;
    item: AchievementItem | null;
  }>({ open: false, item: null });
  const [editingExperience, setEditingExperience] = useState<{
    open: boolean;
    item: ExperienceItem | null;
  }>({ open: false, item: null });
  const [editingSkillGroup, setEditingSkillGroup] = useState<{
    open: boolean;
    item: SkillGroupItem | null;
  }>({ open: false, item: null });
  const [inboxOpen, setInboxOpen] = useState(false);
  const [confirmSeedOpen, setConfirmSeedOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [deleting, setDeleting] = useState(false);

  const isAdmin = isAdminEmail(user?.email, user?.emailVerified);
  const activeEditMode = isAdmin && editMode;

  const anyModalOpen = Boolean(
    selectedProject ||
      selectedCertificate ||
      editingProfile ||
      editingProject.open ||
      editingCertificate.open ||
      editingAchievement.open ||
      editingExperience.open ||
      editingSkillGroup.open ||
      inboxOpen ||
      confirmSeedOpen ||
      deleteTarget
  );

  // Lenis smooth scroll synced with GSAP ScrollTrigger; paused when modals open
  useSmoothScroll({
    disabled: reducedMotion,
    paused: anyModalOpen || !introReady,
  });

  const handlePreloaderComplete = useCallback(() => {
    setIntroReady(true);
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser && isAdminEmail(nextUser.email, nextUser.emailVerified)) {
        setEditMode(true);
        setNotice(null);
      } else {
        setEditMode(false);
        if (nextUser) {
          setNotice(
            'Signed in as a visitor account. Administrator edit controls are restricted to the portfolio owner.'
          );
        }
      }
    });
    return unsub;
  }, []);

  // Public Firestore content listeners
  useEffect(() => {
    const handleSubError = (err: Error) => {
      console.error('Portfolio subscription error:', err.message);
    };

    const unsubs = [
      portfolioRepository.subscribeProfile(setDbProfile, handleSubError),
      portfolioRepository.subscribeProjects(setDbProjects, handleSubError),
      portfolioRepository.subscribeCertificates(setDbCertificates, handleSubError),
      portfolioRepository.subscribeAchievements(setDbAchievements, handleSubError),
      portfolioRepository.subscribeExperiences(setDbExperiences, handleSubError),
      portfolioRepository.subscribeSkillGroups(setDbSkillGroups, handleSubError),
    ];

    return () => {
      for (const unsub of unsubs) unsub();
    };
  }, []);

  // Admin-only listeners & automatic one-time database seed on first admin sign-in
  useEffect(() => {
    if (!authReady || !isAdmin) {
      setContactMessages([]);
      return;
    }

    const unsubInbox = portfolioRepository.subscribeContactMessages(
      setContactMessages,
      (err) => console.error('Inbox subscription error:', err.message)
    );

    if (!hasAutoSeededRef.current) {
      hasAutoSeededRef.current = true;
      setIsSeeding(true);
      void portfolioRepository
        .seedDatabaseIfEmpty()
        .catch((err) => console.error('Initial seed skipped/failed:', err))
        .finally(() => setIsSeeding(false));
    }

    return unsubInbox;
  }, [authReady, isAdmin]);

  // Effective content: always prefers Firestore records; uses initial seed data before first admin seed
  const profile = dbProfile ?? SEED_PROFILE;
  const projects = dbProjects && dbProjects.length > 0 ? dbProjects : SEED_PROJECTS;
  const certificates =
    dbCertificates && dbCertificates.length > 0 ? dbCertificates : SEED_CERTIFICATES;
  const achievements =
    dbAchievements && dbAchievements.length > 0 ? dbAchievements : SEED_ACHIEVEMENTS;
  const experiences =
    dbExperiences && dbExperiences.length > 0 ? dbExperiences : SEED_EXPERIENCES;
  const skillGroups =
    dbSkillGroups && dbSkillGroups.length > 0 ? dbSkillGroups : SEED_SKILL_GROUPS;

  const isInitialLoading = dbProfile === undefined && dbProjects === undefined;

  const unreadMessagesCount = useMemo(
    () => contactMessages.filter((m) => m.status === 'unread').length,
    [contactMessages]
  );

  async function handleSignIn() {
    setAuthBusy(true);
    setNotice(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Sign-in cancelled.';
      if (!msg.includes('popup-closed-by-user')) {
        setNotice('Could not complete Google sign-in. Please try again.');
      }
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleSignOut() {
    setAuthBusy(true);
    try {
      await signOut(auth);
      setEditMode(false);
      setNotice(null);
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleConfirmReplaceSeed() {
    if (!isAdmin) return;
    setIsSeeding(true);
    try {
      await portfolioRepository.replaceDatabaseWithSeed();
      setConfirmSeedOpen(false);
      setNotice('Firestore synced with real portfolio seed data (old placeholders replaced).');
    } catch {
      setNotice(
        'Unable to sync seed data. Confirm the updated firestore.rules have been published in Firebase Console.'
      );
    } finally {
      setIsSeeding(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || !isAdmin) return;
    setDeleting(true);
    try {
      switch (deleteTarget.kind) {
        case 'project':
          await portfolioRepository.deleteProject(deleteTarget.item.id);
          break;
        case 'certificate':
          await portfolioRepository.deleteCertificate(deleteTarget.item.id);
          break;
        case 'achievement':
          await portfolioRepository.deleteAchievement(deleteTarget.item.id);
          break;
        case 'experience':
          await portfolioRepository.deleteExperience(deleteTarget.item.id);
          break;
        case 'skillGroup':
          await portfolioRepository.deleteSkillGroup(deleteTarget.item.id);
          break;
      }
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  const deleteTargetTitle = deleteTarget
    ? deleteTarget.kind === 'experience'
      ? deleteTarget.item.role
      : deleteTarget.kind === 'skillGroup'
        ? deleteTarget.item.category
        : deleteTarget.item.title
    : '';

  return (
    <MotionConfig reducedMotion="user">
      <CursorProvider>
        <LayoutGroup>
          <div className="min-h-screen bg-[#FAFAF7] text-[#111111] flex flex-col">
            <Preloader
              name={profile.name}
              reducedMotion={reducedMotion}
              onComplete={handlePreloaderComplete}
            />

            <ScrollProgressBar />
            <CustomCursor enabled={allowFinePointerEffects} suspended={anyModalOpen} />

            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#1D4ED8] focus:text-white focus:rounded-lg focus:text-sm"
            >
              Skip to content
            </a>

            <Navbar
              ownerName={profile.name}
              cvUrl={profile.cvUrl}
              isSignedIn={Boolean(user)}
              isAdmin={isAdmin}
              editMode={activeEditMode}
              authBusy={authBusy}
              allowFinePointerEffects={allowFinePointerEffects}
              reducedMotion={reducedMotion}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
            />

            {isAdmin && (
              <AdminBar
                editMode={activeEditMode}
                unreadMessagesCount={unreadMessagesCount}
                isSeeding={isSeeding}
                onToggleEditMode={() => setEditMode((prev) => !prev)}
                onEditProfile={() => setEditingProfile(true)}
                onOpenInbox={() => setInboxOpen(true)}
                onSeedMissing={() => setConfirmSeedOpen(true)}
              />
            )}

            {notice && (
              <div
                role="status"
                className="bg-[#F3F2EC] border-b border-[#E5E3DA] px-6 py-2.5 text-xs sm:text-sm text-[#4B4B47]"
              >
                <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
                  <span>{notice}</span>
                  <button
                    type="button"
                    onClick={() => setNotice(null)}
                    className="text-xs font-medium text-[#111111] hover:text-[#1D4ED8]"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}

            <main id="main-content" className="flex-1" aria-busy={isInitialLoading}>
              <HeroSection
                profile={profile}
                editMode={activeEditMode}
                introReady={introReady}
                allowFinePointerEffects={allowFinePointerEffects}
                reducedMotion={reducedMotion}
                onEditProfile={() => setEditingProfile(true)}
              />

              <AboutSection
                profile={profile}
                editMode={activeEditMode}
                reducedMotion={reducedMotion}
                onEditProfile={() => setEditingProfile(true)}
              />

              <ProjectsSection
                projects={projects}
                editMode={activeEditMode}
                allowFinePointerEffects={allowFinePointerEffects}
                reducedMotion={reducedMotion}
                onSelectProject={setSelectedProject}
                onAddProject={() => setEditingProject({ open: true, item: null })}
                onEditProject={(item) => setEditingProject({ open: true, item })}
                onDeleteProject={(item) => setDeleteTarget({ kind: 'project', item })}
                onReorderProject={(index, direction) => {
                  const reordered = reorderItems(projects, index, direction);
                  void portfolioRepository.reorderProjects(reordered);
                }}
              />

              <GitHubActivitySection
                username={profile.githubUsername}
                featuredRepoNames={profile.featuredRepoNames}
                editMode={activeEditMode}
                reducedMotion={reducedMotion}
                onEditGitHubSettings={() => setEditingProfile(true)}
              />

              <ExperienceSection
                experiences={experiences}
                editMode={activeEditMode}
                reducedMotion={reducedMotion}
                onAdd={() => setEditingExperience({ open: true, item: null })}
                onEdit={(item) => setEditingExperience({ open: true, item })}
                onDelete={(item) => setDeleteTarget({ kind: 'experience', item })}
                onReorder={(index, direction) => {
                  const reordered = reorderItems(experiences, index, direction);
                  void portfolioRepository.reorderExperiences(reordered);
                }}
              />

              <AchievementsSection
                achievements={achievements}
                editMode={activeEditMode}
                reducedMotion={reducedMotion}
                onAdd={() => setEditingAchievement({ open: true, item: null })}
                onEdit={(item) => setEditingAchievement({ open: true, item })}
                onDelete={(item) => setDeleteTarget({ kind: 'achievement', item })}
                onReorder={(index, direction) => {
                  const reordered = reorderItems(achievements, index, direction);
                  void portfolioRepository.reorderAchievements(reordered);
                }}
              />

              <CertificatesSection
                certificates={certificates}
                editMode={activeEditMode}
                allowFinePointerEffects={allowFinePointerEffects}
                reducedMotion={reducedMotion}
                onSelectCertificate={setSelectedCertificate}
                onAddCertificate={() => setEditingCertificate({ open: true, item: null })}
                onEditCertificate={(item) => setEditingCertificate({ open: true, item })}
                onDeleteCertificate={(item) => setDeleteTarget({ kind: 'certificate', item })}
                onReorderCertificate={(index, direction) => {
                  const reordered = reorderItems(certificates, index, direction);
                  void portfolioRepository.reorderCertificates(reordered);
                }}
              />

              <SkillsSection
                skillGroups={skillGroups}
                editMode={activeEditMode}
                reducedMotion={reducedMotion}
                onAddGroup={() => setEditingSkillGroup({ open: true, item: null })}
                onEditGroup={(item) => setEditingSkillGroup({ open: true, item })}
                onDeleteGroup={(item) => setDeleteTarget({ kind: 'skillGroup', item })}
                onReorderGroup={(index, direction) => {
                  const reordered = reorderItems(skillGroups, index, direction);
                  void portfolioRepository.reorderSkillGroups(reordered);
                }}
              />

              <ContactSection
                profile={profile}
                allowFinePointerEffects={allowFinePointerEffects}
                reducedMotion={reducedMotion}
                onSubmitMessage={(input) => portfolioRepository.submitContactMessage(input)}
              />
            </main>

            <Footer profile={profile} />

            <ProjectDetailModal
              project={selectedProject}
              reducedMotion={reducedMotion}
              onClose={() => setSelectedProject(null)}
            />

            <CertificateLightbox
              certificate={selectedCertificate}
              reducedMotion={reducedMotion}
              onClose={() => setSelectedCertificate(null)}
            />

            {isAdmin && editingProfile && (
              <ProfileEditorModal
                profile={profile}
                onSave={(data) => portfolioRepository.saveProfile(data)}
                onUploadPhoto={(file) => portfolioRepository.uploadImage(file, 'profile')}
                onClose={() => setEditingProfile(false)}
              />
            )}

            {isAdmin && editingProject.open && (
              <ProjectEditorModal
                initial={editingProject.item}
                nextOrder={projects.length}
                onSave={(data, id) =>
                  portfolioRepository.saveProject(data, id).then(() => undefined)
                }
                onUploadImage={(file) => portfolioRepository.uploadImage(file, 'projects')}
                onClose={() => setEditingProject({ open: false, item: null })}
              />
            )}

            {isAdmin && editingCertificate.open && (
              <CertificateEditorModal
                initial={editingCertificate.item}
                nextOrder={certificates.length}
                onSave={(data, id) =>
                  portfolioRepository.saveCertificate(data, id).then(() => undefined)
                }
                onUploadImage={(file) => portfolioRepository.uploadImage(file, 'certificates')}
                onClose={() => setEditingCertificate({ open: false, item: null })}
              />
            )}

            {isAdmin && editingAchievement.open && (
              <AchievementEditorModal
                initial={editingAchievement.item}
                nextOrder={achievements.length}
                onSave={(data, id) =>
                  portfolioRepository.saveAchievement(data, id).then(() => undefined)
                }
                onClose={() => setEditingAchievement({ open: false, item: null })}
              />
            )}

            {isAdmin && editingExperience.open && (
              <ExperienceEditorModal
                initial={editingExperience.item}
                nextOrder={experiences.length}
                onSave={(data, id) =>
                  portfolioRepository.saveExperience(data, id).then(() => undefined)
                }
                onClose={() => setEditingExperience({ open: false, item: null })}
              />
            )}

            {isAdmin && editingSkillGroup.open && (
              <SkillGroupEditorModal
                initial={editingSkillGroup.item}
                nextOrder={skillGroups.length}
                onSave={(data, id) =>
                  portfolioRepository.saveSkillGroup(data, id).then(() => undefined)
                }
                onClose={() => setEditingSkillGroup({ open: false, item: null })}
              />
            )}

            {isAdmin && inboxOpen && (
              <ContactInboxModal
                messages={contactMessages}
                onToggleRead={(msg) =>
                  portfolioRepository.markContactMessageStatus(
                    msg.id,
                    msg.status === 'unread' ? 'read' : 'unread'
                  )
                }
                onDelete={(msg) => portfolioRepository.deleteContactMessage(msg.id)}
                onClose={() => setInboxOpen(false)}
              />
            )}

            {isAdmin && (
              <ConfirmModal
                open={Boolean(deleteTarget)}
                title="Delete entry?"
                description={`This will permanently remove "${deleteTargetTitle}" from the database.`}
                busy={deleting}
                onCancel={() => setDeleteTarget(null)}
                onConfirm={() => void handleConfirmDelete()}
              />
            )}

            {isAdmin && (
              <ConfirmModal
                open={confirmSeedOpen}
                title="Replace Firestore with real seed data?"
                description="This replaces existing profile, projects, experience, achievements, certifications, and skills with the migrated portfolio seed data and deletes old placeholder documents. Visitor contact messages are preserved."
                confirmLabel="Replace & sync"
                busyLabel="Syncing..."
                busy={isSeeding}
                onCancel={() => setConfirmSeedOpen(false)}
                onConfirm={() => void handleConfirmReplaceSeed()}
              />
            )}
          </div>
        </LayoutGroup>
      </CursorProvider>
    </MotionConfig>
  );
}
