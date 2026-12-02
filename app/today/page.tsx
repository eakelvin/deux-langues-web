import { AuthGate } from "@/components/auth-gate";
import { TodayScreen } from "@/components/today-screen";

export default function TodayPage() {
  return (
    <AuthGate>
      <TodayScreen />
    </AuthGate>
  );
}
