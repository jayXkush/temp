import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ProfileEditor } from '@/components/lawyers/ProfileEditor';
import { AvailabilityManager } from '@/components/lawyers/AvailabilityManager';
import { AppointmentCard } from '@/components/appointments/AppointmentCard';
import { Pagination } from '@/components/common/Pagination';
import { LoadingState } from '@/components/common/LoadingState';
import { EmptyState } from '@/components/common/EmptyState';
import { useAuthStore } from '@/store/authStore';
import { appointmentsApi } from '@/api/appointments.api';

type Tab = 'appointments' | 'availability' | 'profile';

export function LawyerDashboard() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>('appointments');
  const [page, setPage] = useState(1);
  const [actionId, setActionId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['appointments', 'lawyer', page],
    queryFn: async () => {
      const res = await appointmentsApi.getLawyerAppointments({ page, limit: 5 });
      return { appointments: res.data.data.appointments, meta: res.data.meta };
    },
    enabled: tab === 'appointments',
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'completed' | 'cancelled' }) =>
      appointmentsApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      setActionId(null);
    },
  });

  const tabs: { id: Tab; label: string }[] = [
    { id: 'appointments', label: 'Appointments' },
    { id: 'availability', label: 'Availability' },
    { id: 'profile', label: 'Profile' },
  ];

  return (
    <DashboardLayout
      title="Lawyer Portal"
      subtitle={`Welcome, ${user?.name ?? 'Counselor'} — manage your practice`}
    >
      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Button
            key={t.id}
            variant={tab === t.id ? 'default' : 'outline'}
            size="sm"
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </Button>
        ))}
      </div>

      {tab === 'profile' && <ProfileEditor />}

      {tab === 'availability' && <AvailabilityManager />}

      {tab === 'appointments' && (
        <Card>
          <CardHeader>
            <CardTitle>Client Appointments</CardTitle>
            <CardDescription>Complete or cancel confirmed bookings</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <LoadingState message="Loading appointments..." />
            ) : !data?.appointments.length ? (
              <EmptyState
                title="No appointments yet"
                description="Add availability slots so clients can book with you."
              />
            ) : (
              <div className="space-y-4">
                {data.appointments.map((apt) => (
                  <AppointmentCard
                    key={apt.id}
                    appointment={apt}
                    viewAs="lawyer"
                    isLoading={statusMutation.isPending && actionId === apt.id}
                    onComplete={(id) => {
                      setActionId(id);
                      statusMutation.mutate({ id, status: 'completed' });
                    }}
                    onCancel={(id) => {
                      setActionId(id);
                      statusMutation.mutate({ id, status: 'cancelled' });
                    }}
                  />
                ))}
                {data.meta && <Pagination meta={data.meta} onPageChange={setPage} />}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </DashboardLayout>
  );
}
