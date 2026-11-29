export default function Placeholder({ color = "#d9cbb9", big }) {
  return (
    <div className={"ph-empty" + (big ? " big" : "")} style={{ "--c": color }}>
      <img src="/marca/aguja.png" alt="" />
      <span>Foto pronto</span>
    </div>
  );
}
