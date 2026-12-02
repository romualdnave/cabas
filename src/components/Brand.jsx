import Icon from "./Icon";

export default function Brand({ children }) {
  return (
    <div className="cabas-brand">
      <div className="cabas-wordmark"><Icon name="basket" size={22} strokeWidth={2} />Cabas</div>
      {children}
    </div>
  );
}
