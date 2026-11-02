import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { PageEnter } from '@/components/motion/page-enter';

export default function AppLayout({ children }: LayoutProps<'/[locale]'>) {
  return (
    <div className='grid min-h-dvh grid-rows-[1fr_auto]'>
      <Header />
      <PageEnter className='min-w-0 overflow-x-hidden pb-[calc(3.5rem+env(safe-area-inset-bottom,0px))] lg:pb-0'>
        <main>{children}</main>
      </PageEnter>
      <Footer />
    </div>
  );
}
