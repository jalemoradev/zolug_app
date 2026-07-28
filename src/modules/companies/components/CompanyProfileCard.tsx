import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import type { Company } from '../types/companies.types';

const EMPTY_VALUE = '—';

interface ProfileFieldProps {
  label: string;
  value: string | null;
}

const ProfileField = ({ label, value }: ProfileFieldProps): React.JSX.Element => (
  <div>
    <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
      {label}
    </dt>
    <dd className="mt-1 text-sm font-medium">{value ?? EMPTY_VALUE}</dd>
  </div>
);

interface CompanyProfileCardProps {
  company: Company;
}

export const CompanyProfileCard = ({
  company,
}: CompanyProfileCardProps): React.JSX.Element => (
  <Card>
    <CardHeader>
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <CardTitle className="text-xl">{company.name}</CardTitle>
          <CardDescription>
            {company.slogan ?? 'Perfil de la empresa'}
          </CardDescription>
        </div>
        <Badge variant={company.active ? 'default' : 'secondary'}>
          {company.active ? 'Activa' : 'Inactiva'}
        </Badge>
      </div>
    </CardHeader>
    <CardContent>
      <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <ProfileField label="NIT" value={company.nit} />
        <ProfileField label="Nombre comercial" value={company.tradeName} />
        <ProfileField label="Teléfono" value={company.phone} />
        <ProfileField label="Correo electrónico" value={company.email} />
        <ProfileField label="Sitio web" value={company.website} />
        <ProfileField label="Dirección" value={company.address} />
      </dl>
      <Separator className="my-6" />
      <p className="text-xs text-muted-foreground">
        Registrada el{' '}
        {new Date(company.createdAt).toLocaleDateString('es-CO', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })}
      </p>
    </CardContent>
  </Card>
);
