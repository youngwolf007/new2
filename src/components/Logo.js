import React from 'react';


const LOGO_SRC = (process.env.PUBLIC_URL || '') + '/assets/img/samsung_logo.svg';

const Logo = React.memo(() => (
  <a
    className="navbar-brand ms-3 d-flex justify-content-center align-items-center mt-4 ms-4"
    href="#"
  >
    <img src={LOGO_SRC} alt="logo" />
  </a>
));

Logo.displayName = 'Logo';

export default Logo;