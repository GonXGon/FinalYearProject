// Plates in competition order, heaviest inside: [colour, height, width]
const PLATES = [
  ['var(--red)', 220, 34],
  ['var(--blue)', 220, 30],
  ['var(--yellow)', 188, 26],
  ['var(--green)', 152, 22],
];

// A loaded bar that slides its plates on when the page opens.
export default function Barbell() {
  return (
    <div className="barbell" aria-hidden="true">
      <div className="barbell__bar" />
      <div className="barbell__collar" />
      <div className="barbell__plates">
        {PLATES.map(([colour, height, width], index) => (
          <span
            key={colour}
            className="barbell__plate"
            style={{ '--plate': colour, '--h': height, '--w': width, '--i': index }}
          />
        ))}
      </div>
    </div>
  );
}
