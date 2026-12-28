import NamingChecklist from '@/components/sections/naming-checklist';
import PatentNameMagnet from '@/components/sections/patent-name-magnet';
import { renderServiceRoute, serviceMetadata, type ServiceRouteProps } from '@/components/service-landing/service-route';

export const revalidate = 86400;

export async function generateMetadata(props: ServiceRouteProps) {
  return serviceMetadata('naming', props);
}

export default async function Page(props: ServiceRouteProps) {
  return renderServiceRoute('naming', props, (locale) => (
    <>
      <NamingChecklist lang={locale} />
      <PatentNameMagnet lang={locale} placement="neyming" withNaming />
    </>
  ));
}
