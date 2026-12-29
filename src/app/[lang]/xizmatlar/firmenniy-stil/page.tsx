import { renderServiceRoute, serviceMetadata, type ServiceRouteProps } from '@/components/service-landing/service-route';

export const revalidate = 86400;

export async function generateMetadata(props: ServiceRouteProps) {
  return serviceMetadata('visual-identity', props);
}

export default async function Page(props: ServiceRouteProps) {
  return renderServiceRoute('visual-identity', props);
}
