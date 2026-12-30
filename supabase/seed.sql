-- ============================================================================
-- WHYNOTUPSC -- PRODUCTION SEED DATA v3
-- Games, Feature Flags, Focused Optional Subjects (ANTH & SOC), Vocabulary
-- ============================================================================

-- 1. SEED GAMES FOR CHILL ZONE
INSERT INTO public.games (slug, name, description, scoring_direction, is_active)
VALUES
('word-rush', 'Word Rush', 'Speed vocabulary and UPSC terminology recall challenge.', 'DESCENDING', true),
('quick-duel', 'Quick Duel', 'High-speed 1v1 multiplayer fact verification duel.', 'DESCENDING', true),
('memory-vault', 'Memory Vault', 'Pattern recognition and article recall memory matrix.', 'DESCENDING', true),
('focus-flow', 'Focus Flow', 'Zen focus and cognitive endurance rhythm test.', 'DESCENDING', true),
('blink', 'Blink Visualizer', 'Visual reflex and micro-elimination reaction trainer.', 'ASCENDING', true),
('react', 'Neural Reaction', 'Rapid cognitive split-second reflex evaluation.', 'ASCENDING', true)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  is_active = EXCLUDED.is_active;

-- 2. SEED DEFAULT FEATURE FLAGS
INSERT INTO public.feature_flags (id, key, name, description, is_enabled, is_beta, target_audience)
VALUES
('flag-ai-copilot', 'ai_copilot', 'AI Strategy Copilot', 'Enables deep-learning UPSC mentor.', true, false, 'ALL'),
('flag-offline-sync', 'offline_sync', 'Dexie Offline Cloud Sync', 'Zero-latency offline database sync.', true, false, 'ALL'),
('flag-chill-zone', 'chill_zone', 'Chill Zone Arcade', 'Cognitive arcade and reflex games.', true, false, 'ALL'),
('flag-mains-diagram', 'mains_diagram_studio', 'Mains Diagram Studio', 'Dynamic flowchart generators.', true, false, 'ALL'),
('flag-voice-briefs', 'voice_briefs', 'Daily Audio Briefs', 'Daily audio study briefings.', true, false, 'ALL'),
('flag-optional-module', 'optional_module', 'Optional Subject Module', '500-mark optional subject hub.', true, false, 'ALL'),
('flag-answer-lab', 'answer_writing_lab', 'Answer Writing Speed Lab', 'WPM tracker for Mains writing.', true, false, 'ALL'),
('flag-leaderboard', 'national_leaderboard', 'National Rank Leaderboard', 'Composite national ranking.', true, false, 'ALL'),
('flag-study-rooms', 'study_rooms', 'Group Study Rooms', 'Peer accountability study rooms.', true, false, 'ALL'),
('flag-voice-notes', 'voice_notes', 'Voice Note Dictation', 'Web Speech API voice-to-note.', true, false, 'ALL'),
('flag-analytics', 'advanced_analytics', 'Prelims Analytics Deep Dive', 'Mistake anatomy and trend predictor.', true, false, 'ALL'),
('flag-newspaper', 'newspaper_digest', 'Newspaper Daily Digest', 'In-app UPSC-tagged daily digest.', true, false, 'ALL')
ON CONFLICT (key) DO UPDATE SET
  is_enabled = EXCLUDED.is_enabled;

-- ============================================================================
-- 3. OPTIONAL SUBJECTS CATALOGUE (Strictly Anthropology & Sociology)
--    Run supabase/seeds/01-optional-anth-soc.sql for full syllabi & 72 PYQs.
-- ============================================================================
INSERT INTO public.optional_subjects (id, name, code, is_popular, strategy_notes)
VALUES
('opt-anthropology', 'Anthropology', 'ANTH', true, 'Concise, scientific, high-scoring optional with strong overlap to Tribal, Society, and Environment themes. Diagrams and case studies drive high Paper 1 & 2 marks.'),
('opt-sociology', 'Sociology', 'SOC', true, 'High-yield humanities optional with deep overlap to GS-1 Indian Society, GS-2 Social Justice, GS-4 Ethics, and Essay. Thinkers + contemporary Indian examples excel.')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  is_popular = EXCLUDED.is_popular,
  strategy_notes = EXCLUDED.strategy_notes;

-- ============================================================================
-- 4. PRELIMS PYQ BANK (Cleared — load subject-wise via data/pyqs/prelims/ & npm run seed:db)
-- ============================================================================

-- ============================================================================
-- 5. DAILY VOCABULARY SEED
-- ============================================================================
INSERT INTO public.daily_vocabulary (word, meaning, upsc_context, example_sentence, category, word_date)
VALUES
('Promissory Estoppel', 'A legal doctrine preventing a party from withdrawing a promise on which another party has relied.', 'Relevant to constitutional law and administrative justice in GS-2.', 'The Supreme Court applied promissory estoppel when the government reneged on industrial licensing promises.', 'Constitutional-Legal', '2026-08-01'),
('Fiscal Federalism', 'The financial relationship between units of government in a federal system including revenue sharing.', 'Central to GS-2 and GS-3 - Finance Commission, GST Council, Centre-State finances.', 'India fiscal federalism underwent significant reform with GST implementation in 2017.', 'Economic-Governance', '2026-08-02'),
('Subsidiarity Principle', 'The principle that decisions should be made at the lowest possible level of governance closest to the people.', 'Relevant to decentralization, Panchayati Raj, and urban governance in GS-2.', 'The 73rd Amendment embodies subsidiarity by devolving powers to gram panchayats.', 'Constitutional-Governance', '2026-08-03'),
('Tragedy of Commons', 'A situation where individuals with access to a public resource act in self-interest, depleting it through collective action.', 'Relevant to GS-3 environment - fisheries, groundwater, climate commons problems.', 'Overgrazing of common pastures and groundwater overextraction exemplify the tragedy of commons in India.', 'Environment-Economic', '2026-08-04'),
('Suzerainty', 'A situation where one state controls the foreign policy of another subordinate state while allowing internal autonomy.', 'Historical: British India relationship with Princely States. IR: great power relations analysis.', 'The British Crown exercised suzerainty over 500 plus princely states through the doctrine of paramountcy.', 'Constitutional-Historical', '2026-08-05'),
('Countervailing Duties', 'Tariffs imposed on imported goods to offset subsidies provided by the exporting country.', 'Relevant to GS-3 international trade, WTO disputes, anti-dumping regulations.', 'India imposed countervailing duties on subsidized Chinese solar panels to protect domestic manufacturers.', 'Economic-International', '2026-08-06'),
('Demographic Dividend', 'The economic growth potential from a large working-age population relative to dependents.', 'India has this window until approximately 2040. Critical for GS-1 social issues and GS-3 economic growth.', 'India must invest in education, health and employment to harness its demographic dividend before it closes.', 'Economic-Social', '2026-08-07'),
('Non-Refoulement', 'The principle under international refugee law forbidding return of refugees to a country where they face persecution.', 'Relevant to GS-2 IR - treatment of Rohingya refugees, international humanitarian law.', 'The principle of non-refoulement under the 1951 Refugee Convention prohibits returning asylum seekers to danger.', 'International Law', '2026-08-08'),
('Comity of Nations', 'The principle of mutual recognition by one nation of the laws and institutions of another.', 'Relevant to GS-2 International Relations - extradition treaties, diplomatic recognition.', 'The fugitive extradition was facilitated by the comity of nations principle between India and UK.', 'International Law', '2026-08-09'),
('Judicial Activism', 'The tendency of judges to interpret the Constitution broadly, creating new rights or overturning legislative acts.', 'Relevant to GS-2 polity - PIL culture, Supreme Court activism, separation of powers debate.', 'The Supreme Court intervention in environmental matters through PILs exemplifies judicial activism in India.', 'Constitutional-Legal', '2026-08-10'),
('Eminent Domain', 'The power of the state to seize private property for public use with just compensation.', 'Relevant to GS-2 land acquisition policies, LARR Act 2013, property rights debates.', 'The LARR Act 2013 reformed India exercise of eminent domain by requiring enhanced compensation and rehabilitation.', 'Constitutional-Legal', '2026-08-11'),
('Cognitive Dissonance', 'The mental discomfort experienced when holding two contradictory beliefs, values, or attitudes simultaneously.', 'Relevant to GS-4 ethics - moral dilemmas, public administration, decision-making under pressure.', 'A civil servant experiences cognitive dissonance when ordered to implement a policy contrary to their ethical beliefs.', 'Ethics-Psychology', '2026-08-12')
ON CONFLICT DO NOTHING;

-- ============================================================================
-- END OF SEED DATA v2
-- ============================================================================
