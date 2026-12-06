export default function ErrorMessage({ error, testId }) {
  if (!error) return null;
  return (
    <div role="alert" className="error" data-testid={testId}>
      {error.message}
      {error.details?.length > 0 && (
        <ul>
          {error.details.map((d) => (
            <li key={d.field} data-testid={`field-error-${d.field}`}>
              {d.message}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
