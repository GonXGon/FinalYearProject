import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <p className="footer__brand"><Logo /> GymWeb</p>
        <p>
          Exercise text from <a href="https://github.com/yuhonas/free-exercise-db">free-exercise-db</a>.
          Nutrition from <a href="https://fdc.nal.usda.gov/">USDA FoodData Central</a>.
        </p>
      </div>
    </footer>
  );
}
