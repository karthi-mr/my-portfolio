export type EducationData = {
  title: string;
  name: string;
  period: string;
  major: string;
  marks: string;
};

export const educationData = {
  college: {
    title: "Bachelor of Engineering",
    name: "Karpagam College of Engineering",
    period: "June 2016 - April 2020",
    major: "Mechanical Engineering",
    marks: "CGPA: 7.93",
  },
  grade12: {
    title: "XII Grade (12th)",
    name: "Adharsh Vidhyalaya HR SEC School",
    period: "June 2015 - April 2016",
    major: "Mathematics & Biology",
    marks: "80.75%",
  },
  grade10: {
    title: "X Grade (10th)",
    name: "Adharsh Vidhyalaya HR SEC School",
    period: "June 2013 - April 2014",
    major: "General Science",
    marks: "94.4%",
  },
} satisfies Record<string, EducationData>;
