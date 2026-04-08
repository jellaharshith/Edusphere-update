-- Realistic seed data: universities, research projects, internships, and hybrid positions
-- Modeled after real institutions, labs, and company programs (2026 timeframe)

-- Clean old seed rows first
DELETE FROM public.listings WHERE id IN (
  'b0000001-0000-4000-8000-000000000001','b0000001-0000-4000-8000-000000000002','b0000001-0000-4000-8000-000000000003',
  'b0000002-0000-4000-8000-000000000001','b0000002-0000-4000-8000-000000000002','b0000002-0000-4000-8000-000000000003','b0000002-0000-4000-8000-000000000004',
  'b0000003-0000-4000-8000-000000000001','b0000003-0000-4000-8000-000000000002','b0000003-0000-4000-8000-000000000003','b0000003-0000-4000-8000-000000000004'
);
DELETE FROM public.universities WHERE id LIKE 'a0000001-0000-4000-8000-%';

--------------------------------------------------------------------------------
-- UNIVERSITIES (18)
--------------------------------------------------------------------------------
INSERT INTO public.universities (id, name, country, uni_type, ranking, image_url, opportunities_count) VALUES
  ('a1000000-0001-4000-8000-000000000001', 'Massachusetts Institute of Technology',    'United States',  'Research',       'QS #1 World',                'https://images.unsplash.com/photo-1559135197-8a45e5896ad4?w=1600&q=80',  187),
  ('a1000000-0001-4000-8000-000000000002', 'Stanford University',                      'United States',  'Research',       'QS #2 World',                'https://images.unsplash.com/photo-1581362072978-14998d01fdbd?w=1600&q=80',  164),
  ('a1000000-0001-4000-8000-000000000003', 'Harvard University',                       'United States',  'Research',       'QS #4 World',                'https://images.unsplash.com/photo-1562774053-701939374585?w=1600&q=80',  142),
  ('a1000000-0001-4000-8000-000000000004', 'University of Cambridge',                  'United Kingdom', 'Research',       'QS #3 World',                'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1600&q=80',  131),
  ('a1000000-0001-4000-8000-000000000005', 'University of Oxford',                     'United Kingdom', 'Research',       'QS #5 World',                'https://images.unsplash.com/photo-1591429939960-b7d5add10b5c?w=1600&q=80',  128),
  ('a1000000-0001-4000-8000-000000000006', 'ETH Zurich',                               'Switzerland',    'Technical',      'QS #7 World',                'https://images.unsplash.com/photo-1535995762127-ff2e386835fe?w=1600&q=80',  115),
  ('a1000000-0001-4000-8000-000000000007', 'California Institute of Technology',        'United States',  'Research',       'QS #6 World',                'https://images.unsplash.com/photo-1564981797816-1043664bf78d?w=1600&q=80',  93),
  ('a1000000-0001-4000-8000-000000000008', 'University of California, Berkeley',        'United States',  'Research',       'QS #10 World',               'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1600&q=80',  156),
  ('a1000000-0001-4000-8000-000000000009', 'National University of Singapore',          'Singapore',      'Comprehensive',  'QS #8 World',                'https://images.unsplash.com/photo-1569982175971-d92b01cf8694?w=1600&q=80',  104),
  ('a1000000-0001-4000-8000-000000000010', 'Tsinghua University',                      'China',          'Research',       'QS #14 World',               'https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=1600&q=80',  98),
  ('a1000000-0001-4000-8000-000000000011', 'University of Tokyo',                      'Japan',          'Research',       'QS #28 World',               'https://images.unsplash.com/photo-1678483771757-d4372a22d11d?w=1600&q=80',  89),
  ('a1000000-0001-4000-8000-000000000012', 'Imperial College London',                  'United Kingdom', 'Technical',      'QS #9 World',                'https://images.unsplash.com/photo-1551649001-7a2482d98d05?w=1600&q=80',  112),
  ('a1000000-0001-4000-8000-000000000013', 'University of Toronto',                    'Canada',         'Research',       'QS #21 World',               'https://images.unsplash.com/photo-1568792923760-d70635a89fdc?w=1600&q=80',  87),
  ('a1000000-0001-4000-8000-000000000014', 'Technical University of Munich',            'Germany',        'Technical',      'QS #37 World',               'https://images.unsplash.com/photo-1590069261209-f8e9b8642343?w=1600&q=80',  76),
  ('a1000000-0001-4000-8000-000000000015', 'KAIST',                                    'South Korea',    'Technical',      'QS #42 World',               'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=1600&q=80',  68),
  ('a1000000-0001-4000-8000-000000000016', 'Carnegie Mellon University',                'United States',  'Research',       '#1 in AI & Robotics',        'https://images.unsplash.com/photo-1492538368677-f6e0afe31dcc?w=1600&q=80',  134),
  ('a1000000-0001-4000-8000-000000000017', 'Georgia Institute of Technology',           'United States',  'Technical',      'QS #45 World',               'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1600&q=80',  91),
  ('a1000000-0001-4000-8000-000000000018', 'EPFL',                                     'Switzerland',    'Technical',      'QS #12 World',               'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=1600&q=80',  82)
ON CONFLICT (id) DO NOTHING;

--------------------------------------------------------------------------------
-- RESEARCH PROJECTS (12)
--------------------------------------------------------------------------------
INSERT INTO public.listings (id, kind, title, institution, location, field, duration, deadline, description, requirements, logo_url, professor, funding) VALUES
(
  'c1000000-0001-4000-8000-000000000001', 'research_project',
  'Large Language Model Safety & Alignment',
  'Stanford University — Human-Centered AI Institute',
  'Stanford, CA, USA', 'Computer Science', '12 months', 'August 15, 2026',
  'Investigate alignment techniques for large language models, including RLHF, constitutional AI, and red-teaming methodologies. The researcher will design evaluation benchmarks and contribute to open-source safety tooling used by the broader AI community.',
  ARRAY['Strong Python and PyTorch skills','Published or pre-print work in NLP/ML preferred','Familiarity with transformer architectures','Experience with distributed training (FSDP, DeepSpeed)']::text[],
  'https://images.unsplash.com/photo-1581362072978-14998d01fdbd?w=100&q=80',
  'Prof. Percy Liang', 'Funded'
),
(
  'c1000000-0001-4000-8000-000000000002', 'research_project',
  'CRISPR-Based Gene Therapy for Sickle Cell Disease',
  'MIT — Koch Institute for Integrative Cancer Research',
  'Cambridge, MA, USA', 'Biomedical Engineering', '18 months', 'July 1, 2026',
  'Develop and optimize CRISPR-Cas9 delivery vectors targeting bone marrow hematopoietic stem cells. Work involves in-vitro assays, mouse model experiments, and next-generation sequencing analysis to validate editing efficiency and off-target profiles.',
  ARRAY['Molecular biology lab experience','Familiarity with CRISPR/Cas systems','Cell culture and flow cytometry skills','Bioinformatics basics (Python/R)']::text[],
  'https://images.unsplash.com/photo-1559135197-8a45e5896ad4?w=100&q=80',
  'Prof. Feng Zhang', 'Funded'
),
(
  'c1000000-0001-4000-8000-000000000003', 'research_project',
  'Autonomous Vehicle Perception in Adverse Weather',
  'Carnegie Mellon University — Robotics Institute',
  'Pittsburgh, PA, USA', 'Robotics', '12 months', 'September 1, 2026',
  'Research robust perception algorithms for self-driving vehicles operating in rain, fog, and snow. Combine LiDAR point clouds with camera imagery using multi-modal fusion networks and evaluate on CMU''s custom adverse-weather driving dataset.',
  ARRAY['Computer vision and deep learning experience','C++ and Python proficiency','ROS or ROS2 experience','Knowledge of 3D point cloud processing']::text[],
  'https://images.unsplash.com/photo-1492538368677-f6e0afe31dcc?w=100&q=80',
  'Prof. Deva Ramanan', 'Funded'
),
(
  'c1000000-0001-4000-8000-000000000004', 'research_project',
  'Quantum Error Correction with Topological Codes',
  'University of Oxford — Department of Physics',
  'Oxford, United Kingdom', 'Physics', '24 months', 'October 15, 2026',
  'Explore topological quantum error-correcting codes (surface codes, color codes) for fault-tolerant quantum computation. Develop simulation tools to benchmark logical error rates and compare decoding strategies under realistic noise models.',
  ARRAY['Quantum information theory background','Programming in Python (Qiskit/Cirq preferred)','Solid grasp of linear algebra and group theory','Prior research in quantum computing preferred']::text[],
  'https://images.unsplash.com/photo-1591429939960-b7d5add10b5c?w=100&q=80',
  'Prof. Artur Ekert', 'Partially Funded'
),
(
  'c1000000-0001-4000-8000-000000000005', 'research_project',
  'Neural Mechanisms of Decision-Making Under Uncertainty',
  'Harvard University — Department of Neurobiology',
  'Boston, MA, USA', 'Neuroscience', '12 months', 'July 30, 2026',
  'Use two-photon calcium imaging and optogenetics in mouse models to dissect prefrontal cortex circuits involved in probabilistic decision-making. Analyze large-scale neural population data to build computational models of evidence accumulation.',
  ARRAY['Neuroscience or bioengineering background','Experience with in-vivo electrophysiology or imaging','MATLAB or Python data analysis skills','Familiarity with Bayesian statistics']::text[],
  'https://images.unsplash.com/photo-1562774053-701939374585?w=100&q=80',
  'Prof. Naoshige Uchida', 'Funded'
),
(
  'c1000000-0001-4000-8000-000000000006', 'research_project',
  'Climate Tipping Points Modeling with Earth System Simulations',
  'ETH Zurich — Institute for Atmospheric and Climate Science',
  'Zurich, Switzerland', 'Environmental Science', '18 months', 'August 30, 2026',
  'Model critical tipping points in the Earth''s climate system — including AMOC shutdown, Amazon dieback, and ice sheet collapse — using coupled ocean-atmosphere simulations. Apply machine learning emulators to accelerate ensemble experiments.',
  ARRAY['Strong background in climate science or physics','Experience with climate models (CESM, MPI-ESM, or similar)','Python and data visualization skills','HPC experience preferred']::text[],
  'https://images.unsplash.com/photo-1535995762127-ff2e386835fe?w=100&q=80',
  'Prof. Reto Knutti', 'Funded'
),
(
  'c1000000-0001-4000-8000-000000000007', 'research_project',
  'Federated Learning for Privacy-Preserving Healthcare AI',
  'Imperial College London — Department of Computing',
  'London, United Kingdom', 'Computer Science', '12 months', 'September 15, 2026',
  'Design federated learning algorithms that allow hospitals to collaboratively train diagnostic AI models without sharing patient data. Address statistical heterogeneity across sites and evaluate on multi-center radiology datasets.',
  ARRAY['Machine learning research experience','Familiarity with federated learning frameworks (Flower, PySyft)','Python and PyTorch proficiency','Understanding of differential privacy concepts']::text[],
  'https://images.unsplash.com/photo-1551649001-7a2482d98d05?w=100&q=80',
  'Prof. Ben Glocker', 'Funded'
),
(
  'c1000000-0001-4000-8000-000000000008', 'research_project',
  'Advanced Battery Materials for Grid-Scale Energy Storage',
  'University of California, Berkeley — Department of Materials Science',
  'Berkeley, CA, USA', 'Materials Science', '18 months', 'July 15, 2026',
  'Synthesize and characterize novel solid-state electrolyte materials for next-generation lithium batteries targeting grid-scale energy storage. Combine electrochemistry experiments with first-principles DFT calculations to guide material discovery.',
  ARRAY['Materials science or chemistry background','Electrochemistry lab experience','Familiarity with DFT tools (VASP, Gaussian)','Data analysis in Python']::text[],
  'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=100&q=80',
  'Prof. Gerbrand Ceder', 'Funded'
),
(
  'c1000000-0001-4000-8000-000000000009', 'research_project',
  'Natural Language Understanding for Low-Resource Languages',
  'University of Toronto — Department of Computer Science',
  'Toronto, Canada', 'Computer Science', '12 months', 'August 1, 2026',
  'Build NLU models for low-resource African and Southeast Asian languages using cross-lingual transfer, data augmentation, and active learning. Collaborate with native speaker communities to create evaluation datasets and deploy tools locally.',
  ARRAY['NLP research experience','Familiarity with Hugging Face Transformers','Cross-lingual/multilingual model knowledge','Interest in linguistic diversity and social impact']::text[],
  'https://images.unsplash.com/photo-1568792923760-d70635a89fdc?w=100&q=80',
  'Prof. Aida Nematzadeh', 'Partially Funded'
),
(
  'c1000000-0001-4000-8000-000000000010', 'research_project',
  'Protein Structure Prediction with Geometric Deep Learning',
  'University of Cambridge — MRC Laboratory of Molecular Biology',
  'Cambridge, United Kingdom', 'Computational Biology', '18 months', 'September 30, 2026',
  'Extend geometric deep learning architectures (equivariant graph neural networks) for predicting protein-protein interactions and conformational dynamics beyond static AlphaFold structures. Validate predictions with cryo-EM experimental data.',
  ARRAY['Background in computational biology or bioinformatics','Experience with GNNs or geometric deep learning','Python, PyTorch Geometric','Familiarity with protein structure databases (PDB)']::text[],
  'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=100&q=80',
  'Prof. Pietro Lio', 'Funded'
),
(
  'c1000000-0001-4000-8000-000000000011', 'research_project',
  'Swarm Robotics for Precision Agriculture',
  'Georgia Institute of Technology — School of Robotics',
  'Atlanta, GA, USA', 'Robotics', '12 months', 'August 15, 2026',
  'Develop decentralized control algorithms for swarms of small agricultural drones capable of autonomous crop monitoring, targeted spraying, and yield estimation. Conduct field tests at Georgia Tech''s partner farms.',
  ARRAY['Robotics or controls background','Experience with multi-agent systems','ROS2 and embedded programming','Interest in agricultural technology']::text[],
  'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&q=80',
  'Prof. Magnus Egerstedt', 'Funded'
),
(
  'c1000000-0001-4000-8000-000000000012', 'research_project',
  'Semiconductor Device Physics for Next-Generation Chips',
  'KAIST — School of Electrical Engineering',
  'Daejeon, South Korea', 'Electrical Engineering', '12 months', 'October 1, 2026',
  'Investigate novel transistor architectures (Gate-All-Around, 2D channel FETs) for sub-2nm technology nodes. Perform TCAD simulations and collaborate with foundry partners on process integration and device characterization.',
  ARRAY['Semiconductor physics background','TCAD simulation experience (Sentaurus, Silvaco)','Cleanroom fabrication skills preferred','Strong analytical and problem-solving skills']::text[],
  'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=100&q=80',
  'Prof. Byung-Gook Park', 'Funded'
)
ON CONFLICT (id) DO NOTHING;

--------------------------------------------------------------------------------
-- INTERNSHIPS (12)
--------------------------------------------------------------------------------
INSERT INTO public.listings (id, kind, title, company, location, field, duration, deadline, description, requirements, logo_url, paid, stipend) VALUES
(
  'd1000000-0001-4000-8000-000000000001', 'internship',
  'Software Engineering Intern — Core Infrastructure',
  'Google', 'Mountain View, CA, USA', 'Computer Science', '12 weeks (Summer 2026)', 'January 12, 2026',
  'Design, develop, and test scalable infrastructure supporting Google Search, Ads, and Cloud products. Interns own end-to-end projects and present to senior leadership at the end of the program. Mentorship from Staff+ engineers included.',
  ARRAY['Pursuing BS/MS in CS or related field','Proficiency in C++, Java, Python, or Go','Data structures and algorithms','System design fundamentals']::text[],
  'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=100&q=80',
  true, '$10,500/month + housing stipend'
),
(
  'd1000000-0001-4000-8000-000000000002', 'internship',
  'Explore Program — Software Engineering Intern',
  'Microsoft', 'Redmond, WA, USA', 'Computer Science', '12 weeks (Summer 2026)', 'February 1, 2026',
  'The Explore program gives first- and second-year undergraduates hands-on experience across Program Management, Software Development, and Software Engineering. Rotate through different teams in Azure, Microsoft 365, or Gaming.',
  ARRAY['First or second year undergraduate','Passion for technology','Basic programming knowledge (any language)','Collaborative mindset']::text[],
  'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=100&q=80',
  true, '$8,300/month + relocation'
),
(
  'd1000000-0001-4000-8000-000000000003', 'internship',
  'Machine Learning Engineering Intern',
  'Meta', 'Menlo Park, CA, USA', 'Artificial Intelligence', '12 weeks (Summer 2026)', 'January 30, 2026',
  'Work on production ML systems powering recommendations, integrity, and AR/VR experiences across Meta''s family of apps. Apply cutting-edge deep learning techniques at unprecedented scale with access to Meta''s GPU clusters.',
  ARRAY['MS or PhD in ML, CS, or related field','Deep learning framework experience (PyTorch preferred)','Published research in ML is a plus','Strong coding skills in Python and C++']::text[],
  'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=100&q=80',
  true, '$11,000/month + housing'
),
(
  'd1000000-0001-4000-8000-000000000004', 'internship',
  'SDE Intern — AWS',
  'Amazon', 'Seattle, WA, USA', 'Computer Science', '12 weeks (Summer 2026)', 'February 15, 2026',
  'Build and ship features for AWS services used by millions of customers worldwide. Work on distributed systems, microservices, and cloud infrastructure. Interns receive a dedicated mentor, weekly 1:1s with their manager, and a clear project scope.',
  ARRAY['Pursuing BS/MS in CS or related','Proficiency in one OOP language (Java, C++, Python)','Understanding of distributed systems','Strong problem-solving skills']::text[],
  'https://images.unsplash.com/photo-1523474253046-8cd2748b5fd2?w=100&q=80',
  true, '$9,800/month + relocation'
),
(
  'd1000000-0001-4000-8000-000000000005', 'internship',
  'Robotics & Automation Intern',
  'Tesla', 'Palo Alto, CA, USA', 'Robotics', '16 weeks (Summer 2026)', 'March 1, 2026',
  'Contribute to Tesla''s Optimus humanoid robot and factory automation projects. Work on perception, motion planning, or control algorithms. Hands-on work with real robotic hardware in Tesla''s advanced manufacturing facilities.',
  ARRAY['Robotics, ME, or EE background','Experience with C++ and Python','Control theory and dynamics knowledge','ROS experience preferred']::text[],
  'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=100&q=80',
  true, '$9,500/month'
),
(
  'd1000000-0001-4000-8000-000000000006', 'internship',
  'Propulsion Engineering Intern',
  'SpaceX', 'Hawthorne, CA, USA', 'Aerospace Engineering', '6 months (co-op)', 'February 28, 2026',
  'Support the design, analysis, and testing of Raptor engine components for Starship. Work involves thermodynamic cycle modeling, CFD analysis, and hands-on involvement in static fire test campaigns at SpaceX''s McGregor, TX facility.',
  ARRAY['Aerospace or mechanical engineering major','Thermodynamics and fluid dynamics coursework','CAD experience (NX, SolidWorks)','GPA 3.5+ preferred']::text[],
  'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?w=100&q=80',
  true, '$8,500/month + relocation'
),
(
  'd1000000-0001-4000-8000-000000000007', 'internship',
  'Data Science & Epidemiology Intern',
  'World Health Organization', 'Geneva, Switzerland', 'Public Health', '6 months', 'April 1, 2026',
  'Analyze global health surveillance data to inform WHO''s response to emerging infectious diseases. Build dashboards tracking disease outbreaks, vaccination coverage, and health equity indicators across 194 member states.',
  ARRAY['MPH, epidemiology, or biostatistics background','R or Python for statistical analysis','Experience with large health datasets','Interest in global public health']::text[],
  'https://images.unsplash.com/photo-1504439468489-c8920d796a29?w=100&q=80',
  false, 'CHF 2,300/month stipend'
),
(
  'd1000000-0001-4000-8000-000000000008', 'internship',
  'Quantitative Research Intern — Strats',
  'Goldman Sachs', 'New York, NY, USA', 'Finance', '10 weeks (Summer 2026)', 'January 20, 2026',
  'Develop quantitative models for derivatives pricing, risk management, and trading strategies. Work alongside PhDs and senior strategists on real trading desk problems. Access to Goldman''s proprietary data and computational infrastructure.',
  ARRAY['Pursuing advanced degree in math, physics, CS, or financial engineering','Strong quantitative and analytical skills','Programming in Python, C++, or Java','Knowledge of stochastic calculus preferred']::text[],
  'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=100&q=80',
  true, '$12,000/month'
),
(
  'd1000000-0001-4000-8000-000000000009', 'internship',
  'Backend Engineering Intern',
  'Stripe', 'San Francisco, CA, USA', 'Computer Science', '12 weeks (Summer 2026)', 'February 10, 2026',
  'Build APIs and infrastructure powering global payments for millions of businesses. Work on projects involving financial data pipelines, fraud detection systems, or developer tools. Stripe interns ship code to production during their first week.',
  ARRAY['Pursuing BS/MS in Computer Science','Strong backend skills (Ruby, Go, Java, or Python)','Understanding of RESTful APIs and databases','Interest in fintech and payments']::text[],
  'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=100&q=80',
  true, '$10,000/month + equity grant'
),
(
  'd1000000-0001-4000-8000-000000000010', 'internship',
  'Planetary Science Intern — Jet Propulsion Laboratory',
  'NASA JPL', 'Pasadena, CA, USA', 'Planetary Science', '10 weeks (Summer 2026)', 'March 15, 2026',
  'Contribute to active NASA missions (Mars Sample Return, Europa Clipper) by analyzing spacecraft data, developing instrument calibration software, or modeling planetary surfaces. Work alongside NASA scientists and engineers at JPL.',
  ARRAY['Pursuing degree in planetary science, physics, or astronomy','Programming skills (Python, MATLAB, or IDL)','Data analysis experience','US citizenship or permanent residency required']::text[],
  'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=100&q=80',
  true, '$7,200/month'
),
(
  'd1000000-0001-4000-8000-000000000011', 'internship',
  'UX Research Intern',
  'Apple', 'Cupertino, CA, USA', 'Design', '12 weeks (Fall 2026)', 'May 1, 2026',
  'Conduct user research studies to inform the design of Apple''s next-generation products and services. Plan and execute usability studies, contextual inquiries, and surveys. Synthesize findings into actionable insights for product and design teams.',
  ARRAY['Pursuing degree in HCI, cognitive science, or psychology','Qualitative and quantitative research methods','Experience with research tools (UserTesting, Qualtrics)','Strong written and verbal communication']::text[],
  'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=100&q=80',
  true, '$9,000/month'
),
(
  'd1000000-0001-4000-8000-000000000012', 'internship',
  'Sustainability & ESG Analyst Intern',
  'McKinsey & Company', 'London, United Kingdom', 'Business', '10 weeks (Summer 2026)', 'March 20, 2026',
  'Support client engagements focused on corporate sustainability strategies, ESG reporting, and net-zero transition planning. Conduct industry research, build financial models, and present recommendations to senior consultants and clients.',
  ARRAY['MBA or advanced degree in sustainability, economics, or business','Financial modeling skills','Knowledge of ESG frameworks (GRI, SASB, TCFD)','Excellent communication and presentation skills']::text[],
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80',
  true, '£6,500/month'
)
ON CONFLICT (id) DO NOTHING;

--------------------------------------------------------------------------------
-- RESEARCH/INTERNSHIP HYBRID (8) — university-industry crossovers
--------------------------------------------------------------------------------
INSERT INTO public.listings (id, kind, title, institution, company, location, field, duration, deadline, description, requirements, logo_url, research_or_internship_type, professor, funding, paid, stipend) VALUES
(
  'e1000000-0001-4000-8000-000000000001', 'research_internship',
  'AI Safety Research Fellow — Stanford-Google DeepMind Collaboration',
  'Stanford University', 'Google DeepMind',
  'Stanford, CA / London, UK', 'Computer Science', '6 months', 'July 15, 2026',
  'Joint research fellowship between Stanford HAI and Google DeepMind investigating AI safety and interpretability. Split time between Stanford campus and DeepMind London. Publish findings at top venues (NeurIPS, ICML).',
  ARRAY['PhD student or exceptional MS in ML/AI','Published work in AI safety, interpretability, or alignment','Strong PyTorch/JAX skills','Ability to work in both Stanford and London']::text[],
  'https://images.unsplash.com/photo-1581362072978-14998d01fdbd?w=100&q=80',
  'Research', 'Prof. Dorsa Sadigh', 'Funded', true, '$6,000/month + travel'
),
(
  'e1000000-0001-4000-8000-000000000002', 'research_internship',
  'Autonomous Systems Research Intern — MIT Lincoln Laboratory',
  'MIT', 'MIT Lincoln Laboratory',
  'Lexington, MA, USA', 'Robotics', '4 months (Summer)', 'February 15, 2026',
  'Conduct classified and unclassified research on autonomous systems for national security applications at MIT Lincoln Lab. Projects span UAV navigation, sensor fusion, and resilient communications for contested environments.',
  ARRAY['Pursuing MS/PhD in EE, CS, or robotics','US citizenship required (security clearance)','Experience with real-time embedded systems','Strong C++ and MATLAB skills']::text[],
  'https://images.unsplash.com/photo-1559135197-8a45e5896ad4?w=100&q=80',
  'Research', 'Dr. Marc Viera', 'Funded', true, '$8,000/month'
),
(
  'e1000000-0001-4000-8000-000000000003', 'research_internship',
  'Computational Drug Discovery Intern — Oxford-AstraZeneca Partnership',
  'University of Oxford', 'AstraZeneca',
  'Oxford, United Kingdom', 'Computational Biology', '6 months', 'August 1, 2026',
  'Apply graph neural networks and molecular dynamics simulations to accelerate drug candidate identification for oncology targets. Work jointly with Oxford''s structural biology group and AstraZeneca''s CADD team in a co-located lab.',
  ARRAY['Background in computational chemistry or bioinformatics','Experience with molecular dynamics (GROMACS, Amber)','Python and machine learning skills','Knowledge of cheminformatics libraries (RDKit)']::text[],
  'https://images.unsplash.com/photo-1591429939960-b7d5add10b5c?w=100&q=80',
  'Research', 'Prof. Charlotte Deane', 'Funded', true, '£3,200/month'
),
(
  'e1000000-0001-4000-8000-000000000004', 'research_internship',
  'Quantum Machine Learning Research Intern — Caltech-IBM Quantum',
  'California Institute of Technology', 'IBM Quantum',
  'Pasadena, CA, USA', 'Physics', '5 months', 'June 15, 2026',
  'Explore quantum advantage in machine learning tasks using IBM''s 100+ qubit Eagle processors. Design variational quantum circuits for kernel methods and benchmark against classical baselines. Access to Caltech''s theoretical physics group and IBM''s Qiskit runtime.',
  ARRAY['Background in quantum computing and ML','Experience with Qiskit, Cirq, or PennyLane','Strong mathematical foundations','Graduate student preferred']::text[],
  'https://images.unsplash.com/photo-1564981797816-1043664bf78d?w=100&q=80',
  'Research', 'Prof. John Preskill', 'Funded', true, '$7,500/month'
),
(
  'e1000000-0001-4000-8000-000000000005', 'research_internship',
  'NLP Research Intern — Tsinghua-Microsoft Research Asia',
  'Tsinghua University', 'Microsoft Research Asia',
  'Beijing, China', 'Computer Science', '6 months', 'September 1, 2026',
  'Collaborate on pre-training and fine-tuning multilingual language models with researchers from Tsinghua NLP Group and MSRA. Focus on Chinese-English cross-lingual understanding and knowledge-grounded dialogue systems.',
  ARRAY['MS/PhD in NLP or computational linguistics','Strong publication record preferred','Proficiency in Python and PyTorch','Chinese language ability is a plus']::text[],
  'https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=100&q=80',
  'Research', 'Prof. Zhiyuan Liu', 'Funded', true, '¥25,000/month'
),
(
  'e1000000-0001-4000-8000-000000000006', 'research_internship',
  'Brain-Computer Interface Research Intern — NUS-Neuralink',
  'National University of Singapore', 'Neuralink',
  'Singapore', 'Biomedical Engineering', '6 months', 'August 15, 2026',
  'Develop signal processing algorithms for next-generation brain-computer interfaces. Combine NUS''s neural engineering expertise with Neuralink''s implantable device technology to improve decoding accuracy for motor and speech intentions.',
  ARRAY['Biomedical or electrical engineering background','Signal processing and neural data analysis','MATLAB or Python for EEG/ECoG analysis','Interest in neural engineering']::text[],
  'https://images.unsplash.com/photo-1569982175971-d92b01cf8694?w=100&q=80',
  'Research', 'Prof. Shih-Cheng Yen', 'Funded', true, 'SGD 5,000/month'
),
(
  'e1000000-0001-4000-8000-000000000007', 'research_internship',
  'Autonomous Driving Perception Intern — TU Munich-BMW',
  'Technical University of Munich', 'BMW Group',
  'Munich, Germany', 'Computer Science', '6 months', 'July 1, 2026',
  'Develop and deploy 3D object detection and tracking algorithms for BMW''s autonomous driving stack. Evaluate models on TUM''s urban driving datasets and BMW''s fleet test vehicles across European road conditions.',
  ARRAY['Computer vision and deep learning experience','Experience with LiDAR and camera sensor fusion','C++ and Python proficiency','Valid driving license preferred']::text[],
  'https://images.unsplash.com/photo-1590069261209-f8e9b8642343?w=100&q=80',
  'Internship', 'Prof. Daniel Cremers', 'Funded', true, '€2,800/month'
),
(
  'e1000000-0001-4000-8000-000000000008', 'research_internship',
  'Renewable Energy Systems Research Intern — EPFL-CERN',
  'EPFL', 'CERN',
  'Lausanne / Geneva, Switzerland', 'Energy Science', '6 months', 'September 15, 2026',
  'Optimize energy recovery systems for CERN''s Large Hadron Collider cooling infrastructure using EPFL''s expertise in renewable energy integration. Model waste heat recovery and evaluate solar thermal augmentation for the accelerator complex.',
  ARRAY['Energy engineering or physics background','Thermodynamics and heat transfer knowledge','Simulation tools (COMSOL, EnergyPlus)','Interest in large-scale scientific infrastructure']::text[],
  'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=100&q=80',
  'Research', 'Prof. François Maréchal', 'Funded', true, 'CHF 3,500/month'
)
ON CONFLICT (id) DO NOTHING;
