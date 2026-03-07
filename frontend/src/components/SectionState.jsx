export function LoadingState({ text = "Loading..." }) {
  return <p className="state-msg loading">{text}</p>;
}

export function ErrorState({ text = "Something went wrong" }) {
  return <p className="state-msg error">{text}</p>;
}

export function EmptyState({ text = "No data available" }) {
  return <p className="state-msg empty">{text}</p>;
}
