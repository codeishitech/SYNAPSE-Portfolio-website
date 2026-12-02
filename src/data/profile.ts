import type {ProfileData} from '../types/portfolio';

export const PROFILE: ProfileData = {
  brand: 'SYNAPSE',
  tagline: 'A Universe of Intelligence.',
  statement: 'Exploring Intelligence. Engineering Possibilities.',
  owner: {
    name: 'Ishita Singh',
    positioning: 'AI/ML Engineer · Researcher · Builder',
    degree: 'B.Tech in Computer Science & Engineering',
    year: 'Third Year Undergraduate',
    institution: 'Noida Institute of Engineering and Technology (NIET)',
    location: 'Greater Noida, India',
    cgpa: '9.58 / 10',
    bioShort:
      'Exploring intelligence at the intersection of artificial intelligence, neuroscience, and engineering.',
    aboutOpening: [
      'I am a Computer Science student driven by a dual curiosity: building intelligent software systems and understanding how intelligence emerges from data, computation, and biological neural circuits.',
      'My work spans machine learning, deep learning, computer vision, computational neuroscience, and EEG-based brain-computer interface systems—grounded in reproducible experimentation rather than black-box assumptions.',
      'I enjoy moving fluidly between research and engineering: formulating a hypothesis, designing controlled ablations and validation pipelines, and turning verified insights into practical, interactive applications.',
    ],
    academicJourney:
      'Currently in my third year of B.Tech Computer Science & Engineering at NIET, Greater Noida (CGPA: 9.58/10), I work across algorithmic problem-solving, statistical modeling, and neural computation. Alongside coursework, I contribute to an ongoing undergraduate research project focused on transfer learning for handwritten character recognition and word segmentation. I also represented my institution in Smart India Hackathon (SIH26001) with LandslideGuard.',
    engineeringPhilosophy:
      'Models earn trust through rigorous validation, explicit limitations, and thoughtful engineering. Whether evaluating cross-subject Leave-One-Subject-Out generalization in EEG motor imagery, aligning CNN receptive fields to macaque V1 recordings, or choosing PR-AUC over misleading accuracy on imbalanced geospatial landslide data, I treat empirical honesty and clean system architecture as inseparable.',
    researchInterests: [
      'NeuroAI',
      'Brain-Computer Interfaces',
      'Computational Neuroscience',
      'Medical AI',
      'Computer Vision',
      'Applied Machine Learning',
    ],
  },
  links: {
    githubUsername: 'codeishitech',
    githubUrl: 'https://github.com/codeishitech',
    repoUrl: 'https://github.com/codeishitech/synapse-portfolio',
    linkedinUrl: 'https://www.linkedin.com/in/ishita-singh-a72125346/',
    leetcodeUrl: 'https://leetcode.com/u/codeishitech/',
    kaggleUrl: 'https://www.kaggle.com/singhishitaa',
    // Drop a verified PDF at public/resume/Ishita_Singh_Resume.pdf and set resumeConfigured: true
    resumePdfPath: 'resume/Ishita_Singh_Resume.pdf',
    resumeConfigured: false,
  },
};
