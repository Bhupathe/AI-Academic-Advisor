import { createClient } from './supabase';

export interface AcademicRecord {
  grade: string;
  marks: string;
}

export interface StudentRecord {
  mock_apaar_id: string;
  name: string;
  state: string;
  class_level: string;
  stream: string | null;
  school_name: string;
  school_location: string | null;
  college_name: string | null;
  college_location: string | null;
  academic_history: AcademicRecord[];
  credits: string;
  consent_given: boolean;
  consent_timestamp: string | null;
}

export async function getStudentByApaarId(mockApaarId: string): Promise<StudentRecord | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('mock_apaar_id', mockApaarId)
    .single();

  if (error || !data) {
    console.error('Error fetching student:', error);
    return null;
  }

  return data as StudentRecord;
}

export async function giveConsent(mockApaarId: string): Promise<boolean> {
  const supabase = await createClient();
  const { error } = await supabase
    .from('students')
    .update({ 
      consent_given: true, 
      consent_timestamp: new Date().toISOString() 
    })
    .eq('mock_apaar_id', mockApaarId);

  if (error) {
    console.error('Error giving consent:', error);
    return false;
  }
  return true;
}

export async function revokeConsent(mockApaarId: string): Promise<boolean> {
  const supabase = await createClient();
  const { error } = await supabase
    .from('students')
    .update({ 
      consent_given: false, 
      consent_timestamp: null 
    })
    .eq('mock_apaar_id', mockApaarId);

  if (error) {
    console.error('Error revoking consent:', error);
    return false;
  }
  return true;
}
