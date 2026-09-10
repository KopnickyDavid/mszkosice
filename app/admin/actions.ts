'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { clearAdminSession, requireAdmin, setAdminSession, validateAdminCredentials } from '@/app/lib/adminAuth';
import { deleteFileFromR2, uploadFileToR2 } from '@/app/lib/r2';
import {
  createSchool,
  createDocumentRecord,
  createGalleryRecord,
  createNewsRecord,
  createTeamMember,
  deleteDocumentById,
  deleteGalleryById,
  deleteNewsById,
  deleteSchoolById,
  deleteTeamMemberById,
  getDocumentById,
  getGalleryById,
  getSiteContent,
  getTeamMemberById,
  reorderSchools,
  reorderTeamMembers,
  updateSchool,
  updateSiteContent,
  updateTeamMember,
} from '@/app/lib/contentStore';
import { DocumentType } from '@/app/lib/types';
import type { ContentImage, SiteContent } from '@/app/lib/siteContent';

function textValue(formData: FormData, key: string): string {
  return String(formData.get(key) ?? '').trim();
}

function toAdminUrl(path: string, type: 'success' | 'error', message: string): string {
  const params = new URLSearchParams({
    type,
    message,
  });

  return `${path}?${params.toString()}`;
}

function rethrowRedirectError(error: unknown): void {
  if (
    typeof error === 'object' &&
    error !== null &&
    'digest' in error &&
    typeof error.digest === 'string' &&
    error.digest.startsWith('NEXT_REDIRECT')
  ) {
    throw error;
  }
}

function parseOrderedIndices(raw: string, length: number): number[] {
  const parsed = raw
    .split(',')
    .map((part) => Number.parseInt(part.trim(), 10))
    .filter((value) => Number.isInteger(value) && value >= 0 && value < length);

  const seen = new Set<number>();
  const unique: number[] = [];

  for (const value of parsed) {
    if (seen.has(value)) {
      continue;
    }

    seen.add(value);
    unique.push(value);
  }

  for (let index = 0; index < length; index += 1) {
    if (!seen.has(index)) {
      unique.push(index);
    }
  }

  return unique;
}

function parseJsonField<T>(formData: FormData, key: string, fallback: T): T {
  const raw = textValue(formData, key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    throw new Error('Skontrolujte formát upravovaného zoznamu. Musí byť platný JSON.');
  }
}

function replaceImage(current: ContentImage, formData: FormData, field: string): { current: ContentImage; file: File | null; remove: boolean } {
  const candidate = formData.get(field);
  return {
    current,
    file: candidate instanceof File && candidate.size > 0 ? candidate : null,
    remove: formData.get(`${field}Remove`) === 'on',
  };
}

function rebuildSiteContent(formData: FormData, previous: SiteContent): SiteContent {
  const homeHero = replaceImage(previous.home.heroImage, formData, 'homeHeroImage');
  const homeAbout = replaceImage(previous.home.aboutImage, formData, 'homeAboutImage');
  const aboutVision = replaceImage(previous.about.visionImage, formData, 'aboutVisionImage');

  return {
    ...previous,
    home: {
      ...previous.home,
      heroBadge: textValue(formData, 'homeHeroBadge'), heroTitle: textValue(formData, 'homeHeroTitle'), heroHighlight: textValue(formData, 'homeHeroHighlight'), heroTagline: textValue(formData, 'homeHeroTagline'), primaryCtaLabel: textValue(formData, 'homePrimaryCtaLabel'), primaryCtaUrl: textValue(formData, 'homePrimaryCtaUrl'), secondaryCtaLabel: textValue(formData, 'homeSecondaryCtaLabel'), secondaryCtaUrl: textValue(formData, 'homeSecondaryCtaUrl'), prioritiesHeading: textValue(formData, 'homePrioritiesHeading'), prioritiesDescription: textValue(formData, 'homePrioritiesDescription'), priorities: parseJsonField(formData, 'homePriorities', previous.home.priorities), aboutHeading: textValue(formData, 'homeAboutHeading'), aboutTitle: textValue(formData, 'homeAboutTitle'), aboutDescription: textValue(formData, 'homeAboutDescription'), aboutValues: parseJsonField(formData, 'homeAboutValues', previous.home.aboutValues), aboutQuote: textValue(formData, 'homeAboutQuote'), heroImage: homeHero.remove ? {} : previous.home.heroImage, aboutImage: homeAbout.remove ? {} : previous.home.aboutImage,
    },
    about: {
      ...previous.about,
      heroTitle: textValue(formData, 'aboutHeroTitle'), heroHighlight: textValue(formData, 'aboutHeroHighlight'), heroTagline: textValue(formData, 'aboutHeroTagline'), storyHeading: textValue(formData, 'aboutStoryHeading'), storyParagraphs: parseJsonField(formData, 'aboutStoryParagraphs', previous.about.storyParagraphs), visionHeading: textValue(formData, 'aboutVisionHeading'), visionParagraphs: parseJsonField(formData, 'aboutVisionParagraphs', previous.about.visionParagraphs), values: parseJsonField(formData, 'aboutValues', previous.about.values), visionImage: aboutVision.remove ? {} : previous.about.visionImage, timelineHeading: textValue(formData, 'aboutTimelineHeading'), timeline: parseJsonField(formData, 'aboutTimeline', previous.about.timeline), structureHeading: textValue(formData, 'aboutStructureHeading'), structure: parseJsonField(formData, 'aboutStructure', previous.about.structure),
    },
    members: {
      eyebrow: textValue(formData, 'membersEyebrow'), title: textValue(formData, 'membersTitle'), titleHighlight: textValue(formData, 'membersTitleHighlight'), description: textValue(formData, 'membersDescription'), teamHeading: textValue(formData, 'membersTeamHeading'), schoolsHeading: textValue(formData, 'membersSchoolsHeading'), schoolsDescription: textValue(formData, 'membersSchoolsDescription'), missingSchoolTitle: textValue(formData, 'membersMissingSchoolTitle'), missingSchoolLinkLabel: textValue(formData, 'membersMissingSchoolLinkLabel'),
    },
    calendar: { title: textValue(formData, 'calendarTitle'), description: textValue(formData, 'calendarDescription'), emptyText: textValue(formData, 'calendarEmptyText') },
  };
}

function revalidateSiteContentPaths(): void {
  revalidatePath('/');
  revalidatePath('/o-nas');
  revalidatePath('/clenovia');
  revalidatePath('/kalendar');
  revalidatePath('/admin');
  revalidatePath('/admin/content');
  revalidatePath('/admin/team');
  revalidatePath('/admin/schools');
}

async function deleteFilesBestEffort(keys: string[]): Promise<void> {
  await Promise.allSettled([...new Set(keys.filter(Boolean))].map((key) => deleteFileFromR2(key)));
}

export async function loginAction(formData: FormData): Promise<void> {
  try {
    const email = textValue(formData, 'email');
    const password = textValue(formData, 'password');

    if (!validateAdminCredentials(email, password)) {
      redirect(toAdminUrl('/admin/login', 'error', 'Nesprávny email alebo heslo.'));
    }

    await setAdminSession(email);
    redirect('/admin');
  } catch (error) {
    rethrowRedirectError(error);
    redirect(toAdminUrl('/admin/login', 'error', 'Prihlásenie zlyhalo. Skontrolujte konfiguráciu.'));
  }
}

export async function logoutAction(): Promise<void> {
  await clearAdminSession();
  redirect('/admin/login');
}

export async function updateSiteContentAction(formData: FormData): Promise<void> {
  try {
    await requireAdmin();
    const previous = await getSiteContent();
    const next = rebuildSiteContent(formData, previous);
    const homeHero = replaceImage(previous.home.heroImage, formData, 'homeHeroImage');
    const homeAbout = replaceImage(previous.home.aboutImage, formData, 'homeAboutImage');
    const aboutVision = replaceImage(previous.about.visionImage, formData, 'aboutVisionImage');
    const imageFields: Array<{ current: ContentImage; file: File | null; remove: boolean; apply: (image: ContentImage) => void }> = [
      { current: previous.home.heroImage, file: homeHero.file, remove: homeHero.remove, apply: (image) => { next.home.heroImage = image; } },
      { current: previous.home.aboutImage, file: homeAbout.file, remove: homeAbout.remove, apply: (image) => { next.home.aboutImage = image; } },
      { current: previous.about.visionImage, file: aboutVision.file, remove: aboutVision.remove, apply: (image) => { next.about.visionImage = image; } },
    ];
    const oldKeys: string[] = [];

    for (const { current, file, remove, apply } of imageFields) {
      if (file) {
        const uploaded = await uploadFileToR2(file, 'site-content', ['image/jpeg', 'image/png', 'image/webp']);
        apply({ url: uploaded.url, key: uploaded.key });
        if (current.key) oldKeys.push(current.key);
      } else if (remove && current.key) {
        oldKeys.push(current.key);
      }
    }

    await updateSiteContent(next);
    await deleteFilesBestEffort(oldKeys);
    revalidateSiteContentPaths();
    redirect(toAdminUrl('/admin/content', 'success', 'Obsah webu bol uložený.'));
  } catch (error) {
    rethrowRedirectError(error);
    const message = error instanceof Error ? error.message : 'Ukladanie obsahu zlyhalo.';
    redirect(toAdminUrl('/admin/content', 'error', message));
  }
}

export async function createTeamMemberAction(formData: FormData): Promise<void> {
  try {
    await requireAdmin();
    const role = textValue(formData, 'role');
    const name = textValue(formData, 'name');
    const photo = formData.get('photo');
    if (!role || !name) redirect(toAdminUrl('/admin/team', 'error', 'Vyplňte pozíciu aj meno.'));
    const uploaded = photo instanceof File && photo.size > 0
      ? await uploadFileToR2(photo, 'team', ['image/jpeg', 'image/png', 'image/webp'])
      : null;
    await createTeamMember({ role, name, ...(uploaded ? { photoUrl: uploaded.url, photoKey: uploaded.key } : {}) });
    revalidateSiteContentPaths();
    redirect(toAdminUrl('/admin/team', 'success', 'Člen tímu bol pridaný.'));
  } catch (error) {
    rethrowRedirectError(error);
    redirect(toAdminUrl('/admin/team', 'error', error instanceof Error ? error.message : 'Pridanie člena zlyhalo.'));
  }
}

export async function updateTeamMemberAction(formData: FormData): Promise<void> {
  try {
    await requireAdmin();
    const id = textValue(formData, 'id');
    const role = textValue(formData, 'role');
    const name = textValue(formData, 'name');
    const photo = formData.get('photo');
    const removePhoto = formData.get('removePhoto') === 'on';
    if (!id || !role || !name) redirect(toAdminUrl('/admin/team', 'error', 'Vyplňte pozíciu aj meno.'));
    const existing = await getTeamMemberById(id);
    if (!existing) redirect(toAdminUrl('/admin/team', 'error', 'Člen tímu sa nenašiel.'));
    const uploaded = photo instanceof File && photo.size > 0
      ? await uploadFileToR2(photo, 'team', ['image/jpeg', 'image/png', 'image/webp'])
      : null;
    const result = await updateTeamMember(id, {
      role,
      name,
      photoUrl: uploaded ? uploaded.url : removePhoto ? undefined : existing.photoUrl,
      photoKey: uploaded ? uploaded.key : removePhoto ? undefined : existing.photoKey,
    });
    if (!result) throw new Error('Člen tímu sa nenašiel.');
    if ((uploaded || removePhoto) && existing.photoKey) await deleteFilesBestEffort([existing.photoKey]);
    revalidateSiteContentPaths();
    redirect(toAdminUrl('/admin/team', 'success', 'Člen tímu bol upravený.'));
  } catch (error) {
    rethrowRedirectError(error);
    redirect(toAdminUrl('/admin/team', 'error', error instanceof Error ? error.message : 'Úprava člena zlyhala.'));
  }
}

export async function deleteTeamMemberAction(formData: FormData): Promise<void> {
  try {
    await requireAdmin();
    const id = textValue(formData, 'id');
    if (!id) redirect(toAdminUrl('/admin/team', 'error', 'Chýba identifikátor člena.'));
    const deleted = await deleteTeamMemberById(id);
    if (!deleted) redirect(toAdminUrl('/admin/team', 'error', 'Člen tímu sa nenašiel.'));
    if (deleted.photoKey) await deleteFilesBestEffort([deleted.photoKey]);
    revalidateSiteContentPaths();
    redirect(toAdminUrl('/admin/team', 'success', 'Člen tímu bol odstránený.'));
  } catch (error) {
    rethrowRedirectError(error);
    redirect(toAdminUrl('/admin/team', 'error', error instanceof Error ? error.message : 'Odstránenie člena zlyhalo.'));
  }
}

export async function reorderTeamMembersAction(formData: FormData): Promise<void> {
  try {
    await requireAdmin();
    await reorderTeamMembers(textValue(formData, 'order'));
    revalidateSiteContentPaths();
    redirect(toAdminUrl('/admin/team', 'success', 'Poradie tímu bolo uložené.'));
  } catch (error) {
    rethrowRedirectError(error);
    redirect(toAdminUrl('/admin/team', 'error', error instanceof Error ? error.message : 'Zmena poradia zlyhala.'));
  }
}

export async function createSchoolAction(formData: FormData): Promise<void> {
  try {
    await requireAdmin();
    const name = textValue(formData, 'name');
    const address = textValue(formData, 'address');
    if (!name) redirect(toAdminUrl('/admin/schools', 'error', 'Vyplňte názov školy.'));
    await createSchool({ name, ...(address ? { address } : {}) });
    revalidateSiteContentPaths();
    redirect(toAdminUrl('/admin/schools', 'success', 'Škola bola pridaná.'));
  } catch (error) {
    rethrowRedirectError(error);
    redirect(toAdminUrl('/admin/schools', 'error', error instanceof Error ? error.message : 'Pridanie školy zlyhalo.'));
  }
}

export async function updateSchoolAction(formData: FormData): Promise<void> {
  try {
    await requireAdmin();
    const id = textValue(formData, 'id');
    const name = textValue(formData, 'name');
    const address = textValue(formData, 'address');
    if (!id || !name) redirect(toAdminUrl('/admin/schools', 'error', 'Vyplňte názov školy.'));
    if (!await updateSchool(id, { name, ...(address ? { address } : {}) })) throw new Error('Škola sa nenašla.');
    revalidateSiteContentPaths();
    redirect(toAdminUrl('/admin/schools', 'success', 'Škola bola upravená.'));
  } catch (error) {
    rethrowRedirectError(error);
    redirect(toAdminUrl('/admin/schools', 'error', error instanceof Error ? error.message : 'Úprava školy zlyhala.'));
  }
}

export async function deleteSchoolAction(formData: FormData): Promise<void> {
  try {
    await requireAdmin();
    const id = textValue(formData, 'id');
    if (!id) redirect(toAdminUrl('/admin/schools', 'error', 'Chýba identifikátor školy.'));
    if (!await deleteSchoolById(id)) throw new Error('Škola sa nenašla.');
    revalidateSiteContentPaths();
    redirect(toAdminUrl('/admin/schools', 'success', 'Škola bola odstránená.'));
  } catch (error) {
    rethrowRedirectError(error);
    redirect(toAdminUrl('/admin/schools', 'error', error instanceof Error ? error.message : 'Odstránenie školy zlyhalo.'));
  }
}

export async function reorderSchoolsAction(formData: FormData): Promise<void> {
  try {
    await requireAdmin();
    await reorderSchools(textValue(formData, 'order'));
    revalidateSiteContentPaths();
    redirect(toAdminUrl('/admin/schools', 'success', 'Poradie škôl bolo uložené.'));
  } catch (error) {
    rethrowRedirectError(error);
    redirect(toAdminUrl('/admin/schools', 'error', error instanceof Error ? error.message : 'Zmena poradia zlyhala.'));
  }
}

export async function createDocumentAction(formData: FormData): Promise<void> {
  try {
    await requireAdmin();

    const title = textValue(formData, 'title');
    const type = textValue(formData, 'type') as DocumentType;
    const file = formData.get('file');

    if (!title || !['statut', 'uznesenie', 'iny'].includes(type)) {
      redirect(toAdminUrl('/admin/documents', 'error', 'Vyplňte názov a typ dokumentu.'));
    }

    if (!(file instanceof File)) {
      redirect(toAdminUrl('/admin/documents', 'error', 'Priložte platný súbor dokumentu.'));
    }

    const uploaded = await uploadFileToR2(file, 'documents', [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ]);

    await createDocumentRecord({
      title,
      type,
      fileUrl: uploaded.url,
      fileKey: uploaded.key,
    });
    revalidatePath('/dokumenty');
    revalidatePath('/admin/documents');
    redirect(toAdminUrl('/admin/documents', 'success', 'Dokument bol úspešne nahraný.'));
  } catch (error) {
    rethrowRedirectError(error);
    const message = error instanceof Error ? error.message : 'Nahrávanie dokumentu zlyhalo.';
    redirect(toAdminUrl('/admin/documents', 'error', message));
  }
}

export async function deleteDocumentAction(formData: FormData): Promise<void> {
  try {
    await requireAdmin();

    const id = textValue(formData, 'id');
    if (!id) {
      redirect(toAdminUrl('/admin/documents', 'error', 'Chýba identifikátor dokumentu.'));
    }

    const found = await getDocumentById(id);

    if (!found) {
      redirect(toAdminUrl('/admin/documents', 'error', 'Dokument sa nenašiel.'));
    }

    await deleteDocumentById(id);
    await deleteFileFromR2(found.fileKey);

    revalidatePath('/dokumenty');
    revalidatePath('/admin/documents');
    redirect(toAdminUrl('/admin/documents', 'success', 'Dokument bol zmazaný.'));
  } catch (error) {
    rethrowRedirectError(error);
    const message = error instanceof Error ? error.message : 'Mazanie dokumentu zlyhalo.';
    redirect(toAdminUrl('/admin/documents', 'error', message));
  }
}

export async function createNewsAction(formData: FormData): Promise<void> {
  try {
    await requireAdmin();

    const title = textValue(formData, 'title');
    const summary = textValue(formData, 'summary');
    const content = textValue(formData, 'content');
    const rawImageFiles = formData.getAll('images').filter((value): value is File => value instanceof File && value.size > 0);
    const imageOrder = textValue(formData, 'imageOrder');
    const coverSourceIndexRaw = textValue(formData, 'coverSourceIndex');
    const rawPublishedAt = textValue(formData, 'publishedAt');

    if (!title || !summary || !content) {
      redirect(toAdminUrl('/admin/news', 'error', 'Vyplňte nadpis, úvod aj text článku.'));
    }

    const order = parseOrderedIndices(imageOrder, rawImageFiles.length);
    const orderedFiles = order.map((sourceIndex) => ({ sourceIndex, file: rawImageFiles[sourceIndex] }));
    const coverSourceIndex = Number.parseInt(coverSourceIndexRaw, 10);

    const uploadedImages = await Promise.all(
      orderedFiles.map(({ file }) => uploadFileToR2(file, 'news', ['image/jpeg', 'image/png', 'image/webp'])),
    );

    const selectedCoverIndex = orderedFiles.findIndex((entry) => entry.sourceIndex === coverSourceIndex);

    let publishedAt: string | undefined = undefined;
    if (rawPublishedAt) {
      // Browser sends datetime-local in local time (e.g. "2026-06-07T12:34").
      const parsed = new Date(rawPublishedAt);
      if (!Number.isNaN(parsed.getTime())) {
        publishedAt = parsed.toISOString();
      }
    }

    await createNewsRecord({
      title,
      summary,
      content,
      images: uploadedImages.map((image) => ({ url: image.url, key: image.key })),
      coverIndex: selectedCoverIndex >= 0 ? selectedCoverIndex : 0,
      publishedAt,
    });

    revalidatePath('/novinky');
    revalidatePath('/spravy');
    revalidatePath('/admin/news');
    redirect(toAdminUrl('/admin/news', 'success', 'Novinka bola publikovaná.'));
  } catch (error) {
    rethrowRedirectError(error);
    const message = error instanceof Error ? error.message : 'Publikovanie novinky zlyhalo.';
    redirect(toAdminUrl('/admin/news', 'error', message));
  }
}

export async function deleteNewsAction(formData: FormData): Promise<void> {
  try {
    await requireAdmin();

    const id = textValue(formData, 'id');
    if (!id) {
      redirect(toAdminUrl('/admin/news', 'error', 'Chýba identifikátor novinky.'));
    }

    const deleted = await deleteNewsById(id);

    if (!deleted) {
      redirect(toAdminUrl('/admin/news', 'error', 'Novinka sa nenašla.'));
    }

    if (deleted.imageKeys.length > 0) {
      await Promise.all(deleted.imageKeys.map((key) => deleteFileFromR2(key)));
    }

    revalidatePath('/novinky');
    revalidatePath('/spravy');
    revalidatePath('/admin/news');
    redirect(toAdminUrl('/admin/news', 'success', 'Novinka bola zmazaná.'));
  } catch (error) {
    rethrowRedirectError(error);
    const message = error instanceof Error ? error.message : 'Mazanie novinky zlyhalo.';
    redirect(toAdminUrl('/admin/news', 'error', message));
  }
}

export async function createGalleryAction(formData: FormData): Promise<void> {
  try {
    await requireAdmin();

    const title = textValue(formData, 'title');
    const description = textValue(formData, 'description');
    const date = textValue(formData, 'date');
    const location = textValue(formData, 'location');
    const file = formData.get('image');

    if (!title || !description || !date || !location) {
      redirect(toAdminUrl('/admin/gallery', 'error', 'Vyplňte názov, popis, dátum aj miesto.'));
    }

    if (!(file instanceof File)) {
      redirect(toAdminUrl('/admin/gallery', 'error', 'Priložte platný obrázok.'));
    }

    const uploaded = await uploadFileToR2(file, 'gallery', ['image/jpeg', 'image/png', 'image/webp']);

    await createGalleryRecord({
      title,
      description,
      date,
      location,
      imageUrl: uploaded.url,
      imageKey: uploaded.key,
    });

    revalidatePath('/novinky');
    revalidatePath('/galeria');
    revalidatePath('/admin/gallery');
    redirect(toAdminUrl('/admin/gallery', 'success', 'Fotografia bola nahraná.'));
  } catch (error) {
    rethrowRedirectError(error);
    const message = error instanceof Error ? error.message : 'Nahrávanie fotografie zlyhalo.';
    redirect(toAdminUrl('/admin/gallery', 'error', message));
  }
}

export async function deleteGalleryAction(formData: FormData): Promise<void> {
  try {
    await requireAdmin();

    const id = textValue(formData, 'id');
    if (!id) {
      redirect(toAdminUrl('/admin/gallery', 'error', 'Chýba identifikátor fotografie.'));
    }

    const found = await getGalleryById(id);

    if (!found) {
      redirect(toAdminUrl('/admin/gallery', 'error', 'Fotografia sa nenašla.'));
    }

    await deleteGalleryById(id);
    await deleteFileFromR2(found.imageKey);

    revalidatePath('/novinky');
    revalidatePath('/galeria');
    revalidatePath('/admin/gallery');
    redirect(toAdminUrl('/admin/gallery', 'success', 'Fotografia bola zmazaná.'));
  } catch (error) {
    rethrowRedirectError(error);
    const message = error instanceof Error ? error.message : 'Mazanie fotografie zlyhalo.';
    redirect(toAdminUrl('/admin/gallery', 'error', message));
  }
}
