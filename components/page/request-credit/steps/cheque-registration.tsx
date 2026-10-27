'use client';

import { useState, useCallback, useRef, useEffect, type FormEvent, type ChangeEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  uploadAttachment,
  deleteAttachment,
  sayadInquiry,
  type SayadInquiryData,
} from '@/api/facility';
import { registerCheque } from '@/api/request';
import { toast } from 'sonner';
import {
  Upload,
  X,
  FileCheck,
  Loader2,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  XCircle,
  AlertTriangle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useChangeRequestState } from '@/mutations/request';
import { ALLOWED_IMAGE_ACCEPT, isAllowedImageFile, previewImageToSrc } from '@/lib/image-file';
import { getShopImageUrl } from '@/lib/shop-utils';
import type { RequestPreviewData } from '@/api/request';

interface ChequeRegistrationProps {
  requestId: string;
  guarantees?: string[];
  guaranteedAmount?: number;
  /** Number of Sayad cheques required by plan (ChequeCount) */
  chequeCount?: number;
  onNext?: (data?: ChequeFormData) => void;
  onBack?: () => void;
  onCancel?: () => void;
  isEditMode?: boolean;
  isReadOnly?: boolean;
  previewData?: RequestPreviewData | null;
}

interface ChequeFormData {
  sayadId: string;
  sayadIds?: string[];
}

interface UploadedFile {
  file?: File;
  preview: string;
  id?: string;
  isExisting?: boolean;
}

interface UploadProgress {
  status: 'uploading' | 'success' | 'error';
  message: string;
  progress?: number;
}

type InquiryStatus = 'idle' | 'loading' | 'success' | 'error';
type RegisterStatus = 'idle' | 'loading' | 'success' | 'error' | 'alreadyRegistered';

type ChequeSlot = {
  sayadId: string;
  front?: UploadedFile;
  back?: UploadedFile;
  frontProgress?: UploadProgress;
  backProgress?: UploadProgress;
  inquiryStatus: InquiryStatus;
  inquiryMessage?: string;
  inquiryData?: SayadInquiryData;
  registerStatus: RegisterStatus;
  registerMessage?: string;
};

const STATIC_ATTACHMENT_TYPES = {
  promissoryImage: 111,
  salaryDeductionImage: 110,
} as const;

const CHEQUE_ATTACHMENT_TYPE = 107;

type StaticFileKey = keyof typeof STATIC_ATTACHMENT_TYPES;
type ChequeSide = 'front' | 'back';

const STATIC_FILE_LABELS: Record<StaticFileKey, string> = {
  promissoryImage: 'تصویر سفته',
  salaryDeductionImage: 'تصویر مدرک کسر از حقوق',
};

function attachmentIdFromFilePath(filePath?: string | null): string | undefined {
  if (!filePath) return undefined;
  const filename = filePath.split(/[\\/]/).pop() || filePath;
  const id = filename.replace(/\.[^.]+$/, '');
  return id || undefined;
}

function createEmptyCheque(): ChequeSlot {
  return { sayadId: '', inquiryStatus: 'idle', registerStatus: 'idle' };
}

function buildChequeSlots(count: number, previous: ChequeSlot[] = []): ChequeSlot[] {
  const safeCount = Math.max(0, count);
  return Array.from({ length: safeCount }, (_, index) => previous[index] ?? createEmptyCheque());
}

interface GenericFileUploadProps {
  label: string;
  uploadedFile?: UploadedFile;
  uploadProgress?: UploadProgress;
  inputRef: (el: HTMLInputElement | null) => void;
  onFileSelect: (event: ChangeEvent<HTMLInputElement>) => void;
  onDrop: (event: React.DragEvent<HTMLDivElement>) => void;
  onRemoveFile: () => void;
  disabled?: boolean;
}

const GenericFileUpload = ({
  label,
  uploadedFile,
  uploadProgress,
  inputRef,
  onFileSelect,
  onDrop,
  onRemoveFile,
  disabled = false,
}: GenericFileUploadProps) => {
  return (
    <div className='space-y-2'>
      <Label>{label}</Label>
      <p className='mb-2 text-xs text-blue-700 dark:text-blue-300'>
        پسوندهای مجاز: jpg, jpeg, png (حداکثر 3 مگابایت)
      </p>
      <div
        className={cn(
          'relative rounded-lg border-2 border-dashed p-4 text-center transition-colors',
          uploadedFile
            ? 'border-green-500 bg-green-50 dark:border-green-500/60 dark:bg-green-950/40'
            : 'border-border hover:border-muted-foreground/40',
          disabled && 'pointer-events-none opacity-60',
        )}
        onDragOver={e => e.preventDefault()}
        onDrop={onDrop}
      >
        <input
          ref={inputRef}
          type='file'
          accept={ALLOWED_IMAGE_ACCEPT}
          onChange={onFileSelect}
          disabled={disabled}
          className={cn(
            'absolute inset-0 h-full w-full cursor-pointer opacity-0',
            uploadedFile && 'pointer-events-none',
          )}
        />

        {uploadedFile ? (
          <div className='relative z-10 space-y-2'>
            <div className='relative h-32 w-full'>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={uploadedFile.preview}
                alt={label}
                className='h-32 w-full rounded object-contain'
              />
            </div>
            <p className='truncate text-xs text-muted-foreground'>
              {uploadedFile.file?.name || (uploadedFile.isExisting ? 'فایل موجود' : '')}
            </p>
            <div className='flex items-center justify-center gap-2'>
              {uploadProgress?.status === 'uploading' && (
                <>
                  <Loader2 className='h-4 w-4 animate-spin text-blue-600 dark:text-blue-400' />
                  <span className='text-sm text-blue-700 dark:text-blue-300'>
                    {uploadProgress.message}
                  </span>
                </>
              )}
              {uploadProgress?.status === 'success' && (
                <>
                  <FileCheck className='h-4 w-4 text-green-600 dark:text-green-400' />
                  <span className='text-sm text-green-700 dark:text-green-300'>آپلود موفق</span>
                </>
              )}
              {uploadProgress?.status === 'error' && (
                <span className='text-sm text-red-700 dark:text-red-300'>
                  {uploadProgress.message}
                </span>
              )}
            </div>
            <Button
              type='button'
              variant='destructive'
              size='sm'
              onClick={e => {
                e.preventDefault();
                e.stopPropagation();
                void onRemoveFile();
              }}
              className='mt-2'
              disabled={disabled}
            >
              <X className='mr-1 h-4 w-4' />
              حذف
            </Button>
          </div>
        ) : (
          <div className='py-4'>
            <Upload className='mx-auto mb-2 h-8 w-8 text-muted-foreground' />
            <p className='text-sm text-muted-foreground'>کلیک کنید یا فایل را بکشید</p>
          </div>
        )}
      </div>
    </div>
  );
};

function ChequeInquiryBanner({
  status,
  message,
  data,
  chequeLabel,
  onRetry,
  retryDisabled,
}: {
  status: InquiryStatus;
  message?: string;
  data?: SayadInquiryData;
  chequeLabel: string;
  onRetry?: () => void;
  retryDisabled?: boolean;
}) {
  if (status === 'idle') return null;

  if (status === 'loading') {
    return (
      <div className='flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-3 text-sm text-blue-900 dark:border-blue-400/30 dark:bg-blue-950/50 dark:text-blue-50'>
        <Loader2 className='h-4 w-4 shrink-0 animate-spin' />
        در حال استعلام {chequeLabel}...
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className='space-y-2 rounded-lg border border-green-300 bg-green-50 p-3 dark:border-green-500/40 dark:bg-green-950/45'>
        <div className='flex items-center gap-2 text-sm font-medium text-green-800 dark:text-green-200'>
          <CheckCircle2 className='h-4 w-4 shrink-0' />
          استعلام {chequeLabel} پذیرفته شد
        </div>
        {message ? (
          <p className='text-sm leading-6 text-green-900 dark:text-green-100'>{message}</p>
        ) : null}
        {(data?.name || data?.iban || data?.mediaTypeDescription) && (
          <div className='space-y-1 border-t border-green-200/80 pt-2 text-sm text-green-950 dark:border-green-500/25 dark:text-green-50'>
            {data.name ? (
              <p>
                نام صاحب حساب: <strong>{data.name}</strong>
              </p>
            ) : null}
            {data.iban ? (
              <p>
                شبا: <strong dir='ltr'>{data.iban}</strong>
              </p>
            ) : null}
            {data.mediaTypeDescription ? <p>{data.mediaTypeDescription}</p> : null}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className='space-y-3 rounded-lg border border-red-300 bg-red-50 p-3 dark:border-red-400/45 dark:bg-red-950/55'>
      <div className='flex items-start justify-between gap-3'>
        <div className='space-y-1'>
          <div className='flex items-center gap-2 text-sm font-medium text-red-800 dark:text-red-200'>
            <XCircle className='h-4 w-4 shrink-0' />
            استعلام {chequeLabel} رد شد
          </div>
          <p className='text-sm leading-6 text-red-900 dark:text-red-50'>
            {message || 'استعلام چک صیادی ناموفق بود'}
          </p>
        </div>
        {onRetry ? (
          <Button
            type='button'
            variant='outline'
            size='sm'
            className='shrink-0 border-red-300 text-red-800 hover:bg-red-100 dark:border-red-400/40 dark:text-red-100 dark:hover:bg-red-900/40'
            onClick={onRetry}
            disabled={retryDisabled}
          >
            استعلام مجدد
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function ChequeRegisterBanner({
  status,
  message,
  chequeLabel,
}: {
  status: RegisterStatus;
  message?: string;
  chequeLabel: string;
}) {
  if (status === 'idle') return null;

  if (status === 'loading') {
    return (
      <div className='flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-3 text-sm text-blue-900 dark:border-blue-400/30 dark:bg-blue-950/50 dark:text-blue-50'>
        <Loader2 className='h-4 w-4 shrink-0 animate-spin' />
        در حال ثبت {chequeLabel}...
      </div>
    );
  }

  if (status === 'alreadyRegistered') {
    return (
      <div className='space-y-1 rounded-lg border border-amber-300 bg-amber-50 p-3 dark:border-amber-400/40 dark:bg-amber-950/45'>
        <div className='flex items-center gap-2 text-sm font-medium text-amber-900 dark:text-amber-100'>
          <AlertTriangle className='h-4 w-4 shrink-0' />
          {chequeLabel} قبلاً ثبت شده است
        </div>
        <p className='text-sm leading-6 text-amber-950 dark:text-amber-50'>
          {message || 'این چک قبلا ثبت شده است'}
        </p>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className='flex items-center gap-2 rounded-lg border border-green-300 bg-green-50 px-3 py-3 text-sm text-green-900 dark:border-green-500/40 dark:bg-green-950/45 dark:text-green-100'>
        <CheckCircle2 className='h-4 w-4 shrink-0' />
        {message || `ثبت ${chequeLabel} با موفقیت انجام شد`}
      </div>
    );
  }

  return (
    <div className='space-y-1 rounded-lg border border-red-300 bg-red-50 p-3 dark:border-red-400/45 dark:bg-red-950/55'>
      <div className='flex items-center gap-2 text-sm font-medium text-red-800 dark:text-red-200'>
        <XCircle className='h-4 w-4 shrink-0' />
        ثبت {chequeLabel} ناموفق بود
      </div>
      <p className='text-sm leading-6 text-red-900 dark:text-red-50'>
        {message || 'خطا در ثبت چک صیادی'}
      </p>
    </div>
  );
}

export function ChequeRegistration({
  requestId,
  guarantees = [],
  guaranteedAmount,
  chequeCount: chequeCountProp = 0,
  onNext,
  onBack,
  onCancel,
  isEditMode = false,
  isReadOnly = false,
  previewData,
}: ChequeRegistrationProps) {
  const changeRequestStateMutation = useChangeRequestState();

  const requiresCheque = guarantees.includes('چک');
  const resolvedChequeCount = requiresCheque ? Math.max(1, chequeCountProp || 1) : 0;

  const [cheques, setCheques] = useState<ChequeSlot[]>(() => buildChequeSlots(resolvedChequeCount));
  const [staticFiles, setStaticFiles] = useState<Partial<Record<StaticFileKey, UploadedFile>>>({});
  const [staticProgress, setStaticProgress] = useState<
    Partial<Record<StaticFileKey, UploadProgress>>
  >({});
  const [shakeIndex, setShakeIndex] = useState<number | null>(null);
  const [showHelpText, setShowHelpText] = useState(false);
  const [hasHydratedPreview, setHasHydratedPreview] = useState(false);
  const [isInquiring, setIsInquiring] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  const [accordionStates, setAccordionStates] = useState({
    cheque: true,
    // Keep salary/promissory open so users don't miss required collateral uploads
    salaryDeduction: true,
    promissoryNote: true,
  });
  const chequeSlotRefs = useRef<Array<HTMLDivElement | null>>([]);

  const chequeFrontRefs = useRef<Array<HTMLInputElement | null>>([]);
  const chequeBackRefs = useRef<Array<HTMLInputElement | null>>([]);
  const staticInputRefs = useRef<Partial<Record<StaticFileKey, HTMLInputElement | null>>>({});
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setCheques(prev => buildChequeSlots(resolvedChequeCount, prev));
  }, [resolvedChequeCount]);

  useEffect(() => {
    if (!previewData || hasHydratedPreview) return;

    const nextStatic: Partial<Record<StaticFileKey, UploadedFile>> = {};
    const nextStaticProgress: Partial<Record<StaticFileKey, UploadProgress>> = {};

    const staticMap: Array<{
      key: StaticFileKey;
      value?: string | null;
      filePath?: string | null;
    }> = [
      {
        key: 'promissoryImage',
        value: previewData.chequeFileImagePromissory,
        filePath: previewData.chequeAttachmentPromissoryFilePath,
      },
      {
        key: 'salaryDeductionImage',
        value: previewData.chequeFileImageDeductionSalary,
        filePath: previewData.chequeAttachmentDeductionSalaryFilePath,
      },
    ];

    for (const item of staticMap) {
      const src = previewImageToSrc(item.value) || getShopImageUrl(item.filePath);
      if (!src) continue;
      nextStatic[item.key] = {
        preview: src,
        isExisting: true,
        id: attachmentIdFromFilePath(item.filePath),
      };
      nextStaticProgress[item.key] = { status: 'success', message: 'فایل موجود' };
    }

    setStaticFiles(nextStatic);
    setStaticProgress(nextStaticProgress);

    if (requiresCheque) {
      setCheques(prev => {
        const next = buildChequeSlots(resolvedChequeCount, prev);
        const frontSrc =
          previewImageToSrc(previewData.chequeFileImage) ||
          getShopImageUrl(previewData.chequeAttachmentFilePath);
        const backSrc =
          previewImageToSrc(previewData.chequeFileImageBack) ||
          getShopImageUrl(previewData.chequeAttachmentBackFilePath);

        if (next[0]) {
          next[0] = {
            ...next[0],
            sayadId: previewData.chequeSayadId || next[0].sayadId,
            front: frontSrc
              ? {
                  preview: frontSrc,
                  isExisting: true,
                  id: attachmentIdFromFilePath(previewData.chequeAttachmentFilePath),
                }
              : next[0].front,
            back: backSrc
              ? {
                  preview: backSrc,
                  isExisting: true,
                  id: attachmentIdFromFilePath(previewData.chequeAttachmentBackFilePath),
                }
              : next[0].back,
            frontProgress: frontSrc
              ? { status: 'success', message: 'فایل موجود' }
              : next[0].frontProgress,
            backProgress: backSrc
              ? { status: 'success', message: 'فایل موجود' }
              : next[0].backProgress,
          };
        }
        return next;
      });
    }

    setHasHydratedPreview(true);
  }, [previewData, hasHydratedPreview, requiresCheque, resolvedChequeCount]);

  const toggleAccordion = (section: keyof typeof accordionStates) => {
    setAccordionStates(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const updateCheque = useCallback((index: number, patch: Partial<ChequeSlot>) => {
    setCheques(prev => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }, []);

  const resetChequeVerification = (index: number, extra: Partial<ChequeSlot> = {}) => {
    updateCheque(index, {
      inquiryStatus: 'idle',
      inquiryMessage: undefined,
      inquiryData: undefined,
      registerStatus: 'idle',
      registerMessage: undefined,
      ...extra,
    });
  };

  const handleSayadChange = (index: number, raw: string) => {
    let input = raw.replace(/\D/g, '');

    if (input.length > 16) {
      input = input.slice(0, 16);
      setShakeIndex(index);
      setTimeout(() => setShakeIndex(null), 500);
      toast.error('شناسه یکتای صیادی نمی‌تواند بیشتر از 16 رقم باشد');
    } else if (input.length < 16 && input.length > 0) {
      toast.info(`چک ${index + 1}: باقی‌مانده ${16 - input.length} رقم`);
    }

    resetChequeVerification(index, { sayadId: input });
  };

  const uploadChequeSide = useCallback(async (index: number, side: ChequeSide, file: File) => {
    const progressKey = side === 'front' ? 'frontProgress' : 'backProgress';
    const fileKey = side === 'front' ? 'front' : 'back';

    setCheques(prev =>
      prev.map((item, i) =>
        i === index
          ? {
              ...item,
              [progressKey]: { status: 'uploading', message: 'در حال آپلود...', progress: 0 },
              inquiryStatus: 'idle',
              inquiryMessage: undefined,
              inquiryData: undefined,
              registerStatus: 'idle',
              registerMessage: undefined,
            }
          : item,
      ),
    );
    try {
      const formDataUpload = new FormData();
      formDataUpload.append('Name', file.name);
      formDataUpload.append('attachmentType', String(CHEQUE_ATTACHMENT_TYPE));
      formDataUpload.append('file', file);

      const result = await uploadAttachment(formDataUpload);

      setCheques(prev =>
        prev.map((item, i) =>
          i === index
            ? {
                ...item,
                [fileKey]: { ...item[fileKey]!, id: result.id },
                [progressKey]: { status: 'success', message: 'آپلود موفق' },
              }
            : item,
        ),
      );
      toast.success(`چک ${index + 1}: فایل با موفقیت آپلود شد`);
    } catch {
      setCheques(prev =>
        prev.map((item, i) =>
          i === index
            ? { ...item, [progressKey]: { status: 'error', message: 'خطا در آپلود' } }
            : item,
        ),
      );
      toast.error(`چک ${index + 1}: خطا در آپلود فایل`);
    }
  }, []);

  const handleChequeFile = useCallback(
    (index: number, side: ChequeSide, file: File | undefined, clearInput: () => void) => {
      if (!file) return;

      if (!isAllowedImageFile(file)) {
        toast.error('فقط فایل‌های با پسوند jpg، jpeg و png مجاز هستند');
        clearInput();
        return;
      }

      if (file.size > 3 * 1024 * 1024) {
        toast.error('حجم فایل باید کمتر از 3 مگابایت باشد');
        clearInput();
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const preview = reader.result as string;
        setCheques(prev =>
          prev.map((item, i) =>
            i === index
              ? {
                  ...item,
                  [side]: { file, preview },
                  inquiryStatus: 'idle',
                  inquiryMessage: undefined,
                  inquiryData: undefined,
                  registerStatus: 'idle',
                  registerMessage: undefined,
                }
              : item,
          ),
        );
        void uploadChequeSide(index, side, file);
      };
      reader.readAsDataURL(file);
    },
    [uploadChequeSide],
  );

  const handleRemoveChequeFile = useCallback(
    async (index: number, side: ChequeSide) => {
      const slot = cheques[index];
      const fileData = side === 'front' ? slot?.front : slot?.back;
      const attachmentId = fileData?.id;

      if (attachmentId) {
        try {
          await deleteAttachment(attachmentId);
          toast.success('فایل حذف شد');
        } catch {
          toast.error('خطا در حذف فایل');
          return;
        }
      }

      setCheques(prev =>
        prev.map((item, i) => {
          if (i !== index) return item;
          const next: ChequeSlot = {
            ...item,
            inquiryStatus: 'idle',
            inquiryMessage: undefined,
            inquiryData: undefined,
            registerStatus: 'idle',
            registerMessage: undefined,
          };
          if (side === 'front') {
            delete next.front;
            delete next.frontProgress;
          } else {
            delete next.back;
            delete next.backProgress;
          }
          return next;
        }),
      );
      const refs = side === 'front' ? chequeFrontRefs : chequeBackRefs;
      if (refs.current[index]) refs.current[index]!.value = '';
    },
    [cheques],
  );

  const uploadStaticFile = useCallback(async (file: File, key: StaticFileKey) => {
    setStaticProgress(prev => ({
      ...prev,
      [key]: { status: 'uploading', message: 'در حال آپلود...', progress: 0 },
    }));

    try {
      const formDataUpload = new FormData();
      formDataUpload.append('Name', file.name);
      formDataUpload.append('attachmentType', String(STATIC_ATTACHMENT_TYPES[key]));
      formDataUpload.append('file', file);

      const result = await uploadAttachment(formDataUpload);

      setStaticProgress(prev => ({
        ...prev,
        [key]: { status: 'success', message: 'آپلود موفق' },
      }));
      setStaticFiles(prev => ({
        ...prev,
        [key]: { ...prev[key]!, id: result.id },
      }));
      toast.success('فایل با موفقیت آپلود شد');
    } catch {
      setStaticProgress(prev => ({
        ...prev,
        [key]: { status: 'error', message: 'خطا در آپلود' },
      }));
      toast.error('خطا در آپلود فایل');
    }
  }, []);

  const handleStaticFileSelect = useCallback(
    (event: ChangeEvent<HTMLInputElement>, key: StaticFileKey) => {
      const file = event.target.files?.[0];
      if (!file) return;

      if (!isAllowedImageFile(file)) {
        toast.error('فقط فایل‌های با پسوند jpg، jpeg و png مجاز هستند');
        event.target.value = '';
        return;
      }

      if (file.size > 3 * 1024 * 1024) {
        toast.error('حجم فایل باید کمتر از 3 مگابایت باشد');
        event.target.value = '';
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setStaticFiles(prev => ({
          ...prev,
          [key]: { file, preview: reader.result as string },
        }));
        void uploadStaticFile(file, key);
      };
      reader.readAsDataURL(file);
    },
    [uploadStaticFile],
  );

  const handleStaticDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>, key: StaticFileKey) => {
      event.preventDefault();
      const file = event.dataTransfer.files[0];
      if (!file) return;

      if (!isAllowedImageFile(file)) {
        toast.error('فقط فایل‌های با پسوند jpg، jpeg و png مجاز هستند');
        return;
      }

      if (file.size > 3 * 1024 * 1024) {
        toast.error('حجم فایل باید کمتر از 3 مگابایت باشد');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setStaticFiles(prev => ({
          ...prev,
          [key]: { file, preview: reader.result as string },
        }));
        void uploadStaticFile(file, key);
      };
      reader.readAsDataURL(file);
    },
    [uploadStaticFile],
  );

  const handleRemoveStaticFile = useCallback(
    async (key: StaticFileKey) => {
      const fileData = staticFiles[key];
      const attachmentId = fileData?.id;

      if (attachmentId) {
        try {
          await deleteAttachment(attachmentId);
          toast.success('فایل حذف شد');
        } catch {
          toast.error('خطا در حذف فایل');
          return;
        }
      }

      setStaticFiles(prev => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
      setStaticProgress(prev => {
        const next = { ...prev };
        delete next[key];
        return next;
      });

      if (staticInputRefs.current[key]) {
        staticInputRefs.current[key]!.value = '';
      }
    },
    [staticFiles],
  );

  const firstSayadId = cheques[0]?.sayadId || '';

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const img = imgRef.current;

    if (!canvas || !ctx || !img) return;

    const drawFallbackBackground = () => {
      ctx.fillStyle = '#f3eef7';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#c4b5d4';
      ctx.lineWidth = 2;
      ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);
      ctx.fillStyle = '#6b7280';
      ctx.font = '12px Arial';
      ctx.fillText('شناسه صیادی:', 220, 56);
      ctx.fillText('مبلغ:', 193, 172);
    };

    const drawOverlay = () => {
      ctx.font = '14px Arial';
      ctx.fillStyle = '#000';

      if (firstSayadId) {
        ctx.fillText(firstSayadId, 220, 74);
      }

      if (guaranteedAmount) {
        ctx.fillText(guaranteedAmount.toString(), 193, 190);
      }
    };

    const drawCanvas = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (img.naturalWidth > 0) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      } else {
        drawFallbackBackground();
      }

      drawOverlay();
    };

    img.onload = drawCanvas;
    img.onerror = drawCanvas;

    if (img.complete) {
      drawCanvas();
    }

    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [firstSayadId, guaranteedAmount]);

  const validateForm = (): boolean => {
    if (requiresCheque) {
      for (let i = 0; i < cheques.length; i++) {
        const cheque = cheques[i];
        if (cheque.sayadId.length !== 16) {
          toast.error(`چک ${i + 1}: شناسه یکتای صیادی باید 16 رقم باشد`);
          setShakeIndex(i);
          setTimeout(() => setShakeIndex(null), 500);
          return false;
        }

        if (!cheque.front || cheque.frontProgress?.status !== 'success') {
          toast.error(`چک ${i + 1}: لطفا تصویر روی چک صیادی را آپلود کنید`);
          return false;
        }

        if (!cheque.back || cheque.backProgress?.status !== 'success') {
          toast.error(`چک ${i + 1}: لطفا تصویر پشت چک صیادی را آپلود کنید`);
          return false;
        }

        if (!cheque.front.id || !cheque.back.id) {
          toast.error(`چک ${i + 1}: شناسه فایل آپلود شده ناقص است`);
          return false;
        }
      }

      const sayadIds = cheques.map(c => c.sayadId);
      const duplicates = sayadIds.filter((id, idx) => sayadIds.indexOf(id) !== idx);
      if (duplicates.length > 0) {
        toast.error('شناسه صیادی تکراری مجاز نیست؛ برای هر چک شناسه یکتا وارد کنید');
        return false;
      }
    }

    if (guarantees.includes('کسر از حقوق')) {
      if (
        !staticFiles.salaryDeductionImage ||
        staticProgress.salaryDeductionImage?.status !== 'success'
      ) {
        toast.error('لطفا تصویر مدرک کسر از حقوق را آپلود کنید');
        return false;
      }
    }

    if (guarantees.includes('سفته')) {
      if (!staticFiles.promissoryImage || staticProgress.promissoryImage?.status !== 'success') {
        toast.error('لطفا تصویر سفته را آپلود کنید');
        return false;
      }
    }

    return true;
  };

  const applyInquiryResult = (index: number, result: Awaited<ReturnType<typeof sayadInquiry>>) => {
    setCheques(prev =>
      prev.map((item, i) => {
        if (i !== index) return item;
        if (result.ok) {
          return {
            ...item,
            inquiryStatus: 'success' as InquiryStatus,
            inquiryMessage: result.message || 'استعلام با موفقیت انجام شد',
            inquiryData: result.data,
            registerStatus: 'idle' as RegisterStatus,
            registerMessage: undefined,
          };
        }
        return {
          ...item,
          inquiryStatus: 'error' as InquiryStatus,
          inquiryMessage: result.message,
          inquiryData: result.data,
          registerStatus: 'idle' as RegisterStatus,
          registerMessage: undefined,
        };
      }),
    );
  };

  const inquireSingleCheque = async (index: number): Promise<boolean> => {
    const cheque = cheques[index];
    if (!cheque || cheque.sayadId.length !== 16) {
      toast.error(`چک ${index + 1}: شناسه یکتای صیادی باید 16 رقم باشد`);
      return false;
    }

    setIsInquiring(true);
    setCheques(prev =>
      prev.map((item, i) =>
        i === index
          ? {
              ...item,
              inquiryStatus: 'loading' as InquiryStatus,
              inquiryMessage: 'در حال استعلام...',
              inquiryData: undefined,
            }
          : item,
      ),
    );

    const result = await sayadInquiry(cheque.sayadId);
    applyInquiryResult(index, result);
    setIsInquiring(false);

    if (!result.ok) {
      toast.error(`چک ${index + 1}: ${result.message}`);
      chequeSlotRefs.current[index]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }

    toast.success(`چک ${index + 1}: استعلام پذیرفته شد`);
    return true;
  };

  const runSayadInquiries = async (): Promise<boolean> => {
    setIsInquiring(true);

    setCheques(prev =>
      prev.map(item => ({
        ...item,
        inquiryStatus: 'loading' as InquiryStatus,
        inquiryMessage: 'در حال استعلام...',
        inquiryData: undefined,
        registerStatus: 'idle' as RegisterStatus,
        registerMessage: undefined,
      })),
    );

    // Sequential inquiries keep UI status readable per cheque when count > 1
    const results: Array<{ index: number; result: Awaited<ReturnType<typeof sayadInquiry>> }> = [];

    for (let index = 0; index < cheques.length; index++) {
      const cheque = cheques[index];
      const result = await sayadInquiry(cheque.sayadId);
      results.push({ index, result });
      applyInquiryResult(index, result);
    }

    setIsInquiring(false);

    const failed = results.filter(r => !r.result.ok);
    if (failed.length > 0) {
      const firstFailed = failed[0];
      toast.error(
        failed.length === 1
          ? `چک ${firstFailed.index + 1}: ${firstFailed.result.message}`
          : `${failed.length} چک استعلام ناموفق داشت. جزئیات زیر هر چک نمایش داده شده است.`,
      );
      chequeSlotRefs.current[firstFailed.index]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      return false;
    }

    toast.success(
      cheques.length > 1
        ? `استعلام هر ${cheques.length} چک صیادی با موفقیت انجام شد`
        : 'استعلام چک صیادی با موفقیت انجام شد',
    );
    return true;
  };

  const allInquiriesPassed =
    requiresCheque && cheques.length > 0 && cheques.every(c => c.inquiryStatus === 'success');

  const finishStep = (formPayload: ChequeFormData) => {
    changeRequestStateMutation.mutate(
      { id: requestId, requestState: 7 },
      {
        onSuccess: () => {
          toast.success('اطلاعات با موفقیت ثبت شد');
          onNext?.(formPayload);
        },
        onError: () => {
          toast.error('خطا در تغییر وضعیت درخواست');
        },
      },
    );
  };

  /** Register each cheque separately via POST /Cheque/Chequeregister */
  const registerChequesAndContinue = async (formPayload: ChequeFormData) => {
    setIsRegistering(true);

    if (requiresCheque) {
      setCheques(prev =>
        prev.map(item => ({
          ...item,
          registerStatus: 'loading' as RegisterStatus,
          registerMessage: 'در حال ثبت...',
        })),
      );

      let hardFailureIndex: number | null = null;
      let alreadyCount = 0;

      for (let index = 0; index < cheques.length; index++) {
        const cheque = cheques[index];
        const isLast = index === cheques.length - 1;

        const outcome = await registerCheque({
          isActive: true,
          sayadId: cheque.sayadId,
          requestId,
          attachmentId: cheque.front?.id || null,
          attachmentBackId: cheque.back?.id || null,
          // Attach collateral docs once on the last cheque payload
          attachmentPromissoryId: isLast ? staticFiles.promissoryImage?.id || null : null,
          attachmentDeductionSalaryId: isLast ? staticFiles.salaryDeductionImage?.id || null : null,
        });

        if (outcome.ok && outcome.alreadyRegistered) {
          alreadyCount += 1;
          setCheques(prev =>
            prev.map((item, i) =>
              i === index
                ? {
                    ...item,
                    registerStatus: 'alreadyRegistered' as RegisterStatus,
                    registerMessage: outcome.message,
                  }
                : item,
            ),
          );
          continue;
        }

        if (outcome.ok) {
          setCheques(prev =>
            prev.map((item, i) =>
              i === index
                ? {
                    ...item,
                    registerStatus: 'success' as RegisterStatus,
                    registerMessage: outcome.message || 'ثبت با موفقیت انجام شد',
                  }
                : item,
            ),
          );
          continue;
        }

        hardFailureIndex = index;
        setCheques(prev =>
          prev.map((item, i) =>
            i === index
              ? {
                  ...item,
                  registerStatus: 'error' as RegisterStatus,
                  registerMessage: outcome.message,
                }
              : i > index
                ? {
                    ...item,
                    registerStatus: 'idle' as RegisterStatus,
                    registerMessage: undefined,
                  }
                : item,
          ),
        );
        toast.error(`چک ${index + 1}: ${outcome.message}`);
        chequeSlotRefs.current[index]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        break;
      }

      setIsRegistering(false);

      if (hardFailureIndex !== null) return;

      if (alreadyCount > 0) {
        toast.message(
          alreadyCount === 1
            ? 'یکی از چک‌ها قبلاً ثبت شده بود'
            : `${alreadyCount} چک قبلاً ثبت شده بودند`,
        );
      }

      finishStep(formPayload);
      return;
    }

    // No cheque — register collateral attachments only
    const outcome = await registerCheque({
      isActive: true,
      sayadId: null,
      requestId,
      attachmentId: null,
      attachmentBackId: null,
      attachmentPromissoryId: staticFiles.promissoryImage?.id || null,
      attachmentDeductionSalaryId: staticFiles.salaryDeductionImage?.id || null,
    });

    setIsRegistering(false);

    if (!outcome.ok) {
      toast.error(outcome.message);
      return;
    }

    finishStep(formPayload);
  };

  const onFormSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isReadOnly) return;
    if (!validateForm()) return;

    const formPayload: ChequeFormData = {
      sayadId: cheques[0]?.sayadId || '',
      sayadIds: cheques.map(c => c.sayadId),
    };

    if (requiresCheque && !allInquiriesPassed) {
      // Phase 1: only SayadInquiry — do not register yet
      await runSayadInquiries();
      return;
    }

    // Phase 2 (or no-cheque path): register then continue
    const onlyExistingCheques =
      requiresCheque &&
      cheques.every(c => c.front?.isExisting && c.back?.isExisting) &&
      cheques.length === 1 &&
      cheques[0].sayadId === (previewData?.chequeSayadId || '') &&
      !!previewData?.chequeId;

    const staticUnchanged =
      (!guarantees.includes('سفته') || !!staticFiles.promissoryImage?.isExisting) &&
      (!guarantees.includes('کسر از حقوق') || !!staticFiles.salaryDeductionImage?.isExisting);

    if (onlyExistingCheques && staticUnchanged && previewData?.chequeId) {
      onNext?.(formPayload);
      return;
    }

    if (!requiresCheque) {
      const staticKeys: StaticFileKey[] = [];
      if (guarantees.includes('کسر از حقوق')) staticKeys.push('salaryDeductionImage');
      if (guarantees.includes('سفته')) staticKeys.push('promissoryImage');
      const onlyExisting =
        staticKeys.length > 0 && staticKeys.every(key => staticFiles[key]?.isExisting);
      if (onlyExisting && previewData?.chequeId) {
        onNext?.(formPayload);
        return;
      }
    }

    await registerChequesAndContinue(formPayload);
  };

  const isBusy = isInquiring || isRegistering || changeRequestStateMutation.isPending;

  const inquirySuccessCount = cheques.filter(c => c.inquiryStatus === 'success').length;
  const inquiryErrorCount = cheques.filter(c => c.inquiryStatus === 'error').length;
  const salaryReady =
    !guarantees.includes('کسر از حقوق') ||
    staticProgress.salaryDeductionImage?.status === 'success';
  const promissoryReady =
    !guarantees.includes('سفته') || staticProgress.promissoryImage?.status === 'success';

  const submitLabel = (() => {
    if (isBusy) {
      if (isInquiring) return 'در حال استعلام...';
      if (isRegistering) return 'در حال ثبت چک‌ها...';
      return 'در حال ثبت...';
    }
    if (isEditMode && (!requiresCheque || allInquiriesPassed)) return 'ویرایش';
    if (requiresCheque && !allInquiriesPassed) {
      return resolvedChequeCount > 1 ? 'استعلام همه چک‌های صیادی' : 'استعلام چک صیادی';
    }
    return 'مرحله بعد';
  })();

  const chequeLabel = (index: number) => (resolvedChequeCount > 1 ? `چک ${index + 1}` : 'چک صیادی');

  return (
    <form onSubmit={e => void onFormSubmit(e)} className='space-y-6'>
      {(requiresCheque || guarantees.includes('کسر از حقوق') || guarantees.includes('سفته')) && (
        <div className='rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm text-foreground dark:bg-muted/20'>
          <p className='font-medium'>وثایق موردنیاز این مرحله</p>
          <ul className='mt-2 flex flex-wrap gap-2'>
            {requiresCheque ? (
              <li className='rounded-full border border-border bg-background px-3 py-1 text-xs'>
                چک صیادی ({resolvedChequeCount} عدد)
                {inquirySuccessCount + inquiryErrorCount > 0
                  ? ` — ${inquirySuccessCount} موفق / ${inquiryErrorCount} ناموفق`
                  : ''}
              </li>
            ) : null}
            {guarantees.includes('کسر از حقوق') ? (
              <li className='rounded-full border border-border bg-background px-3 py-1 text-xs'>
                کسر از حقوق {salaryReady ? '✓' : ''}
              </li>
            ) : null}
            {guarantees.includes('سفته') ? (
              <li className='rounded-full border border-border bg-background px-3 py-1 text-xs'>
                سفته {promissoryReady ? '✓' : ''}
              </li>
            ) : null}
          </ul>
        </div>
      )}

      {requiresCheque && (
        <Card>
          <CardHeader
            className='cursor-pointer hover:bg-muted/50'
            onClick={() => toggleAccordion('cheque')}
          >
            <div className='flex items-center justify-between gap-3'>
              <div>
                <CardTitle>ثبت چک صیادی</CardTitle>
                <p className='mt-1 text-sm text-muted-foreground'>
                  تعداد چک موردنیاز بر اساس طرح: {resolvedChequeCount}
                  {resolvedChequeCount > 1 ? ' — برای هر چک شناسه و تصاویر جداگانه وارد کنید' : ''}
                </p>
              </div>
              {accordionStates.cheque ? (
                <ChevronUp className='h-5 w-5 shrink-0' />
              ) : (
                <ChevronDown className='h-5 w-5 shrink-0' />
              )}
            </div>
          </CardHeader>
          {accordionStates.cheque && (
            <CardContent className='space-y-6'>
              <div className='rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-400/30 dark:bg-blue-950/50'>
                <p className='mb-3 text-center font-bold text-blue-950 dark:text-blue-50'>
                  چک باید در وجه زیر باشد:
                </p>
                <div className='flex flex-col justify-center gap-2 text-sm text-blue-950 md:flex-row md:gap-8 dark:text-blue-50'>
                  <span>
                    شناسه ملی شرکت:{' '}
                    <strong className='text-blue-700 dark:text-blue-200'>14014520172</strong>
                  </span>
                  <span>
                    نام شرکت:{' '}
                    <strong className='text-blue-700 dark:text-blue-200'>
                      فناوری اطلاعات راژمان
                    </strong>
                  </span>
                </div>
              </div>

              {guaranteedAmount ? (
                <div className='rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-400/30 dark:bg-amber-950/40'>
                  <p className='text-center text-amber-950 dark:text-amber-50'>
                    مبلغ ثبت هر چک باید{' '}
                    <strong className='text-amber-800 dark:text-amber-200'>
                      {guaranteedAmount.toLocaleString('fa-IR')}
                    </strong>{' '}
                    ریال باشد
                  </p>
                </div>
              ) : null}

              {cheques.map((cheque, index) => (
                <div
                  key={`cheque-slot-${index}`}
                  ref={el => {
                    chequeSlotRefs.current[index] = el;
                  }}
                  className={cn(
                    'space-y-4 rounded-xl border p-4',
                    cheque.inquiryStatus === 'success' &&
                      'border-green-300 bg-green-50/40 dark:border-green-500/35 dark:bg-green-950/20',
                    cheque.inquiryStatus === 'error' &&
                      'border-red-300 bg-red-50/40 dark:border-red-500/35 dark:bg-red-950/20',
                    (cheque.inquiryStatus === 'idle' || cheque.inquiryStatus === 'loading') &&
                      'border-border bg-card',
                  )}
                >
                  <div className='flex flex-wrap items-center justify-between gap-3'>
                    <h3 className='font-semibold text-foreground'>
                      {chequeLabel(index)}
                      {resolvedChequeCount > 1 ? ` از ${resolvedChequeCount}` : ''}
                    </h3>
                    {cheque.inquiryStatus === 'success' && (
                      <span className='inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-800 dark:bg-green-900/60 dark:text-green-200'>
                        <CheckCircle2 className='h-3.5 w-3.5' />
                        پذیرفته شد
                      </span>
                    )}
                    {cheque.inquiryStatus === 'error' && (
                      <span className='inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-800 dark:bg-red-900/60 dark:text-red-200'>
                        <XCircle className='h-3.5 w-3.5' />
                        رد شد
                      </span>
                    )}
                    {cheque.inquiryStatus === 'loading' && (
                      <span className='inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-800 dark:bg-blue-900/60 dark:text-blue-200'>
                        <Loader2 className='h-3.5 w-3.5 animate-spin' />
                        در حال استعلام
                      </span>
                    )}
                  </div>

                  <div className='space-y-2'>
                    <div className='flex items-center gap-2'>
                      <Label htmlFor={`sayadId-${index}`}>
                        شناسه یکتای صیادی <span className='text-red-500'>*</span>
                      </Label>
                      {index === 0 && (
                        <div className='relative group'>
                          <HelpCircle
                            className='h-4 w-4 cursor-pointer text-blue-500 dark:text-blue-300'
                            onMouseEnter={() => setShowHelpText(true)}
                            onMouseLeave={() => setShowHelpText(false)}
                          />
                          {showHelpText && (
                            <div className='absolute top-full left-0 z-10 mt-2 whitespace-nowrap rounded bg-gray-900 px-2 py-1 text-xs text-white'>
                              شناسه یکتا 16 رقم دارد
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    <Input
                      type='text'
                      id={`sayadId-${index}`}
                      name={`sayadId-${index}`}
                      value={cheque.sayadId}
                      onChange={e => handleSayadChange(index, e.target.value)}
                      inputMode='numeric'
                      pattern='[0-9]*'
                      maxLength={16}
                      required
                      disabled={isReadOnly || isBusy}
                      className={cn(
                        cheque.sayadId.length === 16
                          ? 'border-green-500 focus-visible:ring-green-500'
                          : 'border-red-500 focus-visible:ring-red-500',
                        shakeIndex === index && 'animate-shake',
                      )}
                    />
                    <span
                      className={cn(
                        'text-sm',
                        cheque.sayadId.length === 16
                          ? 'text-green-700 dark:text-green-300'
                          : 'text-red-700 dark:text-red-300',
                      )}
                    >
                      {cheque.sayadId.length > 0 && `${cheque.sayadId.length} رقم وارد شده`}
                    </span>
                  </div>

                  {index === 0 && (
                    <div className='space-y-3'>
                      <Label>پیش‌نمایش چک صیادی</Label>
                      <div className='flex flex-col items-center justify-center rounded-lg border border-border bg-muted/30 p-4'>
                        <canvas
                          ref={canvasRef}
                          width={600}
                          height={300}
                          className='mx-auto max-w-full rounded border border-border bg-white'
                          style={{ maxWidth: '100%', height: 'auto' }}
                        />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          ref={imgRef}
                          src='/images/FrontOfCheck.png'
                          alt='Front of Check'
                          className='hidden'
                        />
                      </div>
                    </div>
                  )}

                  <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                    <GenericFileUpload
                      label='تصویر روی چک صیادی'
                      uploadedFile={cheque.front}
                      uploadProgress={cheque.frontProgress}
                      inputRef={el => {
                        chequeFrontRefs.current[index] = el;
                      }}
                      onFileSelect={e =>
                        handleChequeFile(index, 'front', e.target.files?.[0], () => {
                          e.target.value = '';
                        })
                      }
                      onDrop={e => {
                        e.preventDefault();
                        handleChequeFile(index, 'front', e.dataTransfer.files[0], () => undefined);
                      }}
                      onRemoveFile={() => void handleRemoveChequeFile(index, 'front')}
                      disabled={isReadOnly || isBusy}
                    />
                    <GenericFileUpload
                      label='تصویر پشت چک صیادی'
                      uploadedFile={cheque.back}
                      uploadProgress={cheque.backProgress}
                      inputRef={el => {
                        chequeBackRefs.current[index] = el;
                      }}
                      onFileSelect={e =>
                        handleChequeFile(index, 'back', e.target.files?.[0], () => {
                          e.target.value = '';
                        })
                      }
                      onDrop={e => {
                        e.preventDefault();
                        handleChequeFile(index, 'back', e.dataTransfer.files[0], () => undefined);
                      }}
                      onRemoveFile={() => void handleRemoveChequeFile(index, 'back')}
                      disabled={isReadOnly || isBusy}
                    />
                  </div>

                  <ChequeInquiryBanner
                    status={cheque.inquiryStatus}
                    message={cheque.inquiryMessage}
                    data={cheque.inquiryData}
                    chequeLabel={chequeLabel(index)}
                    retryDisabled={isReadOnly || isBusy}
                    onRetry={
                      cheque.inquiryStatus === 'error' && !isReadOnly
                        ? () => void inquireSingleCheque(index)
                        : undefined
                    }
                  />

                  <ChequeRegisterBanner
                    status={cheque.registerStatus}
                    message={cheque.registerMessage}
                    chequeLabel={chequeLabel(index)}
                  />
                </div>
              ))}
            </CardContent>
          )}
        </Card>
      )}

      {guarantees.includes('کسر از حقوق') && (
        <Card>
          <CardHeader
            className='cursor-pointer hover:bg-muted/50'
            onClick={() => toggleAccordion('salaryDeduction')}
          >
            <div className='flex items-center justify-between gap-3'>
              <div className='flex items-center gap-2'>
                <CardTitle>کسر از حقوق</CardTitle>
                {salaryReady ? (
                  <CheckCircle2 className='h-4 w-4 text-green-600 dark:text-green-400' />
                ) : null}
              </div>
              {accordionStates.salaryDeduction ? (
                <ChevronUp className='h-5 w-5' />
              ) : (
                <ChevronDown className='h-5 w-5' />
              )}
            </div>
          </CardHeader>
          {accordionStates.salaryDeduction && (
            <CardContent>
              <GenericFileUpload
                label={STATIC_FILE_LABELS.salaryDeductionImage}
                uploadedFile={staticFiles.salaryDeductionImage}
                uploadProgress={staticProgress.salaryDeductionImage}
                inputRef={el => {
                  staticInputRefs.current.salaryDeductionImage = el;
                }}
                onFileSelect={e => handleStaticFileSelect(e, 'salaryDeductionImage')}
                onDrop={e => handleStaticDrop(e, 'salaryDeductionImage')}
                onRemoveFile={() => void handleRemoveStaticFile('salaryDeductionImage')}
                disabled={isReadOnly || isBusy}
              />
            </CardContent>
          )}
        </Card>
      )}

      {guarantees.includes('سفته') && (
        <Card>
          <CardHeader
            className='cursor-pointer hover:bg-muted/50'
            onClick={() => toggleAccordion('promissoryNote')}
          >
            <div className='flex items-center justify-between gap-3'>
              <div className='flex items-center gap-2'>
                <CardTitle>سفته</CardTitle>
                {promissoryReady ? (
                  <CheckCircle2 className='h-4 w-4 text-green-600 dark:text-green-400' />
                ) : null}
              </div>
              {accordionStates.promissoryNote ? (
                <ChevronUp className='h-5 w-5' />
              ) : (
                <ChevronDown className='h-5 w-5' />
              )}
            </div>
          </CardHeader>
          {accordionStates.promissoryNote && (
            <CardContent className='space-y-4'>
              {guaranteedAmount ? (
                <div className='rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-400/30 dark:bg-blue-950/50'>
                  <p className='text-center text-blue-950 dark:text-blue-50'>
                    مبلغ تضمین:{' '}
                    <strong className='text-blue-700 dark:text-blue-200'>
                      {guaranteedAmount.toLocaleString('fa-IR')}
                    </strong>{' '}
                    ریال
                  </p>
                </div>
              ) : null}
              <GenericFileUpload
                label={STATIC_FILE_LABELS.promissoryImage}
                uploadedFile={staticFiles.promissoryImage}
                uploadProgress={staticProgress.promissoryImage}
                inputRef={el => {
                  staticInputRefs.current.promissoryImage = el;
                }}
                onFileSelect={e => handleStaticFileSelect(e, 'promissoryImage')}
                onDrop={e => handleStaticDrop(e, 'promissoryImage')}
                onRemoveFile={() => void handleRemoveStaticFile('promissoryImage')}
                disabled={isReadOnly || isBusy}
              />
            </CardContent>
          )}
        </Card>
      )}

      <div className='flex flex-wrap justify-center gap-3 pt-2'>
        {/* Primary first so it sits on the right in RTL */}
        <Button type='submit' disabled={isReadOnly || isBusy} size='lg'>
          {isBusy && <Loader2 className='ml-1 h-4 w-4 animate-spin' />}
          {submitLabel}
        </Button>
        {onBack ? (
          <Button type='button' variant='outline' size='lg' onClick={onBack} disabled={isBusy}>
            بازگشت
          </Button>
        ) : null}
        {onCancel ? (
          <Button type='button' variant='outline' size='lg' onClick={onCancel} disabled={isBusy}>
            انصراف
          </Button>
        ) : null}
      </div>
    </form>
  );
}
