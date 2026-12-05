import { useState } from 'react';

export default function MessagingView({
  currentUser,
  messages,
  onSendMessage,
  activeItem,
  onGoToVerify,
  onOpenInbox,
  messageError
}) {
  // ----- state variables / setters -----

  const [text, setText] = useState('');
  const [validationError, setValidationError] = useState('');
  const [isSending, setIsSending] = useState(false);

  // it requires verified student account
  if (!currentUser || !currentUser.isVerified) {
    return (
      <div className="card">
        <h2>UC-04: Message a Seller</h2>

        <div className="message-box error">
          You must be logged in with a verified student
          account to message sellers.
        </div>

        <button onClick={onGoToVerify}>
          Go to Account Verification
        </button>
      </div>
    );
  }

  // determine whether selected listing belongs
  // to current user
  const isOwnListing = activeItem &&
    currentUser.email.trim().toLowerCase() ===
    activeItem.sellerEmail.trim().toLowerCase();

  // determine whether listing is available
  const isUnavailable = activeItem &&
    activeItem.status !== 'Available';

  // ----- message submission -----

  async function handleSend(e) {
    e.preventDefault();

    if (isSending) return;

    setValidationError('');

    // it rejects empty messages
    if (!text.trim()) {
      setValidationError('Please enter a message.');
      return;
    }

    // it requires a selected listing
    if (!activeItem) {
      setValidationError('Please select a listing first.');
      return;
    }

    // it prevents users from messaging themselves
    if (isOwnListing) {
      setValidationError(
        'You cannot message yourself about your own listing.'
      );
      return;
    }

    // it prevents inquiries about unavailable listings
    if (isUnavailable) {
      setValidationError(
        'This listing is no longer available.'
      );
      return;
    }

    // it prevents repeated submissions while sending
    setIsSending(true);

    try {
      const sent = await onSendMessage({
        text: text.trim()
    });

    // it clears input only after successful submission
    if (sent) {
      setText('');
    }
  } catch (error) {
    setValidationError(
      'Failed to send message. Please try again.'
    );
  } finally {
    setIsSending(false);
  }
}

// ----- main messaging interface -----

  return (
    <div className="card">
      <h2>UC-04: Message a Seller</h2>

      {activeItem && (
        <button
          type="button"
          disabled={isSending}
          onClick={() => {
            setText('');
            setValidationError('');
            onOpenInbox();
          }}
          style={{ marginBottom: '15px' }}
        >
          View My Messages
        </button>
      )}

      {activeItem ? (
        <p>
          Chat regarding: <strong>{activeItem.title}</strong>
          {' '}(Seller: {activeItem.sellerEmail})
        </p>
      ) : (
        <div>
          <h3>My Messages</h3>

          <p>
            View your sent and received marketplace inquiries.
            To send a new inquiry, select an available item from
            Search Listings.
          </p>
        </div>
      )}

      {/* display the listing validation errors */}
      {isOwnListing && (
        <div className="message-box error" role="alert">
          You cannot message yourself about your own listing.
        </div>
      )}

      {isUnavailable && (
        <div className="message-box error" role="alert">
          This listing is no longer available.
        </div>
      )}

      {/* display both sent and received messages */}
      <div className="chat-history">
        {messages.length === 0 ? (
          <p style={{
            color: '#888',
            fontStyle: 'italic'
          }}>
            No messages yet.
          </p>
        ) : (
          messages.map((m) => {
            const isMe = m.sender === currentUser.email;

            return (
              <div
                key={m.id}
                className={`chat-bubble ${
                  isMe ? 'chat-me' : 'chat-other'
                }`}
              >
                <div>
                  <small>
                    <strong>
                      {isMe ? 'You' : m.sender}
                      </strong>
                      {' '}({m.itemTitle})
                  </small>
                </div>

                <div>
                  <small>
                    {isMe
                      ? `To: ${m.receiver}`
                      : `From: ${m.sender}` }
                  </small>
                </div>

                <div>{m.text}</div>

                {m.sentAt && (
                  <small>
                    {new Date(m.sentAt).toLocaleString()}
                  </small>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* display both frontend or backend errors */}
      {(validationError || messageError) && (
        <div className="message-box error" role="alert">
          {validationError || messageError}
        </div>
      )}

    {/* only enable inquiries for eligible listings */}
    {activeItem && !isOwnListing && !isUnavailable && (
       <form
         onSubmit={handleSend}
         style={{ display: 'flex', gap: '8px' }}
       >
        <input
          type="text"
          placeholder="Type message (e.g. Is this still available?)"
          value={text}
          disabled={isSending}
          onChange={(e) => {
            setText(e.target.value);
            setValidationError('');
          }}
        />

        <button type="submit" disabled={isSending}>
          {isSending ? 'Sending...' : 'Send'}
        </button>
      </form>
    )}
  </div>
  );
}
