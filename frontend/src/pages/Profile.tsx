import React, { useEffect, useState } from 'react';
import { Container } from '../components/layout';
import { Badge, Button, Card, Input, Spinner } from '../components/ui';
import { useProfile, useUpdateProfile } from '../hooks';

const roleLabel = (r: string) => r.replace('ROLE_', '');
type BadgeVariant = 'primary' | 'success' | 'warning' | 'danger' | 'gray';
const roleVariant = (r: string): BadgeVariant =>
  r.includes('ADMIN') ? 'danger' : r.includes('OWNER') ? 'warning' : 'primary';

const ProfilePage: React.FC = () => {
  const { data: profile, isLoading } = useProfile();
  const updateProfile = useUpdateProfile();

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ firstName: '', lastName: '', phoneNumber: '' });
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (profile) {
      setForm({
        firstName: profile.firstName ?? '',
        lastName: profile.lastName ?? '',
        phoneNumber: profile.phoneNumber ?? '',
      });
    }
  }, [profile]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    updateProfile.mutate(
      { firstName: form.firstName, lastName: form.lastName, phoneNumber: form.phoneNumber },
      {
        onSuccess: () => {
          setEditing(false);
          setSuccessMsg('Profilul a fost actualizat cu succes!');
          setTimeout(() => setSuccessMsg(''), 4000);
        },
      }
    );
  };

  const handleCancel = () => {
    if (profile) setForm({ firstName: profile.firstName ?? '', lastName: profile.lastName ?? '', phoneNumber: profile.phoneNumber ?? '' });
    setEditing(false);
    updateProfile.reset();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <section className="bg-white border-b py-8">
        <Container>
          <h1 className="text-3xl font-bold text-gray-900">Profilul meu</h1>
          <p className="mt-1 text-sm text-gray-500">Gestionează informațiile contului tău</p>
        </Container>
      </section>

      <section className="py-10">
        <Container className="max-w-2xl space-y-6">
          {successMsg && (
            <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
              {successMsg}
            </div>
          )}

          {/* Account info (read-only) */}
          <Card>
            <h2 className="text-lg font-semibold text-gray-900 mb-5">Informații cont</h2>
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Email</p>
                <p className="text-gray-900 font-medium">{profile?.email}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Roluri</p>
                <div className="flex gap-2 flex-wrap">
                  {(profile?.roles ?? []).map(r => (
                    <Badge key={r} label={roleLabel(r)} variant={roleVariant(r)} />
                  ))}
                </div>
              </div>
            </div>
          </Card>

          {/* Editable personal info */}
          <Card>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-gray-900">Date personale</h2>
              {!editing && (
                <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>
                  Editează
                </Button>
              )}
            </div>

            {editing ? (
              <form onSubmit={handleSave} className="space-y-4">
                {updateProfile.error && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {(updateProfile.error as any)?.message || 'Eroare la salvare.'}
                  </div>
                )}
                <div className="grid gap-4 md:grid-cols-2">
                  <Input
                    label="Prenume"
                    value={form.firstName}
                    onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))}
                    placeholder="ex: George"
                  />
                  <Input
                    label="Nume"
                    value={form.lastName}
                    onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))}
                    placeholder="ex: Ilie"
                  />
                </div>
                <Input
                  label="Număr de telefon"
                  type="tel"
                  value={form.phoneNumber}
                  onChange={e => setForm(f => ({ ...f, phoneNumber: e.target.value }))}
                  placeholder="ex: 0722123456"
                />
                <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                  <Button type="button" variant="ghost" onClick={handleCancel}>Anulează</Button>
                  <Button type="submit" variant="primary" isLoading={updateProfile.isPending}>Salvează modificările</Button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Prenume</p>
                    <p className="text-gray-900 font-medium">{profile?.firstName || <span className="text-gray-400 italic">Necompletat</span>}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Nume</p>
                    <p className="text-gray-900 font-medium">{profile?.lastName || <span className="text-gray-400 italic">Necompletat</span>}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Număr de telefon</p>
                  <p className="text-gray-900 font-medium">{profile?.phoneNumber || <span className="text-gray-400 italic">Necompletat</span>}</p>
                </div>
              </div>
            )}
          </Card>
        </Container>
      </section>
    </div>
  );
};

export default ProfilePage;
