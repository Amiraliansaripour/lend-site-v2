'use client';

import { useCallback, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import {
  Download,
  FileText,
  Loader2,
  Upload,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getShopImageUrl } from '@/lib/shop-utils';
import {
  REQUEST_DOCUMENT_ACCEPT,
  REQUEST_DOCUMENT_MAX_SIZE_MB,
  REQUEST_DOCUMENT_STATUS,
  checkRequestDocumentCompleteness,
  formatRequestDocumentUploadedAt,
  getRequestDocumentStatusLabel,
  isRequestDocumentUploaded,
  needsRequestDocumentReupload,
  validateRequestDocumentFile,
  type RequestDocument,
} from '@/api/request-document';
import { useRequestDocumentCompleteness, useRequestDocuments } from '@/queries/request-document';
import { useUploadRequestDocument } from '@/mutations/request-document';
import { useChangeRequestState } from '@/mutations/request';
import {
  REQUEST_STATE_ADMIN_REJECT_DOCUMENT,
  REQUEST_STATE_USER_SEND_DOCUMENT,
} from '@/utils/request-status';

interface RequestDocumentsProps {
  requestId: string;
  planNote?: string | null;
  /** Current request.requestState — used for reject banner / send-document transition */
  requestState?: number;
  onNext?: () => void;
  onBack?: () => void;
  onCancel?: () => void;
  isEditMode?: boolean;
  isReadOnly?: boolean;
}

function statusBadgeVariant(
  status?: number | null,
): 'default' | 'secondary' | 'destructive' | 'outline' {
  switch (Number(status)) {
    case REQUEST_DOCUMENT_STATUS.Approved:
      return 'default';
    case REQUEST_DOCUMENT_STATUS.Rejected:
    case REQUEST_DOCUMENT_STATUS.NeedsCorrection:
      return 'destructive';
    case REQUEST_DOCUMENT_STATUS.Uploaded:
      return 'secondary';
    default:
      return 'outline';
  }
}

function resolveTemplateUrl(doc: RequestDocument): string | null {
  if (doc.templateFilePath) return getShopImageUrl(doc.templateFilePath);
  if (doc.templateAttachmentId && doc.templateFileName) {
    return getShopImageUrl(`${doc.templateAttachmentId}/${doc.templateFileName}`);
  }
  if (doc.templateAttachmentId) return getShopImageUrl(doc.templateAttachmentId);
  return null;
}

function DocumentUploadCard({
  document,
  requestId,
  isReadOnly,
}: {
  document: RequestDocument;
  requestId: string;
  isReadOnly: boolean;
}) {
  const uploadMutation = useUploadRequestDocument();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const noteInputRef = useRef<HTMLTextAreaElement | null>(null);
  const [userNote, setUserNote] = useState(document.userNote || '');
  const [selectedFileName, setSelectedFileName] = useState<string | null>(
    document.completedFileName || null,
  );
  const [isDragging, setIsDragging] = useState(false);
  const [noteTouched, setNoteTouched] = useState(false);
  const [noteError, setNoteError] = useState<string | null>(null);

  const uploaded = isRequestDocumentUploaded(document);
  const needsReupload = needsRequestDocumentReupload(document);
  // User can upload/replace until admin has approved the document
  const showUploadZone =
    !isReadOnly && Number(document.status) !== REQUEST_DOCUMENT_STATUS.Approved;

  const trimmedNote = userNote.trim();
  const noteReady = trimmedNote.length > 0;
  const showNoteInvalid = noteTouched && !noteReady;

  const templateUrl = resolveTemplateUrl(document);
  const completedUrl = document.completedFilePath
    ? getShopImageUrl(document.completedFilePath)
    : null;
  const uploadedAtLabel = formatRequestDocumentUploadedAt(document.uploadedAt);

  const focusNoteField = () => {
    setNoteTouched(true);
    setNoteError('قبل از آپلود فایل، یادداشت الزامی را وارد کنید');
    noteInputRef.current?.focus();
    noteInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const uploadFile = (file: File) => {
    if (!noteReady) {
      focusNoteField();
      toast.error('یادداشت الزامی است؛ ابتدا یادداشت را وارد کنید، سپس فایل را آپلود کنید');
      return;
    }

    const error = validateRequestDocumentFile(file);
    if (error) {
      toast.error(error);
      return;
    }
    if (!document.planDocumentId) {
      toast.error('شناسه مدرک طرح نامعتبر است');
      return;
    }

    setNoteError(null);
    setSelectedFileName(file.name);
    toast.dismiss();

    uploadMutation.mutate(
      {
        requestId,
        planDocumentId: document.planDocumentId,
        completedFile: file,
        userNote: trimmedNote,
      },
      {
        onSuccess: result => {
          if (result.ok) {
            toast.success(result.message || `مدرک «${document.title}» با موفقیت آپلود شد`);
            return;
          }
          const isNoteError = /یادداشت|UserNote/i.test(result.message);
          if (isNoteError) {
            focusNoteField();
            setNoteError(result.message);
          }
          toast.error(result.message);
        },
        onError: () => toast.error('خطا در آپلود مدرک'),
      },
    );
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    uploadFile(file);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (!showUploadZone || uploadMutation.isPending) return;
    if (!noteReady) {
      focusNoteField();
      toast.error('یادداشت الزامی است؛ ابتدا یادداشت را وارد کنید');
      return;
    }
    const file = event.dataTransfer.files?.[0];
    if (file) uploadFile(file);
  };

  const handleUploadZoneClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (uploadMutation.isPending) return;
    if (!noteReady) {
      event.preventDefault();
      event.stopPropagation();
      focusNoteField();
      toast.error('ابتدا یادداشت را تکمیل کنید، سپس فایل را انتخاب کنید');
    }
  };

  return (
    <Card className={cn(needsReupload && 'border-destructive/50')}>
      <CardHeader className='pb-3'>
        <div className='flex flex-wrap items-start justify-between gap-2'>
          <div className='space-y-1 min-w-0'>
            <CardTitle className='text-base flex flex-wrap items-center gap-2'>
              <FileText className='size-4 shrink-0' />
              <span>{document.title}</span>
              {document.isRequired ? (
                <Badge variant='destructive' className='text-[10px]'>
                  الزامی
                </Badge>
              ) : (
                <Badge variant='outline'>اختیاری</Badge>
              )}
            </CardTitle>
            {document.description ? (
              <CardDescription>{document.description}</CardDescription>
            ) : null}
          </div>
          <div className='flex items-center gap-1.5'>
            <Badge variant={statusBadgeVariant(document.status)}>
              {getRequestDocumentStatusLabel(document.status)}
            </Badge>
            {Number(document.status) === REQUEST_DOCUMENT_STATUS.Approved ? (
              <CheckCircle2 className='size-4 text-green-600' />
            ) : null}
            {needsReupload ? <XCircle className='size-4 text-destructive' /> : null}
          </div>
        </div>
      </CardHeader>

      <CardContent className='space-y-4'>
        {document.adminNote ? (
          <div className='rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-400/30 dark:bg-amber-950/40 dark:text-amber-50'>
            یادداشت ادمین: {document.adminNote}
          </div>
        ) : null}

        <div className='flex flex-wrap gap-2'>
          {templateUrl ? (
            <Button type='button' variant='outline' size='sm' asChild>
              <a href={templateUrl} target='_blank' rel='noopener noreferrer'>
                <Download className='size-4 ml-1' />
                دانلود قالب
                {document.templateFileName ? ` (${document.templateFileName})` : ''}
              </a>
            </Button>
          ) : document.templateFileName ? (
            <p className='text-sm text-muted-foreground'>قالب: {document.templateFileName}</p>
          ) : null}

          {completedUrl ? (
            <Button type='button' variant='outline' size='sm' asChild>
              <a href={completedUrl} target='_blank' rel='noopener noreferrer'>
                <FileText className='size-4 ml-1' />
                مشاهده فایل آپلودشده
              </a>
            </Button>
          ) : null}
        </div>

        {uploaded && !needsReupload ? (
          <div className='space-y-1 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-900 dark:border-green-500/40 dark:bg-green-950/40 dark:text-green-50'>
            <div className='flex items-center gap-2'>
              <CheckCircle2 className='size-4 shrink-0' />
              <span>
                {document.completedFileName
                  ? `فایل آپلود شده: ${document.completedFileName}`
                  : 'مدرک آپلود شده است'}
              </span>
            </div>
            {uploadedAtLabel ? (
              <p className='pr-6 text-xs text-green-800/80 dark:text-green-200/80'>
                زمان آپلود: {uploadedAtLabel}
              </p>
            ) : null}
            {document.userNote ? (
              <p className='pr-6 text-xs text-green-800/80 dark:text-green-200/80'>
                یادداشت: {document.userNote}
              </p>
            ) : null}
          </div>
        ) : null}

        {showUploadZone ? (
          <div className='space-y-4'>
            <div
              className={cn(
                'space-y-2 rounded-xl border p-3 transition-colors',
                showNoteInvalid || noteError
                  ? 'border-destructive/50 bg-destructive/5'
                  : noteReady
                    ? 'border-green-300/70 bg-green-50/50 dark:border-green-500/30 dark:bg-green-950/20'
                    : 'border-amber-200 bg-amber-50/60 dark:border-amber-400/25 dark:bg-amber-950/25',
              )}
            >
              <div className='flex flex-wrap items-center justify-between gap-2'>
                <Label
                  htmlFor={`note-${document.planDocumentId}`}
                  className='flex items-center gap-1.5'
                >
                  یادداشت
                  <span className='text-destructive'>*</span>
                  <Badge variant='destructive' className='text-[10px]'>
                    الزامی قبل از آپلود
                  </Badge>
                </Label>
                {noteReady ? (
                  <span className='inline-flex items-center gap-1 text-xs text-green-700 dark:text-green-300'>
                    <CheckCircle2 className='size-3.5' />
                    آماده آپلود
                  </span>
                ) : (
                  <span className='inline-flex items-center gap-1 text-xs text-amber-800 dark:text-amber-200'>
                    <AlertCircle className='size-3.5' />
                    ابتدا یادداشت را بنویسید
                  </span>
                )}
              </div>

              <Textarea
                ref={noteInputRef}
                id={`note-${document.planDocumentId}`}
                value={userNote}
                onChange={e => {
                  setUserNote(e.target.value);
                  if (e.target.value.trim()) setNoteError(null);
                }}
                onBlur={() => setNoteTouched(true)}
                placeholder='مثلاً: امضا و مهر شد'
                rows={2}
                disabled={uploadMutation.isPending}
                aria-invalid={showNoteInvalid || !!noteError}
                aria-required
                className={cn(
                  (showNoteInvalid || noteError) &&
                    'border-destructive focus-visible:ring-destructive/40',
                  noteReady && 'border-green-500 focus-visible:ring-green-500/30',
                )}
              />

              {showNoteInvalid || noteError ? (
                <p className='flex items-start gap-1.5 text-xs text-destructive'>
                  <AlertCircle className='mt-0.5 size-3.5 shrink-0' />
                  {noteError || 'وارد کردن یادداشت برای آپلود این مدرک الزامی است'}
                </p>
              ) : (
                <p className='text-xs text-muted-foreground'>
                  بدون یادداشت امکان آپلود فایل وجود ندارد. پس از نوشتن یادداشت، بخش آپلود فعال
                  می‌شود.
                </p>
              )}
            </div>

            <div className='space-y-2'>
              <Label>
                {uploaded || needsReupload ? 'آپلود مجدد فایل تکمیل‌شده' : 'آپلود فایل تکمیل‌شده'}
              </Label>
              <p className='text-xs text-blue-700 dark:text-blue-300'>
                پسوندهای مجاز: pdf, jpg, jpeg, png, doc, docx (حداکثر {REQUEST_DOCUMENT_MAX_SIZE_MB}{' '}
                مگابایت)
              </p>
              <div
                role='button'
                tabIndex={noteReady ? 0 : -1}
                aria-disabled={!noteReady || uploadMutation.isPending}
                className={cn(
                  'relative rounded-lg border-2 border-dashed p-6 text-center transition-colors',
                  !noteReady &&
                    'cursor-not-allowed border-amber-300 bg-amber-50/40 dark:border-amber-400/30 dark:bg-amber-950/20',
                  noteReady && isDragging && 'border-primary bg-primary/5',
                  noteReady && uploadMutation.isPending && 'border-primary/40 bg-primary/5',
                  noteReady &&
                    !uploadMutation.isPending &&
                    'border-border hover:border-muted-foreground/40',
                )}
                onClick={handleUploadZoneClick}
                onDragOver={e => {
                  e.preventDefault();
                  if (!noteReady) return;
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  type='file'
                  accept={REQUEST_DOCUMENT_ACCEPT}
                  className={cn(
                    'absolute inset-0 h-full w-full opacity-0',
                    noteReady && !uploadMutation.isPending
                      ? 'cursor-pointer'
                      : 'pointer-events-none',
                  )}
                  onChange={handleFileChange}
                  disabled={!noteReady || uploadMutation.isPending}
                />
                {uploadMutation.isPending ? (
                  <div className='flex items-center justify-center gap-2 text-sm text-muted-foreground'>
                    <Loader2 className='size-4 animate-spin' />
                    در حال آپلود...
                  </div>
                ) : !noteReady ? (
                  <div className='pointer-events-none space-y-2 text-sm'>
                    <AlertCircle className='mx-auto size-6 text-amber-700 dark:text-amber-300' />
                    <p className='font-medium text-amber-900 dark:text-amber-100'>
                      آپلود فعلاً غیرفعال است
                    </p>
                    <p className='text-xs text-amber-800 dark:text-amber-200'>
                      ابتدا کادر «یادداشت» را پر کنید، سپس فایل را انتخاب یا رها کنید
                    </p>
                  </div>
                ) : (
                  <div className='pointer-events-none space-y-1 text-sm'>
                    <Upload className='mx-auto size-6 text-muted-foreground' />
                    <p>برای انتخاب فایل کلیک کنید یا فایل را اینجا رها کنید</p>
                    {selectedFileName ? (
                      <p className='text-xs text-muted-foreground'>{selectedFileName}</p>
                    ) : null}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

export function RequestDocuments({
  requestId,
  planNote,
  requestState,
  onNext,
  onBack,
  onCancel,
  isReadOnly = false,
}: RequestDocumentsProps) {
  const {
    data: documents = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useRequestDocuments(requestId);

  const { data: completeness, refetch: refetchCompleteness } =
    useRequestDocumentCompleteness(requestId);
  const changeRequestStateMutation = useChangeRequestState();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const isAdminRejectedDocuments = requestState === REQUEST_STATE_ADMIN_REJECT_DOCUMENT;

  const sortedDocuments = useMemo(
    () => [...documents].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)),
    [documents],
  );

  const requiredMissingLocally = useMemo(() => {
    return sortedDocuments.filter(
      doc =>
        doc.isRequired && (!isRequestDocumentUploaded(doc) || needsRequestDocumentReupload(doc)),
    );
  }, [sortedDocuments]);

  const handleRefresh = useCallback(async () => {
    await Promise.all([refetch(), refetchCompleteness()]);
  }, [refetch, refetchCompleteness]);

  const handleNext = async () => {
    if (isReadOnly) {
      onNext?.();
      return;
    }

    if (!requestId) {
      toast.error('شناسه درخواست نامعتبر است');
      return;
    }

    if (requiredMissingLocally.length > 0) {
      toast.error(
        `لطفاً مدارک الزامی را آپلود کنید: ${requiredMissingLocally.map(d => d.title).join('، ')}`,
      );
      return;
    }

    setIsSubmitting(true);
    toast.dismiss();

    try {
      const result = await checkRequestDocumentCompleteness(requestId);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      await refetchCompleteness();

      if (!result.data.isComplete) {
        const missing = result.data.missingDocuments?.length
          ? `مدارک ناقص: ${result.data.missingDocuments.join('، ')}`
          : 'لطفاً تمام مدارک الزامی را آپلود کنید';
        toast.error(missing);
        return;
      }

      // Mark request as UserSendDocument (41) — same pattern as other step completions
      const stateResult = await changeRequestStateMutation.mutateAsync({
        id: requestId,
        requestState: REQUEST_STATE_USER_SEND_DOCUMENT,
      });

      if (stateResult && 'isSuccess' in stateResult && stateResult.isSuccess === false) {
        toast.error(stateResult.message || 'خطا در ثبت وضعیت ارسال مدارک');
        return;
      }

      toast.success('مدارک با موفقیت ارسال شد');
      onNext?.();
    } catch {
      toast.error('خطا در بررسی یا ارسال مدارک');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className='space-y-6'>
      <Card>
        <CardHeader>
          <div className='flex items-start justify-between gap-3'>
            <div>
              <CardTitle>مدارک طرح</CardTitle>
              <CardDescription className='mt-2 space-y-1'>
                <p>مدارک تعریف‌شده برای این طرح را در صورت نیاز دانلود، تکمیل و آپلود کنید.</p>
                <p className='text-xs'>ادامه مرحله فقط پس از تکمیل مدارک الزامی ممکن است.</p>
              </CardDescription>
            </div>
            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={() => void handleRefresh()}
              disabled={isFetching}
            >
              {isFetching ? (
                <Loader2 className='size-4 animate-spin' />
              ) : (
                <RefreshCw className='size-4' />
              )}
              <span className='mr-1'>بروزرسانی</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent className='space-y-3'>
          {isAdminRejectedDocuments ? (
            <div className='rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-400/40 dark:bg-red-950/45 dark:text-red-50'>
              <div className='flex items-start gap-2'>
                <XCircle className='mt-0.5 size-4 shrink-0' />
                <div>
                  <p className='font-medium'>مدارک توسط ادمین رد شده است</p>
                  <p className='mt-1 text-xs leading-6'>
                    لطفاً مدارک نیازمند اصلاح را دوباره آپلود کنید و سپس ارسال نمایید.
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          {planNote ? (
            <div className='rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900 dark:border-blue-400/30 dark:bg-blue-950/50 dark:text-blue-50'>
              {planNote}
            </div>
          ) : null}

          {completeness ? (
            <div
              className={cn(
                'rounded-lg border px-4 py-3 text-sm',
                completeness.isComplete
                  ? 'border-green-200 bg-green-50 text-green-900'
                  : 'border-amber-200 bg-amber-50 text-amber-900',
              )}
            >
              <div className='flex items-start gap-2'>
                {completeness.isComplete ? (
                  <CheckCircle2 className='size-4 mt-0.5 shrink-0' />
                ) : (
                  <AlertCircle className='size-4 mt-0.5 shrink-0' />
                )}
                <div>
                  <p>
                    آپلود شده: {completeness.totalUploaded.toLocaleString('fa-IR')} از{' '}
                    {completeness.totalRequired.toLocaleString('fa-IR')} مدرک الزامی
                  </p>
                  {!completeness.isComplete && completeness.missingDocuments?.length ? (
                    <p className='mt-1'>ناقص: {completeness.missingDocuments.join('، ')}</p>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {isLoading ? (
        <div className='flex items-center justify-center py-12 text-muted-foreground'>
          <Loader2 className='size-5 animate-spin ml-2' />
          در حال دریافت لیست مدارک...
        </div>
      ) : isError ? (
        <Card>
          <CardContent className='py-10 text-center space-y-3'>
            <p className='text-sm text-destructive'>
              {(error as Error)?.message || 'خطا در دریافت لیست مدارک'}
            </p>
            <Button type='button' variant='outline' onClick={() => void refetch()}>
              تلاش مجدد
            </Button>
          </CardContent>
        </Card>
      ) : sortedDocuments.length === 0 ? (
        <Card>
          <CardContent className='py-10 text-center text-sm text-muted-foreground'>
            مدرکی برای این درخواست تعریف نشده است. می‌توانید به مرحله بعد بروید.
          </CardContent>
        </Card>
      ) : (
        <div className='space-y-4'>
          {sortedDocuments.map(doc => (
            <DocumentUploadCard
              key={`${doc.planDocumentId}-${doc.id || 'pending'}`}
              document={doc}
              requestId={requestId}
              isReadOnly={isReadOnly}
            />
          ))}
        </div>
      )}

      <div className='flex flex-wrap justify-center gap-3 pt-2'>
        {/* Primary first so it sits on the right in RTL */}
        {onNext ? (
          <Button
            type='button'
            size='lg'
            onClick={() => void handleNext()}
            disabled={isSubmitting || changeRequestStateMutation.isPending}
          >
            {isSubmitting || changeRequestStateMutation.isPending ? (
              <>
                <Loader2 className='size-4 animate-spin ml-1' />
                در حال ارسال...
              </>
            ) : isReadOnly ? (
              'مشاهده مرحله بعد'
            ) : isAdminRejectedDocuments ? (
              'ارسال مجدد مدارک'
            ) : (
              'مرحله بعد'
            )}
          </Button>
        ) : null}
        {onBack ? (
          <Button type='button' variant='outline' size='lg' onClick={onBack}>
            بازگشت
          </Button>
        ) : null}
        {onCancel ? (
          <Button type='button' variant='outline' size='lg' onClick={onCancel}>
            انصراف
          </Button>
        ) : null}
      </div>
    </div>
  );
}
