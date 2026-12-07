import type { ReactNode } from 'react';
import './knapp.css';

interface KnappProps {
  variant?: 'primaer' | 'sekundaer' | 'fare' | 'lenke';
  type?: 'button' | 'submit';
  onClick?: () => void;
  children: ReactNode;
}

const Knapp = ({ variant = 'primaer', type = 'button', onClick, children }: KnappProps) => {
  return (
    <button type={type} className={`knapp knapp--${variant}`} onClick={onClick}>
      {children}
    </button>
  );
};

export default Knapp;
