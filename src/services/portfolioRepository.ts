import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, handleFirestoreError, OperationType, storage } from '../lib/firebase';
import {
  SEED_ACHIEVEMENTS,
  SEED_CERTIFICATES,
  SEED_EXPERIENCES,
  SEED_PROFILE,
  SEED_PROJECTS,
  SEED_SKILL_GROUPS,
} from '../data/seedData';
import type {
  AchievementItem,
  CertificateItem,
  ContactFormInput,
  ContactMessageItem,
  ExperienceItem,
  ProjectItem,
  SiteProfile,
  SkillGroupItem,
} from '../types/portfolio';
import {
  generateDocumentId,
  sanitizeAchievementPayload,
  sanitizeCertificatePayload,
  sanitizeExperiencePayload,
  sanitizeProfilePayload,
  sanitizeProjectPayload,
  sanitizeSkillGroupPayload,
} from '../utils/portfolioLogic';

/**
 * Provider-agnostic repository contract so the data layer can be swapped to Supabase later.
 */
export interface PortfolioRepository {
  subscribeProfile(
    onData: (profile: SiteProfile | null) => void,
    onError: (err: Error) => void
  ): Unsubscribe;
  subscribeProjects(
    onData: (items: ProjectItem[]) => void,
    onError: (err: Error) => void
  ): Unsubscribe;
  subscribeCertificates(
    onData: (items: CertificateItem[]) => void,
    onError: (err: Error) => void
  ): Unsubscribe;
  subscribeAchievements(
    onData: (items: AchievementItem[]) => void,
    onError: (err: Error) => void
  ): Unsubscribe;
  subscribeExperiences(
    onData: (items: ExperienceItem[]) => void,
    onError: (err: Error) => void
  ): Unsubscribe;
  subscribeSkillGroups(
    onData: (items: SkillGroupItem[]) => void,
    onError: (err: Error) => void
  ): Unsubscribe;
  subscribeContactMessages(
    onData: (items: ContactMessageItem[]) => void,
    onError: (err: Error) => void
  ): Unsubscribe;
  seedDatabaseIfEmpty(): Promise<boolean>;
  replaceDatabaseWithSeed(): Promise<void>;
  saveProfile(profile: Omit<SiteProfile, 'id'>): Promise<void>;
  saveProject(project: Omit<ProjectItem, 'id'>, id?: string): Promise<string>;
  deleteProject(id: string): Promise<void>;
  reorderProjects(items: ProjectItem[]): Promise<void>;
  saveCertificate(cert: Omit<CertificateItem, 'id'>, id?: string): Promise<string>;
  deleteCertificate(id: string): Promise<void>;
  reorderCertificates(items: CertificateItem[]): Promise<void>;
  saveAchievement(achievement: Omit<AchievementItem, 'id'>, id?: string): Promise<string>;
  deleteAchievement(id: string): Promise<void>;
  reorderAchievements(items: AchievementItem[]): Promise<void>;
  saveExperience(experience: Omit<ExperienceItem, 'id'>, id?: string): Promise<string>;
  deleteExperience(id: string): Promise<void>;
  reorderExperiences(items: ExperienceItem[]): Promise<void>;
  saveSkillGroup(group: Omit<SkillGroupItem, 'id'>, id?: string): Promise<string>;
  deleteSkillGroup(id: string): Promise<void>;
  reorderSkillGroups(items: SkillGroupItem[]): Promise<void>;
  submitContactMessage(input: ContactFormInput): Promise<void>;
  markContactMessageStatus(id: string, status: 'unread' | 'read'): Promise<void>;
  deleteContactMessage(id: string): Promise<void>;
  uploadImage(file: File, folder: 'projects' | 'certificates' | 'profile'): Promise<string>;
}

const ORDERED_QUERY = (collectionName: string) =>
  query(collection(db, collectionName), where('order', '>=', 0), orderBy('order', 'asc'));

class FirestorePortfolioRepository implements PortfolioRepository {
  subscribeProfile(
    onData: (profile: SiteProfile | null) => void,
    onError: (err: Error) => void
  ): Unsubscribe {
    const path = 'siteProfile/main';
    return onSnapshot(
      doc(db, 'siteProfile', 'main'),
      (snap) => {
        if (!snap.exists()) {
          onData(null);
          return;
        }
        const d = snap.data();
        onData({
          id: snap.id,
          name: String(d.name ?? ''),
          role: String(d.role ?? ''),
          heroIntro: String(d.heroIntro ?? ''),
          aboutBio: String(d.aboutBio ?? ''),
          location: String(d.location ?? ''),
          university: String(d.university ?? ''),
          focus: String(d.focus ?? ''),
          longTermInterest: String(d.longTermInterest ?? ''),
          languages:
            'languages' in d ? String(d.languages ?? '') : SEED_PROFILE.languages,
          contactHeadline:
            'contactHeadline' in d
              ? String(d.contactHeadline ?? '')
              : SEED_PROFILE.contactHeadline,
          photoUrl:
            'photoUrl' in d ? String(d.photoUrl ?? '') : SEED_PROFILE.photoUrl,
          cvUrl: String(d.cvUrl ?? '').trim() || SEED_PROFILE.cvUrl,
          email: String(d.email ?? ''),
          githubUrl: String(d.githubUrl ?? ''),
          githubUsername:
            'githubUsername' in d
              ? String(d.githubUsername ?? '')
              : SEED_PROFILE.githubUsername,
          featuredRepoNames: Array.isArray(d.featuredRepoNames)
            ? d.featuredRepoNames.map(String)
            : [],
          linkedinUrl: String(d.linkedinUrl ?? ''),
        });
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, path);
        } catch (err) {
          onError(err as Error);
        }
      }
    );
  }

  subscribeProjects(
    onData: (items: ProjectItem[]) => void,
    onError: (err: Error) => void
  ): Unsubscribe {
    const path = 'projects';
    return onSnapshot(
      ORDERED_QUERY(path),
      (snap) => {
        const items: ProjectItem[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            title: String(d.title ?? ''),
            summary: String(d.summary ?? ''),
            description: String(d.description ?? ''),
            role: String(d.role ?? ''),
            year: String(d.year ?? ''),
            imageUrl: String(d.imageUrl ?? ''),
            tags: Array.isArray(d.tags) ? d.tags.map(String) : [],
            highlights: Array.isArray(d.highlights) ? d.highlights.map(String) : [],
            liveUrl: String(d.liveUrl ?? ''),
            githubUrl: String(d.githubUrl ?? ''),
            featured: Boolean(d.featured),
            order: Number(d.order ?? 0),
          };
        });
        onData(items);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (err) {
          onError(err as Error);
        }
      }
    );
  }

  subscribeCertificates(
    onData: (items: CertificateItem[]) => void,
    onError: (err: Error) => void
  ): Unsubscribe {
    const path = 'certificates';
    return onSnapshot(
      ORDERED_QUERY(path),
      (snap) => {
        const items: CertificateItem[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            title: String(d.title ?? ''),
            issuer: String(d.issuer ?? ''),
            category: String(d.category ?? ''),
            date: String(d.date ?? ''),
            imageUrl: String(d.imageUrl ?? ''),
            credentialUrl: String(d.credentialUrl ?? ''),
            isPlaceholder: Boolean(d.isPlaceholder),
            order: Number(d.order ?? 0),
          };
        });
        onData(items);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (err) {
          onError(err as Error);
        }
      }
    );
  }

  subscribeAchievements(
    onData: (items: AchievementItem[]) => void,
    onError: (err: Error) => void
  ): Unsubscribe {
    const path = 'achievements';
    return onSnapshot(
      ORDERED_QUERY(path),
      (snap) => {
        const items: AchievementItem[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            title: String(d.title ?? ''),
            organization: String(d.organization ?? ''),
            date: String(d.date ?? ''),
            result: String(d.result ?? ''),
            description: String(d.description ?? ''),
            isPlaceholder: Boolean(d.isPlaceholder),
            order: Number(d.order ?? 0),
          };
        });
        onData(items);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (err) {
          onError(err as Error);
        }
      }
    );
  }

  subscribeExperiences(
    onData: (items: ExperienceItem[]) => void,
    onError: (err: Error) => void
  ): Unsubscribe {
    const path = 'experiences';
    return onSnapshot(
      ORDERED_QUERY(path),
      (snap) => {
        const items: ExperienceItem[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            role: String(d.role ?? ''),
            organization: String(d.organization ?? ''),
            period: String(d.period ?? ''),
            location: String(d.location ?? ''),
            description: String(d.description ?? ''),
            bullets: Array.isArray(d.bullets) ? d.bullets.map(String) : [],
            isPlaceholder: Boolean(d.isPlaceholder),
            order: Number(d.order ?? 0),
          };
        });
        onData(items);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (err) {
          onError(err as Error);
        }
      }
    );
  }

  subscribeSkillGroups(
    onData: (items: SkillGroupItem[]) => void,
    onError: (err: Error) => void
  ): Unsubscribe {
    const path = 'skillGroups';
    return onSnapshot(
      ORDERED_QUERY(path),
      (snap) => {
        const items: SkillGroupItem[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            category: String(d.category ?? ''),
            items: Array.isArray(d.items) ? d.items.map(String) : [],
            order: Number(d.order ?? 0),
          };
        });
        onData(items);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (err) {
          onError(err as Error);
        }
      }
    );
  }

  subscribeContactMessages(
    onData: (items: ContactMessageItem[]) => void,
    onError: (err: Error) => void
  ): Unsubscribe {
    const path = 'contactMessages';
    const q = query(
      collection(db, path),
      where('status', 'in', ['unread', 'read'])
    );
    return onSnapshot(
      q,
      (snap) => {
        const items: ContactMessageItem[] = snap.docs
          .map((docSnap) => {
            const d = docSnap.data();
            const ts = d.createdAt as Timestamp | undefined;
            return {
              id: docSnap.id,
              name: String(d.name ?? ''),
              email: String(d.email ?? ''),
              message: String(d.message ?? ''),
              status: (d.status === 'read' ? 'read' : 'unread') as 'read' | 'unread',
              createdAtMs: ts && typeof ts.toMillis === 'function' ? ts.toMillis() : Date.now(),
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        onData(items);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (err) {
          onError(err as Error);
        }
      }
    );
  }

  async seedDatabaseIfEmpty(): Promise<boolean> {
    try {
      const profileRef = doc(db, 'siteProfile', 'main');
      const [
        profileSnap,
        projectsSnap,
        certsSnap,
        achSnap,
        expSnap,
        skillsSnap,
      ] = await Promise.all([
        getDoc(profileRef),
        getDocs(ORDERED_QUERY('projects')),
        getDocs(ORDERED_QUERY('certificates')),
        getDocs(ORDERED_QUERY('achievements')),
        getDocs(ORDERED_QUERY('experiences')),
        getDocs(ORDERED_QUERY('skillGroups')),
      ]);

      const batch = writeBatch(db);
      let writes = 0;

      if (!profileSnap.exists()) {
        const { id: _id, ...profileData } = SEED_PROFILE;
        batch.set(profileRef, {
          ...sanitizeProfilePayload(profileData),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        writes += 1;
      }

      if (projectsSnap.empty) {
        for (const item of SEED_PROJECTS) {
          const { id, ...rest } = item;
          batch.set(doc(db, 'projects', id), {
            ...sanitizeProjectPayload(rest),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          writes += 1;
        }
      }

      if (certsSnap.empty) {
        for (const item of SEED_CERTIFICATES) {
          const { id, ...rest } = item;
          batch.set(doc(db, 'certificates', id), {
            ...sanitizeCertificatePayload(rest),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          writes += 1;
        }
      }

      if (achSnap.empty) {
        for (const item of SEED_ACHIEVEMENTS) {
          const { id, ...rest } = item;
          batch.set(doc(db, 'achievements', id), {
            ...sanitizeAchievementPayload(rest),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          writes += 1;
        }
      }

      if (expSnap.empty) {
        for (const item of SEED_EXPERIENCES) {
          const { id, ...rest } = item;
          batch.set(doc(db, 'experiences', id), {
            ...sanitizeExperiencePayload(rest),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          writes += 1;
        }
      }

      if (skillsSnap.empty) {
        for (const item of SEED_SKILL_GROUPS) {
          const { id, ...rest } = item;
          batch.set(doc(db, 'skillGroups', id), {
            ...sanitizeSkillGroupPayload(rest),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          writes += 1;
        }
      }

      if (writes > 0) {
        await batch.commit();
        return true;
      }
      return false;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'seed');
    }
  }

  /**
   * Atomically replaces portfolio collections with SEED_* data (deleting stale/placeholder docs
   * and preserving immutable createdAt on matching doc IDs). Never touches contactMessages.
   */
  async replaceDatabaseWithSeed(): Promise<void> {
    try {
      const profileRef = doc(db, 'siteProfile', 'main');
      const [
        profileSnap,
        projectsSnap,
        certsSnap,
        achSnap,
        expSnap,
        skillsSnap,
      ] = await Promise.all([
        getDoc(profileRef),
        getDocs(ORDERED_QUERY('projects')),
        getDocs(ORDERED_QUERY('certificates')),
        getDocs(ORDERED_QUERY('achievements')),
        getDocs(ORDERED_QUERY('experiences')),
        getDocs(ORDERED_QUERY('skillGroups')),
      ]);

      const batch = writeBatch(db);

      const { id: _id, ...profileData } = SEED_PROFILE;
      const cleanProfile = sanitizeProfilePayload(profileData);
      if (profileSnap.exists()) {
        batch.update(profileRef, {
          ...cleanProfile,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(profileRef, {
          ...cleanProfile,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      const replaceCollection = <T extends { id: string }>(
        collectionName: string,
        existingSnap: typeof projectsSnap,
        seedItems: T[],
        sanitize: (item: Omit<T, 'id'>) => Record<string, unknown>
      ) => {
        const existingIds = new Set(existingSnap.docs.map((d) => d.id));
        const seedIds = new Set(seedItems.map((i) => i.id));

        for (const docSnap of existingSnap.docs) {
          if (!seedIds.has(docSnap.id)) {
            batch.delete(doc(db, collectionName, docSnap.id));
          }
        }

        for (const item of seedItems) {
          const { id, ...rest } = item;
          const clean = sanitize(rest as Omit<T, 'id'>);
          const refDoc = doc(db, collectionName, id);
          if (existingIds.has(id)) {
            batch.update(refDoc, {
              ...clean,
              updatedAt: serverTimestamp(),
            });
          } else {
            batch.set(refDoc, {
              ...clean,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
      };

      replaceCollection('projects', projectsSnap, SEED_PROJECTS, (r) =>
        sanitizeProjectPayload(r)
      );
      replaceCollection('certificates', certsSnap, SEED_CERTIFICATES, (r) =>
        sanitizeCertificatePayload(r)
      );
      replaceCollection('achievements', achSnap, SEED_ACHIEVEMENTS, (r) =>
        sanitizeAchievementPayload(r)
      );
      replaceCollection('experiences', expSnap, SEED_EXPERIENCES, (r) =>
        sanitizeExperiencePayload(r)
      );
      replaceCollection('skillGroups', skillsSnap, SEED_SKILL_GROUPS, (r) =>
        sanitizeSkillGroupPayload(r)
      );

      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'replace-seed');
    }
  }

  async saveProfile(profile: Omit<SiteProfile, 'id'>): Promise<void> {
    const path = 'siteProfile/main';
    const clean = sanitizeProfilePayload(profile);
    try {
      const refDoc = doc(db, 'siteProfile', 'main');
      const snap = await getDoc(refDoc);
      if (snap.exists()) {
        await updateDoc(refDoc, {
          ...clean,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(refDoc, {
          ...clean,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }

  async saveProject(project: Omit<ProjectItem, 'id'>, id?: string): Promise<string> {
    const docId = id ?? generateDocumentId('proj');
    const path = `projects/${docId}`;
    const clean = sanitizeProjectPayload(project);
    try {
      const refDoc = doc(db, 'projects', docId);
      if (id) {
        await updateDoc(refDoc, {
          ...clean,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(refDoc, {
          ...clean,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      return docId;
    } catch (error) {
      handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, path);
    }
  }

  async deleteProject(id: string): Promise<void> {
    const path = `projects/${id}`;
    try {
      await deleteDoc(doc(db, 'projects', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }

  async reorderProjects(items: ProjectItem[]): Promise<void> {
    await this.reorderCollection('projects', items);
  }

  async saveCertificate(
    cert: Omit<CertificateItem, 'id'>,
    id?: string
  ): Promise<string> {
    const docId = id ?? generateDocumentId('cert');
    const path = `certificates/${docId}`;
    const clean = sanitizeCertificatePayload(cert);
    try {
      const refDoc = doc(db, 'certificates', docId);
      if (id) {
        await updateDoc(refDoc, {
          ...clean,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(refDoc, {
          ...clean,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      return docId;
    } catch (error) {
      handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, path);
    }
  }

  async deleteCertificate(id: string): Promise<void> {
    const path = `certificates/${id}`;
    try {
      await deleteDoc(doc(db, 'certificates', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }

  async reorderCertificates(items: CertificateItem[]): Promise<void> {
    await this.reorderCollection('certificates', items);
  }

  async saveAchievement(
    achievement: Omit<AchievementItem, 'id'>,
    id?: string
  ): Promise<string> {
    const docId = id ?? generateDocumentId('ach');
    const path = `achievements/${docId}`;
    const clean = sanitizeAchievementPayload(achievement);
    try {
      const refDoc = doc(db, 'achievements', docId);
      if (id) {
        await updateDoc(refDoc, {
          ...clean,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(refDoc, {
          ...clean,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      return docId;
    } catch (error) {
      handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, path);
    }
  }

  async deleteAchievement(id: string): Promise<void> {
    const path = `achievements/${id}`;
    try {
      await deleteDoc(doc(db, 'achievements', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }

  async reorderAchievements(items: AchievementItem[]): Promise<void> {
    await this.reorderCollection('achievements', items);
  }

  async saveExperience(
    experience: Omit<ExperienceItem, 'id'>,
    id?: string
  ): Promise<string> {
    const docId = id ?? generateDocumentId('exp');
    const path = `experiences/${docId}`;
    const clean = sanitizeExperiencePayload(experience);
    try {
      const refDoc = doc(db, 'experiences', docId);
      if (id) {
        await updateDoc(refDoc, {
          ...clean,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(refDoc, {
          ...clean,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      return docId;
    } catch (error) {
      handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, path);
    }
  }

  async deleteExperience(id: string): Promise<void> {
    const path = `experiences/${id}`;
    try {
      await deleteDoc(doc(db, 'experiences', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }

  async reorderExperiences(items: ExperienceItem[]): Promise<void> {
    await this.reorderCollection('experiences', items);
  }

  async saveSkillGroup(
    group: Omit<SkillGroupItem, 'id'>,
    id?: string
  ): Promise<string> {
    const docId = id ?? generateDocumentId('skills');
    const path = `skillGroups/${docId}`;
    const clean = sanitizeSkillGroupPayload(group);
    try {
      const refDoc = doc(db, 'skillGroups', docId);
      if (id) {
        await updateDoc(refDoc, {
          ...clean,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(refDoc, {
          ...clean,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      return docId;
    } catch (error) {
      handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, path);
    }
  }

  async deleteSkillGroup(id: string): Promise<void> {
    const path = `skillGroups/${id}`;
    try {
      await deleteDoc(doc(db, 'skillGroups', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }

  async reorderSkillGroups(items: SkillGroupItem[]): Promise<void> {
    await this.reorderCollection('skillGroups', items);
  }

  async submitContactMessage(input: ContactFormInput): Promise<void> {
    const docId = generateDocumentId('msg');
    const path = `contactMessages/${docId}`;
    try {
      await setDoc(doc(db, 'contactMessages', docId), {
        name: input.name.trim().slice(0, 120),
        email: input.email.trim().slice(0, 160),
        message: input.message.trim().slice(0, 3000),
        status: 'unread',
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }

  async markContactMessageStatus(id: string, status: 'unread' | 'read'): Promise<void> {
    const path = `contactMessages/${id}`;
    try {
      await updateDoc(doc(db, 'contactMessages', id), { status });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  async deleteContactMessage(id: string): Promise<void> {
    const path = `contactMessages/${id}`;
    try {
      await deleteDoc(doc(db, 'contactMessages', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }

  async uploadImage(
    file: File,
    folder: 'projects' | 'certificates' | 'profile'
  ): Promise<string> {
    if (!file.type.startsWith('image/')) {
      throw new Error('Please choose a valid image file (PNG, JPG, or WebP).');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Image must be smaller than 5 MB.');
    }
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 64);
    const storagePath = `portfolio/${folder}/${Date.now()}_${safeName}`;
    const storageRef = ref(storage, storagePath);
    await uploadBytes(storageRef, file, { contentType: file.type });
    return getDownloadURL(storageRef);
  }

  private async reorderCollection(
    collectionName: string,
    items: Array<{ id: string; order: number }>
  ): Promise<void> {
    try {
      const batch = writeBatch(db);
      for (const item of items) {
        batch.update(doc(db, collectionName, item.id), {
          order: item.order,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, collectionName);
    }
  }
}

export const portfolioRepository: PortfolioRepository =
  new FirestorePortfolioRepository();
