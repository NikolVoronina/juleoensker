import { Link } from 'react-router';
import './meny.css';

const Meny = () => {
  return (
    <header className="meny">
      <div className="meny__lysslynge" aria-hidden="true" />
      <Link className="meny__tittel" to="/">
        <span className="meny__stjerne" aria-hidden="true">
          ✦
        </span>
        Juleønsker
        <span className="meny__stjerne" aria-hidden="true">
          ✦
        </span>
      </Link>
    </header>
  );
};

export default Meny;
