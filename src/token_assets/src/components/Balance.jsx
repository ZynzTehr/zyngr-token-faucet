import React, { useState } from "react";
import { Principal } from "@dfinity/principal";
import { token } from "../../../declarations/token";

function Balance() {
  const [ inputValue, setInput ] = useState( "" );
  const [ feedback, setFeedback ] = useState( "" );
  const [ isDisabled, setDisabled ] = useState( false );
  const [ isHidden, setHidden ] = useState( true );

  async function handleClick() {
    let principal;
    try {
      principal = Principal.fromText( inputValue.trim() );
    } catch ( err ) {
      setFeedback( "Enter a valid Principal ID." );
      setHidden( false );
      return;
    }

    setDisabled( true );
    setHidden( true );
    try {
      const [ balance, symbol ] = await Promise.all([
        token.balanceOf( principal ),
        token.getSymbol(),
      ]);
      setFeedback( `This account has a balance of ${balance.toLocaleString()} ${symbol}.` );
    } catch ( err ) {
      setFeedback( "Could not fetch balance. Check that the canister is running." );
    } finally {
      setDisabled( false );
      setHidden( false );
    }
  }

  return (
    <div className="window white">
      <label>Check account token balance:</label>
      <p>
        <input
          id="balance-principal-id"
          type="text"
          placeholder="Enter a Principal ID"
          value={inputValue}
          onChange={(e) => setInput(e.target.value)}
        />
      </p>
      <p className="trade-buttons">
        <button
          id="btn-request-balance"
          onClick={handleClick}
          disabled={isDisabled}
        >
          Check Balance
        </button>
      </p>
      <p hidden={isHidden}>{feedback}</p>
    </div>
  );
}

export default Balance;
