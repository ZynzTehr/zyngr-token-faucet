import React, { useEffect, useRef, useState } from "react";
import { token } from "../../../declarations/token";

function Faucet() {
  const [ isDisabled, setDisabled ] = useState( false );
  const [ message, setMessage ] = useState( "Gimme gimme" );
  const resetTimer = useRef( null );

  useEffect(() => {
    return () => {
      if ( resetTimer.current ) {
        clearTimeout( resetTimer.current );
      }
    };
  }, []);

  async function handleClick() {
    setDisabled( true );
    try {
      const result = await token.payOut();
      setMessage( result );
    } catch ( err ) {
      setMessage( "Request failed" );
    }
    resetTimer.current = setTimeout(() => {
      setDisabled( false );
      setMessage( "Gimme gimme" );
    }, 5000 );
  }

  return (
    <div className="blue window">
      <h2>
        <span role="img" aria-label="tap emoji">
          🚰
        </span>
        Faucet
      </h2>
      <label>Get your free ZYNGR tokens here! Claim 10,000 ZYNGR tokens to your account.</label>
      <p className="trade-buttons">
        <button id="btn-payout" onClick={handleClick} disabled={isDisabled}>
          {message}
        </button>
      </p>
    </div>
  );
}

export default Faucet;
