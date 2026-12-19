import React, { useState } from "react";
import { Principal } from "@dfinity/principal";
import { token } from "../../../declarations/token";

function Transfer() {
  const [ recipientId, setId ] = useState("");
  const [ amount, setAmount ] = useState( "" );
  const [ isDisabled, setDisabled ] = useState( false );
  const [ feedback, setFeedback ] = useState( "" );
  const [ isHidden, setHidden ] = useState( true );

  async function handleClick() {
    let recipient;
    try {
      recipient = Principal.fromText( recipientId.trim() );
    } catch ( err ) {
      setFeedback( "Enter a valid recipient Principal ID." );
      setHidden( false );
      return;
    }

    const trimmedAmount = amount.trim();
    const amountToTransfer = Number( trimmedAmount );
    if ( !/^\d+$/.test( trimmedAmount ) || !Number.isSafeInteger( amountToTransfer ) || amountToTransfer <= 0 ) {
      setFeedback( "Enter a positive whole-number amount." );
      setHidden( false );
      return;
    }

    setDisabled( true );
    setHidden( true );
    try {
      const result = await token.transfer( recipient, amountToTransfer );
      setFeedback( result );
      if ( result === "Success" ) {
        setAmount( "" );
        setId( "" );
      }
    } catch ( err ) {
      setFeedback( "Transfer failed. Check that the canister is running." );
    } finally {
      setDisabled( false );
      setHidden( false );
    }
  }

  return (
    <div className="window white">
      <div className="transfer">
        <fieldset>
          <legend>To Account:</legend>
          <ul>
            <li>
              <input
                type="text"
                id="transfer-to-id"
                value={ recipientId }
                onChange={(e) => setId( e.target.value )}
              />
            </li>
          </ul>
        </fieldset>
        <fieldset>
          <legend>Amount:</legend>
          <ul>
            <li>
              <input
                type="number"
                id="amount"
                min="1"
                step="1"
                value={ amount }
                onChange={(e) => setAmount( e.target.value )}
              />
            </li>
          </ul>
        </fieldset>
        <p className="trade-buttons">
          <button
            id="btn-transfer"
            onClick={ handleClick }
            disabled={ isDisabled }
          >
            Transfer
          </button>
        </p>
        <p hidden={ isHidden }>{ feedback }</p>
      </div>
    </div>
  );
}

export default Transfer;
