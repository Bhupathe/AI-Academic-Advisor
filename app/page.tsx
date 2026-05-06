import { handleConsent } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ShieldCheck } from 'lucide-react';

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-linear-to-br from-blue-50 to-green-50 p-6">
      <Card className="w-full max-w-md border-none shadow-xl ring-1 ring-black/5">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-blue-100 p-3 rounded-full">
              <ShieldCheck className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight text-slate-900">AI Academic Advisor</CardTitle>
          <CardDescription className="text-slate-500">
            Secure Demo: Consent & APAAR Authentication
          </CardDescription>
        </CardHeader>
        <form action={handleConsent}>
          <CardContent className="space-y-4">
            <div className="bg-blue-50/50 p-4 rounded-lg border border-blue-100 mb-6">
              <h4 className="text-xs font-semibold text-blue-800 uppercase tracking-wider mb-2">DPDP Act 2023 Notice</h4>
              <p className="text-xs text-blue-700 leading-relaxed">
                By clicking "I Consent", you agree to share your academic data for the purpose of receiving AI-driven educational guidance. Your data is processed securely under the Digital Personal Data Protection Act 2023.
              </p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="apaarId" className="text-sm font-medium text-slate-700">Mock APAAR ID (12 digits)</Label>
              <Input 
                id="apaarId" 
                name="apaarId" 
                placeholder="100000000001" 
                maxLength={12} 
                required 
                className="border-slate-200 focus:ring-blue-500"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="studentName" className="text-sm font-medium text-slate-700">Student Name</Label>
              <Input 
                id="studentName" 
                name="studentName" 
                placeholder="Aarav Patel" 
                required 
                className="border-slate-200 focus:ring-blue-500"
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full bg-linear-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 text-white font-semibold py-6 text-lg rounded-xl transition-all shadow-lg hover:shadow-xl">
              I Consent – Start Demo
            </Button>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}