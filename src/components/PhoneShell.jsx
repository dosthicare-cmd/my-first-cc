export default function PhoneShell({ children, className = '' }) {
  return (
    <div className={`mx-auto min-h-dvh w-full max-w-phone bg-pyq-bg shadow-xl ${className}`}>
      {children}
    </div>
  );
}
