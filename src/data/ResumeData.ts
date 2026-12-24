/*
 * Text used only on the résumé page (/resume). Experience, skills, projects, certificates, education and contact
 * details come from the other data files, so the résumé always matches the rest of the site.
 */

export const RESUME = {
  headline: "Senior Data Scientist | AI/ML, NLP, Python",
  summary:
    "Senior Data Scientist working on AI/ML, with 4+ years of experience across software quality, data and engineering. " +
    "Started in QA at Zoho Corporation, moved from data analysis into Java and Python automation at AquilaTest, and now " +
    "takes AI/ML work from data and experiments to reliable, production-ready software.",
  /** the newest certificates to list; the rest are counted, with a link to the Certificates page */
  certificateCount: 8,
} as const;
