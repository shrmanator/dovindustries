import "./sefer-shelf.css";

const volumes = ["בראשית", "שמות", "ויקרא", "במדבר", "דברים"];

export function SeferShelf() {
  return <div className="sefer-shelf" role="img" aria-label="Illustration of the five books of the Torah">
    <div className="sefer-volumes" dir="rtl" lang="he" aria-hidden="true">
      {volumes.map((title, index) => (
        <div className="sefer-spine" key={title}>
          <span className="spine-title">{title}</span>
          <span className="spine-flower">✥</span>
          <span className="spine-volume">{"אבגדה"[index]}</span>
        </div>
      ))}
    </div>
  </div>;
}
