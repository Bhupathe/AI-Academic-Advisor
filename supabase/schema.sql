
DROP TABLE IF EXISTS public.students;

CREATE TABLE public.students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mock_apaar_id TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    state TEXT NOT NULL,
    class_level TEXT NOT NULL,
    stream TEXT,
    school_name TEXT NOT NULL,
    school_location TEXT,
    college_name TEXT,
    college_location TEXT,
    academic_history JSONB NOT NULL,
    credits TEXT NOT NULL,
    consent_given BOOLEAN DEFAULT false,
    consent_timestamp TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.students DISABLE ROW LEVEL SECURITY;
GRANT ALL PRIVILEGES ON TABLE public.students TO anon;
GRANT ALL PRIVILEGES ON TABLE public.students TO authenticated;

CREATE TABLE public.conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_apaar_id TEXT NOT NULL REFERENCES public.students(mock_apaar_id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.conversations DISABLE ROW LEVEL SECURITY;
GRANT ALL PRIVILEGES ON TABLE public.conversations TO anon;
GRANT ALL PRIVILEGES ON TABLE public.conversations TO authenticated;

CREATE TABLE public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.messages DISABLE ROW LEVEL SECURITY;
GRANT ALL PRIVILEGES ON TABLE public.messages TO anon;
GRANT ALL PRIVILEGES ON TABLE public.messages TO authenticated;

INSERT INTO public.students (mock_apaar_id, name, state, class_level, stream, school_name, school_location, college_name, college_location, academic_history, credits)
VALUES
('100000000001', 'Aarav Patel', 'Gujarat', '10th', NULL, 'Navrachana School', 'Vadodara, Gujarat', NULL, NULL, '[{"grade":"Class 1","marks":"Math: 88, Science: 84, English: 92, Social Studies: 88, Language: 92"},{"grade":"Class 2","marks":"Math: 90, Science: 85, English: 84, Social Studies: 90, Language: 93"},{"grade":"Class 3","marks":"Math: 84, Science: 85, English: 92, Social Studies: 87, Language: 86"},{"grade":"Class 4","marks":"Math: 90, Science: 85, English: 92, Social Studies: 90, Language: 84"},{"grade":"Class 5","marks":"Math: 93, Science: 94, English: 93, Social Studies: 91, Language: 94"},{"grade":"Class 6","marks":"Math: 92, Science: 91, English: 94, Social Studies: 90, Language: 88"},{"grade":"Class 7","marks":"Math: 85, Science: 94, English: 88, Social Studies: 90, Language: 91"},{"grade":"Class 8","marks":"Math: 88, Science: 90, English: 91, Social Studies: 87, Language: 94"},{"grade":"Class 9","marks":"Math: 89, Science: 93, English: 90, Social Studies: 91, Language: 91"},{"grade":"Class 10","marks":"Math: 96, Science: 93, English: 89, Social Studies: 94, Language: 91"}]'::jsonb, 'NCrF Credits: 40 (Class 10)'),
('100000000002', 'Isha Singh', 'Maharashtra', '10th', NULL, 'Kendriya Vidyalaya', 'Mumbai, Maharashtra', NULL, NULL, '[{"grade":"Class 1","marks":"Math: 78, Science: 83, English: 84, Social Studies: 75, Language: 81"},{"grade":"Class 2","marks":"Math: 78, Science: 82, English: 80, Social Studies: 79, Language: 76"},{"grade":"Class 3","marks":"Math: 79, Science: 80, English: 82, Social Studies: 83, Language: 83"},{"grade":"Class 4","marks":"Math: 84, Science: 82, English: 83, Social Studies: 88, Language: 81"},{"grade":"Class 5","marks":"Math: 88, Science: 86, English: 82, Social Studies: 90, Language: 88"},{"grade":"Class 6","marks":"Math: 84, Science: 93, English: 84, Social Studies: 85, Language: 85"},{"grade":"Class 7","marks":"Math: 91, Science: 93, English: 84, Social Studies: 93, Language: 86"},{"grade":"Class 8","marks":"Math: 90, Science: 95, English: 94, Social Studies: 88, Language: 89"},{"grade":"Class 9","marks":"Math: 91, Science: 88, English: 87, Social Studies: 92, Language: 92"},{"grade":"Class 10","marks":"Math: 90, Science: 96, English: 98, Social Studies: 92, Language: 90"}]'::jsonb, 'NCrF Credits: 40 (Class 10)'),
('110000000001', 'Siddharth Rao', 'Karnataka', 'PUC 2nd', 'Science (PCMB)', 'Bishop Cotton', 'Bangalore, Karnataka', 'Christ Junior College', 'Bangalore, Karnataka', '[{"grade":"Class 1","marks":"Math: 74, Science: 73, English: 72, Social Studies: 72, Language: 72"},{"grade":"Class 2","marks":"Math: 73, Science: 74, English: 72, Social Studies: 75, Language: 76"},{"grade":"Class 3","marks":"Math: 71, Science: 78, English: 74, Social Studies: 72, Language: 80"},{"grade":"Class 4","marks":"Math: 74, Science: 72, English: 72, Social Studies: 71, Language: 72"},{"grade":"Class 5","marks":"Math: 77, Science: 79, English: 76, Social Studies: 77, Language: 77"},{"grade":"Class 6","marks":"Math: 78, Science: 75, English: 78, Social Studies: 70, Language: 79"},{"grade":"Class 7","marks":"Math: 75, Science: 73, English: 75, Social Studies: 77, Language: 76"},{"grade":"Class 8","marks":"Math: 69, Science: 71, English: 70, Social Studies: 74, Language: 70"},{"grade":"Class 9","marks":"Math: 70, Science: 79, English: 76, Social Studies: 78, Language: 77"},{"grade":"Class 10","marks":"Math: 72, Science: 69, English: 72, Social Studies: 73, Language: 71"},{"grade":"PUC 1st","marks":"Physics: 75, Chemistry: 74, Math: 78, English: 74, Biology: 73"},{"grade":"PUC 2nd","marks":"Physics: 79, Chemistry: 80, Math: 73, English: 74, Biology: 76"}]'::jsonb, 'NCrF Credits: 52 (PUC 2)');
ON CONFLICT (mock_apaar_id) DO NOTHING;
