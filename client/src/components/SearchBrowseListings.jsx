import { useState, useEffect } from 'react';
const API_URL = 'http://localhost:5001';

export default function SearchBrowseListings({ onMessageSeller, currentUser, onGoToVerify }) {
  // ----- State variables / setters -----

  const [listings, setListings] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('any');
  const [min, setMin] = useState('');
  const [max, setMax] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);

  // Returns the filtered item list based on the search input or selected category
  useEffect(() => {
    async function loadListings() {
      const params = new URLSearchParams();
      if (search) {
        params.append('search', search);
      }
      if (category && category !== 'All') {
        params.append('category', category);
      }
      if (status && status !== 'any') {
        params.append('status', status);
      }
      if (min) {
        params.append('min', min);
      }
      if (max) {
        params.append('max', max);
      }

      try {
        const response = await fetch(`${API_URL}/api/listings?${params.toString()}`);
        const data = await response.json();
        setListings(data);
      } catch (err) {
        setListings([]);
      }
    }

    loadListings();
  }, [search, category, status, min, max]);
  //old one
  /*const filtered = listings.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase()) ||
                          item.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'All' || item.category === category;
    return matchesSearch && matchesCategory;
  });*/ 

  function clearFilters() {
    setSearch('');
    setCategory('All');
    setMinPrice('');
    setMaxPrice('');
    setSelectedItem(null);
  }

  return (
    <div className="card">
      <h2>UC-03: Search and Inspect Listings</h2>

      <p>Search campus listings and find items that match your needs.</p>

      <div style={{ marginBottom: '15px' }}>
        <label htmlFor="listing-search">Search by keyword</label>
        <input
          id="listing-search"
          type="text"
          placeholder="Search titles or descriptions..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ width: '150px' }}>
          <option value="All">All Categories</option>
          <option value="Textbooks">Textbooks</option>
          <option value="Electronics">Electronics</option>
          <option value="Furniture">Furniture</option>
          <option value="Supplies">Supplies</option>
          <option value="Other">Other</option>
        </select>

        <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ width: '150px' }}>
          <option value="any">Any</option>
          <option value="available">Available only</option>
          <option value="sold">Sold only</option>
        </select>

        <input
          type="number"
          placeholder="Min price"
          value={min}
          onChange={(e) => setMin(e.target.value)}
          style={{ width: '100px' }}
        />

        <input
          type="number"
          placeholder="Max price"
          value={max}
          onChange={(e) => setMax(e.target.value)}
          style={{ width: '100px' }}
        />
      </div>

      {listings.length === 0 ? (
        <p style={{ color: '#666' }}>No listings found. Post a new one under 'Post Listing'!</p>
      ) : (
        listings.map((item) => (
          <div key={item._id} className="listing-item">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong>{item.title}</strong>
              <strong>${Number(item.price).toFixed(2)}</strong>
            </div>

            <div>
              <small>Category: {item.category}</small>
            </div>

            <div style={{ marginTop: '8px' }}>
              <button
                onClick={() => setSelectedItem(selectedItem?._id === item._id ? null : item)}
                style={{ fontSize: '12px', padding: '3px 8px' }}
              >
                {selectedItem?._id === item._id ? 'Hide Details' : 'Inspect Details'}
              </button>
            </div>

            {selectedItem?._id === item._id && (
              <div style={{ marginTop: '10px', padding: '10px', background: '#f9f9f9', borderTop: '1px solid #eee' }}>
                <p><strong>Description:</strong> {item.description}</p>
                <p><strong>Pickup Spot:</strong> {item.location}</p>
                <p><strong>Seller:</strong> {item.sellerEmail}</p>

                <p>
                  <strong>Pickup Spot:</strong> {item.location}
                </p>

                <p>
                  <strong>Seller:</strong> {item.sellerEmail}
                </p>

                {!currentUser || !currentUser.isVerified ? (
                  <button type="button" onClick={onGoToVerify}>
                    Verify Account to Message Seller
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onMessageSeller(item)}
                  >
                    Message Seller (UC-04)
                  </button>
                )}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
