import './snoefall.css';

const Snoefall = () => {
  return (
    <div className="snoefall" aria-hidden="true">
      <div className="snoefall__lag snoefall__lag--fjern" />
      <div className="snoefall__lag snoefall__lag--midt" />
      <div className="snoefall__lag snoefall__lag--naer" />
    </div>
  );
};

export default Snoefall;
