// Pass-through layout so /admin/login doesn't get the sidebar.
// Sidebar lives inside the (panel) route group below.
export default function AdminRootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
