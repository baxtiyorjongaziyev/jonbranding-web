import PrintCheckMagnet from '@/components/sections/print-check-magnet';
import { renderServiceRoute, serviceMetadata, type ServiceRouteProps } from '@/components/service-landing/service-route';

export const revalidate = 86400;

export async function generateMetadata(props: ServiceRouteProps) {
  return serviceMetadata('packaging', props);
}

export default async function Page(props: ServiceRouteProps) {
  return renderServiceRoute('packaging', props, (locale) => (
    <PrintCheckMagnet lang={locale} placement="qadoq" />
  ));
}
