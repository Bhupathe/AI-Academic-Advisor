'use server';
import { promises as fs } from 'fs';
import path from 'path';

const dataDir = path.join(process.cwd(), 'data');
const filePath = path.join(dataDir, 'students.json');

async function ensureDataFile() {
    try {
        await fs.mkdir(dataDir, { recursive: true });
        try {
            await fs.access(filePath);
        } catch {
            await fs.writeFile(filePath, JSON.stringify([], null, 2));
        }
    } catch (e) {
        console.error(e);
    }
}

export async function saveStudentData(mockApaarId: string, name: string, marks: string, credits: string) {
    if (!/^\d{12}$/.test(mockApaarId)) {
        throw new Error('Invalid APAAR ID: must be exactly 12 numeric digits.');
    }
    await ensureDataFile();
    const data = JSON.parse(await fs.readFile(filePath, 'utf8'));
    const existingIndex = data.findIndex((s: any) => s.mockApaarId === mockApaarId);

    const record = {
        mockApaarId,
        name,
        marks,
        credits,
        consentGiven: true,
        consentTimestamp: new Date().toISOString(),
    };

    if (existingIndex > -1) data[existingIndex] = record;
    else data.push(record);

    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
    return record;
}

export async function getStudentData(mockApaarId: string) {
    await ensureDataFile();
    const data = JSON.parse(await fs.readFile(filePath, 'utf8'));
    return data.find((s: any) => s.mockApaarId === mockApaarId) || null;
}

export async function revokeConsent(mockApaarId: string) {
    await ensureDataFile();
    const data = JSON.parse(await fs.readFile(filePath, 'utf8'));
    const filtered = data.filter((s: any) => s.mockApaarId !== mockApaarId);
    await fs.writeFile(filePath, JSON.stringify(filtered, null, 2));
}