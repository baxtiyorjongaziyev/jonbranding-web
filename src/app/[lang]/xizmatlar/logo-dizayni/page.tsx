import { renderServiceRoute, serviceMetadata, type ServiceRouteProps } from '@/components/service-landing/service-route';

export const revalidate = 86400;

export async function generateMetadata(props: ServiceRouteProps) {
  return serviceMetadata('logo', props);
}

export default async function Page(props: ServiceRouteProps) {
  return renderServiceRoute('logo', props);
}
