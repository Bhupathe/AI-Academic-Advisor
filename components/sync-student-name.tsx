'use client';

import { useEffect } from 'react';

interface SyncStudentNameProps {
  apaarId: string;
  name: string;
}

export default function SyncStudentName({ apaarId, name }: SyncStudentNameProps) {
  useEffect(() => {
    const currentName = localStorage.getItem(`student_name_${apaarId}`);
    if (currentName !== name) {
      localStorage.setItem(`student_name_${apaarId}`, name);
      window.dispatchEvent(new Event('storage'));
    }
  }, [apaarId, name]);

  return null;
}
