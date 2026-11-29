export default function Reel({ images }) {
  const cols = [[], [], []];
  images.forEach((src, i) => cols[i % 3].push(src));
  return (
    <div className="reel" aria-hidden="true">
      {cols.map((c, i) => (
        <div className="col" key={i}>
          <div className="track">
            {[...c, ...c].map((src, j) => <img key={j} src={src} alt="" loading={j < 2 ? "eager" : "lazy"} />)}
          </div>
        </div>
      ))}
    </div>
  );
}
