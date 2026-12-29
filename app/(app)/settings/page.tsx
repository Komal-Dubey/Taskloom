import { PasswordInput } from "@/components/auth/password-input";
import { SettingsForm, SettingsSection } from "@/components/settings/settings-form";
import { ThemeChoice } from "@/components/settings/theme-choice";
import { Field } from "@/components/shared/field";
import { PageHeader } from "@/components/shared/page-header";
import { Input } from "@/components/ui/input";
import { getPageTeam } from "@/lib/teams";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { user, team, isOwner } = await getPageTeam();

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader title="Settings" />
      <div>
        <SettingsForm
          title="Profile"
          text="Your team sees your name and username."
          url="/me"
          method="patch"
        >
          <Field label="Name" htmlFor="name">
            <Input id="name" name="name" defaultValue={user.name} maxLength={60} required />
          </Field>
          <Field
            label="Username"
            htmlFor="username"
            hint="You can log in with it. Small letters, numbers and dashes."
          >
            <Input
              id="username"
              name="username"
              key={user.username}
              defaultValue={user.username}
              maxLength={40}
              autoCapitalize="none"
              required
            />
          </Field>
          <Field label="Email" htmlFor="email" hint="Only you can see this.">
            <Input id="email" defaultValue={user.email} disabled />
          </Field>
        </SettingsForm>

        <SettingsSection title="Theme" text="Saved on this device.">
          <ThemeChoice />
        </SettingsSection>

        {isOwner && (
          <SettingsForm
            key={team.id}
            title="Team"
            text="Only the owner can change this."
            url="/team"
            method="patch"
          >
            <Field label="Team name" htmlFor="team">
              <Input id="team" name="name" defaultValue={team.name} maxLength={60} required />
            </Field>
          </SettingsForm>
        )}

        <SettingsForm
          title="Password"
          text="Use at least 8 characters."
          url="/me/password"
          method="put"
          clearAfter
        >
          <Field label="Current password" htmlFor="current">
            <PasswordInput id="current" name="current" autoComplete="current-password" />
          </Field>
          <Field label="New password" htmlFor="next">
            <PasswordInput id="next" name="next" autoComplete="new-password" minLength={8} />
          </Field>
        </SettingsForm>
      </div>
    </div>
  );
}
