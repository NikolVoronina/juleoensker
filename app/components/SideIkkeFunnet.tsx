import { Heading } from '@statens-pensjonskasse/designsystem-intern';
import { Link } from 'react-router';

const SideIkkeFunnet = () => {
  return (
    <>
      <Heading level={1}>Fant ikke siden</Heading>
      <p>
        <Link to="/">Gå til forsiden</Link>
      </p>
    </>
  );
};

export default SideIkkeFunnet;
