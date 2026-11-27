'use client';

import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AIAnalysisResult } from '@/types/analysis';
import { User, Users, Heart, Eye, Smile, Sparkles } from 'lucide-react';

interface AIAnalysisCardProps {
  analysis: AIAnalysisResult;
}

function ScorePill({ value, accent = '#ec4899' }: { value: number; accent?: string }) {
  return (
    <span
      className="inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold"
      style={{ background: `${accent}1a`, color: accent }}
    >
      {value}
    </span>
  );
}

export function AIAnalysisCard({ analysis }: AIAnalysisCardProps) {
  const { appearance, personality, intimacy, faceReading, expression } = analysis;

  return (
    <div className="rounded-[28px] border border-slate-200/70 bg-white/70 p-6 backdrop-blur-xl shadow-[0_6px_30px_rgba(15,23,42,0.05)] sm:p-8">
      <div className="mb-6 flex items-start gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-500 to-pink-500 text-white">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-xl font-semibold text-slate-900">AI Photo Analysis</h3>
          <p className="text-sm text-slate-500">A deep read of your chemistry from the photo</p>
        </div>
      </div>

      <Tabs defaultValue="appearance" className="w-full">
        <TabsList className="grid w-full grid-cols-5 rounded-2xl bg-slate-100/80 p-1">
          <TabsTrigger value="appearance" className="rounded-xl text-xs sm:text-sm">Looks</TabsTrigger>
          <TabsTrigger value="personality" className="rounded-xl text-xs sm:text-sm">Personality</TabsTrigger>
          <TabsTrigger value="intimacy" className="rounded-xl text-xs sm:text-sm">Intimacy</TabsTrigger>
          <TabsTrigger value="face" className="rounded-xl text-xs sm:text-sm">Face</TabsTrigger>
          <TabsTrigger value="expression" className="rounded-xl text-xs sm:text-sm">Expression</TabsTrigger>
        </TabsList>

        {/* Appearance */}
        <TabsContent value="appearance" className="mt-5 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 rounded-2xl bg-pink-50/70 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-pink-500" />
                  <span className="text-sm font-medium text-slate-700">Person 1</span>
                </div>
                <ScorePill value={appearance.person1Score} accent="#ec4899" />
              </div>
              <p className="text-sm leading-relaxed text-slate-600">{appearance.person1Comment}</p>
            </div>

            <div className="space-y-2 rounded-2xl bg-violet-50/70 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-violet-500" />
                  <span className="text-sm font-medium text-slate-700">Person 2</span>
                </div>
                <ScorePill value={appearance.person2Score} accent="#8b5cf6" />
              </div>
              <p className="text-sm leading-relaxed text-slate-600">{appearance.person2Comment}</p>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-pink-50 to-violet-50 p-4">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-pink-500" />
              <span className="text-sm font-medium text-slate-700">Overall appearance match</span>
            </div>
            <ScorePill value={appearance.matchScore} accent="#ec4899" />
          </div>
        </TabsContent>

        {/* Personality */}
        <TabsContent value="personality" className="mt-5 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3 rounded-2xl bg-sky-50/70 p-4">
              <div className="text-sm font-medium text-slate-700">Person 1</div>
              <div className="flex flex-wrap gap-2">
                {personality.person1Traits.map((trait, index) => (
                  <Badge key={index} variant="outline" className="rounded-full border-slate-200 bg-white text-xs text-slate-600">
                    {trait}
                  </Badge>
                ))}
              </div>
              <p className="text-sm leading-relaxed text-slate-600">{personality.person1Analysis}</p>
            </div>

            <div className="space-y-3 rounded-2xl bg-violet-50/70 p-4">
              <div className="text-sm font-medium text-slate-700">Person 2</div>
              <div className="flex flex-wrap gap-2">
                {personality.person2Traits.map((trait, index) => (
                  <Badge key={index} variant="outline" className="rounded-full border-slate-200 bg-white text-xs text-slate-600">
                    {trait}
                  </Badge>
                ))}
              </div>
              <p className="text-sm leading-relaxed text-slate-600">{personality.person2Analysis}</p>
            </div>
          </div>

          <div className="rounded-2xl bg-gradient-to-r from-sky-50 to-violet-50 p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700">Personality compatibility</span>
              <ScorePill value={personality.compatibilityScore} accent="#8b5cf6" />
            </div>
            <p className="text-sm leading-relaxed text-slate-600">{personality.compatibilityAnalysis}</p>
          </div>
        </TabsContent>

        {/* Intimacy */}
        <TabsContent value="intimacy" className="mt-5 space-y-4">
          <div className="rounded-2xl bg-pink-50/70 p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-pink-500" />
                <span className="font-semibold text-slate-800">Intimacy score</span>
              </div>
              <ScorePill value={intimacy.score} accent="#ec4899" />
            </div>
            <div className="space-y-3">
              <Field label="Body language" value={intimacy.bodyLanguage} />
              <Field label="Eye contact" value={intimacy.eyeContact} icon={<Eye className="h-3.5 w-3.5" />} />
              <Field label="Interaction" value={intimacy.interaction} />
              <div className="border-t border-pink-100 pt-3">
                <Field label="Overall" value={intimacy.overall} />
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Face reading */}
        <TabsContent value="face" className="mt-5 space-y-4">
          <div className="rounded-2xl bg-amber-50/70 p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-semibold text-slate-800">Face reading match</span>
              <ScorePill value={faceReading.score} accent="#f59e0b" />
            </div>
            <div className="space-y-3">
              <Field label="Facial harmony" value={faceReading.harmony} />
              <Field label="Complementarity" value={faceReading.complementarity} />
              <Field label="Fortune" value={faceReading.fortune} />
            </div>
          </div>
        </TabsContent>

        {/* Expression */}
        <TabsContent value="expression" className="mt-5 space-y-4">
          <div className="rounded-2xl bg-emerald-50/70 p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smile className="h-5 w-5 text-emerald-500" />
                <span className="font-semibold text-slate-800">Expression match</span>
              </div>
              <ScorePill value={expression.score} accent="#10b981" />
            </div>
            <div className="space-y-3">
              <Field label="Emotional consistency" value={expression.emotionalConsistency} />
              <Field label="Smile authenticity" value={expression.smileAuthenticity} />
              <Field label="Emotional resonance" value={expression.emotionalResonance} />
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Field({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1 flex items-center gap-1 text-xs font-medium uppercase tracking-wide text-slate-400">
        {icon}
        {label}
      </div>
      <p className="text-sm leading-relaxed text-slate-600">{value}</p>
    </div>
  );
}
