import { AppHeader } from "@/components/app-header";

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return <div className="cinema"><AppHeader translucent />{children}</div>;
}
