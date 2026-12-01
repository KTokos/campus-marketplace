import { useState, useEffect } from 'react';

const API_URL = 'http://localhost:5001';

//original
//export default function ManageListings({ currentUser, listings, onUpdateStatus, onRemoveListing, onGoToVerify }) {
export default function ManageListings({ currentUser, onGoToVerify }) {
  // ----- State variables / setters -----
  const [listings, setListings] = useState([]);

  // Returns log in message if current user is not logged in or verified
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

  // Filters listings shown based on users email
  //const myListings = listings.filter((item) => item.sellerEmail === currentUser.email);
  useEffect(() => {
    async function loadMyListings() {
      try {
        const response = await fetch(`${API_URL}/api/listings`);
        const data = await response.json();
        const mine = data.filter((item) => item.sellerEmail === currentUser.email);
        setListings(mine);
      } catch (err) {
        setListings([]);
      }
    }
    loadMyListings();
  }, [currentUser]);

  async function toggleStatus(id) {
    try {
      const response = await fetch(`${API_URL}/api/listings/${id}/status`, {
        method: 'PATCH'
      });
      const result = await response.json();
      if (response.ok) {
        setListings(listings.map((item) =>
          item._id === id ? { ...item, status: result.status } : item
        ));
      }
    } catch (err) {
      console.error(err);
    }
  }

  async function removeListing(id) {
  try {
    const response = await fetch(`${API_URL}/api/listings/${id}`, {
      method: 'DELETE'
    });
    if (response.ok) {
      setListings(listings.filter((item) => item._id !== id));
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
          <div key={item._id} className="listing-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <strong>{item.title}</strong> - ${item.price}
              <div>
                <small>Status: <span className={item.status === 'Sold' ? 'tag tag-sold' : 'tag'}>{item.status}</span></small>
              </div>
            </div>

            <div>
              <button
                style={{ marginRight: '8px' }}
                onClick={() => toggleStatus(item._id)}
              >
                {item.status === 'Sold' ? 'Mark as Available' : 'Mark as Sold'}
              </button>
              <button
                className="danger"
                onClick={() => removeListing(item._id)}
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
