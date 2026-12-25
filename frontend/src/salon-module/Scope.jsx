import './styles.css';

// Every page of this module renders inside .sm, and all CSS is prefixed with .sm,
// so these styles can never change a teammate's page (and theirs can't change mine).
export default function Scope({ children }) {
  return <div className="sm">{children}</div>;
}
