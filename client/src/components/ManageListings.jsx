import { useState, useEffect } from 'react';

const API_URL = 'http://localhost:5001';

export default function ManageListings({ currentUser, onGoToVerify }) {
  const [listings, setListings] = useState([]);

  // keep hooks above any early return so their order stays stable
  useEffect(() => {
    if (!currentUser?.isVerified) return;

      //    Confirms with the user then deletes the listing and removes it from the list
    async function loadMyListings() {
      try {
        const response = await fetch(`${API_URL}/api/listings`);
        const data = await response.json();
        setListings(data.filter((item) => item.sellerEmail === currentUser.email));
      } catch (err) {
        console.error(err);
      }
    }
    loadMyListings();
  }, [currentUser?.email]);

  if (!currentUser || !currentUser.isVerified) {
    return (
      <div className="card">
        <h2>UC-05: Mark Sold or Remove Listing</h2>
        <div className="message-box error">
          You must be logged in with a verified student account to manage your listings.
        </div>
        <button onClick={onGoToVerify}>Go to Account Verification</button>
      </div>
    );
  }

  async function toggleStatus(item) {
    try {
      const response = await fetch(`${API_URL}/api/listings/${item._id}/status`, {
        method: 'PATCH'
      });
      const result = await response.json();
      if (response.ok) {
        setListings((prev) =>
          prev.map((l) => (l._id === item._id ? { ...l, status: result.status } : l))
        );
      }
    } catch (err) {
      console.error(err);
    }
  }

  async function removeListing(item) {
    if (!window.confirm(`Remove "${item.title}"?`)) return;
    try {
      const response = await fetch(`${API_URL}/api/listings/${item._id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        setListings((prev) => prev.filter((l) => l._id !== item._id));
      }
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="card">
      <h2>UC-05: Mark Sold or Remove Listing</h2>
      <p>Listings created by: <strong>{currentUser.email}</strong></p>

      {listings.length === 0 ? (
        <p style={{ color: '#666' }}>You have not published any listings yet.</p>
      ) : (
        listings.map((item) => (
          <div
            key={item._id}
            className="listing-item"
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
          >
            <div>
              <strong>{item.title}</strong> - ${item.price}
              <div>
                <small>Status: <span className={item.status === 'Sold' ? 'tag tag-sold' : 'tag'}>{item.status}</span></small>
              </div>
            </div>

            <div>
              <button
                style={{ marginRight: '8px' }}
                onClick={() => toggleStatus(item)}
              >
                {item.status === 'Sold' ? 'Mark as Available' : 'Mark as Sold'}
              </button>
              <button
                className="danger"
                onClick={() => removeListing(item)}
              >
                Remove
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}