# Site Content CMS Design

## Goal

Make the public MSZ Košice homepage, About page, members page, school list, and calendar-page copy editable by a signed-in administrator. Keep the calendar event feed synchronized from Google Calendar.

## Scope and decisions

- Google Calendar remains the sole source for calendar events. The CMS controls only the `/kalendar` title, introductory copy, and empty-state copy.
- The existing document and news workflows are unchanged.
- All currently hard-coded editorial copy on `/`, `/o-nas`, and `/clenovia` becomes editable. This includes headings, descriptions, CTA labels and URLs, value/priorities, timeline milestones, and structure cards.
- Team members are records with a role/position, name, optional photo, and explicit display order. Administrators can add, edit, reorder, and remove them. Replacing or deleting a photo removes the old R2 object after the database update.
- Schools are records with a name, optional address, and explicit display order. Administrators can add, edit, reorder, and remove them.
- The editable members-page section title and description use “Tím MSZ Košice” by default, but can be renamed by the administrator.
- Homepage and About-page image fields are editable and stored in R2. Existing local images are used as defaults until an administrator uploads a replacement; this avoids copying existing assets to R2 during deployment.
- A fresh database is populated with the website's current hard-coded text and initial team/school records. Existing populated databases get all new tables plus defaults without touching documents, news, or gallery content.

## Data model

`site_content` stores exactly one JSONB document under key `site-content-v1`. Its TypeScript type is `SiteContent`, built from these focused nested types:

- `HomeContent`: hero badge/title/emphasis/tagline; primary and secondary CTA labels and URLs; priority heading/description; ordered priority cards; About-preview heading/subheading/body/value labels/quote; optional `heroImage` and `aboutImage` uploads.
- `AboutContent`: hero title/emphasis/tagline; story heading/body paragraphs; vision heading/body paragraphs/value labels; timeline heading and ordered milestones; structure heading and ordered cards; optional vision image.
- `MembersPageContent`: eyebrow, title/emphasis, introductory text, team section title, schools section title and description, and missing-school call to action.
- `CalendarPageContent`: title, introductory text, and empty-state text.

`team_members` has `id`, `role`, `name`, nullable `photo_url`, nullable `photo_key`, and `sort_order`.

`schools` has `id`, `name`, nullable `address`, and `sort_order`.

The page-content JSON uses a small fixed icon vocabulary (`trophy`, `palette`, `bus`, `megaphone`, `users`, `shield`, `award`, `calendar`, `star`, `check`) selected by a `<select>` in admin. The public pages map it to Lucide icons. This keeps editor data safe and avoids storing executable component information in PostgreSQL.

## CMS interaction model

`/admin/content` is the editable Website content workspace. It is divided into four forms: Homepage, About us, Members and schools, Calendar page. Content fields are prefilled from `getSiteContent()` and saved by an authenticated `updateSiteContentAction`. Multipart saves can upload replacement homepage/About images.

`/admin/team` lists members in order and offers a create form plus one inline edit form per member. An edit can leave the existing photo intact, replace it, or explicitly remove it. Controls move an item one place earlier/later without changing the relative order of other records.

`/admin/schools` uses the same add/edit/delete/reorder pattern, without media upload.

Every mutating action validates the exact form fields, calls `requireAdmin`, writes through `contentStore`, invalidates affected public/admin routes, and redirects back with a Slovak success/error message.

## Public rendering and resilience

The public pages load the records and site content server-side. Page layout and visual system stay intact; only data sources change. If a content row has not been created yet, `getSiteContent()` returns the fully populated default object, so an empty/new database never creates a blank public page. Missing team-member photos render the existing user placeholder.

Static metadata remains stable initially; editable body content does not alter route structure or Google Calendar configuration.

## Validation and testing

- Add a lightweight TypeScript test runner using Node's `node:test` through `tsx`.
- Unit-test content normalization/default fallbacks, safe icon names, and ordered-record helpers without a database.
- Verify invalid form values are rejected before an R2 upload or data write through exported pure validation functions.
- Verify with the full test command, lint, TypeScript/Next production build, and a local browser pass that changes in the admin UI appear on each relevant public route. Test the Google Calendar feed still renders independently of the new editable calendar copy.

## Security and data lifecycle

- All mutation paths stay server actions protected by `requireAdmin`.
- Image uploads use the established R2 MIME/size validation and a dedicated `site-content` or `team` prefix.
- New files are uploaded before a database reference changes; failed mutations report an error rather than claiming success.
- After a committed replacement/deletion, old R2 keys are deleted best-effort using the existing helper. A database row is never deleted before its metadata has been read.
