import type {ProjectCaseStudy} from '../types/portfolio';

export const PROJECTS: ProjectCaseStudy[] = [
  {
    id: 'proj-motormind',
    slug: 'motormind-eeg-bci',
    title: 'MotorMind — EEG-Based Motor Imagery Classification',
    shortTitle: 'MotorMind EEG-BCI',
    subtitle: 'Cross-subject left vs. right hand motor imagery decoding using PhysioNet EEGMMIDB',
    worldId: 'neuroverse',
    categories: ['Neuroscience', 'BCI', 'Deep Learning', 'Machine Learning', 'Research'],
    domain: 'Brain-Computer Interfaces · EEG Signal Processing',
    year: '2026',
    status: 'Ongoing Research',
    role: 'Researcher & Pipeline Developer',
    featured: true,
    visualizerType: 'motormind-eeg',
    summary:
      'A reproducible EEG signal processing and classification study distinguishing imagined left-hand (T1) and right-hand (T2) movements on the PhysioNet EEGMMIDB dataset across classical CSP/FBCSP baselines and EEGNet Fusion V2.',
    problemStatement:
      'Non-invasive EEG recordings exhibit pronounced inter-subject variability, low signal-to-noise ratios, and session drift. Models trained on pooled or random splits often overstate generalization when evaluated on unseen participants.',
    motivation:
      'Understanding how spatial-spectral filters and compact convolutional architectures behave under strict Leave-One-Subject-Out (LOSO) evaluation is essential before any motor-imagery pipeline can move toward adaptive assistive BCI interfaces.',
    technicalChallenges: [
      'Auditing and filtering 201 valid EDF recordings across 69 participants while identifying 9 corrupt or truncated recordings.',
      'Aligning both 3-channel sensorimotor subsets (C3, Cz, C4) and standardized 64-channel arrays of shape (3013, 64, 640) at 160 Hz.',
      'Preventing subject data leakage by enforcing 69-fold Leave-One-Subject-Out cross-validation.',
      'Controlling epoch-wise filtering assumptions during Mu (8–13 Hz) vs. Beta (13–30 Hz) frequency-band comparisons.',
    ],
    datasetAndPreprocessing:
      'PhysioNet EEG Motor Movement/Imagery Dataset (EEGMMIDB): 201 valid EDF recordings from 69 participants (S001–S070) sampled at 160 Hz. A multi-step MNE preprocessing workflow (step1–step5) verifies raw EDF integrity, applies 8–30 Hz bandpass filtering, and extracts 4-second (640-sample) motor imagery epochs yielding 3,013 consolidated trials (3-channel: 1,525 Left / 1,488 Right; 64-channel: 1,510 Left / 1,503 Right).',
    architectureOverview:
      'Parallel experimental tracks: (1) Classical Common Spatial Patterns + Linear Discriminant Analysis (CSP-LDA), (2) Filter Bank CSP (FBCSP) isolating Mu (8–13 Hz), Beta (13–30 Hz), and combined (8–30 Hz) sub-bands, and (3) EEGNet Fusion V2 compact temporal-spatial convolutional network with dedicated LOSO evaluation script.',
    methodology: [
      'Built a deterministic 7-stage EDF inspection, 8–30 Hz bandpass filtering, trial extraction, and signal-quality audit pipeline.',
      'Constructed both 3-channel (C3, Cz, C4) and 64-channel standardized epoch tensors for spatial resolution comparison.',
      'Evaluated classical CSP-LDA under both random split and 69-fold LOSO cross-validation to expose subject generalization gaps.',
      'Implemented EEGNet Fusion V2 training workflows (run_eegnet_random_split.py and run_eegnet_fusion_v2_loso.py) in PyTorch.',
    ],
    individualContribution:
      'Designed and implemented the end-to-end EDF validation pipeline, 64-channel consolidation scripts, CSP-LDA and FBCSP experiments, automated training reports, and EEGNet Fusion V2 training scripts.',
    experiments: [
      'CSP-LDA Random Split Baseline: 61.19% accuracy, 61.20% balanced accuracy, 0.6799 ROC-AUC.',
      'CSP-LDA 69-Fold LOSO (3,013 trials): 59.61% pooled accuracy, 0.6424 ROC-AUC (vs. 50.61% majority-class reference; per-participant range 40.00%–93.33%).',
      'FBCSP LOSO Band Comparison: Baseline 59.54%, Combined 8–30 Hz 59.61%, Mu 8–13 Hz 59.74%, Beta 13–30 Hz 59.94% (epoch-wise filtering caveat documented).',
      'EEGNet Fusion Initial Random Split: 53.76% test accuracy (best epoch 11); LOSO V2 evaluation workflow implemented for ongoing experimentation.',
    ],
    resultsSummary:
      'Established verified cross-subject LOSO baselines (59.61% pooled accuracy, 0.6424 ROC-AUC across 69 unseen participants) and demonstrated the performance gap between random-split and subject-independent evaluation.',
    limitations: [
      'Ongoing offline research prototype; not validated for real-time closed-loop BCI or clinical use.',
      'FBCSP frequency-band comparison involves an epoch-wise filtering consideration requiring additional methodological verification.',
      'Final EEGNet Fusion V2 LOSO benchmark report is still in active experimentation and not yet published.',
    ],
    futureImprovements: [
      'Complete full 69-fold LOSO reporting for EEGNet Fusion V2 and compare against Riemannian covariance alignment.',
      'Eliminate epoch-edge filtering artifacts via continuous recording filtering prior to epoch slicing.',
      'Evaluate subject-adaptive fine-tuning using minimal calibration trials.',
    ],
    techStack: ['Python', 'PyTorch', 'MNE-Python', 'Scikit-Learn', 'NumPy', 'SciPy'],
    metrics: [
      {label: 'Participants / Trials', value: '69 / 3,013', context: 'PhysioNet EEGMMIDB (160 Hz)', verified: true},
      {label: 'CSP-LDA LOSO Acc.', value: '59.61%', context: '0.6424 ROC-AUC (69-fold)', verified: true},
      {label: 'Bandpass Window', value: '8–30 Hz', context: 'Mu (8–13) & Beta (13–30)', verified: true},
    ],
    outcomes: [
      'Produced a fully audited, reproducible 64-channel and 3-channel EEG dataset pipeline with SHA-256 verification.',
      'Quantified real inter-subject variance (40.0% to 93.3% participant accuracy range) under strict LOSO validation.',
    ],
    repoUrl: 'https://github.com/codeishitech/MotorMind-EEG-BCI',
    verificationNote:
      'Metrics verified directly from repository README.md and results/reports/training_report.md. Project is explicitly an offline research prototype.',
    benchmarkSeries: [
      {label: 'Majority Ref.', primary: 50.61},
      {label: 'EEGNet (Init Split)', primary: 53.76},
      {label: 'FBCSP Base (LOSO)', primary: 59.54},
      {label: 'CSP-LDA (LOSO)', primary: 59.61},
      {label: 'FBCSP Beta (LOSO)', primary: 59.94},
      {label: 'CSP-LDA (Rand)', primary: 61.19},
    ],
  },
  {
    id: 'proj-v1-encoding',
    slug: 'v1-neural-response-modelling',
    title: 'V1 Neural Response Modelling — Receptive-Field-Aware Encoding',
    shortTitle: 'V1 Neural Encoding',
    subtitle: 'Predicting macaque primary visual cortex (V1) single-unit firing rates from natural images',
    worldId: 'neuroverse',
    categories: ['Neuroscience', 'Deep Learning', 'Computer Vision', 'Research'],
    domain: 'Computational Neuroscience · NeuroAI',
    year: '2026',
    status: 'Ongoing Research',
    role: 'Independent Researcher',
    featured: true,
    visualizerType: 'v1-encoding',
    summary:
      'A forward neural encoding study on the CRCNS pvc-8 dataset demonstrating that restricting pretrained VGG-16 feature extraction to each neuron’s spatial receptive field dramatically outperforms global average pooling.',
    problemStatement:
      'Predicting single-unit cortical spike counts from arbitrary natural images requires aligning deep convolutional feature maps with the localized retinotopic receptive field (RF) geometry of biological V1 neurons.',
    motivation:
      'Accurate forward stimulus-to-response models are foundational to both systems neuroscience and the inverse stimulation problem in cortical visual prostheses.',
    technicalChallenges: [
      'Mapping per-unit RF coordinates (μx, μy, σx, σy) from degrees of visual angle onto VGG-16 Layer 16 (28×28) spatial feature cells.',
      'Handling 106 ms stimulus presentations with a 50 ms neural latency offset across 20 repeated trials per image.',
      'Identifying and controlling for 11 duplicate RF_SPATIAL coordinate entries across 26 INDCENT units caused by closely spaced Utah array electrodes.',
    ],
    datasetAndPreprocessing:
      'CRCNS pvc-8 (Kohn & Coen-Cagli, 2015), Session 01: anesthetized macaque (Macaca fascicularis) Utah array multi-electrode recordings across 102 channels, focusing on 26 spike-sorted centered (INDCENT) units over 540 static natural images (320×320 grayscale, replicated to 3 RGB channels, resized to 224×224 with ImageNet normalization).',
    architectureOverview:
      'Pretrained frozen VGG-16 extracts intermediate post-ReLU representations at Layer 16 ([B, 256, 28, 28]). Two pooling branches—Global Average Pooling ([B, 256] shared) vs. per-unit Receptive-Field-Cropped Pooling ([B, 256] unit-specific)—feed cross-validated Ridge regression (RidgeCV) predicting held-out trial-averaged firing rates.',
    methodology: [
      'Extracted trial-averaged firing rates within latency-corrected windows (50 ms post-onset offset) from raw MATLAB spike trains.',
      'Attached PyTorch forward hooks to frozen VGG-16 Layer 16 (end of conv block 3) following Uran et al. (2022).',
      'Projected monitor visual field coordinates (120° × 95°; 4.29° W × 3.39° H per cell) to crop unit-specific RF feature patches.',
      'Trained per-unit RidgeCV models on image-stratified train/test splits and evaluated held-out explained variance.',
    ],
    individualContribution:
      'Independently implemented the full notebook pipeline (01_data_and_response through 04_inversion), RF coordinate transformation, RidgeCV encoding comparison, and electrode RF duplicate audit.',
    experiments: [
      'Global Average Pooling Baseline across 26 V1 units: mean explained variance = 0.068.',
      'RF-Cropped Feature Pooling across 26 V1 units: mean explained variance = 0.168 (~2.5× improvement).',
      'Unit-level win rate: 24 out of 26 recorded V1 neurons improved under RF-aware spatial pooling.',
    ],
    resultsSummary:
      'RF-aware spatial feature selection raised mean held-out explained variance from 0.068 to 0.168 (~2.5× gain), improving predictions for 24 of 26 V1 neurons.',
    limitations: [
      'Evaluated on Session 01 (26 centered units from 1 animal) as an independent research baseline; not yet generalized across all 10 sessions.',
      '11 duplicate RF positions in RF_SPATIAL reflect correlated multi-unit activity on adjacent electrodes.',
      'Unpublished independent study; surround modulation and multi-layer comparisons remain in active development.',
    ],
    futureImprovements: [
      'Compare RF-only, full-image, and RF-plus-surround conditions to quantify contextual modulation.',
      'Benchmark VGG-16 Layer 4, Layer 16, and Layer 23 depth sensitivity.',
      'Extend evaluation across remaining CRCNS pvc-8 sessions.',
    ],
    techStack: ['Python', 'PyTorch', 'Scikit-Learn', 'NumPy', 'SciPy', 'Jupyter Notebook'],
    metrics: [
      {label: 'RF-Aware Exp. Var.', value: '0.168', context: 'vs. 0.068 global baseline', verified: true},
      {label: 'Units Improved', value: '24 / 26', context: 'CRCNS pvc-8 Session 01', verified: true},
      {label: 'Feature Layer', value: 'VGG-16 L16', context: '256 ch · 28×28 spatial map', verified: true},
    ],
    outcomes: [
      'Confirmed the empirical importance of matching CNN spatial pooling footprints to biological receptive fields.',
      'Documented electrode RF coordinate duplication in CRCNS pvc-8 Session 01 for rigorous downstream control.',
    ],
    repoUrl: 'https://github.com/codeishitech/Predicting-Primary-Visual-Cortex-V1-Neural-Responses',
    verificationNote:
      'Explained variance improvement (0.068 to 0.168) and 24/26 unit count verified directly in repository README.md. Independent unpublished research.',
    benchmarkSeries: [
      {label: 'Global Avg Pool Baseline', primary: 0.068},
      {label: 'RF-Cropped Encoding', primary: 0.168},
    ],
  },
  {
    id: 'proj-character-recog',
    slug: 'handwritten-character-recognition',
    title: 'Handwritten Character Recognition — Classical Descriptors & Transfer Learning',
    shortTitle: 'Character Recognition',
    subtitle: 'OpenCV preprocessing, HOG/SIFT baselines, and ongoing 52-class transfer learning research at NIET',
    worldId: 'vision-world',
    categories: ['Computer Vision', 'Deep Learning', 'Machine Learning', 'Research'],
    domain: 'Computer Vision · Transfer Learning & OCR',
    year: '2026',
    status: 'Ongoing Research',
    role: 'Undergraduate Research Assistant (NIET)',
    featured: true,
    visualizerType: 'character-recog',
    summary:
      'A multi-stage handwritten character recognition research program uniting the public Character_Recog OpenCV + HOG/SIFT codebase with ongoing NIET transfer-learning experiments across five CNN backbones and 52 character classes.',
    problemStatement:
      'Handwritten script recognition faces substantial stroke thickness variation, background shading noise, and high inter-class visual similarity across 52 character classes.',
    motivation:
      'Comparing handcrafted local gradient descriptors against frozen and fine-tuned convolutional transfer-learning backbones establishes systematic architectural trade-offs for character and segmented-word recognition.',
    technicalChallenges: [
      'Standardizing raw handwritten scans through Otsu thresholding, contour bounding-box cropping, and 128×128 resizing.',
      'Reducing 4,000+ dimensional HOG descriptors via IncrementalPCA without losing fine stroke discriminability.',
      'Evaluating VGG16, VGG19, ResNet152, DenseNet201, and Xception with a shared classification head across 52 classes.',
      'Extending isolated character classification to multi-character word segmentation.',
    ],
    datasetAndPreprocessing:
      'Public Character_Recog repository processes Maithili handwritten character images (128×128) via image_preprocessing.py (mean/Gaussian filtering, Otsu binarization, contour cropping). Ongoing NIET research extends evaluation to a 52-class handwritten character benchmark and word segmentation inputs.',
    architectureOverview:
      'Two complementary pipelines: (1) Public repository pipeline extracting HOG (compressed via IncrementalPCA to 4,000 dims) and SIFT (128-dim, with/without 8×8 shading) fed into GridSearchCV SVM, Random Forest, and Gaussian Naive Bayes; (2) Ongoing NIET transfer-learning pipeline comparing VGG16, VGG19, ResNet152, DenseNet201, and Xception backbones with a shared classification head across frozen-backbone and fine-tuning phases.',
    methodology: [
      'Implemented automated OpenCV preprocessing (Gaussian blur, Otsu threshold, contour bounding crop, 128×128 resize) in image_preprocessing.py.',
      'Extracted HOG and SIFT feature datasets stored in HDF5 (.h5) with MinMaxScaler and StandardScaler comparisons in Char_OCR.ipynb.',
      'Trained GridSearchCV SVM (linear/poly/RBF), Random Forest, and GaussianNB baselines across shading conditions.',
      'Conducting ongoing transfer-learning experiments at NIET (started August 2026) comparing 5 CNN backbones with frozen and fine-tuned schedules plus word segmentation.',
    ],
    individualContribution:
      'Built preprocessing and feature-extraction pipelines in Character_Recog and leading the ongoing transfer-learning architecture experiments across 52 character classes.',
    experiments: [
      'HOG + IncrementalPCA (4,000 dims) with SVM / Random Forest / Naive Bayes across shading and scaler variants.',
      'SIFT (128-dim, 150 bins) with SVM / Random Forest / Naive Bayes.',
      'Ongoing 52-class transfer learning comparison: VGG16, VGG19, ResNet152, DenseNet201, Xception (shared head, frozen vs. fine-tuned).',
    ],
    resultsSummary:
      'Classical preprocessing and feature pipelines are committed in Character_Recog. Final 52-class transfer-learning accuracy figures are currently undergoing test-split and methodology verification and are intentionally withheld until confirmed.',
    limitations: [
      'Committed Char_OCR.ipynb cells do not yet store executed test accuracy outputs.',
      'Benchmark accuracy figures remain withheld pending formal test-split and methodology verification.',
      'Evaluation logs across all five CNN backbones remain under active NIET lab review.',
    ],
    futureImprovements: [
      'Finalize audited test-split evaluation tables across all five transfer-learning backbones.',
      'Publish complete confusion matrices and word-segmentation error analysis alongside documentation.',
    ],
    techStack: ['Python', 'OpenCV', 'Scikit-Learn', 'Scikit-Image', 'PyTorch / Keras', 'h5py', 'NumPy'],
    metrics: [
      {label: 'Target Classes', value: '52 Classes', context: 'Ongoing NIET research scope', verified: true},
      {label: 'Backbones Studied', value: '5 CNNs', context: 'VGG16/19, ResNet152, DenseNet201, Xception', verified: true},
      {label: 'Research Status', value: 'Active RA', context: 'Ongoing NIET evaluation', verified: true},
    ],
    outcomes: [
      'Delivered modular OpenCV binarization, contour cropping, and HDF5 descriptor storage pipelines.',
      'Established multi-backbone transfer-learning experimental protocol for 52-class OCR evaluation.',
    ],
    repoUrl: 'https://github.com/codeishitech/Character_Recog',
    verificationNote:
      'Accuracy figures are deliberately omitted until the test split, evaluation logs, and methodology are formally verified.',
  },
  {
    id: 'proj-landslide-guard',
    slug: 'landslide-guard-northeast-india',
    title: 'LandslideGuard — Northeast India Susceptibility & Risk Monitoring (SIH26001)',
    shortTitle: 'LandslideGuard (SIH26001)',
    subtitle: 'AI + GIS landslide susceptibility pipeline across 8 Northeast Indian states using GSI, GLC, SRTM DEM, and XGBoost',
    worldId: 'applied-intelligence',
    categories: ['Machine Learning', 'Applied AI', 'Research'],
    domain: 'Geospatial AI · Disaster Risk Engineering',
    year: '2026',
    status: 'Prototype',
    role: 'ML Pipeline & Geospatial Engineer (SIH26001 Internal Winner)',
    featured: true,
    visualizerType: 'landslide-guard',
    summary:
      'An AI + GIS susceptibility analysis and prediction service for the eight states of Northeast India, integrating GSI and Global Landslide Catalog records with SRTM DEM terrain derivatives and an XGBoost classifier selected by PR-AUC.',
    problemStatement:
      'Northeast India experiences frequent rainfall- and terrain-driven landslides across steep Himalayan and Purvanchal slopes, yet regional inventories are fragmented and heavily class-imbalanced.',
    motivation:
      'Combining historical Geological Survey of India (GSI) records with digital elevation derivatives enables data-driven susceptibility scoring exposed via a FastAPI inference service.',
    technicalChallenges: [
      'Extracting and filtering 36,071 all-India GSI PDF records down to 10,675 Northeast India events with coordinate validation.',
      'Preserving source provenance when combining GSI (10,675) and unique GLC (328) positives into 11,003 positive events.',
      'Addressing severe class imbalance (11,003 positives vs. 22,006 negative samples) where accuracy is misleading and PR-AUC is critical.',
      'Handling partial SRTM DEM coverage (4 tiles covering ~21% of positive events) and pending rainfall raster ingestion.',
    ],
    datasetAndPreprocessing:
      'Merged 10,675 GSI NER events and 328 unique Global Landslide Catalog records (11,003 positives) paired with 22,006 negative samples into a 33,009-row ML dataset. SRTM DEM tiles supply elevation, slope, and aspect features (2,316 DEM-matched positives). Rainfall extraction module includes availability flags ready for incoming rasters.',
    architectureOverview:
      'Modular Python ingestion (extract_gsi_pdf.py, gsi_processing.py, glc_processing.py, dem_features.py, negative_sampling.py) → Scikit-Learn & XGBoost training & calibration → explainability & validation report → FastAPI prediction API (src/api/app.py) + Node.js client integration (landslideClient.js, landslideRoutes.js).',
    methodology: [
      'Parsed and filtered historical GSI records across Arunachal Pradesh, Assam, Manipur, Meghalaya, Mizoram, Nagaland, Sikkim, and Tripura.',
      'Extracted SRTM DEM elevation, slope, and aspect features at historical coordinates.',
      'Trained and compared Logistic Regression, Random Forest, and XGBoost on terrain features using ROC-AUC and PR-AUC.',
      'Exposed risk scoring endpoints via FastAPI and documented integration routes for Node.js clients.',
    ],
    individualContribution:
      'Built the geospatial data curation workflow, DEM feature extraction integration, imbalanced model evaluation (PR-AUC selection), automated validation reporting, and FastAPI inference bridge.',
    experiments: [
      'XGBoost (Selected Best Model): ROC-AUC 0.8602, PR-AUC 0.3150, Recall 0.8541, Precision 0.2531, F1 0.3862.',
      'Random Forest: ROC-AUC 0.8517, PR-AUC 0.2880, Recall 0.0482, Precision 0.3555, F1 0.0827.',
      'Logistic Regression: ROC-AUC 0.8217, PR-AUC 0.2700, Recall 0.7976, Precision 0.2258, F1 0.3478.',
    ],
    resultsSummary:
      'XGBoost achieved the highest PR-AUC (0.315) and ROC-AUC (0.860) with 85.4% recall on terrain-only features across the 33,009-sample NER dataset.',
    limitations: [
      'Currently evaluated on terrain features only; rainfall raster features are wired as placeholders (0/33,009 populated).',
      'SRTM DEM tiles cover ~20–25% of NER records (4 tiles loaded); full 30+ tile coverage needed for region-wide deployment.',
      'GSI records cluster near highway corridors, introducing spatial sampling bias; negative samples may contain unreported events.',
    ],
    futureImprovements: [
      'Ingest 2015–2025 daily rainfall rasters and full regional SRTM DEM tiles.',
      'Integrate live spatial risk heatmaps into a production GIS monitoring dashboard.',
    ],
    techStack: ['Python', 'XGBoost', 'Scikit-Learn', 'FastAPI', 'Pandas', 'SRTM DEM', 'Node.js'],
    metrics: [
      {label: 'XGBoost ROC-AUC', value: '0.860', context: 'vs. RF 0.852 / LR 0.822', verified: true},
      {label: 'XGBoost PR-AUC', value: '0.315', context: 'Primary imbalanced metric', verified: true},
      {label: 'Dataset Scale', value: '33,009', context: '11,003 pos · 22,006 neg', verified: true},
    ],
    outcomes: [
      'Won Smart India Hackathon (SIH26001) internal round and served as institutional representative.',
      'Delivered documented validation report (validation_report.md) and FastAPI inference service.',
    ],
    repoUrl:
      'https://github.com/codeishitech/AI-Based-Landslide-Susceptibility-Risk-Monitoring-System-for-Northeast-India',
    verificationNote:
      'All metrics verified directly from ner_landslide_aiml/reports/model_comparison.csv and validation_report.md.',
    benchmarkSeries: [
      {label: 'Logistic Regression', primary: 0.822, secondary: 0.27},
      {label: 'Random Forest', primary: 0.852, secondary: 0.288},
      {label: 'XGBoost (Selected)', primary: 0.86, secondary: 0.315},
    ],
  },
  {
    id: 'proj-purescan',
    slug: 'purescan-ingredient-analysis',
    title: 'PureScan (FoodInsight) — Smart Food Ingredient & Label Analyzer',
    shortTitle: 'PureScan',
    subtitle: 'Full-stack barcode lookup, Gemini label OCR, INS/E-code decoding, and dual health risk scoring',
    worldId: 'applied-intelligence',
    categories: ['Applied AI', 'Computer Vision'],
    domain: 'Applied AI · Full-Stack Web Engineering',
    year: '2026',
    status: 'Prototype',
    role: 'Full-Stack & AI Engineer',
    featured: true,
    visualizerType: 'purescan',
    summary:
      'A full-stack food transparency web application combining barcode lookup (local database + Open Food Facts proxy), Gemini-powered label OCR, additive/INS decoding, and structured risk intensity scoring.',
    problemStatement:
      'Packaged food ingredient lists obscure preservatives, stabilizers, and artificial colors behind chemical names and INS/E-numbers, making quick nutritional risk evaluation difficult for everyday consumers.',
    motivation:
      'Unifying barcode retrieval, multimodal label extraction, and deterministic schema validation helps users translate opaque ingredient labels into structured, readable breakdowns.',
    technicalChallenges: [
      'Enforcing strict JSON output schemas from multimodal Gemini ingredient analysis.',
      'Proxying external Open Food Facts API requests cleanly through an Express backend without exposing client secrets.',
      'Combining camera/barcode lookup with manual fallback registration when products are absent from external catalogs.',
    ],
    datasetAndPreprocessing:
      'Integrates a local fallback catalog of 40+ common packaged products (mockProducts.ts), live barcode queries via Open Food Facts API, and uploaded label images or raw ingredient strings.',
    architectureOverview:
      'React 19 + TypeScript + Tailwind CSS frontend with Motion transitions and BarcodeScanner component communicating with an Express backend (server.ts), Open Food Facts proxy (foodApi.ts), and Google Gemini (@google/genai, gemini-3-flash-preview) structured analysis service.',
    methodology: [
      'Built BarcodeScanner.tsx and manual product registration workflows with local + Open Food Facts lookup.',
      'Implemented analyzeIngredients() using Gemini structured JSON schema decoding INS/E-codes, categories (preservative, stabilizer, sweetener, natural, other), and risk levels.',
      'Surfaced dual scoring: categorical status (Healthy / Moderate / Risky) alongside a 0–100 numerical Risk Intensity meter.',
    ],
    individualContribution:
      'Designed and implemented the React frontend, Express API proxy architecture, Open Food Facts integration, and Gemini schema-validated ingredient analyzer.',
    experiments: [
      'Validated structured JSON response parsing across common packaged snacks, beverages, and additive codes.',
      'Tested fallback transitions between local product cache and live Open Food Facts barcode queries.',
    ],
    resultsSummary:
      'Delivered a working full-stack prototype supporting barcode lookup, label OCR/text analysis, INS/E-code explanations, and dual categorical/numerical scoring.',
    limitations: [
      'Requires a configured GEMINI_API_KEY in the server/environment to execute live AI OCR and ingredient scoring.',
      'Health risk scores reflect heuristic LLM classification rather than clinical nutritionist certification.',
    ],
    futureImprovements: [
      'Add personalized allergen and dietary-restriction profiles.',
      'Persist user scan history and verified community barcode additions in a hosted database.',
    ],
    techStack: ['React 19', 'TypeScript', 'Tailwind CSS', 'Motion', 'Express', 'Google Gemini AI', 'Open Food Facts API'],
    metrics: [
      {label: 'Local Catalog', value: '40+ Items', context: 'Plus Open Food Facts API', verified: true},
      {label: 'Scoring Model', value: 'Dual Output', context: 'Category + 0–100 Intensity', verified: true},
      {label: 'Label OCR', value: 'Implemented', context: 'Via @google/genai schema', verified: true},
    ],
    outcomes: [
      'Verified implementation of BarcodeScanner, Open Food Facts API proxy, Gemini OCR/ingredient decoding, and community product registration.',
    ],
    repoUrl: 'https://github.com/codeishitech/PureScan',
    verificationNote:
      'Barcode lookup, Gemini OCR/ingredient decoding, and scoring verified directly in PureScan/README.md, src/App.tsx, and src/services/gemini.ts.',
  },
  {
    id: 'proj-shopping-agent',
    slug: 'ai-shopping-decision-agent',
    title: 'AI Shopping Decision Agent — Explainable Trade-Off Recommender',
    shortTitle: 'AI Shopping Agent',
    subtitle: '8-stage preference extraction, hard constraint filtering, weighted ranking, and trade-off explanation pipeline',
    worldId: 'applied-intelligence',
    categories: ['Applied AI', 'Machine Learning'],
    domain: 'Applied AI · Decision & Recommender Systems',
    year: '2026',
    status: 'Prototype',
    role: 'AI Systems Engineer',
    featured: true,
    visualizerType: 'shopping-agent',
    summary:
      'An explainable shopping decision agent that parses free-form user priorities, asks clarifying questions, filters hard constraints, ranks candidates with transparent score breakdowns, and explains why products are recommended or rejected.',
    problemStatement:
      'Standard e-commerce search returns ranked lists without surfacing which constraints disqualified alternatives or what trade-offs a buyer accepts by picking the top result.',
    motivation:
      'Decision support systems are far more trustworthy when deterministic filtering and weighted scoring precede natural-language explanation—with rule-based fallbacks when LLM APIs are unavailable.',
    technicalChallenges: [
      'Extracting structured numeric constraints (budget cap, minimum battery life) and use-case priorities (gaming low latency, ANC, ENC) from natural language.',
      'Separating deterministic constraint filtering and scoring from natural-language justification.',
      'Generating transparent head-to-head trade-off comparisons between top recommendations and runner-ups.',
    ],
    datasetAndPreprocessing:
      'Operates over curated product catalogs and reviews in the repository (data/processed/headphones_clean.csv, data/raw/amazon_products.csv, data/raw/reviews.json).',
    architectureOverview:
      '8-stage modular Python pipeline (preferences.py → conversation.py → preprocess.py → ranker.py → recommender.py → explainer.py → tradeoff.py → llm.py) exposed through a Streamlit interface (app.py).',
    methodology: [
      'Implemented natural-language preference extraction and conversational follow-up questioning for missing constraints.',
      'Built hard product filtering for non-negotiable numeric limits and weighted priority ranking.',
      'Engineered an explainability engine and trade-off analyzer comparing gains and sacrifices across top candidates.',
      'Added Gemini explanation synthesis with automatic fallback to deterministic rule-based explanations.',
    ],
    individualContribution:
      'Architected the modular 8-stage recommendation, explainability, and trade-off comparison codebase along with unit tests (test_preferences.py, test_recommender.py).',
    experiments: [
      'Verified deterministic ranking and preference extraction tests across audio device catalog splits.',
      'Validated graceful degradation to rule-based explanations when external LLM calls are disabled.',
    ],
    resultsSummary:
      'Delivered an end-to-end explainable recommender pipeline pairing deterministic scoring and trade-off comparison with optional conversational rationale.',
    limitations: [
      'Primary cleaned product catalog currently focuses on audio/headphone devices.',
      'No hosted public deployment URL; runs locally via Streamlit.',
    ],
    futureImprovements: [
      'Expand cleaned catalogs across additional hardware categories.',
      'Expose the ranking and trade-off engine via a REST API for external storefronts.',
    ],
    techStack: ['Python', 'Streamlit', 'Google GenAI', 'Scikit-Learn', 'Pandas', 'Altair', 'Pydantic'],
    metrics: [
      {label: 'Pipeline Stages', value: '8 Stages', context: 'Query to explainable pick', verified: true},
      {label: 'Fallback Mode', value: 'Deterministic', context: 'Rule-based when LLM off', verified: true},
      {label: 'Catalog Scope', value: 'Audio / CSV', context: 'headphones_clean + reviews', verified: true},
    ],
    outcomes: [
      'Implemented transparent score breakdowns and explicit rejection/trade-off explanations.',
    ],
    repoUrl: 'https://github.com/codeishitech/ai-shopping-decision-agent',
    verificationNote:
      'All 8 pipeline stages and deterministic fallback verified from readme.md and src/ modules.',
  },
  {
    id: 'proj-ascendra',
    slug: 'ascendra-career-world',
    title: 'Ascendra — AI-Powered RPG Career Development Platform',
    shortTitle: 'Ascendra',
    subtitle: 'Interactive career world graph, Career DNA onboarding, quests, boss battles, and evidence-backed Career Passport',
    worldId: 'applied-intelligence',
    categories: ['Applied AI'],
    domain: 'Applied AI · Interactive Product Engineering',
    year: '2026',
    status: 'Deployed',
    role: 'Full-Stack Creator & Architect',
    featured: false,
    visualizerType: 'generic',
    summary:
      'A deployed React + TypeScript career development platform that translates a student’s target role and Career DNA into an explorable node-graph world of practical engineering quests, capstone boss battles, and an evidence-backed Career Passport.',
    problemStatement:
      'Generic career roadmaps ignore a learner’s existing background, weekly time budget, and need for verifiable proof-of-work.',
    motivation:
      'Combining interactive spatial skill graphs (@xyflow/react) with structured proof submission turns abstract career preparation into measurable engineering milestones.',
    technicalChallenges: [
      'Rendering an interactive explorable skill-node world graph with clear progression dependencies.',
      'Capturing multi-dimensional Career DNA inputs (target role, experience, weekly hours, deliverable preferences) to tailor roadmaps.',
      'Building a complete multi-view application with GitHub Pages deployment.',
    ],
    datasetAndPreprocessing:
      'Structured domain roadmaps (domainRoadmaps.ts) paired with Career DNA user profiles and local/API persistence (ascendra_db.json, Express server.ts).',
    architectureOverview:
      'React 19 + TypeScript + Tailwind CSS v4 + @xyflow/react + Motion frontend paired with Express API layer and GitHub Actions Pages workflow.',
    methodology: [
      'Designed CareerDNAOnboarding, CareerWorldGraph, QuestLogView, BossBattleArena, CareerPassportView, and MentorConnectView.',
      'Configured automated Vite build and GitHub Pages deployment via .github/workflows/deploy.yml.',
    ],
    individualContribution:
      'Built the full React/TypeScript UI, interactive node-graph architecture, quest progression logic, and GitHub Pages deployment pipeline.',
    experiments: [
      'Deployed live static build on GitHub Pages at codeishitech.github.io/Ascendra/.',
    ],
    resultsSummary:
      'Successfully deployed an interactive AI career progression platform with Career DNA onboarding, node-graph exploration, quest verification, and Career Passport views.',
    limitations: [
      'Full AI-generated dynamic quests require backend/Gemini configuration; static deployment uses curated domain roadmaps.',
    ],
    futureImprovements: [
      'Add GitHub repository verification hooks for automated quest proof validation.',
    ],
    techStack: ['React 19', 'TypeScript', 'Tailwind CSS', '@xyflow/react', 'Motion', 'Express', 'Google Gemini AI'],
    metrics: [
      {label: 'Deployment', value: 'Live Demo', context: 'GitHub Pages hosted', verified: true},
      {label: 'Graph Engine', value: '@xyflow/react', context: 'Interactive skill nodes', verified: true},
      {label: 'Core Loop', value: '10 Stages', context: 'Career DNA to Passport', verified: true},
    ],
    outcomes: [
      'Live public deployment verified at https://codeishitech.github.io/Ascendra/.',
    ],
    repoUrl: 'https://github.com/codeishitech/Ascendra',
    demoUrl: 'https://codeishitech.github.io/Ascendra/',
  },
  {
    id: 'proj-inventory-rl',
    slug: 'inventory-rl-dqn',
    title: 'Inventory Optimization using Deep Q-Networks (DQN)',
    shortTitle: 'Inventory RL (DQN)',
    subtitle: 'Custom 365-day Gymnasium retail replenishment simulation comparing DQN against classical inventory baselines',
    worldId: 'research-station',
    categories: ['Machine Learning', 'Deep Learning', 'Research'],
    domain: 'Reinforcement Learning · Operations Simulation',
    year: '2026',
    status: 'Prototype',
    role: 'ML Researcher',
    featured: false,
    visualizerType: 'generic',
    summary:
      'Trains a Deep Q-Network (DQN) agent using Stable-Baselines3 inside a custom 365-day Gymnasium retail inventory environment to balance stockout penalties against holding costs.',
    problemStatement:
      'Static reorder thresholds struggle under stochastic demand, leading either to lost-sale stockouts or excessive holding costs.',
    motivation:
      'Formulating inventory replenishment as a Markov Decision Process enables direct comparison between learned RL policies and fixed-order heuristics.',
    technicalChallenges: [
      'Designing a realistic custom Gymnasium environment (inventory_env.py) with 365-day episode horizons.',
      'Evaluating learned DQN checkpoints against deterministic fixed-order and threshold baselines.',
    ],
    datasetAndPreprocessing:
      'Simulated 365-day retail demand episodes inside custom Gymnasium environment; training rewards and checkpoints saved (training_rewards.npy, dqn_inventory.npz).',
    architectureOverview:
      'env/inventory_env.py (Gymnasium) → agent/train.py (Stable-Baselines3 DQN) → baselines/baselines.py → evaluation/evaluate.py & plots/plot.py.',
    methodology: [
      'Built custom Gymnasium environment modeling daily demand, holding costs, and stockouts.',
      'Trained DQN policy and compared against fixed-order and threshold baselines via evaluate.py.',
    ],
    individualContribution:
      'Implemented the Gymnasium environment, DQN training pipeline, baseline policies, and evaluation plots.',
    experiments: [
      'Trained DQN agent across simulated 365-day retail episodes and saved reward logs.',
    ],
    resultsSummary:
      'Functional RL training and baseline evaluation framework committed with saved policy weights and reward curves.',
    limitations: [
      'Single-product simulation scope; multi-echelon lead-time stochasticity not yet modeled.',
    ],
    futureImprovements: [
      'Benchmark PPO and SAC against multi-product constrained supply chains.',
    ],
    techStack: ['Python', 'Gymnasium', 'Stable-Baselines3', 'NumPy'],
    metrics: [
      {label: 'Episode Horizon', value: '365 Days', context: 'Custom Gymnasium env', verified: true},
      {label: 'Algorithm', value: 'DQN', context: 'Stable-Baselines3', verified: true},
    ],
    outcomes: [
      'Completed modular RL simulation and baseline comparison codebase.',
    ],
    repoUrl: 'https://github.com/codeishitech/Inventory-rl-dqn',
  },
  {
    id: 'proj-neuroshield',
    slug: 'neuroshield-ai-soc',
    title: 'NeuroShield AI — Behavioural DNA Security Operations Center',
    shortTitle: 'NeuroShield AI',
    subtitle: 'Cybersecurity SOC dashboard concept modeling behavioural anomaly telemetry for banking environments',
    worldId: 'applied-intelligence',
    categories: ['Applied AI'],
    domain: 'Cybersecurity Analytics · Full-Stack UI',
    year: '2026',
    status: 'Prototype',
    role: 'Frontend & Systems Architect',
    featured: false,
    visualizerType: 'generic',
    summary:
      'An enterprise banking Security Operations Center (SOC) dashboard prototype exploring continuous identity verification via cognitive and behavioural anomaly signatures.',
    problemStatement:
      'Perimeter firewalls trust actors once valid credentials are presented, leaving insider threats and hijacked sessions undetected.',
    motivation:
      'Visualizing behavioural risk topology, employee activity profiles, and incident timelines helps security analysts triage anomalous sessions rapidly.',
    technicalChallenges: [
      'Structuring multi-tab SOC views (Overview, Risk Topology, Alerts, Employee Profile, Incident Reports, Admin) without visual clutter.',
    ],
    datasetAndPreprocessing:
      'Uses structured simulated banking telemetry records defined in src/data.ts and src/types.ts.',
    architectureOverview:
      'React + TypeScript + Tailwind CSS dashboard backed by an Express server wrapper.',
    methodology: [
      'Implemented modular SOC views including RiskTopologyTab, AlertsTab, EmployeeProfileTab, and IncidentReportTab.',
    ],
    individualContribution:
      'Designed and built the multi-tab SOC interface and structured behavioural risk data models.',
    experiments: [
      'Interactive prototype validating multi-view analyst triage workflows.',
    ],
    resultsSummary:
      'Complete interactive SOC command center prototype built in React and TypeScript.',
    limitations: [
      'Uses simulated security telemetry rather than live enterprise SIEM feeds.',
    ],
    futureImprovements: [
      'Connect real anomaly-scoring streams over WebSockets.',
    ],
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Express'],
    metrics: [
      {label: 'SOC Modules', value: '6 Views', context: 'Topology, Alerts, Profiles, Reports', verified: true},
      {label: 'Stage', value: 'Prototype', context: 'Simulated telemetry', verified: true},
    ],
    outcomes: [
      'Delivered modular SOC command center prototype.',
    ],
    repoUrl: 'https://github.com/codeishitech/NeuroShield-AI',
  },
  {
    id: 'proj-mindforge',
    slug: 'mindforge-local-ai',
    title: 'MindForge — Privacy-First Browser-Local AI Workspace',
    shortTitle: 'MindForge',
    subtitle: 'Zero-cloud PDF reader, note distillation, and focus timer running locally in the browser',
    worldId: 'applied-intelligence',
    categories: ['Applied AI'],
    domain: 'Local AI · Client-Side Web Tooling',
    year: '2026',
    status: 'Prototype',
    role: 'Creator & Developer',
    featured: false,
    visualizerType: 'generic',
    summary:
      'A privacy-first local document reader, note workspace, and Deep Work Pomodoro tool built in vanilla JavaScript with zero cloud dependencies.',
    problemStatement:
      'Cloud document assistants require uploading sensitive PDFs and notes to third-party servers.',
    motivation:
      'Exploring browser-local document parsing and local LLM hooks keeps user documents strictly on-device.',
    technicalChallenges: [
      'Coordinating client-side PDF parsing (pdfParser.js), note persistence (notes.js), focus timers (focus.js), and local model interfaces (llm.js) without heavy frameworks.',
    ],
    datasetAndPreprocessing:
      'Client-side PDF, TXT, and Markdown file ingestion.',
    architectureOverview:
      'Modular vanilla JavaScript architecture with dedicated PDF parser, notes manager, focus timer, and local LLM adapter.',
    methodology: [
      'Implemented client-side document parsing, structured note search, and Pomodoro focus workflows.',
    ],
    individualContribution:
      'Built the static web app modules and GitHub Pages workflow configuration.',
    experiments: [
      'Tested offline-first static packaging with deploy.yml.',
    ],
    resultsSummary:
      'Lightweight browser-local productivity prototype with zero external API key requirements.',
    limitations: [
      'Local LLM capabilities depend on user-side browser/local runtime support.',
    ],
    futureImprovements: [
      'Integrate WebGPU-accelerated embedding search for cross-document retrieval.',
    ],
    techStack: ['JavaScript', 'HTML', 'CSS', 'PDF Parsing', 'Local LLM Bridge'],
    metrics: [
      {label: 'Data Residency', value: '100% Local', context: 'Zero cloud uploads', verified: true},
      {label: 'Dependencies', value: 'Vanilla JS', context: 'Static deployable', verified: true},
    ],
    outcomes: [
      'Demonstrated zero-server document reading and focus workflows.',
    ],
    repoUrl: 'https://github.com/codeishitech/MindForge',
  },
  {
    id: 'proj-doc-contract-intel',
    slug: 'document-and-contract-intelligence',
    title: 'Research Document & Legal Contract Intelligence Pipelines',
    shortTitle: 'Document & Contract AI',
    subtitle: 'Modular PDF ingestion, text cleaning, chunking, and CUAD legal dataset preprocessing',
    worldId: 'research-station',
    categories: ['Applied AI', 'Research'],
    domain: 'NLP · Document Processing Pipelines',
    year: '2026',
    status: 'Ongoing Research',
    role: 'Pipeline Engineer',
    featured: false,
    visualizerType: 'generic',
    summary:
      'Two foundational Python NLP ingestion repositories: research-document-intelligence (PDF loading, text cleaning, chunking over research papers) and Contract-Intelligence-using-Large-Language-Models (CUAD dataset inspection and preprocessing).',
    problemStatement:
      'Downstream retrieval and LLM clause extraction fail silently without clean PDF text normalization and boundary-aware chunking.',
    motivation:
      'Isolating ingestion, cleaning, and chunking into testable Python modules ensures reproducible document pipelines.',
    technicalChallenges: [
      'Handling multi-column academic PDF artifacts and long legal contracts from the CUAD dataset.',
    ],
    datasetAndPreprocessing:
      'Processes academic PDFs (paper1.pdf–paper4.pdf) and Contract Understanding Atticus Dataset (CUAD) records.',
    architectureOverview:
      'pdf_loader.py → text_cleaner.py → chunker.py (research-document-intelligence) and inspect_dataset.py / test_loader.py (Contract Intelligence).',
    methodology: [
      'Implemented PDF extraction, regex/structural text cleaning, and chunking modules.',
      'Completed CUAD dataset inspection and test loaders ahead of LLM clause extraction.',
    ],
    individualContribution:
      'Authored all ingestion, text-cleaning, chunking, and CUAD loader modules.',
    experiments: [
      'Verified text extraction and chunk generation across sample academic papers.',
    ],
    resultsSummary:
      'Ingestion and preprocessing stages complete; downstream LLM clause extraction marked In Progress in repository.',
    limitations: [
      'Early-stage ingestion foundation; end-to-end LLM extraction evaluation benchmarks are still in progress.',
    ],
    futureImprovements: [
      'Add hybrid BM25 + dense vector indexing and structured JSON clause extraction evaluation.',
    ],
    techStack: ['Python', 'PDF Extraction', 'CUAD Dataset', 'Text Chunking'],
    metrics: [
      {label: 'Stage', value: 'Ingestion Ready', context: 'Clause extraction in progress', verified: true},
      {label: 'Datasets', value: 'Papers + CUAD', context: 'Academic & legal text', verified: true},
    ],
    outcomes: [
      'Established clean, reusable Python document preprocessing utilities.',
    ],
    repoUrl: 'https://github.com/codeishitech/research-document-intelligence',
  },
  {
    id: 'proj-clinical-foundations',
    slug: 'breast-cancer-and-patient-api',
    title: 'Clinical ML & FastAPI Patient Record Services',
    shortTitle: 'Clinical ML & FastAPI',
    subtitle: 'Scikit-Learn tumor classification baseline paired with Pydantic-validated FastAPI patient management endpoints',
    worldId: 'vision-world',
    categories: ['Machine Learning', 'Applied AI'],
    domain: 'Medical AI · Backend Foundations',
    year: '2026',
    status: 'Complete',
    role: 'ML & Backend Developer',
    featured: false,
    visualizerType: 'generic',
    summary:
      'Foundational medical data projects combining Logistic Regression breast tumor classification (with cross-validation and confusion matrix evaluation) and a Pydantic-validated FastAPI REST API for patient record management and BMI calculation.',
    problemStatement:
      'Reliable clinical software requires both interpretable baseline classification models and strictly validated backend API contracts.',
    motivation:
      'Practicing rigorous cross-validation on diagnostic datasets alongside typed Pydantic REST endpoints builds core full-stack Medical AI discipline.',
    technicalChallenges: [
      'Enforcing feature scaling and cross-validation hygiene in diagnostic classification.',
      'Validating patient schema updates and computed BMI fields in FastAPI.',
    ],
    datasetAndPreprocessing:
      'Breast Cancer diagnostic CSV dataset (breast_cancer.csv) with feature scaling and train/test split; JSON-backed patient store (patient.json).',
    architectureOverview:
      'Jupyter Notebook Scikit-Learn pipeline (Breast-Cancer-Detection-using-Logistic-Regression) + FastAPI / Uvicorn / Pydantic REST service (FastAPI-Patient-Management-API).',
    methodology: [
      'Trained scaled Logistic Regression classifier and evaluated confusion matrix and cross-validation metrics.',
      'Built GET/POST/PUT REST endpoints with Pydantic field validation, age sorting, and computed BMI properties.',
    ],
    individualContribution:
      'Implemented both the classification notebook and the FastAPI patient service.',
    experiments: [
      'Evaluated malignant vs. benign classification via confusion matrix and cross-validation.',
    ],
    resultsSummary:
      'Clean, complete foundational repositories demonstrating supervised clinical classification and typed FastAPI service design.',
    limitations: [
      'Foundational academic implementations intended for learning and baseline reference rather than production clinical deployment.',
    ],
    futureImprovements: [
      'Connect trained diagnostic models directly as inference endpoints inside the FastAPI patient service.',
    ],
    techStack: ['Python', 'Scikit-Learn', 'FastAPI', 'Pydantic', 'Pandas', 'Matplotlib', 'Seaborn'],
    metrics: [
      {label: 'API Endpoints', value: '6 Routes', context: 'CRUD + sort + computed BMI', verified: true},
      {label: 'Model Family', value: 'Logistic Reg.', context: 'CV & confusion matrix', verified: true},
    ],
    outcomes: [
      'Completed end-to-end supervised diagnostic notebook and validated FastAPI patient service.',
    ],
    repoUrl:
      'https://github.com/codeishitech/Breast-Cancer-Detection-using-Logistic-Regression',
  },
];
