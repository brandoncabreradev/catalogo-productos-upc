export function Notice({
  children,
  success = false,
}: {
  children: React.ReactNode;
  success?: boolean;
}) {
  return (
    <p
      className={success ? "notice notice-success" : "notice notice-error"}
      role={success ? "status" : "alert"}
    >
      {children}
    </p>
  );
}
