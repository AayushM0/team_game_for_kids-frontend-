import "../styles/bottom-sheet.css";

export default function BottomSheet({ children }) {
  return (
    <div className="bottom-sheet safe-area-bottom">
      <div className="handle" />
      <div className="sheet-content">{children}</div>
    </div>
  );
}
