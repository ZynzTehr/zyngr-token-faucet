import React, { useState } from "react";
import { token } from "../../../declarations/token";

function Faucet() {

  const [ isDisabled, setDisabled ] = useState( false );
  const [ message, setMessage ] = useState( "Gimme gimme" );
  async function handleClick(event) {
    setDisabled( true );
    const result = await token.payOut();
    setMessage(result);
    setTimeout(() => {
      setDisabled(false);
      setMessage("Gimme gimme");
    }, 5000);
  }

  return (
    <div className="blue window">
      <h2>
        <span role="img" aria-label="tap emoji">
          🚰
        </span>
        Faucet
      </h2>
      <label>Get your free ZYNGR tokens here! Claim 10,000 Z tokens to your account.</label>
      <p className="trade-buttons">
        <button id="btn-payout" onClick={handleClick} disabled={isDisabled}>
          {message}
        </button>
      </p>
    </div>
  );
}

export default Faucet;
