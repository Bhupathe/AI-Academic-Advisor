-- Conversations table to store chat sessions
CREATE TABLE IF NOT EXISTS public.conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_apaar_id TEXT NOT NULL,
    title TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    -- Foreign key to students table using mock_apaar_id
    CONSTRAINT fk_student
        FOREIGN KEY(student_apaar_id) 
        REFERENCES public.students(mock_apaar_id)
        ON DELETE CASCADE
);

-- Messages table to store individual chat messages
CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    -- Foreign key to conversations table
    CONSTRAINT fk_conversation
        FOREIGN KEY(conversation_id) 
        REFERENCES public.conversations(id)
        ON DELETE CASCADE
);

-- Disable RLS for now as per the project's current pattern
ALTER TABLE public.conversations DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages DISABLE ROW LEVEL SECURITY;

-- Grant privileges
GRANT ALL PRIVILEGES ON TABLE public.conversations TO anon;
GRANT ALL PRIVILEGES ON TABLE public.conversations TO authenticated;
GRANT ALL PRIVILEGES ON TABLE public.messages TO anon;
GRANT ALL PRIVILEGES ON TABLE public.messages TO authenticated;
