import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { PageEnter } from '@/components/motion/page-enter';

export default function AppLayout({ children }: LayoutProps<'/[locale]'>) {
  return (
    <div className='flex min-h-dvh max-w-full flex-col overflow-x-clip'>
      <Header />
      <PageEnter className='min-w-0 max-w-full flex-1 overflow-x-clip pb-[calc(3.5rem+env(safe-area-inset-bottom,0px))] lg:pb-0'>
        <main className='min-w-0 max-w-full overflow-x-clip'>{children}</main>
      </PageEnter>
      <Footer />
    </div>
  );
}
