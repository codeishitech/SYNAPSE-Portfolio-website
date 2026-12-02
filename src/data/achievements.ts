import type {AchievementItem} from '../types/portfolio';

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'ach-academic-cgpa',
    category: 'Academic',
    title: 'B.Tech Computer Science — 9.58 / 10 CGPA',
    badgeText: '9.58 / 10 CGPA',
    organization: 'NIET, Greater Noida',
    period: '2024 – Present (3rd Year)',
    status: 'Verified Academic Standing',
    description:
      'Maintained a cumulative GPA of 9.58/10 across core computer science, mathematics, algorithms, and machine learning coursework.',
    verificationNote:
      'Second-year college topper standing noted for confirmation against official institutional rank list.',
  },
  {
    id: 'ach-research-assistant',
    category: 'Research',
    title: 'Undergraduate Research Assistant — Transfer Learning & OCR',
    badgeText: 'Undergraduate Research',
    organization: 'NIET, Greater Noida',
    period: 'August 2026 – Present',
    status: 'Ongoing Research',
    description:
      'Conducting research on 52-class handwritten character recognition using transfer learning, comparing multiple CNN backbones with a shared classification head across frozen-backbone and fine-tuning stages, alongside a word segmentation extension.',
  },
  {
    id: 'ach-manuscript',
    category: 'Publication',
    title: 'V1 Neural Response Modelling — Manuscript in Preparation',
    badgeText: 'Computational Neuroscience / Neural Encoding',
    organization: 'Computational Neuroscience / Neural Encoding',
    period: 'Ongoing',
    status: 'In Preparation',
    description:
      'Preparing a research manuscript based on modelling primary visual cortex (V1) neural responses to natural images. The work investigates spatially informed feature representations and their relationship with neural response prediction.',
  },
  {
    id: 'ach-sih',
    category: 'Hackathon',
    title: 'Smart India Hackathon (SIH26001) — LandslideGuard',
    badgeText: 'Internal Winner · Institutional Rep.',
    organization: 'Smart India Hackathon · NIET',
    period: '2026',
    status: 'Institutional Representative',
    description:
      'Won the internal institutional hackathon round for problem statement SIH26001 by engineering an AI + GIS landslide susceptibility and risk monitoring pipeline for Northeast India using GSI inventory, GLC, SRTM DEM terrain features, and XGBoost.',
  },
];
