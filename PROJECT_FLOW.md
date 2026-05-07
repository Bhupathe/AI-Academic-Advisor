# AI Academic Advisor - Project Flow & Overview

This document describes the current architecture, data flow, and features of the **AI Academic Advisor** web application.

## Project Overview
The AI Academic Advisor is a personalized mentorship platform for Indian students (Class 9–12). It simulates an integration with the **APAAR (Automated Personal Academic Account Registry)** system to provide data-driven academic guidance.

## Core Features
1.  **Secure Consent Flow**: Compliant with the DPDP Act 2023, requiring student consent before accessing academic records.
2.  **Mock APAAR Authentication**: Uses a 12-digit Mock APAAR ID and Student Name to "authenticate" and fetch records.
3.  **Academic Dashboard**:
    *   Visual performance analysis using **Radar Charts** (powered by `recharts`).
    *   **SSLC Aggregation**: Combines Class 1–10 marks into a single performance average.
    *   **PUC Aggregation**: Combines PUC 1st and 2nd year marks into a unified view.
    *   **NCrF Credits**: Displays credits earned through the National Credit Framework.
4.  **AI Personal Mentor**:
    *   Powered by **Gemini 1.5 Flash**.
    *   Persona: A wise, supportive Indian academic mentor.
    *   Context-Aware: The AI knows the student's marks, strengths, and weaknesses, referencing them in every response.
5.  **Privacy-First UI**:
    *   Student name and APAAR ID are hidden by default in the header.
    *   Accessible via an interactive **User Profile Menu** (initial-based avatar).

## Technical Stack
*   **Framework**: Next.js 16 (App Router)
*   **Styling**: Tailwind CSS v4
*   **Database**: Supabase (PostgreSQL)
*   **AI**: Google Generative AI (@google/generative-ai)
*   **Charts**: Recharts
*   **Icons**: Lucide React

## Project Structure
*   `app/`: Contains the Next.js routes and pages.
    *   `page.tsx`: Landing page with Consent form.
    *   `dashboard/[apaarId]/`: Main student dashboard.
    *   `advisor/[apaarId]/`: AI Advisor interface.
*   `components/`: Reusable UI components.
    *   `user-menu.tsx`: Dropdown for profile and logout.
    *   `academic-radar-chart.tsx`: Performance visualization.
    *   `advisor-client.tsx`: Interactive AI chat interface.
*   `lib/`: Core logic and utilities.
    *   `supabase.ts`: Supabase client initialization (Next.js 15+ async cookie support).
    *   `students.ts`: Database operations for student records.
    *   `actions.ts`: Server actions for consent handling and Gemini AI integration.

## Data Flow
1.  **Entry**: User enters Mock APAAR ID and Name on the landing page.
2.  **Consent**: `handleConsent` action verifies the ID in Supabase, updates the `consent_given` flag, and redirects to the dashboard.
3.  **Dashboard Loading**:
    *   Fetches student data from Supabase.
    *   `aggregateAcademicData` processes the raw `academic_history` (JSONB) into SSLC and PUC averages.
    *   Renders Radar Charts and summary cards.
4.  **AI Interaction**:
    *   User asks a question in the Advisor page.
    *   `getAIAdvice` fetches the student's records, aggregates them, and sends the context to Gemini.
    *   Gemini generates a response following the "Wise Mentor" persona.
5.  **Session**: Uses URL-based state (`[apaarId]`) for the demo, checking consent status on each protected page.

## Database Schema (Supabase)
Table: `students`
*   `id`: UUID (Primary Key)
*   `mock_apaar_id`: Text (Unique, 12 digits)
*   `name`: Text
*   `state`: Text
*   `class_level`: Text
*   `stream`: Text (Nullable)
*   `school_name`: Text
*   `college_name`: Text (Nullable)
*   `academic_history`: JSONB (Array of `{grade, marks}`)
*   `credits`: Text
*   `consent_given`: Boolean
*   `consent_timestamp`: Timestamp
