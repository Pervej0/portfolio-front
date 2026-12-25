import { BritishCouncilIcon, CubixTechnologyIcon, GenexIcon, TunicaIcon } from "@/asset";

type Experience = {
  company: string;
  logo: string | null;
  position: string;
  period: string;
  location: string | null;
  points: string[];
  reflection: string | null;
  tags: string[];
};

export const experiences: Experience[] = [
  {
    company: "Be Data Solutions",
    logo: null,
    position: "Software and Data Engineer",
    period: "Current role",
    location: "Shyamoli, Dhaka, Bangladesh",
    // Add responsibilities here when Pervej supplies them.
    points: [],
    reflection: null,
    tags: [],
  },
  {
    company: "Cubix Technology",
    logo: CubixTechnologyIcon,
    position: "Junior Software Developer",
    period: "2025",
    location: "Banasree, Dhaka",
    points: [
      "Developed and upgraded web applications for CubixSMB, an ERP-based hotel management system, and fixed emerging bugs.",
      "Resolved UI bugs and designed responsive, user-friendly pages and layouts.",
      "Integrated APIs to display dynamic data and built custom admin panels for clients.",
    ],
    reflection:
      "Worked in a software development team, collaborating with senior developers and receiving feedback that helped me improve my strategies. Among them, Shoriful Vai (Senior Developer) was an exceptional mentor, always helpful and open to questions from juniors.",
    tags: ["PHP/Laravel", "ERP system", "Frontend"],
  },
  {
    company: "Genex Infosys Limited",
    logo: GenexIcon,
    position: "Software Integration Engineer (Intern)",
    period: "2024",
    location: "Gulshan, Dhaka",
    points: [
      "Managed the NBR VAT collection project using EFDMs and SDC devices.",
      "Handled SQLite databases for device applications.",
      "Developed a tool to convert NBR data to Excel, streamlining processes and reducing workload.",
    ],
    reflection:
      "Worked with the software team and managed sales data via EFD/SDC devices in Dhaka. Gained valuable guidance from Project Manager Zakir Ahmed and Project Lead Kamruzzaman Sir.",
    tags: ["SQLite", "Node.js", "Software integration", "Devices"],
  },
  {
    company: "TunicaLabs Media Pvt Ltd",
    logo: TunicaIcon,
    position: "Software Developer (Intern)",
    period: "2022",
    location: "Mumbai, India",
    points: [
      "Worked on the James Hardie project using Next.js, gaining industry-standard experience.",
      "Focused on component development, API integration and bug resolution.",
      "Managed daily tasks efficiently via Jira.",
    ],
    reflection:
      "Worked with a multicultural development team that enhanced my communication skills. There I practiced an industry-standard workflow and gained real-world experience.",
    tags: ["React/Next.js", "Agile", "Frontend"],
  },
  {
    company: "British Council Bangladesh",
    logo: BritishCouncilIcon,
    position: "Venue Staff, Invigilator",
    period: "Ongoing, freelance",
    location: null,
    points: [
      "Work with a UK-based organization offering flexible freelance jobs.",
      "Conducted exams for Cambridge, Pearson Edexcel, Oxford AQA and IELTS.",
      "Follow the British Council Code of Conduct strictly.",
    ],
    reflection:
      "Invigilating exams and taking appropriate actions has strengthened my analytical and observational abilities, my attention to detail and decision-making, and my ability to manage responsibilities under pressure.",
    tags: [],
  },
];

export const experienceGallery = [
  { id: 0, title: "TunicaLabs Media Pvt Ltd - Internship Completion Letter", src: "https://i.ibb.co.com/T5b77QM/Md-Pervej-Internship-Completion-Letter-docx.jpg" },
  { id: 1, title: "Genex - Internship Completion Certificate", src: "https://i.ibb.co.com/s9hn2m5n/Genex-Internship-Completion-Certificate.jpg" },
  { id: 2, title: "Genex Infosys - A Normal Day", src: "https://i.ibb.co.com/6JpJ4nDH/Md-Pervej-Hossain-Genex-Infosys.jpg" },
  { id: 3, title: "Venue Staff Training Session", src: "https://i.ibb.co.com/VWvxxp8q/Md-Pervej-Hossain-Venue-Staff-Training.jpg" },
];
