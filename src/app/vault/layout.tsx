import { VaultTabs } from "./VaultTabs";

export default function VaultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <VaultTabs />
      {children}
    </>
  );
}
