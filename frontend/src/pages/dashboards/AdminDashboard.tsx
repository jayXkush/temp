import { Users, Scale, ShieldCheck } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const stats = [
  { label: 'Total Users', value: '—', icon: Users },
  { label: 'Lawyers Pending Verification', value: '—', icon: Scale },
  { label: 'Moderation Queue', value: '—', icon: ShieldCheck },
];

export function AdminDashboard() {
  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle="Platform moderation and user management"
    >
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-[var(--color-muted-foreground)]">
                {stat.label}
              </CardTitle>
              <stat.icon className="h-5 w-5 text-[var(--color-primary)]" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Admin Controls</CardTitle>
          <CardDescription>
            User moderation, lawyer verification, and content management will be implemented in a future phase.
            Admin accounts must be created directly in the database for now.
          </CardDescription>
        </CardHeader>
      </Card>
    </DashboardLayout>
  );
}
