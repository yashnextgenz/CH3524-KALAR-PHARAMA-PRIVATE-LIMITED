/**
 * Company details still to come from the client. This is the only file to edit
 * when they arrive: replace a `null` with the real value and it appears on the
 * About page in its finished form.
 *
 * Never fill a gap with a guess. These are facts about a real company.
 */

/**
 * true:  gaps are shown, marked "To be added", so the page can be reviewed.
 * false: gaps are hidden, and so is any section with nothing in it yet.
 * Set this to false before the website goes live, unless every gap is filled.
 */
export const SHOW_GAPS = true;

/** Add or remove people freely. Photos go in public/images, upright, 4:5. */
export const LEADERS: {
  name: string | null;
  role: string | null;
  bio: string | null;
  /** For example "/images/leader-name.jpg" */
  photo: string | null;
}[] = [
  { name: null, role: null, bio: null, photo: null },
  { name: null, role: null, bio: null, photo: null },
  { name: null, role: null, bio: null, photo: null },
];

/** In order of time. Titles are suggestions; correct them with the client. */
export const MILESTONES: { year: string | null; title: string; text: string | null }[] = [
  { year: null, title: "The company is founded", text: null },
  { year: null, title: "First brands", text: null },
  { year: null, title: "Distribution in Tamil Nadu", text: null },
  { year: null, title: "The next step", text: null },
];

/** Values as they should read, for example "120+". */
export const REACH: { label: string; value: string | null }[] = [
  { label: "Stockists supplied", value: null },
  { label: "Hospitals and clinics served", value: null },
  { label: "Districts covered", value: null },
  { label: "People in our team", value: null },
];

export const CREDENTIALS: { label: string; value: string | null }[] = [
  { label: "Company registration (CIN)", value: null },
  { label: "GST registration", value: null },
  { label: "Drug licence", value: null },
  { label: "Certifications", value: null },
];
