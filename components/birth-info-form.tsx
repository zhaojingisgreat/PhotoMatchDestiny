'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const formSchema = z.object({
  person1Name: z.string().optional(),
  person1BirthDate: z.string().min(1, 'Please select birth date'),
  person1BirthTime: z.string().optional(),
  person2Name: z.string().optional(),
  person2BirthDate: z.string().min(1, 'Please select birth date'),
  person2BirthTime: z.string().optional(),
});

export type BirthInfoFormData = z.infer<typeof formSchema>;

// 12 时辰（传统地支），value 取时辰中点的代表小时，用于合成出生时间
const SHICHEN_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: "Don't know (uses noon)" },
  { value: '00:00', label: '子 Zǐ · 23:00–01:00' },
  { value: '02:00', label: '丑 Chǒu · 01:00–03:00' },
  { value: '04:00', label: '寅 Yín · 03:00–05:00' },
  { value: '06:00', label: '卯 Mǎo · 05:00–07:00' },
  { value: '08:00', label: '辰 Chén · 07:00–09:00' },
  { value: '10:00', label: '巳 Sì · 09:00–11:00' },
  { value: '12:00', label: '午 Wǔ · 11:00–13:00' },
  { value: '14:00', label: '未 Wèi · 13:00–15:00' },
  { value: '16:00', label: '申 Shēn · 15:00–17:00' },
  { value: '18:00', label: '酉 Yǒu · 17:00–19:00' },
  { value: '20:00', label: '戌 Xū · 19:00–21:00' },
  { value: '22:00', label: '亥 Hài · 21:00–23:00' },
];

interface BirthInfoFormProps {
  onDataChange: (data: BirthInfoFormData) => void;
}

export function BirthInfoForm({ onDataChange }: BirthInfoFormProps) {
  const {
    register,
    watch,
    formState: { errors },
  } = useForm<BirthInfoFormData>({
    resolver: zodResolver(formSchema),
    mode: 'onChange',
  });

  // 监听表单变化
  const watchedData = watch();

  // 当数据变化时通知父组件（使用 useCallback 包装防止无限循环）
  React.useEffect(() => {
    onDataChange(watchedData);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchedData.person1Name, watchedData.person1BirthDate, watchedData.person1BirthTime, watchedData.person2Name, watchedData.person2BirthDate, watchedData.person2BirthTime]);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-foreground mb-2">Birth Date Information</h3>
        <p className="text-sm text-muted-foreground">
          Birth dates will be used for BaZi astrology compatibility calculation
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Person 1 - Airbnb style */}
        <div className="rounded-2xl border-2 border-border p-6 sm:p-8 hover:border-primary/30 transition-colors duration-200">
          <div className="space-y-6">
            <div className="flex items-center gap-2 mb-2">
              <div className="h-2 w-2 rounded-full bg-primary"></div>
              <h4 className="text-base font-semibold text-primary">Person 1</h4>
            </div>

            <div className="space-y-3">
              <Label htmlFor="person1Name" className="text-sm font-medium text-foreground">
                Name <span className="text-muted-foreground">(optional)</span>
              </Label>
              <Input
                id="person1Name"
                placeholder="e.g., Alex"
                {...register('person1Name')}
                className="input-airbnb"
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="person1BirthDate" className="text-sm font-medium text-foreground">
                Birth Date <span className="text-primary">*</span>
              </Label>
              <Input
                id="person1BirthDate"
                type="date"
                max={new Date().toISOString().split('T')[0]}
                {...register('person1BirthDate')}
                className={`input-airbnb ${errors.person1BirthDate ? 'border-red-500' : ''}`}
              />
              {errors.person1BirthDate && (
                <p className="text-sm text-red-600 font-medium">
                  {errors.person1BirthDate.message}
                </p>
              )}
            </div>

            <div className="space-y-3">
              <Label htmlFor="person1BirthTime" className="text-sm font-medium text-foreground">
                Birth Time <span className="text-muted-foreground">(optional, improves BaZi accuracy)</span>
              </Label>
              <select
                id="person1BirthTime"
                {...register('person1BirthTime')}
                className="input-airbnb w-full"
                defaultValue=""
              >
                {SHICHEN_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Person 2 - Airbnb style */}
        <div className="rounded-2xl border-2 border-border p-6 sm:p-8 hover:border-primary/30 transition-colors duration-200">
          <div className="space-y-6">
            <div className="flex items-center gap-2 mb-2">
              <div className="h-2 w-2 rounded-full bg-primary"></div>
              <h4 className="text-base font-semibold text-primary">Person 2</h4>
            </div>

            <div className="space-y-3">
              <Label htmlFor="person2Name" className="text-sm font-medium text-foreground">
                Name <span className="text-muted-foreground">(optional)</span>
              </Label>
              <Input
                id="person2Name"
                placeholder="e.g., Jordan"
                {...register('person2Name')}
                className="input-airbnb"
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="person2BirthDate" className="text-sm font-medium text-foreground">
                Birth Date <span className="text-primary">*</span>
              </Label>
              <Input
                id="person2BirthDate"
                type="date"
                max={new Date().toISOString().split('T')[0]}
                {...register('person2BirthDate')}
                className={`input-airbnb ${errors.person2BirthDate ? 'border-red-500' : ''}`}
              />
              {errors.person2BirthDate && (
                <p className="text-sm text-red-600 font-medium">
                  {errors.person2BirthDate.message}
                </p>
              )}
            </div>

            <div className="space-y-3">
              <Label htmlFor="person2BirthTime" className="text-sm font-medium text-foreground">
                Birth Time <span className="text-muted-foreground">(optional, improves BaZi accuracy)</span>
              </Label>
              <select
                id="person2BirthTime"
                {...register('person2BirthTime')}
                className="input-airbnb w-full"
                defaultValue=""
              >
                {SHICHEN_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
